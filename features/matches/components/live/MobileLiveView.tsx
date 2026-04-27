import Link from "next/link";
import type { MobileLiveViewProps } from "@/features/matches/types/live-view.types";
import LiveMobileSituationList from "@/app/matches/[id]/live/components/LiveMobileSituationList";
import type {
  CompactSituationType,
  SituationEventRow,
  SituationTypeRow,
} from "@/app/matches/[id]/live/lib/live-types";



export default function MobileLiveView({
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
  activateFourOnFour,
  setEvenStrength,
  setIsEventLogOpen,
  resolveFourOnFour,
  deleteLatestEvent,
  eventsCount,
  deletingLatest,
  latest,
  situationTypes,
  homeBaseTypes,
  awayBaseTypes,
  addSituation,
  savingKey,
  startShotOnlyFlow,
  truncateTeam,
  shortenLabel,
  getSituationLabel,
  livePanelClass,
  liveSoftPanelClass,
  labelTextClass,
  mutedTextClass,
  errorMessage,
}: MobileLiveViewProps) {
  return (
    <div className="relative mx-auto flex max-w-md flex-col gap-2 px-3 py-2 pb-24 lg:hidden">
      <section className={`${livePanelClass} overflow-hidden`}>
        <div className="border-b border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={`/matches/${matchId}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#dbe8ff]/72 transition hover:border-cyan-300/30 hover:bg-cyan-400/10 hover:text-white"
            >
              <span>←</span>
              <span>Tillbaka</span>
            </Link>

            <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
              Live
            </div>
          </div>
        </div>

        <div className="px-3 pb-3 pt-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className={labelTextClass}>Matchcenter</p>
              <h1 className="mt-0.5 truncate text-lg font-semibold tracking-tight text-white">
                {teamName} vs {awayName}
              </h1>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 px-3 py-2 text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#dbe8ff]/42">
                Period
              </p>
              <p className="mt-1 text-sm font-semibold text-white">
                {period === 4 ? "Övertid" : `P${period}`}
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
  <div className="rounded-[18px] border border-lime-300/20 bg-lime-400/10 px-3 py-2">
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-[11px] text-white/70">{teamName}</span>
      <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[10px] font-semibold text-white/75">
        {homeState === "power_play" ? "PP" : "5v5"}
      </span>
    </div>

    <p className="mt-1 text-2xl font-semibold leading-none text-white">
      {homeXg.toFixed(2)}
    </p>
  </div>

  <div className="rounded-[18px] border border-orange-300/20 bg-orange-400/10 px-3 py-2">
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-[11px] text-white/70">{awayName}</span>
      <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[10px] font-semibold text-white/75">
        {awayState === "power_play" ? "PP" : "5v5"}
      </span>
    </div>

    <p className="mt-1 text-2xl font-semibold leading-none text-white">
      {awayXg.toFixed(2)}
    </p>
  </div>
</div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {[1, 2, 3, 4].map((p) => {
              const active = period === p;

              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`inline-flex min-h-[36px] items-center justify-center rounded-2xl border px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-cyan-300/40 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] text-[#04111d] shadow-[0_0_28px_rgba(0,194,255,0.24)]"
                      : "border-white/10 bg-white/[0.04] text-[#dbe8ff]/78 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {p === 4 ? "ÖT" : `P${p}`}
                </button>
              );
            })}
{homeState === "four_on_four" && awayState === "four_on_four" && (
  <div className="grid w-full grid-cols-2 gap-1.5">
    <button
      type="button"
      onClick={() => resolveFourOnFour("home")}
      disabled={strengthUpdating}
      className="inline-flex min-h-[36px] items-center justify-center rounded-2xl border border-lime-300/20 bg-lime-400/10 px-3 py-2 text-xs font-semibold text-lime-100 transition disabled:opacity-60"
    >
      Vårt lag PP
    </button>

    <button
      type="button"
      onClick={() => resolveFourOnFour("away")}
      disabled={strengthUpdating}
      className="inline-flex min-h-[36px] items-center justify-center rounded-2xl border border-orange-300/20 bg-orange-400/10 px-3 py-2 text-xs font-semibold text-orange-100 transition disabled:opacity-60"
    >
      Motståndare PP
    </button>
  </div>
)}
            {(homeState === "power_play" || awayState === "power_play") && (
  <div className="ml-auto grid grid-cols-2 gap-1.5">
    <button
      type="button"
      onClick={activateFourOnFour}
      disabled={strengthUpdating}
      className="inline-flex min-h-[36px] items-center justify-center rounded-2xl border border-yellow-300/20 bg-yellow-400/10 px-3 py-2 text-xs font-semibold text-yellow-100 transition disabled:opacity-60"
    >
      4v4
    </button>

    <button
      type="button"
      onClick={setEvenStrength}
      disabled={strengthUpdating}
      className="inline-flex min-h-[36px] items-center justify-center rounded-2xl border border-lime-300/20 bg-lime-400/10 px-3 py-2 text-xs font-semibold text-lime-100 transition disabled:opacity-60"
    >
      Avsluta
    </button>
  </div>
)}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <Link
              href={`/matches/${matchId}/analysis`}
              className="inline-flex min-h-[38px] items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100 transition hover:border-cyan-300/35 hover:bg-cyan-400/15"
            >
              Analys
            </Link>

            <button
              onClick={() => setIsEventLogOpen(true)}
              className="inline-flex min-h-[38px] items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs font-semibold text-[#dbe8ff]/84 transition hover:border-cyan-300/30 hover:bg-cyan-400/10 hover:text-white"
            >
              Visa loggar
            </button>

            <button
              onClick={deleteLatestEvent}
              disabled={eventsCount === 0 || deletingLatest}
              className="inline-flex min-h-[38px] items-center justify-center rounded-2xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-100 transition hover:border-red-300/35 hover:bg-red-500/15 disabled:opacity-50"
            >
              {deletingLatest ? "Ångrar..." : "Ångra senaste"}
            </button>
          </div>
        </div>
      </section>

      {errorMessage && (
        <div className="rounded-[24px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200 shadow-[0_12px_30px_rgba(127,29,29,0.22)]">
          {errorMessage}
        </div>
      )}

      <section className={`${livePanelClass} overflow-hidden`}>
        <div className="grid grid-cols-[1fr_auto_auto] gap-2 border-b border-white/10 bg-black/20 px-3 py-2">
          <div className={labelTextClass}>Situation</div>
          <div className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-lime-200/85">
            {truncateTeam(teamName)}
          </div>
          <div className="text-center text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-200/85">
            {truncateTeam(awayName)}
          </div>
        </div>

        <div className="grid gap-1.5 p-2.5">
          <LiveMobileSituationList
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

      <section className={`${liveSoftPanelClass} px-4 py-3`}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className={labelTextClass}>Senaste händelse</p>
            <h2 className="mt-1 text-sm font-semibold text-white">Senaste</h2>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-[#dbe8ff]/62">
            {eventsCount} totalt
          </span>
        </div>

        {latest ? (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-[22px] border border-white/10 bg-black/20 px-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {latest.team_side === "away" ? awayName : teamName} –{" "}
                {shortenLabel(
                  getSituationLabel(latest.situation_type_key, situationTypes)
                )}
              </p>
              <p className={`mt-1 text-xs ${mutedTextClass}`}>Period {latest.period}</p>
            </div>

            <div className="shrink-0 rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 text-sm font-semibold text-cyan-100">
              +{Number(latest.xg_value).toFixed(2)}
            </div>
          </div>
        ) : (
          <div className="mt-3 rounded-[22px] border border-dashed border-white/10 bg-black/15 px-4 py-4 text-sm text-[#dbe8ff]/55">
            Inget loggat ännu.
          </div>
        )}
      </section>
    </div>
  );
}