import type { ReactNode } from "react";

type Props = {
  label: string;
  xg: number;
  homeButton: ReactNode;
  awayButton: ReactNode;
};

export default function MobileSituationRow({
  label,
  xg,
  homeButton,
  awayButton,
}: Props) {
  return (
    <div className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-[22px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.03)_100%)] px-3 py-2.5 shadow-[0_10px_24px_rgba(0,0,0,0.16)]">
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-white">{label}</div>
        <div className="text-xs text-[#dbe8ff]/45">{Number(xg).toFixed(2)}</div>
      </div>
      {homeButton ?? <div className="h-11 min-w-[72px]" />}
      {awayButton ?? <div className="h-11 min-w-[72px]" />}
    </div>
  );
}