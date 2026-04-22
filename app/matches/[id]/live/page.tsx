"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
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

export default function LiveMatchPage() {
  const params = useParams();
  const matchId = params.id as string;
  const supabase = createClient();

  const [match, setMatch] = useState<MatchData | null>(null);
  const [events, setEvents] = useState<SituationEventRow[]>([]);
  const [situationTypes, setSituationTypes] = useState<SituationTypeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [period, setPeriod] = useState(1);
  const [matchMinute, setMatchMinute] = useState("");
  const [matchSecondInput, setMatchSecondInput] = useState("");
  const [notes, setNotes] = useState("");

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

    setSavingKey(`${teamSide}-${type.key}`);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      const minute = Number(matchMinute || "0");
      const second = Number(matchSecondInput || "0");

      if (Number.isNaN(minute) || Number.isNaN(second)) {
        throw new Error("Ogiltig matchtid.");
      }

      const totalSeconds = minute * 60 + second;

      const { error } = await supabase.from("situation_events").insert({
        match_id: match.id,
        team_id: match.team_id,
        player_id: null,
        period,
        match_second: totalSeconds,
        start_x: null,
        start_y: null,
        situation_type_key: type.key,
        xg_value: type.xg_value,
        outcome: null,
        notes: notes || null,
        created_by: user.id,
        team_side: teamSide,
      });

      if (error) throw error;

      setNotes("");
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte logga situationen."
      );
    } finally {
      setSavingKey(null);
    }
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

  const teamName = getTeamName(match?.teams);

  if (loading) {
    return (
      <main className="min-h-screen bg-black px-6 py-10 text-white">
        <div className="mx-auto max-w-6xl">Laddar...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link
          href={`/matches/${matchId}`}
          className="text-sm text-white/60 hover:text-white"
        >
          ← Tillbaka till matchen
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-3xl font-semibold">
            {teamName ?? "Lag"} vs {match?.opponent_name ?? "Motståndare"}
          </h1>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-black/40 p-5">
              <p className="text-sm text-white/50">Eget lag xG</p>
              <p className="mt-2 text-4xl font-bold">{homeXg.toFixed(2)}</p>
            </div>

            <div className="rounded-2xl bg-black/40 p-5">
              <p className="text-sm text-white/50">Motståndare xG</p>
              <p className="mt-2 text-4xl font-bold">{awayXg.toFixed(2)}</p>
            </div>
          </div>

          {errorMessage && (
            <div className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </div>
          )}
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-semibold">Matchinfo för loggning</h2>

          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Period</label>
              <select
                value={period}
                onChange={(e) => setPeriod(Number(e.target.value))}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
              >
                <option value={1}>Period 1</option>
                <option value={2}>Period 2</option>
                <option value={3}>Period 3</option>
                <option value={4}>Förlängning</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Minut</label>
              <input
                type="number"
                min="0"
                value={matchMinute}
                onChange={(e) => setMatchMinute(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="12"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Sekund</label>
              <input
                type="number"
                min="0"
                max="59"
                value={matchSecondInput}
                onChange={(e) => setMatchSecondInput(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="34"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Notering</label>
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="Valfritt"
              />
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <SituationPanel
            title={teamName ?? "Eget lag"}
            types={situationTypes}
            savingKey={savingKey}
            side="home"
            onAdd={addSituation}
          />

          <SituationPanel
            title={match?.opponent_name ?? "Motståndare"}
            types={situationTypes}
            savingKey={savingKey}
            side="away"
            onAdd={addSituation}
          />
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h2 className="text-xl font-semibold">Senaste situationer</h2>

          <div className="mt-4 space-y-3">
            {events.length === 0 ? (
              <p className="text-white/60">Inga situationer loggade ännu.</p>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 p-4"
                >
                  <div>
                    <p className="font-medium">
                      {event.team_side === "away"
                        ? match?.opponent_name ?? "Motståndare"
                        : teamName ?? "Eget lag"}{" "}
                      – {getSituationLabel(event.situation_type_key, situationTypes)}
                    </p>

                    <p className="text-sm text-white/50">
                      Period {event.period} • {formatMatchClock(event.match_second)}
                    </p>

                    {event.notes && (
                      <p className="mt-1 text-sm text-white/60">{event.notes}</p>
                    )}
                  </div>

                  <p className="font-semibold">
                    +{Number(event.xg_value).toFixed(2)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function SituationPanel({
  title,
  types,
  side,
  savingKey,
  onAdd,
}: {
  title: string;
  types: SituationTypeRow[];
  side: "home" | "away";
  savingKey: string | null;
  onAdd: (teamSide: "home" | "away", type: SituationTypeRow) => void;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-xl font-semibold">{title}</h2>

      <div className="mt-4 grid gap-3">
        {types.map((type) => {
          const key = `${side}-${type.key}`;
          const isSaving = savingKey === key;

          return (
            <button
              key={type.key}
              onClick={() => onAdd(side, type)}
              disabled={!!savingKey}
              className="rounded-xl bg-white px-4 py-3 text-left text-black transition hover:opacity-90 disabled:opacity-60"
            >
              <div className="font-semibold">
                {isSaving ? "Sparar..." : type.label}
              </div>
              <div className="text-sm opacity-70">
                xG {Number(type.xg_value).toFixed(2)}
              </div>
            </button>
          );
        })}
      </div>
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

function formatMatchClock(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}