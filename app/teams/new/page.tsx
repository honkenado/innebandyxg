"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

export default function NewTeamPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [clubName, setClubName] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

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

      const { data, error } = await supabase
        .from("teams")
        .insert({
          owner_user_id: user.id,
          name,
          club_name: clubName || null,
        })
        .select("id")
        .single();

      if (error) throw error;

      router.push(`/teams/${data.id}`);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte skapa laget."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-white/60 hover:text-white">
          ← Tillbaka
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-2xl font-semibold">Skapa lag</h1>
          <p className="mt-2 text-sm text-white/60">
            Börja med att skapa laget du vill logga matcher för.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Lagnamn</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="IBK Exempel"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Klubb/Förening
              </label>
              <input
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black px-3 py-2 text-white outline-none"
                placeholder="Exempel IF"
              />
            </div>

            {errorMessage && (
              <p className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black disabled:opacity-50"
            >
              {saving ? "Sparar..." : "Skapa lag"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}