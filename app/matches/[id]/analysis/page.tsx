"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { getShotZone } from "@/features/matches/lib/shot-zones";
import { createClient } from "@/lib/supabase/client";
import AnalysisShotMap from "@/features/matches/components/analysis/AnalysisShotMap";
import AnalysisSituationSummary from "@/features/matches/components/analysis/AnalysisSituationSummary";
import AnalysisStrengthBreakdown from "@/features/matches/components/analysis/AnalysisStrengthBreakdown";
import { getTeamName } from "@/features/matches/lib/match-formatters";
import AnalysisPeriodBreakdown from "@/features/matches/components/analysis/AnalysisPeriodBreakdown";
import AnalysisTeamBreakdown from "@/features/matches/components/analysis/AnalysisTeamBreakdown";
import AnalysisFilterBar from "@/features/matches/components/analysis/AnalysisFilterBar";
import AnalysisSummaryCards from "@/features/matches/components/analysis/AnalysisSummaryCards";
import {
  formatAnalysisStrength,
  getAnalysisPeriodBreakdown,
  getAnalysisSituationSummary,
  getAnalysisStrengthBreakdown,
  getAnalysisSummary,
  getAnalysisTeamBreakdown,
  passesAnalysisPeriodFilter,
  passesAnalysisTeamFilter,
} from "@/features/matches/lib/analysis-derived";
import {
  getSituationLabel,
  shortenLabel,
} from "@/features/matches/lib/situation-labels";
type MatchData = {
  id: string;
  team_id: string;
  opponent_name: string;
  teams:
  | {
    name: string;
  }
  | {
    name: string;
  }[]
  | null;
};

type SituationTypeRow = {
  key: string;
  label: string;
  xg_value: number;
};

type SituationEventRow = {
  id: string;
  team_side: "home" | "away" | null;
  period: number;
  match_second: number;
  situation_type_key: string;
  xg_value: number;
  outcome: string | null;
  notes: string | null;
  created_at: string;
};

type ShotEventRow = {
  id: string;
  team_side: "home" | "away" | null;
  period: number;
  match_second: number;
  x: number | null;
  y: number | null;
  shot_zone: "A" | "B" | "C" | "D" | null;
  shot_result: "saved" | "missed" | "blocked" | "goal" | string;
  shot_type: string | null;
  notes: string | null;
  strength_state: "even_strength" | "power_play" | "box_play" | string | null;
  situation_event_id: string | null;
  created_at: string;
};

type TeamFilter = "all" | "home" | "away";
type PeriodFilter = "all" | "1" | "2" | "3" | "4";
type StrengthFilter =
  | "all"
  | "even_strength"
  | "power_play"
  | "box_play"
  | "four_on_four";
type ResultFilter = "all" | "goal" | "saved" | "missed" | "blocked";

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

export default function MatchAnalysisPage() {
  const params = useParams();
  const matchId = params.id as string;
  const supabase = createClient();

  const [match, setMatch] = useState<MatchData | null>(null);
  const [situationTypes, setSituationTypes] = useState<SituationTypeRow[]>([]);
  const [events, setEvents] = useState<SituationEventRow[]>([]);
  const [shots, setShots] = useState<ShotEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [teamFilter, setTeamFilter] = useState<TeamFilter>("all");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");
  const [strengthFilter, setStrengthFilter] = useState<StrengthFilter>("all");
  const [resultFilter, setResultFilter] = useState<ResultFilter>("all");
  const [situationFilter, setSituationFilter] = useState<string>("all");
  const [mapMode, setMapMode] = useState<"all" | "goals" | "onTarget">("all");

  useEffect(() => {
    void loadData();
  }, [matchId]);

  async function loadData() {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data: matchData, error: matchError } = await supabase
        .from("matches")
        .select(
          `
            id,
            team_id,
            opponent_name,
            teams (
              name
            )
          `
        )
        .eq("id", matchId)
        .single();

      if (matchError) throw matchError;

      const { data: typesData, error: typesError } = await supabase
        .from("situation_types")
        .select("key, label, xg_value")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (typesError) throw typesError;

      const { data: eventData, error: eventsError } = await supabase
        .from("situation_events")
        .select(
          "id, team_side, period, match_second, situation_type_key, xg_value, outcome, notes, created_at"
        )
        .eq("match_id", matchId)
        .order("created_at", { ascending: false });

      if (eventsError) throw eventsError;

      const { data: shotData, error: shotsError } = await supabase
        .from("shot_events")
        .select(
          "id, team_side, period, match_second, x, y, shot_zone, shot_result, shot_type, notes, strength_state, situation_event_id, created_at"
        )
        .eq("match_id", matchId)
        .order("created_at", { ascending: false });

      if (shotsError) throw shotsError;

      setMatch(matchData as MatchData);
      setSituationTypes((typesData ?? []) as SituationTypeRow[]);
      setEvents((eventData ?? []) as SituationEventRow[]);
      setShots((shotData ?? []) as ShotEventRow[]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ladda analysen."
      );
    } finally {
      setLoading(false);
    }
  }

  const teamName = getTeamName(match?.teams) ?? "Hemma";
  const awayName = match?.opponent_name ?? "Borta";

  const eventsById = useMemo(() => {
    const map = new Map<string, SituationEventRow>();
    for (const event of events) {
      map.set(event.id, event);
    }
    return map;
  }, [events]);

  const situationOptions = useMemo(() => {
    const base = situationTypes.map((type) => ({
      value: type.key,
      label: shortenLabel(type.label),
    }));

    const hasPowerPlayShots = shots.some(
      (shot) => shot.strength_state === "power_play" && !shot.situation_event_id
    );

    if (hasPowerPlayShots) {
      base.push({
        value: "__pp_shot_only__",
        label: "PP-avslut",
      });
    }

    return base;
  }, [situationTypes, shots]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (!passesAnalysisTeamFilter(event.team_side, teamFilter)) return false;
      if (!passesAnalysisPeriodFilter(event.period, periodFilter)) return false;

      if (situationFilter === "__pp_shot_only__") return false;

      if (situationFilter !== "all" && event.situation_type_key !== situationFilter) {
        return false;
      }

      return true;
    });
  }, [events, teamFilter, periodFilter, situationFilter]);

  const filteredShots = useMemo(() => {
    return shots.filter((shot) => {
      if (!passesAnalysisTeamFilter(shot.team_side, teamFilter)) return false;
      if (!passesAnalysisPeriodFilter(shot.period, periodFilter)) return false;

      if (strengthFilter !== "all" && shot.strength_state !== strengthFilter) {
        return false;
      }

      if (resultFilter !== "all" && shot.shot_result !== resultFilter) {
        return false;
      }

      if (situationFilter === "__pp_shot_only__") {
        return shot.strength_state === "power_play" && !shot.situation_event_id;
      }

      if (situationFilter !== "all") {
        const linkedEvent = eventsById.get(shot.situation_event_id ?? "");
        if (!linkedEvent) return false;
        return linkedEvent.situation_type_key === situationFilter;
      }

      return true;
    });
  }, [
    shots,
    teamFilter,
    periodFilter,
    strengthFilter,
    resultFilter,
    situationFilter,
    eventsById,
  ]);

  const displayedShots = useMemo(() => {
    return filteredShots.filter((shot) => {
      if (mapMode === "goals") return shot.shot_result === "goal";
      if (mapMode === "onTarget") {
        return shot.shot_result === "goal" || shot.shot_result === "saved";
      }
      return true;
    });
  }, [filteredShots, mapMode]);

  const summary = useMemo(
    () => getAnalysisSummary(filteredEvents, filteredShots),
    [filteredEvents, filteredShots]
  );

  const teamBreakdown = useMemo(
    () => getAnalysisTeamBreakdown(filteredEvents, filteredShots),
    [filteredEvents, filteredShots]
  );

  const periodBreakdown = useMemo(
    () => getAnalysisPeriodBreakdown(filteredEvents, filteredShots),
    [filteredEvents, filteredShots]
  );

  const strengthBreakdown = useMemo(
    () => getAnalysisStrengthBreakdown(filteredEvents, filteredShots),
    [filteredEvents, filteredShots]
  );

  const zoneBreakdown = useMemo(() => {
    const zones: Array<"A" | "B" | "C" | "D"> = ["A", "B", "C", "D"];

    return zones.map((zone) => {
      const zoneShots = filteredShots.filter(
        (shot) => resolveShotZone(shot) === zone
      );

      return {
        zone,
        shots: zoneShots.length,
        goals: zoneShots.filter((shot) => shot.shot_result === "goal").length,
        onTarget: zoneShots.filter(
          (shot) => shot.shot_result === "goal" || shot.shot_result === "saved"
        ).length,
        blocked: zoneShots.filter((shot) => shot.shot_result === "blocked").length,
        missed: zoneShots.filter((shot) => shot.shot_result === "missed").length,
      };
    });
  }, [filteredShots]);

  const situationSummary = useMemo(
    () =>
      getAnalysisSituationSummary(
        filteredEvents,
        filteredShots,
        situationTypes
      ),
    [filteredEvents, filteredShots, situationTypes]
  );

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07111f] text-[#f8fbff]">
        <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-10">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(17,30,54,0.94)_0%,rgba(8,16,31,0.94)_100%)] px-6 py-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.4)]">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2 border-cyan-400/25 border-t-cyan-300" />
            <p className="text-sm font-medium text-[#dbe8ff]/80">Laddar analys...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-[#f8fbff]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-120px] top-[-120px] h-[340px] w-[340px] rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-[-100px] top-[15%] h-[280px] w-[280px] rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute bottom-[-120px] left-[10%] h-[260px] w-[260px] rounded-full bg-lime-400/10 blur-3xl" />
        <div className="absolute bottom-[8%] right-[12%] h-[220px] w-[220px] rounded-full bg-orange-400/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-4 md:px-6 md:py-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/matches/${matchId}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-[#dbe8ff]/72 transition hover:border-cyan-300/30 hover:bg-cyan-400/10 hover:text-white"
            >
              <span>←</span>
              <span>Tillbaka till matchen</span>
            </Link>

            <Link
              href={`/matches/${matchId}/live`}
              className="inline-flex items-center justify-center rounded-2xl border border-cyan-300/25 bg-cyan-400/10 px-4 py-2.5 text-sm font-semibold text-cyan-100 transition hover:border-cyan-300/40 hover:bg-cyan-400/15"
            >
              Till live-loggning
            </Link>
          </div>

          <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl md:p-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dbe8ff]/42">
                  Matchanalys
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  {teamName} vs {awayName}
                </h1>
              </div>

              <AnalysisFilterBar
                teamName={teamName}
                awayName={awayName}
                teamFilter={teamFilter}
                periodFilter={periodFilter}
                strengthFilter={strengthFilter}
                resultFilter={resultFilter}
                situationFilter={situationFilter}
                situationOptions={situationOptions}
                onTeamFilterChange={(value) => setTeamFilter(value as TeamFilter)}
                onPeriodFilterChange={(value) => setPeriodFilter(value as PeriodFilter)}
                onStrengthFilterChange={(value) =>
                  setStrengthFilter(value as StrengthFilter)
                }
                onResultFilterChange={(value) => setResultFilter(value as ResultFilter)}
                onSituationFilterChange={setSituationFilter}
              />
            </div>

            {errorMessage && (
              <div className="mt-4 rounded-[24px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200 shadow-[0_12px_30px_rgba(127,29,29,0.22)]">
                {errorMessage}
              </div>
            )}
          </section>

          <AnalysisSummaryCards summary={summary} />

          <section className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_420px]">
            <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl md:p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">Shot map</h2>
                  <p className="text-sm text-[#dbe8ff]/50">
                    Offensiv zon för valda filter
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    { key: "all", label: "Alla" },
                    { key: "onTarget", label: "På mål" },
                    { key: "goals", label: "Mål" },
                  ].map((option) => (
                    <button
                      key={option.key}
                      onClick={() =>
                        setMapMode(option.key as "all" | "goals" | "onTarget")
                      }
                      className={`rounded-2xl border px-3 py-2 text-xs font-semibold transition ${mapMode === option.key
                        ? "border-cyan-300/35 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] text-[#04111d] shadow-[0_0_24px_rgba(0,194,255,0.22)]"
                        : "border-white/10 bg-white/[0.04] text-[#dbe8ff]/70 hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
                        }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
  <AnalysisShotMap shots={displayedShots} />
</div>
            </div>

            <div className="grid gap-4">
              <AnalysisTeamBreakdown
                teamName={teamName}
                awayName={awayName}
                teamBreakdown={teamBreakdown}
              />

              <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
                <h2 className="text-lg font-semibold text-white">Snabbtolkning</h2>

                <div className="mt-3 space-y-2 text-sm text-[#dbe8ff]/70">
                  <p>
                    Valda filter ger{" "}
                    <span className="font-semibold text-white">
                      {summary.totalShots}
                    </span>{" "}
                    avslut och{" "}
                    <span className="font-semibold text-white">
                      {summary.xg.toFixed(2)}
                    </span>{" "}
                    xG.
                  </p>
                  <p>
                    Det motsvarar{" "}
                    <span className="font-semibold text-white">
                      {summary.xgPerShot.toFixed(2)}
                    </span>{" "}
                    xG per skott.
                  </p>
                  <p>
                    Träffprocent på mål är{" "}
                    <span className="font-semibold text-white">
                      {summary.shotOnTargetRate.toFixed(0)}%
                    </span>
                    .
                  </p>
                  <p>
                    Avsluten har gett{" "}
                    <span className="font-semibold text-white">
                      {summary.goalRate.toFixed(0)}%
                    </span>{" "}
                    målutfall.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <AnalysisPeriodBreakdown periodBreakdown={periodBreakdown} />

            <AnalysisStrengthBreakdown strengthBreakdown={strengthBreakdown} />
          </section>

          <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl md:p-5">
            <div>
              <h2 className="text-lg font-semibold text-white">Avslut per zon</h2>
              <p className="text-sm text-[#dbe8ff]/50">
                Fördelning av skott i A/B/C/D-zoner
              </p>
            </div>

            <div className="mt-4 overflow-hidden rounded-[24px] border border-white/10 bg-black/15">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-left text-[#dbe8ff]/45">
                    <th className="px-3 py-3 font-medium">Zon</th>
                    <th className="px-3 py-3 font-medium">Skott</th>
                    <th className="px-3 py-3 font-medium">På mål</th>
                    <th className="px-3 py-3 font-medium">Mål</th>
                    <th className="px-3 py-3 font-medium">Block</th>
                    <th className="px-3 py-3 font-medium">Utanför</th>
                  </tr>
                </thead>
                <tbody>
                  {zoneBreakdown.map((row) => (
                    <tr key={row.zone} className="border-b border-white/5 text-white/85">
                      <td className="px-3 py-3 font-semibold">{row.zone}</td>
                      <td className="px-3 py-3">{row.shots}</td>
                      <td className="px-3 py-3">{row.onTarget}</td>
                      <td className="px-3 py-3">{row.goals}</td>
                      <td className="px-3 py-3">{row.blocked}</td>
                      <td className="px-3 py-3">{row.missed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <AnalysisSituationSummary situationSummary={situationSummary} />
        </div>
      </div>
    </main>
  );
}

function resolveShotZone(shot: ShotEventRow): "A" | "B" | "C" | "D" | null {
  if (shot.shot_zone) return shot.shot_zone;
  if (shot.x === null || shot.y === null) return null;

  const baseZone = getShotZone(shot.x, shot.y);

  if (baseZone === "A" && shot.shot_result === "blocked") {
    return "B";
  }

  return baseZone;
}



