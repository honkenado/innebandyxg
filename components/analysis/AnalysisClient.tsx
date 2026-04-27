"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import AnalysisFilterBar from "@/features/matches/components/analysis/AnalysisFilterBar";
import AnalysisSummaryCards from "@/features/matches/components/analysis/AnalysisSummaryCards";
import AnalysisPeriodBreakdown from "@/features/matches/components/analysis/AnalysisPeriodBreakdown";
import AnalysisStrengthBreakdown from "@/features/matches/components/analysis/AnalysisStrengthBreakdown";
import AnalysisSituationSummary from "@/features/matches/components/analysis/AnalysisSituationSummary";
import AnalysisTeamBreakdown from "@/features/matches/components/analysis/AnalysisTeamBreakdown";
import MobileAnalysisSection from "@/features/matches/components/season-analysis/MobileAnalysisSection";
import AnalysisShotZoneTable from "@/features/matches/components/season-analysis/AnalysisShotZoneTable";
import SeasonShotHeatmap from "@/features/matches/components/season-analysis/SeasonShotHeatmap";
import ResultsVsPerformance from "@/features/matches/components/season-analysis/ResultsVsPerformance";
import SeasonMatchesList from "@/features/matches/components/season-analysis/SeasonMatchesList";
import SeasonFormTrend from "@/features/matches/components/season-analysis/SeasonFormTrend";
import {
  getAnalysisPeriodBreakdown,
  getAnalysisSituationSummary,
  getAnalysisStrengthBreakdown,
  getAnalysisSummary,
  getAnalysisTeamBreakdown,
  passesAnalysisPeriodFilter,
  passesAnalysisTeamFilter,
} from "@/features/matches/lib/analysis-derived";
import { shortenLabel } from "@/features/matches/lib/situation-labels";
import { getTeamName } from "@/features/matches/lib/match-formatters";

type MatchRow = {
  id: string;
  team_id: string;
  organization_id: string | null;
  opponent_name: string;
  created_at: string;
  teams: { name: string } | { name: string }[] | null;
};

type SituationTypeRow = {
  key: string;
  label: string;
  xg_value: number;
};

type SituationEventRow = {
  id: string;
  match_id: string;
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
  match_id: string;
  team_side: "home" | "away" | null;
  period: number;
  match_second: number;
  x: number | null;
  y: number | null;
  shot_zone: "A" | "B" | "C" | "D" | null;
  shot_result: "saved" | "missed" | "blocked" | "goal" | string;
  shot_type: string | null;
  notes: string | null;
  strength_state: "even_strength" | "power_play" | "box_play" | "four_on_four" | string | null;
  situation_event_id: string | null;
  created_at: string;
};

type TeamFilter = "all" | "home" | "away";
type PeriodFilter = "all" | "1" | "2" | "3" | "4";
type StrengthFilter = "all" | "even_strength" | "power_play" | "box_play" | "four_on_four";
type ResultFilter = "all" | "goal" | "saved" | "missed" | "blocked";

type Props = {
  organizationId: string | null;
  isSuperadmin: boolean;
};

export default function AnalysisClient({
  organizationId,
  isSuperadmin,
}: Props) {
  const supabase = createClient();

  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [situationTypes, setSituationTypes] = useState<SituationTypeRow[]>([]);
  const [events, setEvents] = useState<SituationEventRow[]>([]);
  const [shots, setShots] = useState<ShotEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [matchFilter, setMatchFilter] = useState("all");
  const [squadFilter, setSquadFilter] = useState("all");
  const [teamFilter, setTeamFilter] = useState<TeamFilter>("all");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");
  const [strengthFilter, setStrengthFilter] = useState<StrengthFilter>("all");
  const [resultFilter, setResultFilter] = useState<ResultFilter>("all");
  const [situationFilter, setSituationFilter] = useState("all");

  useEffect(() => {
    void loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setErrorMessage("");

    try {
  let matchesQuery = supabase
    .from("matches")
    .select(`
      id,
      team_id,
      organization_id,
      opponent_name,
      created_at,
      teams (
        name
      )
    `)
    .order("created_at", { ascending: false });

  if (!isSuperadmin && organizationId) {
    matchesQuery = matchesQuery.eq("organization_id", organizationId);
  }

  const { data: matchData, error: matchError } = await matchesQuery;

  if (matchError) throw matchError;

      const { data: typesData, error: typesError } = await supabase
        .from("situation_types")
        .select("key, label, xg_value")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (typesError) throw typesError;

      const matchIds = (matchData ?? []).map((match) => match.id);

      if (matchIds.length === 0) {
        setMatches([]);
        setSituationTypes((typesData ?? []) as SituationTypeRow[]);
        setEvents([]);
        setShots([]);
        return;
      }

      const { data: eventData, error: eventsError } = await supabase
        .from("situation_events")
        .select(
          "id, match_id, team_side, period, match_second, situation_type_key, xg_value, outcome, notes, created_at"
        )
        .in("match_id", matchIds);

      if (eventsError) throw eventsError;

      const { data: shotData, error: shotsError } = await supabase
        .from("shot_events")
        .select(
          "id, match_id, team_side, period, match_second, x, y, shot_zone, shot_result, shot_type, notes, strength_state, situation_event_id, created_at"
        )
        .in("match_id", matchIds);

      if (shotsError) throw shotsError;

      setMatches((matchData ?? []) as MatchRow[]);
      setSituationTypes((typesData ?? []) as SituationTypeRow[]);
      setEvents((eventData ?? []) as SituationEventRow[]);
      setShots((shotData ?? []) as ShotEventRow[]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ladda säsongsanalysen."
      );
    } finally {
      setLoading(false);
    }
  }
const squadOptions = useMemo(() => {
  const map = new Map<string, string>();

  for (const match of matches) {
    if (!match.team_id) continue;

    const teamId = String(match.team_id);

    let teamName = "Okänt lag";

    if (Array.isArray(match.teams)) {
      teamName = match.teams[0]?.name ?? "Okänt lag";
    } else if (match.teams?.name) {
      teamName = match.teams.name;
    }

    map.set(teamId, teamName);
  }

  return Array.from(map.entries()).map(([id, name]) => ({
    id,
    name,
  }));
}, [matches]);

  const eventsById = useMemo(() => {
    const map = new Map<string, SituationEventRow>();
    for (const event of events) map.set(event.id, event);
    return map;
  }, [events]);

  const situationOptions = useMemo(() => {
    return situationTypes.map((type) => ({
      value: type.key,
      label: shortenLabel(type.label),
    }));
  }, [situationTypes]);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      if (matchFilter !== "all" && event.match_id !== matchFilter) return false;
      if (squadFilter !== "all") {
  const match = matches.find((item) => item.id === event.match_id);
  if (match?.team_id !== squadFilter) return false;
}
      if (!passesAnalysisTeamFilter(event.team_side, teamFilter)) return false;
      if (!passesAnalysisPeriodFilter(event.period, periodFilter)) return false;
      if (situationFilter !== "all" && event.situation_type_key !== situationFilter) return false;
      return true;
    });
  }, [events, matches, matchFilter, squadFilter, teamFilter, periodFilter, situationFilter]);

  const filteredShots = useMemo(() => {
    return shots.filter((shot) => {
      if (matchFilter !== "all" && shot.match_id !== matchFilter) return false;
      if (squadFilter !== "all") {
  const match = matches.find((item) => item.id === shot.match_id);
  if (match?.team_id !== squadFilter) return false;
}
      if (!passesAnalysisTeamFilter(shot.team_side, teamFilter)) return false;
      if (!passesAnalysisPeriodFilter(shot.period, periodFilter)) return false;
      if (strengthFilter !== "all" && shot.strength_state !== strengthFilter) return false;
      if (resultFilter !== "all" && shot.shot_result !== resultFilter) return false;

      if (situationFilter !== "all") {
        const linkedEvent = eventsById.get(shot.situation_event_id ?? "");
        if (!linkedEvent) return false;
        return linkedEvent.situation_type_key === situationFilter;
      }

      return true;
    });
  }, [
  shots,
  matches,
  matchFilter,
  squadFilter,
  teamFilter,
  periodFilter,
  strengthFilter,
  resultFilter,
  situationFilter,
  eventsById,
]);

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

  const situationSummary = useMemo(
    () => getAnalysisSituationSummary(filteredEvents, filteredShots, situationTypes),
    [filteredEvents, filteredShots, situationTypes]
  );

  const matchRows = useMemo(() => {
  return matches
    .filter((match) => {
      if (squadFilter !== "all" && match.team_id !== squadFilter) {
        return false;
      }

      if (matchFilter !== "all" && match.id !== matchFilter) {
        return false;
      }

      return true;
    })
    .map((match) => {
      const matchEvents = events.filter((event) => event.match_id === match.id);
      const matchShots = shots.filter((shot) => shot.match_id === match.id);

      const matchSummary = getAnalysisSummary(matchEvents, matchShots);

      return {
        match,
        summary: matchSummary,
      };
    });
  }, [matches, events, shots, squadFilter, matchFilter]);

  return (
    <main className="min-h-screen bg-[#07111f] text-[#f8fbff]">
      <div className="mx-auto w-full max-w-6xl px-3 py-4 sm:px-4 md:px-6 md:py-6">
        <div className="mb-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-[#dbe8ff]/72"
          >
            ← Till dashboard
          </Link>
        </div>

        <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-5">
          <div className="space-y-4">
  <div>
    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dbe8ff]/42">
      Säsongsanalys
    </p>

    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white md:text-3xl">
      Alla matcher tillsammans
    </h1>

    <p className="mt-2 max-w-2xl text-sm text-[#dbe8ff]/60">
      Här samlas statistik från alla matcher. Filtren påverkar hela sidan.
    </p>
  </div>

  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dbe8ff]/42">
        Trupp
      </span>

      <select
        value={squadFilter}
        onChange={(e) => setSquadFilter(e.target.value)}
        className="fb-select"
      >
        <option value="all">Alla lag</option>

        {squadOptions.map((team) => (
          <option key={team.id} value={team.id}>
            {team.name}
          </option>
        ))}
      </select>
    </label>

    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dbe8ff]/42">
        Match
      </span>

      <select
        value={matchFilter}
        onChange={(e) => setMatchFilter(e.target.value)}
        className="fb-select"
      >
        <option value="all">Alla matcher</option>

        {matches.map((match) => (
          <option key={match.id} value={match.id}>
            {getTeamName(match.teams)} vs {match.opponent_name}
          </option>
        ))}
      </select>
    </label>

    <div className="sm:col-span-2 lg:col-span-4">
      <AnalysisFilterBar
        teamName="Egna lag"
        awayName="Motståndare"
        teamFilter={teamFilter}
        periodFilter={periodFilter}
        strengthFilter={strengthFilter}
        resultFilter={resultFilter}
        situationFilter={situationFilter}
        situationOptions={situationOptions}
        onTeamFilterChange={(value) => setTeamFilter(value as TeamFilter)}
        onPeriodFilterChange={(value) => setPeriodFilter(value as PeriodFilter)}
        onStrengthFilterChange={(value) => setStrengthFilter(value as StrengthFilter)}
        onResultFilterChange={(value) => setResultFilter(value as ResultFilter)}
        onSituationFilterChange={setSituationFilter}
      />
    </div>
  </div>
</div>

          {errorMessage ? (
            <div className="mt-4 rounded-[24px] border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {errorMessage}
            </div>
          ) : null}
        </section>

        {loading ? (
          <div className="mt-5 rounded-[28px] border border-white/10 bg-white/[0.04] p-5 text-sm text-[#dbe8ff]/70">
            Laddar säsongsanalys...
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <MobileAnalysisSection title="Översikt" defaultOpen>
  <AnalysisSummaryCards summary={summary} />
</MobileAnalysisSection>
<MobileAnalysisSection title="Form senaste matcher" defaultOpen>
  <SeasonFormTrend matchRows={matchRows} />
</MobileAnalysisSection>
<MobileAnalysisSection title="Resultat vs prestation" defaultOpen>
  <ResultsVsPerformance summary={summary} />
</MobileAnalysisSection>

            <section className="grid w-full items-stretch gap-3 lg:grid-cols-2 [&>*]:h-full">
  <MobileAnalysisSection title="Lagjämförelse">
    <AnalysisTeamBreakdown
      teamName="Egna lag"
      awayName="Motståndare"
      teamBreakdown={teamBreakdown}
    />
  </MobileAnalysisSection>

  <MobileAnalysisSection title="Situationsanalys">
    <AnalysisSituationSummary situationSummary={situationSummary} />
  </MobileAnalysisSection>
</section>

<section className="grid w-full items-stretch gap-3 lg:grid-cols-2 [&>*]:h-full">
  <MobileAnalysisSection title="Per period">
    <AnalysisPeriodBreakdown periodBreakdown={periodBreakdown} />
  </MobileAnalysisSection>

  <MobileAnalysisSection title="Per spelstyrka">
    <AnalysisStrengthBreakdown strengthBreakdown={strengthBreakdown} />
  </MobileAnalysisSection>
</section>
<section className="grid w-full gap-3">
  <MobileAnalysisSection title="Avslut per zon">
    <AnalysisShotZoneTable shots={filteredShots} />
  </MobileAnalysisSection>

  <MobileAnalysisSection title="Shot map">
    <SeasonShotHeatmap shots={filteredShots} />
  </MobileAnalysisSection>
</section>

            <MobileAnalysisSection title="Matcher">
  <SeasonMatchesList matchRows={matchRows} />
</MobileAnalysisSection>
          </div>
        )}
      </div>
    </main>
  );
}



