"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Player = {
  id: string;
  display_name: string;
  jersey_number: number | null;
};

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

const SHOT_RESULTS = [
  { key: "saved", label: "Räddning" },
  { key: "missed", label: "Utanför" },
  { key: "blocked", label: "Blockat" },
  { key: "goal", label: "Mål" },
] as const;

export default function NewShotPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const matchId = params.id as string;
  const supabase = createClient();

  const situationId = searchParams.get("situationId");
  const teamSide = searchParams.get("teamSide");
  const periodParam = searchParams.get("period");
  const resultPreset = searchParams.get("resultPreset");

  const [match, setMatch] = useState<MatchData | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [playerId, setPlayerId] = useState("");
  const [shotResult, setShotResult] = useState<
    "saved" | "missed" | "blocked" | "goal"
  >((resultPreset as "saved" | "missed" | "blocked" | "goal") || "saved");
  const [shotType, setShotType] = useState("");
  const [notes, setNotes] = useState("");
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);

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

      const { data: playersData, error: playersError } = await supabase
        .from("players")
        .select("id, display_name, jersey_number")
        .eq("team_id", matchData.team_id)
        .eq("is_active", true)
        .order("jersey_number", { ascending: true, nullsFirst: false })
        .order("display_name", { ascending: true });

      if (playersError) throw playersError;

      setMatch(matchData as MatchData);
      setPlayers((playersData ?? []) as Player[]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ladda skottloggningen."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      if (!match) throw new Error("Match saknas.");
      if (!situationId) throw new Error("Situations-ID saknas.");

      const { error } = await supabase.from("shot_events").insert({
        match_id: match.id,
        team_id: match.team_id,
        player_id: playerId || null,
        situation_event_id: situationId,
        period: Number(periodParam || "1"),
        match_second: 0,
        x,
        y,
        shot_result: shotResult,
        shot_type: shotType || null,
        notes: notes || null,
        created_by: user.id,
      });

      if (error) throw error;

      router.push(`/matches/${matchId}/live`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte spara skottet."
      );
    } finally {
      setSaving(false);
    }
  }

  const teamName = useMemo(() => getTeamName(match?.teams) ?? "Lag", [match]);

  if (loading) {
    return (
      <main className="min-h-screen bg-black px-4 py-6 text-white">
        <div className="mx-auto max-w-md">Laddar...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-md px-4 py-4 pb-10">
        <Link
          href={`/matches/${matchId}/live`}
          className="text-sm text-white/60 hover:text-white"
        >
          ← Tillbaka till live
        </Link>

        <section className="mt-3 rounded-3xl border border-white/10 bg-white/5 p-4">
          <h1 className="text-xl font-semibold">Logga skott</h1>
          <p className="mt-1 text-sm text-white/60">
            {teamSide === "away" ? match?.opponent_name : teamName}
          </p>
        </section>

        {errorMessage && (
          <div className="mt-3 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-3 space-y-3">
          <section className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <h2 className="text-sm font-semibold">Resultat</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SHOT_RESULTS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setShotResult(item.key)}
                  className={`rounded-2xl px-3 py-3 text-sm font-medium ${
                    shotResult === item.key
                      ? "bg-white text-black"
                      : "border border-white/10 bg-black text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <h2 className="text-sm font-semibold">Skottposition</h2>

            <div className="mt-3 rounded-3xl border border-white/10 bg-black/40 p-3">
              <div className="mb-3 flex justify-between text-xs text-white/50">
                <span>X: {x}</span>
                <span>Y: {y}</span>
              </div>

              <div className="rounded-2xl bg-white/5 p-3">
                <label className="block text-xs text-white/50">Horisontell</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={x}
                  onChange={(e) => setX(Number(e.target.value))}
                  className="mt-2 w-full"
                />

                <label className="mt-4 block text-xs text-white/50">Vertikal</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={y}
                  onChange={(e) => setY(Number(e.target.value))}
                  className="mt-2 w-full"
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <h2 className="text-sm font-semibold">Extra</h2>

            <div className="mt-3 space-y-3">
              <div>
                <label className="mb-1 block text-xs text-white/50">Skytt</label>
                <select
                  value={playerId}
                  onChange={(e) => setPlayerId(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black px-3 py-3 text-white outline-none"
                >
                  <option value="">Ingen vald</option>
                  {players.map((player) => (
                    <option key={player.id} value={player.id}>
                      {player.jersey_number ? `${player.jersey_number} ` : ""}
                      {player.display_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-white/50">Skottyp</label>
                <input
                  value={shotType}
                  onChange={(e) => setShotType(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black px-3 py-3 text-white outline-none"
                  placeholder="T.ex. direktskott"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-white/50">Notering</label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-black px-3 py-3 text-white outline-none"
                  placeholder="Valfritt"
                />
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-white px-4 py-4 text-sm font-semibold text-black disabled:opacity-60"
          >
            {saving ? "Sparar..." : "Spara skott"}
          </button>
        </form>
      </div>
    </main>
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