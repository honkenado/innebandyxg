import { formatLiveFormationMeta } from "@/features/matches/lib/live-formatters";
import {
  getLiveFormationMode,
  shouldShowFormationForMode,
} from "@/features/matches/lib/live-formations";

type LiveMatchFormation = {
  id: string;
  label: string | null;
  is_active: boolean;
  formation_id: string | null;
  formation_name: string | null;
  formation_type: string | null;
  strength_state: string | null;
};

type Props = {
  formations: LiveMatchFormation[];
  homeState: string;
  awayState: string;
  updatingFormationId: string | null;
  onSetActive: (id: string) => void;
};

export default function LiveActiveFormationBar({
  formations,
  homeState,
  awayState,
  updatingFormationId,
  onSetActive,
}: Props) {
  if (formations.length === 0) {
    return null;
  }

  const formationMode = getLiveFormationMode(homeState, awayState);

  const visibleFormations = formations.filter((formation) =>
    shouldShowFormationForMode(formation, formationMode)
  );

  const activeFormation = visibleFormations.find(
    (formation) => formation.is_active
  );

  if (visibleFormations.length === 0) {
    return null;
  }

  return (
    <div className="relative z-10 mx-auto w-full max-w-[1540px] px-5 pt-3 lg:px-6 lg:pt-4">
      <section className="rounded-[22px] border border-white/10 bg-white/[0.045] p-3 shadow-[0_10px_34px_rgba(0,0,0,0.22)] backdrop-blur-xl">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#dbe8ff]/45">
              Aktiv femma
            </p>

            <p className="mt-0.5 truncate text-xs text-[#dbe8ff]/65 sm:text-sm">
              {activeFormation
                ? activeFormation.label ||
                  activeFormation.formation_name ||
                  "Formation vald"
                : "Ingen aktiv formation vald"}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 overflow-hidden sm:flex sm:flex-wrap sm:justify-end">
            {visibleFormations.map((formation) => {
              const label =
                formation.label || formation.formation_name || "Formation";

              return (
                <button
                  key={formation.id}
                  type="button"
                  onClick={() => onSetActive(formation.id)}
                  disabled={updatingFormationId === formation.id}
                  className={`min-w-0 rounded-2xl border px-3 py-2 text-left transition disabled:opacity-60 sm:w-[128px] sm:shrink-0 ${
                    formation.is_active
                      ? "border-cyan-300/70 bg-cyan-300/20 text-white shadow-[0_0_20px_rgba(34,211,238,0.16)]"
                      : "border-white/10 bg-white/[0.04] text-white/80 hover:border-cyan-300/40 hover:bg-cyan-300/10"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="truncate text-xs font-semibold">
                      {label}
                    </span>

                    {formation.is_active && (
                      <span className="hidden rounded-full bg-emerald-400/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-emerald-100 sm:inline">
                        Aktiv
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 truncate text-[10px] text-[#dbe8ff]/45">
                    {formatLiveFormationMeta(
                      formation.formation_type,
                      formation.strength_state
                    )}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}