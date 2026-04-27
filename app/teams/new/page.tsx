import Link from "next/link";
import { canManageTeams, getAuthContext } from "@/lib/auth-role";
import NewTeamForm from "@/components/teams/NewTeamForm";

export default async function NewTeamPage() {
  const auth = await getAuthContext();

  if (!canManageTeams(auth)) {
    return (
      <main className="min-h-screen text-white">
        <div className="mx-auto max-w-3xl px-6 py-10">
          <Link href="/dashboard" className="fb-link text-sm">
            ← Tillbaka
          </Link>

          <section className="fb-card mt-6 p-6 md:p-8">
            <p className="text-xs uppercase tracking-[0.2em] text-red-200/70">
              Ingen behörighet
            </p>

            <h1 className="mt-2 text-3xl font-semibold">
              Du kan inte skapa lag
            </h1>

            <p className="mt-3 text-base fb-muted">
              Endast admin eller superadmin kan skapa nya lag.
            </p>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/dashboard" className="fb-link text-sm">
          ← Tillbaka
        </Link>

        <section className="fb-card mt-6 p-6 md:p-8">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              Nytt lag
            </p>

            <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
              Skapa lag
            </h1>

            <p className="mt-3 text-base fb-muted">
              Börja med att skapa laget du vill logga matcher, trupp och analys för.
            </p>
          </div>

          <NewTeamForm organizationId={auth?.organization?.id ?? null} />
        </section>
      </div>
    </main>
  );
}