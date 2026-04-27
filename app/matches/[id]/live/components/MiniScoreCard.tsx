import { formatStrengthState } from "@/features/matches/lib/strength-state";
import type { LiveStrengthState } from "@/features/matches/types/live-view.types";

type Props = {
  label: string;
  value: number;
  accent: "home" | "away";
  state: LiveStrengthState;
};



export default function MiniScoreCard({
  label,
  value,
  accent,
  state,
}: Props) {
  const accentClass =
    accent === "home"
      ? "border-lime-300/20 bg-[linear-gradient(180deg,rgba(183,255,0,0.14)_0%,rgba(183,255,0,0.08)_100%)] shadow-[0_0_28px_rgba(183,255,0,0.08)]"
      : "border-orange-300/20 bg-[linear-gradient(180deg,rgba(255,122,0,0.14)_0%,rgba(255,122,0,0.08)_100%)] shadow-[0_0_28px_rgba(255,122,0,0.08)]";

  const stateClass =
    state === "power_play"
      ? "border-cyan-300/20 bg-cyan-400/10 text-cyan-100"
      : state === "box_play"
        ? "border-orange-300/20 bg-orange-400/10 text-orange-100"
        : "border-white/10 bg-black/20 text-white/80";

  return (
    <div className={`rounded-[22px] border p-3 ${accentClass}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs text-[#f8fbff]/62">{label}</p>
        <span
          className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] ${stateClass}`}
        >
          {formatStrengthState(state)}
        </span>
      </div>
      <p className="mt-2 text-3xl font-bold leading-none tracking-tight text-white">
        {value.toFixed(2)}
      </p>
    </div>
  );
}