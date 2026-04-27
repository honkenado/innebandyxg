import Link from "next/link";
import MiniScoreCard from "@/app/matches/[id]/live/components/MiniScoreCard";
import LiveDesktopSituationList from "@/app/matches/[id]/live/components/LiveDesktopSituationList";
import DesktopShotDetailsPanel from "@/app/matches/[id]/live/components/DesktopShotDetailsPanel";
import DesktopShotMapPanel from "@/app/matches/[id]/live/components/DesktopShotMapPanel";
import type { DesktopLiveViewProps } from "@/features/matches/types/live-view.types";
import type {
  CompactSituationType,
  DesktopShotDraft,
  Player,
  SituationEventRow,
  SituationTypeRow,
  TransitionChoiceState,
} from "@/app/matches/[id]/live/lib/live-types";
import type { RefObject } from "react";



export default function DesktopLiveView({
  matchId,
  teamName,
  awayName,
  homeXg,
  awayXg,
  homeState,
  awayState,
  period,
  setPeriod,
  strengthUpdating,
  setEvenStrength,
  setIsEventLogOpen,
  resolveFourOnFour,
  deleteLatestEvent,
  eventsCount,
  deletingLatest,
  homeBaseTypes,
  awayBaseTypes,
  addSituation,
  savingKey,
  startShotOnlyFlow,
  players,
  activeFormationPlayerIds,
  transitionChoice,
  desktopDraft,
  getCurrentStrengthState,
  setTransitionChoice,
  openShotFlowFromTransition,
  setDesktopGoalDraftFromTransition,
  setDesktopDraft,
  zoneRef,
  latest,
  situationTypes,
  savingDesktopShot,
  handleDesktopZoneClick,
  clearTransientUi,
  saveDesktopShot,
  truncateTeam,
  livePanelClass,
  labelTextClass,
  activateFourOnFour,
}: DesktopLiveViewProps) {
  return (
    <div className="hidden lg:block">
      <div className="mx-auto h-[calc(100vh-96px)] max-w-[1540px] px-5 py-3">
        <div className="flex h-full flex-col gap-3">
          <section className={`${livePanelClass} overflow-hidden`}>
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="flex min-w-0 items-center gap-4">
                <Link
                  href={`/matches/${matchId}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-[#dbe8ff]/72 transition hover:border-cyan-300/30 hover:bg-cyan-400/10 hover:text-white"
                >
                  <span>←</span>
                  <span>Tillbaka</span>
                </Link>

                <div className="min-w-0">
                  <p className={labelTextClass}>Live matchcenter</p>
                  <h1 className="mt-0.5 truncate text-2xl font-semibold tracking-tight text-white">
                    {teamName} vs {awayName}
                  </h1>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="mt-3 grid grid-cols-2 gap-2">
  <div className="grid grid-cols-2 gap-2">
  <MiniScoreCard
    label={teamName}
    value={homeXg}
    accent="home"
    state={homeState}
  />
  <MiniScoreCard
    label={awayName}
    value={awayXg}
    accent="away"
    state={awayState}
  />
</div>
</div>

                <div className="ml-2 flex items-center gap-2 rounded-[22px] border border-white/10 bg-black/20 px-2 py-2">
                  {[1, 2, 3, 4].map((p) => {
                    const active = period === p;

                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPeriod(p)}
                        className={`inline-flex min-h-[42px] items-center justify-center rounded-2xl px-4 py-2 text-xs font-semibold transition ${
                          active
                            ? "border border-cyan-300/40 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] text-[#04111d] shadow-[0_0_28px_rgba(0,194,255,0.24)]"
                            : "border border-transparent bg-transparent text-[#dbe8ff]/76 hover:border-white/10 hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        {p === 4 ? "ÖT" : `P${p}`}
                      </button>
                    );
                  })}
                </div>
{homeState === "four_on_four" && awayState === "four_on_four" && (
  <div className="flex items-center gap-2">
    <button
      type="button"
      onClick={() => resolveFourOnFour("home")}
      disabled={strengthUpdating}
      className="inline-flex min-h-[40px] items-center justify-center rounded-2xl border border-lime-300/20 bg-lime-400/10 px-3 py-2 text-xs font-semibold text-lime-100 transition hover:border-lime-300/35 hover:bg-lime-400/15 disabled:opacity-60"
    >
      Vårt lag PP
    </button>

    <button
      type="button"
      onClick={() => resolveFourOnFour("away")}
      disabled={strengthUpdating}
      className="inline-flex min-h-[40px] items-center justify-center rounded-2xl border border-orange-300/20 bg-orange-400/10 px-3 py-2 text-xs font-semibold text-orange-100 transition hover:border-orange-300/35 hover:bg-orange-400/15 disabled:opacity-60"
    >
      Motståndare PP
    </button>
  </div>
)}
                {(homeState === "power_play" || awayState === "power_play") && (
  <>
    <button
      type="button"
      onClick={activateFourOnFour}
      disabled={strengthUpdating}
      className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-yellow-300/20 bg-yellow-400/10 px-4 py-2 text-xs font-semibold text-yellow-100 transition hover:border-yellow-300/35 hover:bg-yellow-400/15 disabled:opacity-60"
    >
      4v4
    </button>

    <button
      type="button"
      onClick={setEvenStrength}
      disabled={strengthUpdating}
      className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-lime-300/20 bg-lime-400/10 px-4 py-2 text-xs font-semibold text-lime-100 transition hover:border-lime-300/35 hover:bg-lime-400/15 disabled:opacity-60"
    >
      {strengthUpdating ? "Återställer..." : "Avsluta PP"}
    </button>
  </>
)}

                <Link
                  href={`/matches/${matchId}/analysis`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300/35 hover:bg-cyan-400/15"
                >
                  Analys
                </Link>

                <button
                  onClick={() => setIsEventLogOpen(true)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-[#dbe8ff]/84 transition hover:border-cyan-300/30 hover:bg-cyan-400/10 hover:text-white"
                >
                  Visa loggar
                </button>

                <button
                  onClick={deleteLatestEvent}
                  disabled={eventsCount === 0 || deletingLatest}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-2xl border border-red-400/25 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-100 transition hover:border-red-300/35 hover:bg-red-500/15 disabled:opacity-50"
                >
                  {deletingLatest ? "Ångrar..." : "Ångra senaste"}
                </button>
              </div>
            </div>
          </section>

          <div className="grid min-h-0 flex-1 grid-cols-[330px_350px_minmax(0,1fr)] gap-3">
            <section className={`${livePanelClass} min-h-0 overflow-hidden`}>
              <div className="grid grid-cols-[1fr_auto_auto] gap-2 border-b border-white/10 bg-black/20 px-3 py-2.5">
                <div className={labelTextClass}>Situationer</div>
                <div className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-lime-200/85">
                  {truncateTeam(teamName)}
                </div>
                <div className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-200/85">
                  {truncateTeam(awayName)}
                </div>
              </div>

              <div className="grid gap-2 p-3">
                <LiveDesktopSituationList
                  homeState={homeState}
                  awayState={awayState}
                  homeTypes={homeBaseTypes}
                  awayTypes={awayBaseTypes}
                  addSituation={addSituation}
                  savingKey={savingKey}
                  startShotOnlyFlow={startShotOnlyFlow}
                />
              </div>
            </section>

            <DesktopShotDetailsPanel
              awayName={awayName}
              teamName={teamName}
              players={players}
              activeFormationPlayerIds={activeFormationPlayerIds}
              transitionChoice={transitionChoice}
              desktopDraft={desktopDraft}
              getCurrentStrengthState={getCurrentStrengthState}
              onCloseTransitionChoice={() => setTransitionChoice(null)}
              onOpenShotFromTransition={() =>
                transitionChoice && openShotFlowFromTransition(transitionChoice)
              }
              onDirectGoalFromTransition={() =>
                transitionChoice &&
                setDesktopGoalDraftFromTransition(transitionChoice)
              }
              onSetDesktopDraft={setDesktopDraft}
            />

            <DesktopShotMapPanel
              zoneRef={zoneRef}
              desktopDraft={desktopDraft}
              latest={latest}
              awayName={awayName}
              teamName={teamName}
              situationTypes={situationTypes}
              savingDesktopShot={savingDesktopShot}
              getCurrentStrengthState={getCurrentStrengthState}
              onZoneClick={handleDesktopZoneClick}
              onCancel={clearTransientUi}
              onSave={saveDesktopShot}
            />
          </div>
        </div>
      </div>
    </div>
  );
}