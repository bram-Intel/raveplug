"use client";

import React from "react";
import { PerformanceProvider } from "@/hooks/useDeviceCapabilities";

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PerformanceProvider>{children}</PerformanceProvider>;
}
