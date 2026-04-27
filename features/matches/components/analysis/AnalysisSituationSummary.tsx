type SituationSummaryRow = {
  key: string;
  label: string;
  events: number;
  shots: number;
  goals: number;
  xg: number;
  xgPerEvent: number;
  xgPerShot: number;
  shotShare: number;
};

type Props = {
  situationSummary: SituationSummaryRow[];
};

export default function AnalysisSituationSummary({
  situationSummary,
}: Props) {
  return (
    <section className="relative h-full flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-3 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl md:p-4">
      <div className="absolute inset-x-0 top-0 h-1 bg-violet-300/90 shadow-[0_0_18px_rgba(196,181,253,0.8)]" />
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Situationsanalys
          </h2>
          <p className="text-sm text-[#dbe8ff]/50">
            xG, skott och mål per situation
          </p>
        </div>
      </div>

      {situationSummary.length === 0 ? (
        <p className="mt-4 text-sm text-[#dbe8ff]/55">
          Ingen data för valda filter ännu.
        </p>
      ) : (
        <div className="mt-3 flex-1 overflow-hidden rounded-[22px] border border-white/10">
  <table className="w-full table-fixed text-[11px] md:text-xs">
            <thead>
  <tr className="border-b border-white/10 text-left text-[#dbe8ff]/45">
    <th className="w-[26%] px-2 py-2 font-medium">Situation</th>
    <th className="px-2 py-2 font-medium">Ev</th>
    <th className="px-2 py-2 font-medium">Sk</th>
    <th className="px-2 py-2 font-medium">M</th>
    <th className="px-2 py-2 font-medium">xG</th>
    <th className="px-2 py-2 font-medium">xG/Ev</th>
    <th className="px-2 py-2 font-medium">xG/Sk</th>
    <th className="px-2 py-2 font-medium">Andel</th>
  </tr>
</thead>

            <tbody>
              {situationSummary.map((row) => (
                <tr
                  key={row.key}
                  className="border-b border-white/5 text-white/85"
                >
                  <td className="px-2 py-2 font-medium">{row.label}</td>
                  <td className="px-2 py-2">{row.events}</td>
                  <td className="px-2 py-2">{row.shots}</td>
                  <td className="px-2 py-2">{row.goals}</td>
                  <td className="px-2 py-2">{row.xg.toFixed(2)}</td>
                  <td className="px-2 py-2">{row.xgPerEvent.toFixed(2)}</td>
                  <td className="px-2 py-2">{row.xgPerShot.toFixed(2)}</td>
                  <td className="px-2 py-2">{row.shotShare.toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}