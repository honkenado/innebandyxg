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
    <main className="min-h-screen text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-6 py-10">
        <div className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="hidden lg:flex flex-col justify-center">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.25em] text-white/40">
                Floorball XG
              </p>
              <h1 className="mt-4 text-5xl font-semibold leading-tight">
                Live-loggning,
                <br />
                analys och
                <br />
                matchkänsla.
              </h1>
              <p className="mt-5 max-w-lg text-base fb-muted">
                Bygg trupp, skapa matcher, logga situationer live och analysera
                xG i ett modernt verktyg med tydlig innebandy-känsla.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="fb-badge fb-badge-blue">Live XG</span>
                <span className="fb-badge fb-badge-home">Shot map</span>
                <span className="fb-badge fb-badge-away">Matchtrupp</span>
                <span className="fb-badge fb-badge-pink">Analys</span>
              </div>
            </div>
          </section>

          <section className="fb-card w-full max-w-xl p-6 md:p-8 lg:ml-auto">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                Välkommen
              </p>
              <h2 className="mt-2 text-3xl font-semibold">Floorball XG</h2>
              <p className="mt-2 text-sm fb-muted">
                Logga matchsituationer och analysera xG.
              </p>
            </div>

            <div className="fb-panel mt-6 flex p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setMessage("");
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  mode === "login"
                    ? "bg-[var(--fb-blue)] text-[#04111d] shadow-[var(--fb-shadow-blue)]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                Logga in
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setMessage("");
                }}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  mode === "register"
                    ? "bg-[var(--fb-orange)] text-[#1f0b00] shadow-[var(--fb-shadow-orange)]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                Skapa konto
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === "register" && (
                <Field label="Namn">
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="fb-input"
                    placeholder="Henrik Svensson"
                  />
                </Field>
              )}

              <Field label="E-post">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="fb-input"
                  placeholder="du@mail.se"
                  required
                />
              </Field>

              <Field label="Lösenord">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="fb-input"
                  placeholder="Minst 6 tecken"
                  required
                />
              </Field>

              {message && (
                <div
                  className={`fb-soft px-4 py-3 text-sm ${
                    message.toLowerCase().includes("konto skapat")
                      ? "text-emerald-300"
                      : "text-red-300"
                  }`}
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="fb-btn fb-btn-primary w-full text-sm disabled:opacity-50"
              >
                {loading
                  ? "Jobbar..."
                  : mode === "login"
                  ? "Logga in"
                  : "Skapa konto"}
              </button>
            </form>
          </section>
        </div>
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
      <span className="mb-1 block text-sm font-medium text-white/75">{label}</span>
      {children}
    </label>
  );
}