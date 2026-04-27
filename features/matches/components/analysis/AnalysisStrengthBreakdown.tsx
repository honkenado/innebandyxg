import { formatAnalysisStrength } from "@/features/matches/lib/analysis-derived";

type StrengthRow = {
  strength: string;
  xg: number;
  shots: number;
  goals: number;
};

type Props = {
  strengthBreakdown: StrengthRow[];
};

export default function AnalysisStrengthBreakdown({
  strengthBreakdown,
}: Props) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-3 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
  <div className="absolute inset-x-0 top-0 h-1 bg-indigo-300/90 shadow-[0_0_18px_rgba(165,180,252,0.8)]" />
      <h2 className="text-lg font-semibold text-white">Per spelstyrka</h2>

      <div className="mt-4 overflow-hidden rounded-[24px] border border-white/10 bg-black/15">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[#dbe8ff]/45">
              <th className="px-3 py-3 font-medium">Styrka</th>
              <th className="px-3 py-3 font-medium">xG</th>
              <th className="px-3 py-3 font-medium">Skott</th>
              <th className="px-3 py-3 font-medium">Mål</th>
            </tr>
          </thead>

          <tbody>
            {strengthBreakdown.map((row) => (
              <tr
                key={row.strength}
                className="border-b border-white/5 text-white/85"
              >
                <td className="px-3 py-3">
                  {formatAnalysisStrength(row.strength)}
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