"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type PerformanceTier = "high" | "medium" | "lite";

export interface DeviceCapabilities {
  tier: PerformanceTier;
  supportsWebGL: boolean;
  prefersReducedMotion: boolean;
  saveData: boolean;
  isTouch: boolean;
  ready: boolean;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_lose_context");
    ext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function computeDeviceCapabilities(): Omit<DeviceCapabilities, "ready"> {
  if (typeof window === "undefined") {
    return {
      tier: "medium",
      supportsWebGL: true,
      prefersReducedMotion: false,
      saveData: false,
      isTouch: false,
    };
  }

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isTouch =
    window.matchMedia("(pointer: coarse)").matches ||
    navigator.maxTouchPoints > 0;

  const conn = (navigator as Navigator & { connection?: NetworkInformationLike })
    .connection;
  const saveData = Boolean(conn?.saveData);
  const slowNet =
    conn?.effectiveType === "slow-2g" || conn?.effectiveType === "2g";

  const supportsWebGL = detectWebGLSupport();

  // Only drop to lite if WebGL itself is unavailable or user requested reduced motion
  if (!supportsWebGL || prefersReducedMotion) {
    return {
      tier: "lite",
      supportsWebGL,
      prefersReducedMotion,
      saveData: saveData || slowNet,
      isTouch,
    };
  }

  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4;
  const isSmallScreen = window.innerWidth < 768;

  if (isSmallScreen || cores <= 4 || mem <= 4 || saveData || slowNet) {
    return {
      tier: "medium",
      supportsWebGL,
      prefersReducedMotion,
      saveData: saveData || slowNet,
      isTouch,
    };
  }

  return {
    tier: "high",
    supportsWebGL,
    prefersReducedMotion,
    saveData,
    isTouch,
  };
}

const DeviceCapabilitiesContext = createContext<DeviceCapabilities>({
  tier: "medium",
  supportsWebGL: true,
  prefersReducedMotion: false,
  saveData: false,
  isTouch: false,
  ready: false,
});

export function PerformanceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [caps, setCaps] = useState<Omit<DeviceCapabilities, "ready">>({
    tier: "medium",
    supportsWebGL: true,
    prefersReducedMotion: false,
    saveData: false,
    isTouch: false,
  });

  useEffect(() => {
    setCaps(computeDeviceCapabilities());
    setReady(true);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => setCaps(computeDeviceCapabilities());
    mediaQuery.addEventListener("change", handleMotionChange);
    return () => mediaQuery.removeEventListener("change", handleMotionChange);
  }, []);

  const value = useMemo<DeviceCapabilities>(
    () => ({
      ...caps,
      ready,
    }),
    [caps, ready]
  );

  return React.createElement(
    DeviceCapabilitiesContext.Provider,
    { value },
    children
  );
}

export function useDeviceCapabilities(): DeviceCapabilities {
  return useContext(DeviceCapabilitiesContext);
}
