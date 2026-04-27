import Link from "next/link";
import { canManageMatches, getAuthContext } from "@/lib/auth-role";
import NewMatchForm from "@/components/matches/NewMatchForm";

export default async function NewMatchPage() {
  const auth = await getAuthContext();

  if (!canManageMatches(auth)) {
    return (
      <main className="min-h-screen text-white">
        <div className="mx-auto max-w-4xl px-6 py-10">
          <Link href="/dashboard" className="fb-link text-sm">
            ← Tillbaka
          </Link>

          <section className="fb-card mt-6 p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.2em] text-red-200/70">
              Ingen behörighet
            </p>

            <h1 className="mt-2 text-3xl font-semibold">
              Du kan inte skapa match
            </h1>

            <p className="mt-3 text-base fb-muted">
              Endast admin, coach eller superadmin kan skapa matcher.
            </p>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-4xl px-6 py-10">
        <Link href="/dashboard" className="fb-link text-sm">
          ← Tillbaka
        </Link>

        <section className="fb-card mt-6 p-6 md:p-8">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              Ny match
            </p>

            <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
              Skapa match
            </h1>

            <p className="mt-3 text-base fb-muted">
              Välj lag, ange motstånd och bygg grunden för live-loggning och analys.
            </p>
          </div>

          <NewMatchForm organizationId={auth?.organization?.id ?? null} />
        </section>
      </div>
    </main>
  );
}