"use client";

import { useState } from "react";

type Props = {
  teamId: string;
};

export default function AddTeamMemberForm({ teamId }: Props) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("player");
  const [message, setMessage] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setInviteUrl("");

    const res = await fetch("/api/team-members/add", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        teamId,
        email,
        role,
      }),
    });

    const data = await res.json();

    setLoading(false);
    setMessage(data.message || data.error || "Klart.");
    setInviteUrl(data.inviteUrl || "");

    if (res.ok) {
      setEmail("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-5 grid gap-3">
      <input
        type="email"
        placeholder="E-postadress"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="fb-input"
        required
      />

      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        className="fb-select"
      >
        <option value="admin">Admin</option>
        <option value="coach">Tränare</option>
        <option value="viewer">Läsare</option>
        <option value="player">Spelare</option>
      </select>

      <button
        type="submit"
        disabled={loading}
        className="fb-btn fb-btn-primary"
      >
        {loading ? "Lägger till..." : "Lägg till medlem"}
      </button>

      {message ? (
        <p className="text-sm text-white/70">{message}</p>
      ) : null}

      {inviteUrl ? (
        <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 p-3 text-sm text-cyan-100">
          <p className="font-semibold">Dela denna länk:</p>

          <a
  href={typeof window !== "undefined" ? inviteUrl : "#"}
  className="mt-1 block break-all font-semibold text-cyan-100 underline decoration-cyan-300/40 underline-offset-4 hover:text-white"
>
  {typeof window !== "undefined"
    ? `${window.location.origin}${inviteUrl}`
    : inviteUrl}
</a>
        </div>
      ) : null}
    </form>
  );
}