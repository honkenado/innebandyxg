import { getShotZone } from "@/features/matches/lib/shot-zones";

type ShotRow = {
  id: string;
  x: number | null;
  y: number | null;
  shot_result: string;
  shot_type: string | null;
};

type Props = {
  shots: ShotRow[];
};

export default function AnalysisShotMap({ shots }: Props) {
  return (
    <>
      <ShotMap shots={shots} />

      <div className="mt-4 flex flex-wrap gap-3 text-xs text-[#dbe8ff]/65">
        <LegendDot tone="goal" label="Mål" />
        <LegendDot tone="saved" label="Räddning" />
        <LegendDot tone="missed" label="Utanför" />
        <LegendDot tone="blocked" label="Blockat" />
      </div>
    </>
  );
}

function LegendDot({
  tone,
  label,
}: {
  tone: "goal" | "saved" | "missed" | "blocked";
  label: string;
}) {
  const className = getShotDotClassName(tone);

  return (
    <div className="flex items-center gap-2">
      <span
        className={`h-3 w-3 rounded-full border border-black/20 shadow-sm ${className}`}
      />
      <span>{label}</span>
    </div>
  );
}

function ShotMap({ shots }: { shots: ShotRow[] }) {
  return (
    <div className="relative aspect-[1/1.08] overflow-hidden rounded-[2rem] border border-cyan-300/30 bg-[#78A7D1] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_24px_50px_rgba(0,0,0,0.22)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_40%)]" />

      <div className="pointer-events-none absolute left-0 top-[20%] h-[58%] w-[22%] rounded-r-[38%] border-r border-y border-white/20 bg-yellow-400/28" />
      <div className="pointer-events-none absolute right-0 top-[20%] h-[58%] w-[22%] rounded-l-[38%] border-l border-y border-white/20 bg-yellow-400/28" />

      <div className="pointer-events-none absolute left-[24%] top-[16%] h-[54%] w-[52%] rounded-b-[38%] rounded-t-[18%] border border-white/20 bg-orange-500/28" />
      <div className="pointer-events-none absolute left-[30%] top-[16%] h-[34%] w-[40%] rounded-b-[34%] rounded-t-[16%] border border-white/20 bg-red-500/32" />

      <div className="absolute left-1/2 top-[14%] h-[22%] w-[30%] -translate-x-1/2 border-2 border-white/80 bg-[#0B67A4]" />
      <div className="absolute left-1/2 top-[17.5%] h-[5.5%] w-[14%] -translate-x-1/2 border-2 border-white/80 bg-[#9BBBE0]" />
      <div className="absolute left-[8%] top-[15%] text-3xl text-white/90">+</div>
      <div className="absolute right-[8%] top-[15%] text-3xl text-white/90">+</div>

      {shots
        .filter((shot) => shot.x !== null && shot.y !== null)
        .map((shot) => (
          <div
            key={shot.id}
            className={`absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/30 shadow-[0_4px_10px_rgba(0,0,0,0.24)] ${getShotDotClassName(
              shot.shot_result
            )}`}
            style={{
              left: `${shot.x}%`,
              top: `${shot.y}%`,
            }}
            title={`${shot.shot_result} • ${
              shot.shot_type ?? "okänd skottyp"
            } • ${getShotZone(shot.x!, shot.y!)}`}
          />
        ))}

      <div className="pointer-events-none absolute left-1/2 top-[29%] -translate-x-1/2 text-[42px] font-extrabold text-white/92">
        A
      </div>
      <div className="pointer-events-none absolute left-1/2 top-[57%] -translate-x-1/2 text-[38px] font-extrabold text-white/88">
        B
      </div>
      <div className="pointer-events-none absolute left-[15%] top-[48%] -translate-x-1/2 text-[34px] font-extrabold text-white/88">
        C
      </div>
      <div className="pointer-events-none absolute right-[15%] top-[48%] translate-x-1/2 text-[34px] font-extrabold text-white/88">
        C
      </div>
      <div className="pointer-events-none absolute left-1/2 bottom-[12%] -translate-x-1/2 text-[36px] font-extrabold text-white/80">
        D
      </div>
    </div>
  );
}

function getShotDotClassName(result: string) {
  switch (result) {
    case "goal":
      return "bg-lime-300";
    case "saved":
      return "bg-white";
    case "missed":
      return "bg-yellow-300";
    case "blocked":
      return "bg-orange-400";
    default:
      return "bg-white/70";
  }
}