type Props = {
  summary: {
    xg: number;
    goals: number;
  };
};

export default function ResultsVsPerformance({ summary }: Props) {
  const diff = summary.goals - summary.xg;

  let label = "Rimlig utdelning";
  let badgeClass = "border-white/10 bg-white/[0.04] text-white/70";

  if (diff >= 1) {
    label = "Överpresterar";
    badgeClass = "border-emerald-300/20 bg-emerald-400/10 text-emerald-100";
  }

  if (diff <= -1) {
    label = "Underpresterar";
    badgeClass = "border-red-300/20 bg-red-400/10 text-red-100";
  }

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-5">
  <div className="absolute inset-x-0 top-0 h-1 bg-rose-300/90 shadow-[0_0_18px_rgba(253,164,175,0.8)]" /> 
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Resultat vs prestation
          </h2>

          <p className="mt-1 text-sm text-[#dbe8ff]/50">
            Jämför faktiska mål med skapad xG.
          </p>
        </div>

        <span
          className={`inline-flex rounded-full border px-4 py-2 text-sm font-semibold ${badgeClass}`}
        >
          {label}
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <MiniStat label="Totala mål" value={String(summary.goals)} />
        <MiniStat label="Total xG" value={summary.xg.toFixed(2)} />
        <MiniStat label="Skillnad" value={diff.toFixed(2)} />
      </div>

      <div className="mt-5 rounded-[22px] border border-white/10 bg-white/[0.04] p-3">
        <p className="text-sm text-[#dbe8ff]/70">
          {diff >= 1 &&
            "Ni gör fler mål än väntat utifrån chanserna. Stark effektivitet just nu."}

          {diff <= -1 &&
            "Ni skapar chanser men får inte full utdelning. Avslut eller målvakt emot kan vara faktor."}

          {diff > -1 &&
            diff < 1 &&
            "Målproduktionen ligger nära förväntad nivå utifrån chanserna."}
        </p>
      </div>
    </section>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/15 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-white/40">
        {label}
      </p>
      <p className="mt-1 font-semibold text-white">{value}</p>
    </div>
  );
}