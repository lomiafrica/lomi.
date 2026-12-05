"use client";

import { GrainGradient } from "@paper-design/shaders-react";
import type { ReactNode } from "react";

function AuthLeftPanel() {
  const panel = "corners" as const;
  return (
    <div className="relative ml-[6px] hidden h-[calc(100%-1rem)] w-[calc(100%-11px)] flex-col overflow-hidden rounded-sm bg-background p-10 text-white lg:flex">
      <GrainGradient
        className="absolute inset-0"
        colors={[
          "#56A5F9",
          "#4A9EF8",
          "#3B82F6",
          "#60A5FA",
          "#7DD3FC",
          "#93C5FD",
          "#DBEAFE00",
        ]}
        colorBack="#00000000"
        softness={0.8}
        intensity={0.9}
        noise={0.4}
        {...{ ["shape"]: panel }}
        speed={0.4}
        minPixelRatio={0.8}
        maxPixelCount={1920 * 1080}
      />
      <div className="pointer-events-none absolute inset-0 z-10 bg-black/20" />
    </div>
  );
}

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container relative grid min-h-dvh flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0">
      <AuthLeftPanel />
      <div className="lg:p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[480px] lg:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
