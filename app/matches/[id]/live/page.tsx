"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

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

type SituationTypeRow = {
  key: string;
  label: string;
  xg_value: number;
};

type PostSituationState = {
  situationId: string;
  teamSide: "home" | "away";
  situationTypeKey: string;
  situationLabel: string;
  xgValue: number;
} | null;

export default function LiveMatchPage() {
  const params = useParams();
  const router = useRouter();
  const matchId = params.id as string;
  const supabase = createClient();

  const [match, setMatch] = useState<MatchData | null>(null);
  const [events, setEvents] = useState<SituationEventRow[]>([]);
  const [situationTypes, setSituationTypes] = useState<SituationTypeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [deletingLatest, setDeletingLatest] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [period, setPeriod] = useState(1);
  const [postSituation, setPostSituation] = useState<PostSituationState>(null);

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

      const { data: eventData, error: eventsError } = await supabase
        .from("situation_events")
        .select(
          "id, team_side, period, match_second, situation_type_key, xg_value, outcome, notes, created_at"
        )
        .eq("match_id", matchId)
        .order("created_at", { ascending: false });

      if (eventsError) throw eventsError;

      const { data: typesData, error: typesError } = await supabase
        .from("situation_types")
        .select("key, label, xg_value")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (typesError) throw typesError;

      setMatch(matchData as MatchData);
      setEvents((eventData ?? []) as SituationEventRow[]);
      setSituationTypes((typesData ?? []) as SituationTypeRow[]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ladda livevyn."
      );
    } finally {
      setLoading(false);
    }
  }

  async function addSituation(teamSide: "home" | "away", type: SituationTypeRow) {
    if (!match) return;

    const key = `${teamSide}-${type.key}`;
    setSavingKey(key);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      const { data, error } = await supabase
        .from("situation_events")
        .insert({
          match_id: match.id,
          team_id: match.team_id,
          player_id: null,
          period,
          match_second: 0,
          start_x: null,
          start_y: null,
          situation_type_key: type.key,
          xg_value: type.xg_value,
          outcome: null,
          notes: null,
          created_by: user.id,
          team_side: teamSide,
        })
        .select("id")
        .single();

      if (error) throw error;

      await loadData();

      setPostSituation({
        situationId: data.id,
        teamSide,
        situationTypeKey: type.key,
        situationLabel: shortenLabel(type.label),
        xgValue: Number(type.xg_value),
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte logga situationen."
      );
    } finally {
      setSavingKey(null);
    }
  }

  async function deleteLatestEvent() {
    if (events.length === 0) return;

    setDeletingLatest(true);
    setErrorMessage("");

    try {
      const latest = events[0];

      const { error } = await supabase
        .from("situation_events")
        .delete()
        .eq("id", latest.id);

      if (error) throw error;

      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ångra senaste."
      );
    } finally {
      setDeletingLatest(false);
    }
  }

  function goToShotLogging(resultPreset?: "goal") {
    if (!postSituation) return;

    const search = new URLSearchParams({
      situationId: postSituation.situationId,
      teamSide: postSituation.teamSide,
      period: String(period),
    });

    if (resultPreset) {
      search.set("resultPreset", resultPreset);
    }

    router.push(`/matches/${matchId}/shots/new?${search.toString()}`);
  }

  const homeXg = useMemo(() => {
    return events
      .filter((event) => event.team_side === "home")
      .reduce((sum, event) => sum + Number(event.xg_value), 0);
  }, [events]);

  const awayXg = useMemo(() => {
    return events
      .filter((event) => event.team_side === "away")
      .reduce((sum, event) => sum + Number(event.xg_value), 0);
  }, [events]);

  const teamName = getTeamName(match?.teams) ?? "Hemma";
  const awayName = match?.opponent_name ?? "Borta";
  const latest = events[0] ?? null;

  const compactTypes = situationTypes.map((type) => ({
    ...type,
    shortLabel: shortenLabel(type.label),
  }));

  if (loading) {
    return (
      <main className="min-h-screen bg-black px-3 py-4 text-white">
        <div className="mx-auto max-w-md">Laddar...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto flex max-w-md flex-col gap-3 px-3 py-3 pb-32">
        <div className="flex items-center justify-between">
          <Link
            href={`/matches/${matchId}`}
            className="text-sm text-white/65 hover:text-white"
          >
            ← Tillbaka
          </Link>

          <button
            onClick={deleteLatestEvent}
            disabled={events.length === 0 || deletingLatest}
            className="rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs text-red-200 disabled:opacity-50"
          >
            {deletingLatest ? "Ångrar..." : "Ångra senaste"}
          </button>
        </div>

        <section className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <h1 className="truncate text-xl font-semibold">
            {teamName} vs {awayName}
          </h1>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <MiniScoreCard label={teamName} value={homeXg} accent="home" />
            <MiniScoreCard label={awayName} value={awayXg} accent="away" />
          </div>

          <div className="mt-3 flex items-center gap-2">
            {[1, 2, 3, 4].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                  period === p
                    ? "bg-white text-black"
                    : "border border-white/10 bg-black text-white/80"
                }`}
              >
                {p === 4 ? "ÖT" : `P${p}`}
              </button>
            ))}
          </div>
        </section>

        {errorMessage && (
          <div className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        )}

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-white/5">
          <div className="grid grid-cols-[1fr_auto_auto] gap-2 border-b border-white/10 bg-black/25 px-3 py-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-white/45">
              Situation
            </div>
            <div className="text-center text-xs font-semibold uppercase tracking-wide text-white/45">
              {truncateTeam(teamName)}
            </div>
            <div className="text-center text-xs font-semibold uppercase tracking-wide text-white/45">
              {truncateTeam(awayName)}
            </div>
          </div>

          <div className="grid gap-2 p-3">
            {compactTypes.map((type) => (
              <div
                key={type.key}
                className="grid grid-cols-[1fr_auto_auto] items-center gap-2 rounded-2xl border border-white/10 bg-black/30 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">
                    {type.shortLabel}
                  </div>
                  <div className="text-xs text-white/45">
                    {Number(type.xg_value).toFixed(2)}
                  </div>
                </div>

                <button
                  onClick={() => addSituation("home", type)}
                  disabled={!!savingKey}
                  className="flex h-11 min-w-[72px] items-center justify-center rounded-xl bg-emerald-500/18 px-3 text-sm font-semibold text-white ring-1 ring-emerald-400/20 transition active:scale-[0.98] disabled:opacity-60"
                >
                  {savingKey === `home-${type.key}` ? "..." : "+"}
                </button>

                <button
                  onClick={() => addSituation("away", type)}
                  disabled={!!savingKey}
                  className="flex h-11 min-w-[72px] items-center justify-center rounded-xl bg-orange-500/18 px-3 text-sm font-semibold text-white ring-1 ring-orange-400/20 transition active:scale-[0.98] disabled:opacity-60"
                >
                  {savingKey === `away-${type.key}` ? "..." : "+"}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-white/5 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Senaste</h2>
            <span className="text-xs text-white/45">{events.length} totalt</span>
          </div>

          {latest ? (
            <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/35 px-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {latest.team_side === "away" ? awayName : teamName} –{" "}
                  {shortenLabel(getSituationLabel(latest.situation_type_key, situationTypes))}
                </p>
                <p className="mt-1 text-xs text-white/45">Period {latest.period}</p>
              </div>

              <div className="rounded-xl bg-white/5 px-3 py-1.5 text-sm font-semibold">
                +{Number(latest.xg_value).toFixed(2)}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-sm text-white/55">Inget loggat ännu.</p>
          )}
        </section>
      </div>

      {postSituation && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-neutral-950/98 p-4 shadow-2xl backdrop-blur">
          <div className="mx-auto max-w-md">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs uppercase tracking-wide text-white/45">
                Situation loggad
              </p>
              <h3 className="mt-1 text-lg font-semibold">
                {postSituation.teamSide === "away" ? awayName : teamName} –{" "}
                {postSituation.situationLabel}
              </h3>
              <p className="mt-1 text-sm text-white/60">
                xG +{postSituation.xgValue.toFixed(2)}
              </p>

              <div className="mt-4 grid gap-2">
                <button
                  onClick={() => setPostSituation(null)}
                  className="rounded-2xl border border-white/10 bg-black px-4 py-3 text-sm font-medium text-white"
                >
                  Inget avslut
                </button>

                <button
                  onClick={() => goToShotLogging()}
                  className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-black"
                >
                  Logga skott
                </button>

                <button
                  onClick={() => goToShotLogging("goal")}
                  className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black"
                >
                  Logga mål direkt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function MiniScoreCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: "home" | "away";
}) {
  const accentClass =
    accent === "home"
      ? "border-emerald-500/20 bg-emerald-500/10"
      : "border-orange-500/20 bg-orange-500/10";

  return (
    <div className={`rounded-2xl border p-3 ${accentClass}`}>
      <p className="truncate text-xs text-white/60">{label}</p>
      <p className="mt-1 text-3xl font-bold leading-none">{value.toFixed(2)}</p>
    </div>
  );
}

function getTeamName(
  teams:
    | {
        name: string;
      }
    | {
        name: string;
      }[]
    | null
    | undefined
) {
  if (!teams) return null;
  if (Array.isArray(teams)) return teams[0]?.name ?? null;
  return teams.name;
}

function getSituationLabel(key: string, types: SituationTypeRow[]) {
  const found = types.find((type) => type.key === key);
  return found?.label ?? key;
}

function shortenLabel(label: string) {
  switch (label.toLowerCase()) {
    case "power play":
      return "PP";
    case "uppspel / etablerat anfall":
      return "Etablerat";
    case "lågkvalitativ chans":
      return "Slask";
    default:
      return label;
  }
}

function truncateTeam(name: string) {
  if (name.length <= 8) return name;
  return `${name.slice(0, 8)}…`;
}