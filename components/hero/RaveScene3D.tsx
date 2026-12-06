"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { beatEngine } from "@/lib/beat-engine";
import type { PerformanceTier } from "@/hooks/useDeviceCapabilities";

export interface RaveSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  gyroRef: React.MutableRefObject<{ x: number; y: number }>;
  tier: PerformanceTier;
  isVisible: boolean;
  featuredTitles?: string[];
  onContextLost?: () => void;
}

/**
 * Generates crisp procedural canvas textures for the Main Ticket Pass & Detachable Stub
 * so zero network image requests are required for the 3D centerpiece.
 */
function createTicketTextures(): {
  mainTex: THREE.CanvasTexture;
  stubTex: THREE.CanvasTexture;
} {
  // --- MAIN PASS (Left 75%) ---
  const mainCanvas = document.createElement("canvas");
  mainCanvas.width = 1024;
  mainCanvas.height = 640;
  const ctx = mainCanvas.getContext("2d")!;

  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 640);
  bgGrad.addColorStop(0, "#090910");
  bgGrad.addColorStop(0.5, "#110818");
  bgGrad.addColorStop(1, "#070B14");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle diagonal holographic micro-stripes
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
  ctx.lineWidth = 2;
  for (let i = -640; i < 1600; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 400, 640);
    ctx.stroke();
  }
  ctx.restore();

  // Radial neon crimson/magenta stage aura
  const aura1 = ctx.createRadialGradient(180, 140, 20, 180, 140, 420);
  aura1.addColorStop(0, "rgba(255, 10, 60, 0.45)");
  aura1.addColorStop(0.5, "rgba(255, 45, 149, 0.16)");
  aura1.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura1;
  ctx.fillRect(0, 0, 1024, 640);

  const aura2 = ctx.createRadialGradient(860, 520, 10, 860, 520, 340);
  aura2.addColorStop(0, "rgba(0, 240, 255, 0.30)");
  aura2.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = aura2;
  ctx.fillRect(0, 0, 1024, 640);

  // Outer precision border
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 976, 592);

  // Top neon accent bar
  const barGrad = ctx.createLinearGradient(24, 24, 980, 24);
  barGrad.addColorStop(0, "#FF0A3C");
  barGrad.addColorStop(0.55, "#FF2D95");
  barGrad.addColorStop(1, "#00F0FF");
  ctx.fillStyle = barGrad;
  ctx.fillRect(24, 24, 976, 8);

  // Top eyebrow badges
  ctx.fillStyle = "rgba(255, 10, 60, 0.22)";
  ctx.fillRect(58, 66, 210, 36);
  ctx.strokeStyle = "#FF0A3C";
  ctx.lineWidth = 2;
  ctx.strokeRect(58, 66, 210, 36);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 18px monospace";
  ctx.fillText("VIP // ALL-ACCESS", 74, 90);

  ctx.fillStyle = "#00F0FF";
  ctx.font = "600 18px monospace";
  ctx.fillText("LIVE VERIFIED QR", 760, 90);

  // Main brand headline
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 92px sans-serif";
  ctx.fillText("RAVE PLUG", 54, 232);

  // Neon subtitle
  ctx.fillStyle = "#FF2D95";
  ctx.font = "700 26px monospace";
  ctx.fillText("NIGERIA'S NO. 1 NIGHTLIFE PLUG", 58, 286);

  // Soundwave decorative graphic
  ctx.save();
  const waveX = 58;
  const waveY = 355;
  for (let i = 0; i < 42; i++) {
    const h = 14 + Math.abs(Math.sin(i * 0.45) * Math.cos(i * 0.18)) * 58;
    const ratio = i / 42;
    ctx.fillStyle =
      ratio < 0.5 ? "#FF0A3C" : ratio < 0.8 ? "#FF2D95" : "#00F0FF";
    ctx.fillRect(waveX + i * 14, waveY - h / 2, 7, h);
  }
  ctx.restore();

  // Bottom metadata grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(58, 438);
  ctx.lineTo(950, 438);
  ctx.stroke();

  const cols = [
    { label: "GATE ENTRY", val: "INSTANT QR" },
    { label: "TIER", val: "BACKSTAGE" },
    { label: "PASS ID", val: "#RP-0094-NG" },
  ];
  cols.forEach((c, idx) => {
    const x = 58 + idx * 305;
    ctx.fillStyle = "rgba(255,255,255,0.48)";
    ctx.font = "600 16px monospace";
    ctx.fillText(c.label, x, 480);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 28px monospace";
    ctx.fillText(c.val, x, 520);
  });

  // Right-edge perforation dots
  ctx.fillStyle = "rgba(0, 240, 255, 0.72)";
  for (let y = 40; y < 600; y += 26) {
    ctx.beginPath();
    ctx.arc(1018, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const mainTex = new THREE.CanvasTexture(mainCanvas);
  mainTex.colorSpace = THREE.SRGBColorSpace;
  mainTex.anisotropy = 4;

  // --- DETACHABLE STUB (Right 25%) ---
  const stubCanvas = document.createElement("canvas");
  stubCanvas.width = 360;
  stubCanvas.height = 640;
  const sctx = stubCanvas.getContext("2d")!;

  const sGrad = sctx.createLinearGradient(0, 0, 360, 640);
  sGrad.addColorStop(0, "#120919");
  sGrad.addColorStop(1, "#060912");
  sctx.fillStyle = sGrad;
  sctx.fillRect(0, 0, 360, 640);

  sctx.fillStyle = "#00F0FF";
  sctx.fillRect(0, 24, 336, 8);

  sctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  sctx.lineWidth = 3;
  sctx.strokeRect(4, 24, 332, 592);

  sctx.fillStyle = "#FF0A3C";
  sctx.font = "800 22px monospace";
  sctx.fillText("ADMIT ONE", 104, 88);

  // Stylized deterministic QR matrix
  const qrSize = 216;
  const qrX = 72;
  const qrY = 128;
  sctx.fillStyle = "#FFFFFF";
  sctx.fillRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24);

  const cells = 15;
  const cellPx = qrSize / cells;
  sctx.fillStyle = "#050508";
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTL = r < 4 && c < 4;
      const inTR = r < 4 && c >= cells - 4;
      const inBL = r >= cells - 4 && c < 4;
      if (inTL || inTR || inBL) {
        const localR = r >= cells - 4 ? r - (cells - 4) : r;
        const localC = c >= cells - 4 ? c - (cells - 4) : c;
        const isBorder =
          localR === 0 || localR === 3 || localC === 0 || localC === 3;
        const isCenter = localR >= 1 && localR <= 2 && localC >= 1 && localC <= 2;
        if (isBorder || isCenter) {
          sctx.fillRect(qrX + c * cellPx, qrY + r * cellPx, cellPx - 1, cellPx - 1);
        }
      } else {
        const hash = Math.sin(r * 19.37 + c * 73.11) * 43758.5453;
        if (hash - Math.floor(hash) > 0.48) {
          sctx.fillRect(qrX + c * cellPx, qrY + r * cellPx, cellPx - 1, cellPx - 1);
        }
      }
    }
  }

  sctx.fillStyle = "rgba(0, 240, 255, 0.78)";
  sctx.fillRect(qrX - 16, qrY + 104, qrSize + 32, 4);

  sctx.fillStyle = "rgba(255,255,255,0.6)";
  sctx.font = "600 16px monospace";
  sctx.fillText("SCAN AT GATE", 112, 404);

  for (let x = 58; x < 298; x += 8) {
    const w = (x * 7) % 5 === 0 ? 5 : 2;
    sctx.fillStyle = "rgba(255,255,255,0.8)";
    sctx.fillRect(x, 434, w, 74);
  }

  sctx.fillStyle = "#00F0FF";
  sctx.font = "700 17px monospace";
  sctx.fillText("SCROLL TO TEAR ↘", 92, 566);

  sctx.fillStyle = "rgba(0, 240, 255, 0.72)";
  for (let y = 40; y < 600; y += 26) {
    sctx.beginPath();
    sctx.arc(6, y, 5, 0, Math.PI * 2);
    sctx.fill();
  }

  const stubTex = new THREE.CanvasTexture(stubCanvas);
  stubTex.colorSpace = THREE.SRGBColorSpace;
  stubTex.anisotropy = 4;

  return { mainTex, stubTex };
}

function createHoloMaterial(texture: THREE.CanvasTexture): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uTime: { value: 0 },
      uBeat: { value: 0 },
      uTear: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormalView = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uTime;
      uniform float uBeat;
      uniform float uTear;

      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewDir;

      vec3 iridPalette(float t) {
        vec3 a = vec3(0.55, 0.25, 0.55);
        vec3 b = vec3(0.45, 0.35, 0.45);
        vec3 c = vec3(1.0, 0.8, 0.9);
        vec3 d = vec3(0.0, 0.33, 0.67);
        return a + b * cos(6.28318 * (c * t + d));
      }

      void main() {
        vec4 base = texture2D(uMap, vUv);

        float ndotv = clamp(abs(dot(normalize(vNormalView), normalize(vViewDir))), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.2);

        float diag = vUv.x * 1.3 + vUv.y * 0.8 + (1.0 - ndotv) * 1.4 + uTime * 0.16;
        vec3 holo = iridPalette(diag);

        float sweepPos = fract(uTime * 0.24);
        float glint = smoothstep(0.12, 0.0, abs((vUv.x * 0.7 + vUv.y * 0.3) - sweepPos));

        float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
        float rimGlow = smoothstep(0.055, 0.0, edgeDist);
        vec3 rimColor = mix(vec3(1.0, 0.04, 0.24), vec3(0.0, 0.94, 1.0), vUv.x + uTear * 0.4);

        vec3 color = base.rgb * 1.18;
        color += holo * (0.20 + fresnel * 0.45 + uBeat * 0.12);
        color += vec3(1.0, 0.88, 0.96) * glint * (0.35 + uBeat * 0.25);
        color += rimColor * rimGlow * (0.72 + uBeat * 0.75);
        color += vec3(0.0, 0.95, 1.0) * uTear * 0.18;

        gl_FragColor = vec4(color, 1.0);
      }
    `,
    side: THREE.FrontSide,
  });
}

function createScreenTexture(title: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 288;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#080810";
  ctx.fillRect(0, 0, 512, 288);

  const grad = ctx.createRadialGradient(256, 144, 15, 256, 144, 240);
  grad.addColorStop(0, accent);
  grad.addColorStop(1, "rgba(8,8,16,0)");
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 288);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 268);

  ctx.fillStyle = "#00F0FF";
  ctx.font = "700 18px monospace";
  ctx.fillText("LIVE ON RAVE PLUG", 32, 54);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 34px sans-serif";
  const clipped = title.length > 20 ? title.slice(0, 19) + "…" : title;
  ctx.fillText(clipped.toUpperCase(), 32, 152);

  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.font = "600 18px monospace";
  ctx.fillText("INSTANT QR • PAYSTACK", 32, 240);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Single Frame-Rate-Independent Smooth Scroll Damper
 * Keeps ticket tear, tunnel speed, and camera flight in exact lockstep with zero jitter.
 */
function ScrollDamper({
  targetRef,
  smoothRef,
}: {
  targetRef: React.MutableRefObject<number>;
  smoothRef: React.MutableRefObject<number>;
}) {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05); // clamp delta on tab resume so it never jumps
    smoothRef.current = THREE.MathUtils.damp(
      smoothRef.current,
      targetRef.current,
      7.5,
      dt
    );
  });
  return null;
}

/**
 * 1. Floating Holographic 3D Ticket + Smooth Perforated Tear-Open Animation
 */
function HolographicTicket({
  smoothScrollRef,
  gyroRef,
  isMobile,
}: {
  smoothScrollRef: React.MutableRefObject<number>;
  gyroRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const mainHalfRef = useRef<THREE.Group>(null);
  const stubHalfRef = useRef<THREE.Group>(null);
  const seamGlowRef = useRef<THREE.Mesh>(null);

  const { mainMat, stubMat, backMat, textures } = useMemo(() => {
    const tex = createTicketTextures();
    const mMat = createHoloMaterial(tex.mainTex);
    const sMat = createHoloMaterial(tex.stubTex);
    const bMat = new THREE.MeshStandardMaterial({
      color: "#0c0c16",
      metalness: 0.85,
      roughness: 0.25,
      emissive: "#220512",
      emissiveIntensity: 0.5,
    });
    return { mainMat: mMat, stubMat: sMat, backMat: bMat, textures: tex };
  }, []);

  useEffect(() => {
    return () => {
      textures.mainTex.dispose();
      textures.stubTex.dispose();
      mainMat.dispose();
      stubMat.dispose();
      backMat.dispose();
    };
  }, [textures, mainMat, stubMat, backMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const energy = beatEngine.getBeatEnergy();
    const scroll = smoothScrollRef.current;

    // Smooth S-curve tear from 0.06 to 0.72
    const tear = THREE.MathUtils.clamp((scroll - 0.06) / 0.66, 0, 1);
    const easedTear = tear * tear * (3 - 2 * tear);

    mainMat.uniforms.uTime.value = t;
    mainMat.uniforms.uBeat.value = energy.bass;
    mainMat.uniforms.uTear.value = easedTear;

    stubMat.uniforms.uTime.value = t;
    stubMat.uniforms.uBeat.value = energy.bass;
    stubMat.uniforms.uTear.value = easedTear;

    if (rootRef.current) {
      const baseX = isMobile ? 0 : 1.72;
      const baseY = isMobile ? 1.15 : 0.08;
      const baseScale = isMobile ? 0.52 : 0.94;

      const floatY = Math.sin(t * 1.45) * 0.09 + energy.bass * 0.04;

      rootRef.current.position.x = baseX * (1 - easedTear * 0.8);
      rootRef.current.position.y = baseY + floatY + easedTear * 0.35;
      rootRef.current.position.z = 1.15 + easedTear * 2.4;

      const targetRotY =
        state.pointer.x * 0.36 +
        gyroRef.current.x * 0.32 -
        (isMobile ? 0 : 0.16) +
        Math.sin(t * 0.6) * 0.06;
      const targetRotX =
        -(state.pointer.y * 0.24 + gyroRef.current.y * 0.24) +
        Math.cos(t * 0.8) * 0.035;

      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        targetRotY,
        6,
        dt
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        targetRotX,
        6,
        dt
      );

      const pulseScale = baseScale * (1 + energy.bass * 0.024);
      rootRef.current.scale.setScalar(pulseScale);
    }

    if (mainHalfRef.current) {
      mainHalfRef.current.position.x = -0.39 - easedTear * 2.45;
      mainHalfRef.current.position.y = easedTear * 0.22;
      mainHalfRef.current.rotation.y = -easedTear * 0.68;
      mainHalfRef.current.rotation.z = easedTear * 0.16;
    }

    if (stubHalfRef.current) {
      stubHalfRef.current.position.x = 1.19 + easedTear * 2.75;
      stubHalfRef.current.position.y = -easedTear * 0.42;
      stubHalfRef.current.rotation.y = easedTear * 0.9;
      stubHalfRef.current.rotation.z = -easedTear * 0.4;
    }

    if (seamGlowRef.current) {
      const mat = seamGlowRef.current.material as THREE.MeshBasicMaterial;
      const seamPulse = Math.sin(easedTear * Math.PI);
      mat.opacity = Math.min(1, 0.2 + seamPulse * 0.95 + energy.high * 0.22);
      seamGlowRef.current.scale.set(
        1 + seamPulse * 4.2,
        1 + energy.bass * 0.07,
        1
      );
    }
  });

  const ticketDepth = 0.055;

  return (
    <group ref={rootRef}>
      <group ref={mainHalfRef} position={[-0.39, 0, 0]}>
        <mesh material={backMat}>
          <boxGeometry args={[2.32, 1.46, ticketDepth]} />
        </mesh>
        <mesh position={[0, 0, ticketDepth / 2 + 0.003]} material={mainMat}>
          <planeGeometry args={[2.3, 1.44]} />
        </mesh>
      </group>

      <mesh ref={seamGlowRef} position={[0.785, 0, 0.03]}>
        <planeGeometry args={[0.022, 1.44]} />
        <meshBasicMaterial
          color="#00F0FF"
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <group ref={stubHalfRef} position={[1.19, 0, 0]}>
        <mesh material={backMat}>
          <boxGeometry args={[0.8, 1.46, ticketDepth]} />
        </mesh>
        <mesh position={[0, 0, ticketDepth / 2 + 0.003]} material={stubMat}>
          <planeGeometry args={[0.78, 1.44]} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * 2. Scroll-Driven Neon Club Tunnel + Floating Holographic Event Screens
 */
function NeonClubTunnel({
  smoothScrollRef,
  featuredTitles,
  ringCount,
}: {
  smoothScrollRef: React.MutableRefObject<number>;
  featuredTitles: string[];
  ringCount: number;
}) {
  const ringsRef = useRef<THREE.Group>(null);
  const screensRef = useRef<THREE.Group>(null);
  const ringSpacing = 3.2;
  const tunnelLength = ringCount * ringSpacing;

  const ringColors = useMemo(
    () => ["#FF0A3C", "#FF2D95", "#00F0FF", "#FF0A3C"],
    []
  );

  const screenMaterials = useMemo(() => {
    const titles =
      featuredTitles.length >= 4
        ? featuredTitles.slice(0, 4)
        : [
            "LAGOS RAVE NIGHT",
            "ABUJA AFTERHOURS",
            "DETTY DECEMBER",
            "MAINLAND BOILER",
          ];
    const accents = ["#FF0A3C", "#00F0FF", "#FF2D95", "#FF0A3C"];
    return titles.map((title, idx) => {
      const tex = createScreenTexture(title, accents[idx % accents.length]);
      return {
        tex,
        mat: new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity: 0.68,
          side: THREE.DoubleSide,
        }),
      };
    });
  }, [featuredTitles]);

  useEffect(() => {
    return () => {
      screenMaterials.forEach((s) => {
        s.tex.dispose();
        s.mat.dispose();
      });
    };
  }, [screenMaterials]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const energy = beatEngine.getBeatEnergy();
    const scroll = smoothScrollRef.current;
    const speed = 2.2 + scroll * 11.0 + energy.bass * 2.0;

    if (ringsRef.current) {
      ringsRef.current.children.forEach((child, idx) => {
        child.position.z += dt * speed;
        if (child.position.z > 5.5) {
          child.position.z -= tunnelLength;
        }
        child.rotation.z =
          Math.PI / 6 +
          Math.sin(state.clock.elapsedTime * 0.35 + idx * 0.3) * 0.1;
        const beatExpand = 1 + energy.bass * 0.04;
        child.scale.set(beatExpand, beatExpand, 1);
      });
    }

    if (screensRef.current) {
      screensRef.current.children.forEach((child, idx) => {
        child.position.z += dt * (speed * 0.8);
        if (child.position.z > 4.5) {
          child.position.z -= 34;
        }
        child.position.y =
          (idx % 2 === 0 ? 1.15 : -0.95) +
          Math.sin(state.clock.elapsedTime * 1.1 + idx) * 0.16;
      });
    }
  });

  return (
    <group>
      <group ref={ringsRef}>
        {Array.from({ length: ringCount }).map((_, i) => (
          <mesh key={i} position={[0, 0, -i * ringSpacing - 2]}>
            <ringGeometry args={[3.95, 4.04, 6]} />
            <meshBasicMaterial
              color={ringColors[i % ringColors.length]}
              transparent
              opacity={0.4}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      <group ref={screensRef}>
        {screenMaterials.map((screen, idx) => {
          const isLeft = idx % 2 === 0;
          return (
            <mesh
              key={idx}
              position={[
                isLeft ? -3.15 : 3.15,
                isLeft ? 1.1 : -0.9,
                -9 - idx * 8.5,
              ]}
              rotation={[0, isLeft ? 0.42 : -0.42, 0]}
              material={screen.mat}
            >
              <planeGeometry args={[2.1, 1.18]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/**
 * 3. Sweeping Volumetric Stage Lasers (Afrobeats-Reactive)
 */
function StageLasers({ count }: { count: number }) {
  const groupRef = useRef<THREE.Group>(null);

  const laserConfigs = useMemo(
    () =>
      [
        { x: -3.6, y: 2.9, z: -6.5, color: "#FF0A3C", phase: 0.0, speed: 0.8 },
        { x: 3.6, y: 2.9, z: -6.5, color: "#00F0FF", phase: 1.5, speed: 0.88 },
        { x: -2.2, y: 3.1, z: -11.0, color: "#FF2D95", phase: 2.8, speed: 0.68 },
        { x: 2.2, y: 3.1, z: -11.0, color: "#FF0A3C", phase: 4.1, speed: 0.74 },
        { x: -3.4, y: -2.6, z: -14.0, color: "#00F0FF", phase: 0.9, speed: 0.62 },
        { x: 3.4, y: -2.6, z: -14.0, color: "#FF2D95", phase: 3.3, speed: 0.66 },
      ].slice(0, count),
    [count]
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const energy = beatEngine.getBeatEnergy();

    if (!groupRef.current) return;
    groupRef.current.children.forEach((beam, idx) => {
      const cfg = laserConfigs[idx];
      if (!cfg) return;
      beam.rotation.z =
        Math.sin(t * cfg.speed + cfg.phase) * 0.56 + (cfg.x > 0 ? 0.35 : -0.35);
      beam.rotation.x = Math.cos(t * cfg.speed * 0.7 + cfg.phase) * 0.24;

      const mesh = beam as THREE.Mesh;
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.08 + energy.bass * 0.16 + energy.mid * 0.08;
    });
  });

  return (
    <group ref={groupRef}>
      {laserConfigs.map((cfg, idx) => (
        <mesh key={idx} position={[cfg.x, cfg.y, cfg.z]}>
          <coneGeometry args={[0.95, 16, 12, 1, true]} />
          <meshBasicMaterial
            color={cfg.color}
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * 4. Beat-Reactive Crowd & Atmospheric Stage Particles
 * Uses integrated travel offset (never multiplies uTime * dynamicSpeed!) so scroll
 * acceleration never causes particles to jump backward/forward!
 */
function BeatParticles({
  count,
  smoothScrollRef,
}: {
  count: number;
  smoothScrollRef: React.MutableRefObject<number>;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const travelRef = useRef(0);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    const palette = [
      new THREE.Color("#FF0A3C"),
      new THREE.Color("#FF2D95"),
      new THREE.Color("#00F0FF"),
      new THREE.Color("#FFFFFF"),
    ];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 5.8;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.78;
      positions[i * 3 + 2] = -Math.random() * 44 + 4;

      const col = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
      scales[i] = 0.6 + Math.random() * 1.9;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTravel: { value: 0 },
        uBeat: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute float aScale;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTravel;
        uniform float uBeat;

        void main() {
          vColor = color;
          vec3 pos = position;

          // Integrated smooth tunnel travel (zero jumps when scroll changes speed!)
          pos.z = mod(pos.z + uTravel + 44.0, 48.0) - 44.0;
          pos.xy *= (1.0 + uBeat * 0.05);

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          gl_PointSize = (aScale * (18.0 + uBeat * 12.0)) / max(1.0, -mvPosition.z);
          vAlpha = smoothstep(-44.0, -18.0, pos.z) * smoothstep(4.5, 1.5, pos.z);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float strength = pow(1.0 - dist * 2.0, 2.0);
          gl_FragColor = vec4(vColor, strength * vAlpha * 0.85);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const energy = beatEngine.getBeatEnergy();
    const speed = 1.6 + smoothScrollRef.current * 8.0 + energy.bass * 1.4;
    travelRef.current = (travelRef.current + dt * speed) % 48.0;
    material.uniforms.uTravel.value = travelRef.current;
    material.uniforms.uBeat.value = energy.bass;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

/**
 * Smooth Damped Camera Rig
 */
function CameraRig({
  smoothScrollRef,
}: {
  smoothScrollRef: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const scroll = smoothScrollRef.current;
    const energy = beatEngine.getBeatEnergy();

    const targetZ = 5.4 - scroll * 4.0;
    const targetX = state.pointer.x * 0.32;
    const targetY = state.pointer.y * 0.2 + energy.bass * 0.025;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 5, dt);
    camera.position.z = targetZ; // already smoothly damped via smoothScrollRef
    camera.lookAt(0, 0, -8);
  });

  return null;
}

function SceneContents({
  scrollProgressRef,
  gyroRef,
  tier,
  featuredTitles = [],
}: RaveSceneProps) {
  const { size } = useThree();
  const isMobile = size.width < 768;
  const smoothScrollRef = useRef(0);

  const particleCount = tier === "high" ? 720 : 340;
  const ringCount = tier === "high" ? 14 : 10;
  const laserCount = tier === "high" ? 6 : 4;

  return (
    <>
      <color attach="background" args={["#050508"]} />
      <fog attach="fog" args={["#050508", 6, 40]} />

      <ambientLight intensity={0.45} />
      <pointLight position={[4, 3, 4]} intensity={2.4} color="#FF0A3C" />
      <pointLight position={[-4, -2, 3]} intensity={2.0} color="#00F0FF" />
      <pointLight position={[0, 2, -6]} intensity={2.6} color="#FF2D95" />

      <ScrollDamper targetRef={scrollProgressRef} smoothRef={smoothScrollRef} />
      <CameraRig smoothScrollRef={smoothScrollRef} />

      <NeonClubTunnel
        smoothScrollRef={smoothScrollRef}
        featuredTitles={featuredTitles}
        ringCount={ringCount}
      />
      <StageLasers count={laserCount} />
      <BeatParticles count={particleCount} smoothScrollRef={smoothScrollRef} />
      <HolographicTicket
        smoothScrollRef={smoothScrollRef}
        gyroRef={gyroRef}
        isMobile={isMobile}
      />
    </>
  );
}

const RaveScene3D = React.memo(function RaveScene3D(props: RaveSceneProps) {
  // Cap DPR tightly at 1.25 so zooming in (200%+ browser zoom) never explodes WebGL pixel fill-rate
  const dpr: [number, number] = [1, 1.25];

  return (
    <Canvas
      dpr={dpr}
      frameloop={props.isVisible ? "always" : "never"}
      camera={{ position: [0, 0, 5.4], fov: 50, near: 0.1, far: 80 }}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (e: Event) => {
          e.preventDefault();
          props.onContextLost?.();
        };
        canvas.addEventListener("webglcontextlost", handleLost, false);
      }}
      className="h-full w-full"
    >
      <SceneContents {...props} />
    </Canvas>
  );
});

export default RaveScene3D;
