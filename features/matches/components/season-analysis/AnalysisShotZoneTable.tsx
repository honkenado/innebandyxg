type ShotZone = "A" | "B" | "C" | "D";

type Props = {
  shots: {
    shot_zone: ShotZone | null;
    shot_result: string | null;
  }[];
};

export default function AnalysisShotZoneTable({ shots }: Props) {
  const zones = ["A", "B", "C", "D"] as const;

  const rows = zones.map((zone) => {
    const zoneShots = shots.filter((shot) => shot.shot_zone === zone);

    return {
      zone,
      total: zoneShots.length,
      onTarget: zoneShots.filter(
        (s) => s.shot_result === "goal" || s.shot_result === "saved"
      ).length,
      goals: zoneShots.filter((s) => s.shot_result === "goal").length,
      blocked: zoneShots.filter((s) => s.shot_result === "blocked").length,
      missed: zoneShots.filter((s) => s.shot_result === "missed").length,
    };
  });

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-5">
  <div className="absolute inset-x-0 top-0 h-1 bg-sky-300/90 shadow-[0_0_18px_rgba(125,211,252,0.8)]" />
      <h2 className="text-lg font-semibold text-white">Avslut per zon</h2>

      <p className="mt-1 text-sm text-[#dbe8ff]/50">
        Fördelning av skott i A/B/C/D-zoner
      </p>

      <div className="mt-4 overflow-x-auto rounded-[24px] border border-white/10">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[#dbe8ff]/45">
              <th className="px-4 py-3">Zon</th>
              <th className="px-4 py-3">Skott</th>
              <th className="px-4 py-3">På mål</th>
              <th className="px-4 py-3">Mål</th>
              <th className="px-4 py-3">Block</th>
              <th className="px-4 py-3">Utanför</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.zone}
                className="border-b border-white/5 last:border-0"
              >
                <td className="px-4 py-3 font-semibold text-white">
                  {row.zone}
                </td>
                <td className="px-4 py-3">{row.total}</td>
                <td className="px-4 py-3">{row.onTarget}</td>
                <td className="px-4 py-3">{row.goals}</td>
                <td className="px-4 py-3">{row.blocked}</td>
                <td className="px-4 py-3">{row.missed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}