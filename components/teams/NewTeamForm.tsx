"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  organizationId: string | null;
};

export default function NewTeamForm({ organizationId }: Props) {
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
  organization_id: organizationId,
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
    <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
      <Field label="Lagnamn">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="fb-input"
          placeholder="IBK Exempel"
          required
        />
      </Field>

      <Field label="Klubb / Förening">
        <input
          value={clubName}
          onChange={(e) => setClubName(e.target.value)}
          className="fb-input"
          placeholder="Exempel IF"
        />
      </Field>

      {errorMessage && (
        <div className="fb-soft px-4 py-3 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="fb-btn fb-btn-primary text-sm disabled:opacity-50"
        >
          {saving ? "Sparar..." : "Skapa lag"}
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