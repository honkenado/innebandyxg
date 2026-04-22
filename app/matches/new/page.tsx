"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Team = {
  id: string;
  name: string;
};

export default function NewMatchPage() {
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [teams, setTeams] = useState<Team[]>([]);
  const [teamId, setTeamId] = useState(searchParams.get("teamId") ?? "");
  const [opponentName, setOpponentName] = useState("");
  const [matchDate, setMatchDate] = useState("");
  const [venue, setVenue] = useState("");
  const [status, setStatus] = useState("planned");
  const [notes, setNotes] = useState("");
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadTeams() {
      setLoadingTeams(true);

      const { data, error } = await supabase
        .from("teams")
        .select("id, name")
        .order("name", { ascending: true });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setTeams(data ?? []);
      }

      setLoadingTeams(false);
    }

    loadTeams();
  }, [supabase]);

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

      const payload = {
        team_id: teamId,
        opponent_name: opponentName,
        match_date: matchDate ? new Date(matchDate).toISOString() : null,
        venue: venue || null,
        status,
        notes: notes || null,
        created_by: user.id,
      };

      const { data, error } = await supabase
        .from("matches")
        .insert(payload)
        .select("id")
        .single();

      if (error) throw error;

      router.push(`/matches/${data.id}`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte skapa matchen."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-white/60 hover:text-white">
          ← Tillbaka
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-2xl font-semibold">Skapa match</h1>
          <p className="mt-2 text-sm text-white/60">
            Välj lag och skapa en ny match att logga.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium">Lag</label>
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                required
                disabled={loadingTeams}
              >
                <option value="">
                  {loadingTeams ? "Laddar lag..." : "Välj lag"}
                </option>
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium">Motståndare</label>
              <input
                value={opponentName}
                onChange={(e) => setOpponentName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="IBK Motstånd"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Datum & tid</label>
              <input
                type="datetime-local"
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Arena</label>
              <input
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="Sporthallen"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
              >
                <option value="planned">Planerad</option>
                <option value="live">Live</option>
                <option value="finished">Färdigspelad</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="mb-1 block text-sm font-medium">Anteckningar</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-28 w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="Valfria matchnoteringar"
              />
            </div>

            {errorMessage && (
              <p className="md:col-span-2 rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {errorMessage}
              </p>
            )}

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
              >
                {saving ? "Sparar..." : "Skapa match"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}