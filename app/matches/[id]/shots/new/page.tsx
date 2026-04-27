"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { getTeamName } from "@/features/matches/lib/match-formatters";
import { createClient } from "@/lib/supabase/client";
import {
  getDisplayShotZone,
  getShotZoneBadgeClass,
  getShotZoneLabel,
} from "../../live/lib/shot-zones";

type Player = {
  id: string;
  display_name: string;
  first_name?: string | null;
  last_name?: string | null;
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

  const zoneRef = useRef<HTMLDivElement | null>(null);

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
        .select("id, display_name, first_name, last_name, jersey_number")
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

  function updateShotPoint(clientX: number, clientY: number) {
    const el = zoneRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;

    const nextX = Math.max(0, Math.min(100, rawX));
    const nextY = Math.max(0, Math.min(100, rawY));

    setX(Number(nextX.toFixed(2)));
    setY(Number(nextY.toFixed(2)));
  }

  function handleZoneTouch(e: React.TouchEvent<HTMLDivElement>) {
    const touch = e.touches[0] ?? e.changedTouches[0];
    if (!touch) return;
    updateShotPoint(touch.clientX, touch.clientY);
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
      if (!teamSide) throw new Error("Lagsida saknas.");

      const shotZone = getDisplayShotZone(x, y, shotResult);

      const { error } = await supabase.from("shot_events").insert({
        match_id: match.id,
        team_id: match.team_id,
        player_id: playerId || null,
        situation_event_id: situationId || null,
        team_side: teamSide,
        period: Number(periodParam || "1"),
        match_second: 0,
        x,
        y,
        shot_zone: shotZone,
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
  const selectedZone = useMemo(
    () => getDisplayShotZone(x, y, shotResult),
    [x, y, shotResult]
  );

  if (loading) {
    return (
      <main className="min-h-screen text-white">
        <div className="mx-auto max-w-2xl px-4 py-6">Laddar...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-3xl px-4 py-6 pb-12">
        <Link href={`/matches/${matchId}/live`} className="fb-link text-sm">
          ← Tillbaka till live
        </Link>

        <section className="fb-card mt-4 p-5">
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Skottloggning
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Logga skott</h1>
          <p className="mt-2 text-sm fb-muted">
            {teamSide === "away" ? match?.opponent_name : teamName}
          </p>
        </section>

        {errorMessage && (
          <div className="fb-soft mt-4 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <section className="fb-card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white/70">
              Resultat
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {SHOT_RESULTS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setShotResult(item.key)}
                  className={`rounded-2xl px-4 py-4 text-sm font-semibold transition ${
                    shotResult === item.key
                      ? item.key === "goal"
                        ? "bg-[var(--fb-lime)] text-[#101900] shadow-[var(--fb-shadow-lime)]"
                        : "bg-[var(--fb-blue)] text-[#04111d] shadow-[var(--fb-shadow-blue)]"
                      : "border border-white/10 bg-[rgba(255,255,255,0.04)] text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          <section className="fb-card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white/70">
              Skottposition
            </h2>

            <div className="fb-panel mt-4 p-4">
              <div
                ref={zoneRef}
                onClick={(e) => updateShotPoint(e.clientX, e.clientY)}
                onTouchStart={handleZoneTouch}
                onTouchMove={handleZoneTouch}
                className="relative overflow-hidden rounded-[2rem] border border-cyan-300/30 bg-[#78A7D1] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_24px_50px_rgba(0,0,0,0.22)] touch-none"
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_40%)]" />

                <div className="relative aspect-[1/1.08] overflow-hidden rounded-[1.5rem]">
                  <div className="pointer-events-none absolute left-0 top-[20%] h-[58%] w-[22%] rounded-r-[38%] border-r border-y border-white/20 bg-yellow-400/28" />
                  <div className="pointer-events-none absolute right-0 top-[20%] h-[58%] w-[22%] rounded-l-[38%] border-l border-y border-white/20 bg-yellow-400/28" />
                  <div className="pointer-events-none absolute left-[24%] top-[16%] h-[54%] w-[52%] rounded-b-[38%] rounded-t-[18%] border border-white/20 bg-orange-500/28" />
                  <div className="pointer-events-none absolute left-[30%] top-[16%] h-[34%] w-[40%] rounded-b-[34%] rounded-t-[16%] border border-white/20 bg-red-500/32" />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/80" />
                  <div className="pointer-events-none absolute left-1/2 top-[14%] h-[22%] w-[30%] -translate-x-1/2 border-2 border-white/80 bg-[#0B67A4]" />
                  <div className="pointer-events-none absolute left-1/2 top-[17.5%] h-[5.5%] w-[14%] -translate-x-1/2 border-2 border-white/80 bg-[#9BBBE0]" />
                  <div className="pointer-events-none absolute left-[8%] top-[15%] text-3xl text-white/90">
                    +
                  </div>
                  <div className="pointer-events-none absolute right-[8%] top-[15%] text-3xl text-white/90">
                    +
                  </div>

                  <div className="pointer-events-none absolute left-1/2 top-[29%] -translate-x-1/2 text-[32px] font-extrabold text-white/92">
                    A
                  </div>
                  <div className="pointer-events-none absolute left-1/2 top-[57%] -translate-x-1/2 text-[30px] font-extrabold text-white/88">
                    B
                  </div>
                  <div className="pointer-events-none absolute left-[15%] top-[48%] -translate-x-1/2 text-[28px] font-extrabold text-white/88">
                    C
                  </div>
                  <div className="pointer-events-none absolute right-[15%] top-[48%] translate-x-1/2 text-[28px] font-extrabold text-white/88">
                    C
                  </div>
                  <div className="pointer-events-none absolute left-1/2 bottom-[12%] -translate-x-1/2 text-[30px] font-extrabold text-white/80">
                    D
                  </div>

                  <div
                    className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#04111d] shadow-[0_0_0_4px_rgba(0,194,255,0.18),0_6px_18px_rgba(0,0,0,0.35)]"
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                    }}
                  />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-[20px] border border-white/10 bg-black/20 px-3 py-3 text-sm text-[#dbe8ff]/65">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dbe8ff]/42">
                    Styrka
                  </span>
                  <span className="mt-1 block font-semibold text-white">5v5</span>
                </div>

                <div
                  className={`rounded-[20px] border px-3 py-3 text-sm ${getShotZoneBadgeClass(
                    selectedZone
                  )}`}
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
                    Zon
                  </span>
                  <span className="mt-1 block font-semibold">
                    {getShotZoneLabel(selectedZone)}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-xs text-white/50">
                Tryck på planen för att markera skottposition.
              </p>

              
            </div>
          </section>

          <section className="fb-card p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white/70">
              Extra
            </h2>

            <div className="mt-4 grid gap-4">
              <Field label="Skytt">
                <select
                  value={playerId}
                  onChange={(e) => setPlayerId(e.target.value)}
                  className="fb-select"
                >
                  <option value="">Ingen vald</option>
                  {players.map((player) => (
                    <option key={player.id} value={player.id}>
                      {player.jersey_number ? `${player.jersey_number} ` : ""}
                      {player.first_name && player.last_name
                        ? `${player.first_name} ${player.last_name}`
                        : player.display_name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Skottyp">
                <input
                  value={shotType}
                  onChange={(e) => setShotType(e.target.value)}
                  className="fb-input"
                  placeholder="T.ex. direktskott"
                />
              </Field>

              <Field label="Notering">
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="fb-input"
                  placeholder="Valfritt"
                />
              </Field>
            </div>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="fb-btn fb-btn-primary w-full text-sm disabled:opacity-60"
          >
            {saving ? "Sparar..." : "Spara skott"}
          </button>
        </form>
      </div>
    </main>
  );
}



function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-white/75">
        {label}
      </span>
      {children}
    </label>
  );
}