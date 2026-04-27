import type { ReactNode } from "react";

type Props = {
  label: string;
  homeAction: ReactNode;
  awayAction: ReactNode;
};

export default function DesktopPpRow({
  label,
  homeAction,
  awayAction,
}: Props) {
  return (
    <div className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-[22px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.03)_100%)] px-4 py-3 shadow-[0_10px_24px_rgba(0,0,0,0.18)]">
      <div className="min-w-0">
        <div className="truncate text-base font-semibold text-white">{label}</div>
        <div className="text-sm text-[#dbe8ff]/45">0.00</div>
      </div>
      {homeAction ?? <div className="h-12 min-w-[76px]" />}
      {awayAction ?? <div className="h-12 min-w-[76px]" />}
    </div>
  );
}