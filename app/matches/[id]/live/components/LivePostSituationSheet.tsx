type Props = {
  isOpen: boolean;
  awayName: string;
  teamName: string;
  postSituation: {
    situationId: string | null;
    teamSide: "home" | "away";
    situationLabel: string;
    xgValue: number;
    shotOnly?: boolean;
    resultPreset?: "goal";
  } | null;
  onClose: () => void;
  onLogShot: () => void;
  onLogDirectGoal: () => void;
};

export default function LivePostSituationSheet({
  isOpen,
  awayName,
  teamName,
  postSituation,
  onClose,
  onLogShot,
  onLogDirectGoal,
}: Props) {
  if (!isOpen || !postSituation) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[linear-gradient(180deg,rgba(11,24,48,0.98)_0%,rgba(7,17,31,0.98)_100%)] p-4 shadow-2xl backdrop-blur-xl lg:hidden">
      <div className="mx-auto max-w-md">
        <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dbe8ff]/42">
            {postSituation.shotOnly ? "Avslutsläge" : "Situation loggad"}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-white">
            {postSituation.teamSide === "away" ? awayName : teamName} –{" "}
            {postSituation.situationLabel}
          </h3>

          {!postSituation.shotOnly && (
            <p className="mt-1 text-sm text-[#dbe8ff]/62">
              xG{" "}
              <span className="font-semibold text-cyan-100">
                +{postSituation.xgValue.toFixed(2)}
              </span>
            </p>
          )}

          <div className="mt-4 grid gap-2">
            <button
              onClick={onClose}
              className="rounded-[22px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              {postSituation.shotOnly ? "Avbryt" : "Inget avslut"}
            </button>

            <button
              onClick={onLogShot}
              className="rounded-[22px] border border-cyan-300/35 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] px-4 py-3 text-sm font-semibold text-[#04111d] shadow-[0_0_28px_rgba(0,194,255,0.24)] transition hover:brightness-105"
            >
              Logga skott
            </button>

            <button
              onClick={onLogDirectGoal}
              className="rounded-[22px] border border-lime-300/35 bg-[linear-gradient(180deg,rgba(210,255,86,1)_0%,rgba(183,255,0,1)_100%)] px-4 py-3 text-sm font-semibold text-[#101900] shadow-[0_0_28px_rgba(183,255,0,0.2)] transition hover:brightness-105"
            >
              Logga mål direkt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}