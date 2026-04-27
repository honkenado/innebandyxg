"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Team = {
  id: string;
  name: string;
};

type Props = {
  organizationId: string | null;
};

export default function NewMatchForm({ organizationId }: Props) {
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [teams, setTeams] = useState<Team[]>([]);
  const [teamId, setTeamId] = useState(searchParams.get("teamId") ?? "");
  const [opponentName, setOpponentName] = useState("");
  const [matchDate, setMatchDate] = useState("");
  const [venue, setVenue] = useState("");
  const [status, setStatus] = useState("planned");
  const [matchLocation, setMatchLocation] = useState<"home" | "away" | "neutral">("home");
const [loggingMode, setLoggingMode] = useState<"full" | "simple">("full");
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

    void loadTeams();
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
  organization_id: organizationId,
  opponent_name: opponentName,
        match_date: matchDate ? new Date(matchDate).toISOString() : null,
        venue: venue || null,
        status,
match_location: matchLocation,
logging_mode: loggingMode,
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
    <form onSubmit={handleSubmit} className="mt-8 grid gap-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <Field label="Lag">
          <select
            value={teamId}
            onChange={(e) => setTeamId(e.target.value)}
            className="fb-select"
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
        </Field>
      </div>

      <div className="md:col-span-2">
        <Field label="Motståndare">
          <input
            value={opponentName}
            onChange={(e) => setOpponentName(e.target.value)}
            className="fb-input"
            placeholder="IBK Motstånd"
            required
          />
        </Field>
      </div>

      <Field label="Datum & tid">
        <input
          type="datetime-local"
          value={matchDate}
          onChange={(e) => setMatchDate(e.target.value)}
          className="fb-input"
        />
      </Field>

      <Field label="Arena">
        <input
          value={venue}
          onChange={(e) => setVenue(e.target.value)}
          className="fb-input"
          placeholder="Sporthallen"
        />
      </Field>

      <Field label="Status">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="fb-select"
        >
          <option value="planned">Planerad</option>
          <option value="live">Live</option>
          <option value="finished">Färdigspelad</option>
        </select>
      </Field>
      <Field label="Hemma / borta">
  <select
    value={matchLocation}
    onChange={(e) =>
      setMatchLocation(e.target.value as "home" | "away" | "neutral")
    }
    className="fb-select"
  >
    <option value="home">Hemmamatch</option>
    <option value="away">Bortamatch</option>
    <option value="neutral">Neutral plan</option>
  </select>
</Field>

<Field label="Loggning">
  <select
    value={loggingMode}
    onChange={(e) =>
      setLoggingMode(e.target.value as "full" | "simple")
    }
    className="fb-select"
  >
    <option value="full">Full xG-loggning</option>
    <option value="simple">Enkel skottloggning</option>
  </select>
</Field>

      <div className="md:col-span-2">
        <Field label="Anteckningar">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="fb-textarea"
            placeholder="Valfria matchnoteringar"
          />
        </Field>
      </div>

      {errorMessage && (
        <div className="md:col-span-2">
          <div className="fb-soft px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        </div>
      )}

      <div className="md:col-span-2 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="fb-btn fb-btn-primary text-sm disabled:opacity-50"
        >
          {saving ? "Sparar..." : "Skapa match"}
        </button>
      </div>
    </form>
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