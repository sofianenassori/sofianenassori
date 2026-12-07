import { useMemo } from "react";
import type { LiveStatus } from "../hooks/useSosoLive";

interface AcousticWaveProps {
  status: LiveStatus;
  level: number;
}

const BAR_WEIGHTS = [
  0.22, 0.34, 0.52, 0.44, 0.72, 0.88, 0.64, 0.96, 1.0, 0.86, 0.94, 0.68, 0.82,
  0.56, 0.74, 0.46, 0.62, 0.38, 0.48, 0.28, 0.36, 0.22,
];

export function AcousticWave({ status, level }: AcousticWaveProps) {
  const isActive = status === "listening" || status === "speaking";
  const isSpeaking = status === "speaking";

  const bars = useMemo(() => {
    const normalized = Math.min(1, Math.max(0.06, level * 2.1));
    return BAR_WEIGHTS.map((weight, index) => {
      if (status === "idle" || status === "error") {
        return 4;
      }
      if (status === "connecting") {
        return 6 + (index % 3) * 3;
      }
      const wave = isActive ? normalized * weight : 0.12;
      return Math.round(5 + wave * 34);
    });
  }, [isActive, level, status]);

  return (
    <div
      className="flex h-12 items-center justify-center gap-[5px]"
      aria-hidden="true"
    >
      {bars.map((height, idx) => (
        <span
          key={idx}
          className={`w-[2px] rounded-full transition-[height,background-color] duration-100 ease-out ${
            isSpeaking
              ? "bg-[#1D4ED8]"
              : status === "listening"
                ? "bg-[#141414]"
                : "bg-zinc-300"
          }`}
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
}
