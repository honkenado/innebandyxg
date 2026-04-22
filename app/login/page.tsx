"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
            },
          },
        });

        if (error) throw error;

        setMessage("Konto skapat. Kolla din mail om verifiering är aktiverad.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Något gick fel.";
      setMessage(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6">
      <div className="w-full rounded-2xl border p-6 shadow-sm">
        <h1 className="mb-2 text-2xl font-semibold">Floorball XG</h1>
        <p className="mb-6 text-sm text-gray-600">
          Logga matchsituationer och analysera xG.
        </p>

        <div className="mb-4 flex gap-2">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`rounded-xl px-4 py-2 text-sm ${
              mode === "login" ? "bg-black text-white" : "border"
            }`}
          >
            Logga in
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`rounded-xl px-4 py-2 text-sm ${
              mode === "register" ? "bg-black text-white" : "border"
            }`}
          >
            Skapa konto
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1 block text-sm font-medium">Namn</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border px-3 py-2"
                placeholder="Henrik Svensson"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">E-post</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border px-3 py-2"
              placeholder="du@mail.se"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Lösenord</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border px-3 py-2"
              placeholder="Minst 6 tecken"
              required
            />
          </div>

          {message && (
            <p className="rounded-xl bg-gray-100 px-3 py-2 text-sm">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            {loading
              ? "Jobbar..."
              : mode === "login"
              ? "Logga in"
              : "Skapa konto"}
          </button>
        </form>
      </div>
    </main>
  );
}