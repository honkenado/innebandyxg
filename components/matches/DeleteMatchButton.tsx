"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  matchId: string;
  redirectTo?: string;
};

export default function DeleteMatchButton({ matchId, redirectTo }: Props) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Vill du verkligen radera matchen? All live-loggning, skott, situationer, formationer och matchtrupp tas bort."
    );

    if (!confirmed) return;

    setDeleting(true);

    const res = await fetch(`/api/matches/${matchId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Kunde inte radera matchen.");
      setDeleting(false);
      return;
    }

    if (redirectTo) {
      router.push(redirectTo);
    } else {
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="fb-btn fb-btn-danger min-h-[40px] px-3 text-sm cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
    >
      {deleting ? "Raderar..." : "Radera"}
    </button>
  );
}