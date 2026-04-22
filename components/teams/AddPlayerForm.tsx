"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  teamId: string;
};

export default function AddPlayerForm({ teamId }: Props) {
  const supabase = createClient();
  const router = useRouter();

  const [displayName, setDisplayName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [jerseyNumber, setJerseyNumber] = useState("");
  const [position, setPosition] = useState("");
  const [handedness, setHandedness] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrorMessage("");

    try {
      const { error } = await supabase.from("players").insert({
        team_id: teamId,
        display_name: displayName,
        first_name: firstName || null,
        last_name: lastName || null,
        jersey_number: jerseyNumber ? Number(jerseyNumber) : null,
        position: position || null,
        handedness: handedness || null,
      });

      if (error) throw error;

      setDisplayName("");
      setFirstName("");
      setLastName("");
      setJerseyNumber("");
      setPosition("");
      setHandedness("");

      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte lägga till spelare."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <h2 className="text-xl font-semibold text-white">Lägg till spelare</h2>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm font-medium text-white">
            Visningsnamn
          </label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
            placeholder="Adam Svensson"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-white">
            Förnamn
          </label>
          <input
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
            placeholder="Adam"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-white">
            Efternamn
          </label>
          <input
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
            placeholder="Svensson"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-white">
            Tröjnummer
          </label>
          <input
            value={jerseyNumber}
            onChange={(e) => setJerseyNumber(e.target.value)}
            type="number"
            className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
            placeholder="9"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-white">
            Position
          </label>
          <select
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
          >
            <option value="">Välj position</option>
            <option value="goalkeeper">Målvakt</option>
            <option value="defender">Back</option>
            <option value="center">Center</option>
            <option value="forward">Forward</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-white">
            Fattning
          </label>
          <select
            value={handedness}
            onChange={(e) => setHandedness(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
          >
            <option value="">Välj fattning</option>
            <option value="left">Left</option>
            <option value="right">Right</option>
          </select>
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
            {saving ? "Sparar..." : "Lägg till spelare"}
          </button>
        </div>
      </form>
    </div>
  );
}