type PeriodRow = {
  period: number;
  xg: number;
  shots: number;
  goals: number;
};

type Props = {
  periodBreakdown: PeriodRow[];
};

export default function AnalysisPeriodBreakdown({
  periodBreakdown,
}: Props) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-3 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
  <div className="absolute inset-x-0 top-0 h-1 bg-amber-300/90 shadow-[0_0_18px_rgba(252,211,77,0.8)]" />
      <h2 className="text-lg font-semibold text-white">Per period</h2>

      <div className="mt-4 overflow-hidden rounded-[24px] border border-white/10 bg-black/15">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[#dbe8ff]/45">
              <th className="px-3 py-3 font-medium">Period</th>
              <th className="px-3 py-3 font-medium">xG</th>
              <th className="px-3 py-3 font-medium">Skott</th>
              <th className="px-3 py-3 font-medium">Mål</th>
            </tr>
          </thead>

          <tbody>
            {periodBreakdown.map((row) => (
              <tr
                key={row.period}
                className="border-b border-white/5 text-white/85"
              >
                <td className="px-3 py-3">
                  {row.period === 4 ? "ÖT" : `P${row.period}`}
                </td>
                <td className="px-3 py-3">{row.xg.toFixed(2)}</td>
                <td className="px-3 py-3">{row.shots}</td>
                <td className="px-3 py-3">{row.goals}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}