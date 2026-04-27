import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type SearchParams = Promise<{
  error?: string;
  success?: string;
}>;

export default async function JoinTeamPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-xl px-4 py-10">
        <Link href="/dashboard" className="fb-link text-sm">
          ← Dashboard
        </Link>

        <section className="fb-card mt-6 p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Gå med i lag
          </p>

          <h1 className="mt-2 text-3xl font-semibold">Ange lagkod</h1>

          <p className="mt-3 text-sm fb-muted">
            Skriv in lagets LAG-ID för att koppla ditt konto till rätt lag.
          </p>

          {params.error ? (
            <div className="mt-5 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
              {params.error}
            </div>
          ) : null}

          {params.success ? (
            <div className="mt-5 rounded-2xl border border-lime-400/20 bg-lime-500/10 px-4 py-3 text-sm text-lime-100">
              {params.success}
            </div>
          ) : null}

          <form action="/api/join-team" method="post" className="mt-6 grid gap-4">
            <label>
              <span className="mb-2 block text-sm font-medium text-white/70">
                LAG-ID
              </span>

              <input
                name="teamCode"
                required
                placeholder="Exempel: e734e21c"
                className="fb-input"
              />
            </label>

            <button type="submit" className="fb-btn fb-btn-primary">
              Gå med i lag
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}