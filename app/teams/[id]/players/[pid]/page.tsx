import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type EditPlayerPageProps = {
  params: Promise<{
    id: string;
    pid: string;
  }>;
};

export default async function EditPlayerPage({ params }: EditPlayerPageProps) {
  const { id, pid } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: team } = await supabase
    .from("teams")
    .select("id, name")
    .eq("id", id)
    .single();

  if (!team) notFound();

  const { data: player } = await supabase
    .from("players")
    .select(
      "id, first_name, last_name, display_name, jersey_number, position, handedness, is_active"
    )
    .eq("id", pid)
    .eq("team_id", id)
    .single();

  if (!player) {
  notFound();
}
const safePlayer = player;

  async function updatePlayer(formData: FormData) {
    "use server";

    const firstName = String(formData.get("firstName") ?? "").trim();
    const lastName = String(formData.get("lastName") ?? "").trim();
    const jerseyNumber = String(formData.get("jerseyNumber") ?? "").trim();
    const position = String(formData.get("position") ?? "").trim();
    const handedness = String(formData.get("handedness") ?? "").trim();
    const isActive = formData.get("isActive") === "on";

    const displayName = `${firstName} ${lastName}`.replace(/\s+/g, " ").trim();

    const supabase = await createClient();

    await supabase
      .from("players")
      .update({
        first_name: firstName || null,
        last_name: lastName || null,
        display_name: displayName || safePlayer.display_name,
        jersey_number: jerseyNumber ? Number(jerseyNumber) : null,
        position: position || null,
        handedness: handedness || null,
        is_active: isActive,
      })
      .eq("id", pid)
      .eq("team_id", id);

    revalidatePath(`/teams/${id}/players`);
    revalidatePath(`/teams/${id}/players/${pid}`);
  }

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <Link href={`/teams/${id}/players`} className="fb-link text-sm">
          ← Tillbaka till truppen
        </Link>

        <section className="fb-card mt-6 p-5 sm:p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Redigera spelare
          </p>

          <h1 className="mt-2 text-3xl font-semibold">
            {player.display_name}
          </h1>

          <form action={updatePlayer} className="mt-6 grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Förnamn">
                <input
                  name="firstName"
                  defaultValue={player.first_name ?? ""}
                  className="fb-input"
                />
              </Field>

              <Field label="Efternamn">
                <input
                  name="lastName"
                  defaultValue={player.last_name ?? ""}
                  className="fb-input"
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Tröjnummer">
                <input
                  name="jerseyNumber"
                  defaultValue={player.jersey_number ?? ""}
                  className="fb-input"
                  inputMode="numeric"
                />
              </Field>

              <Field label="Position">
                <select
                  name="position"
                  defaultValue={player.position ?? ""}
                  className="fb-select"
                >
                  <option value="">Ej satt</option>
                  <option value="Back">Back</option>
                  <option value="Center">Center</option>
                  <option value="Forward">Forward</option>
                  <option value="Målvakt">Målvakt</option>
                </select>
              </Field>

              <Field label="Fattning">
                <select
                  name="handedness"
                  defaultValue={player.handedness ?? ""}
                  className="fb-select"
                >
                  <option value="">Ej satt</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </Field>
            </div>

            <label className="fb-soft flex items-center gap-3 px-3 py-3 text-sm">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={player.is_active}
              />
              Aktiv spelare
            </label>

            <button type="submit" className="fb-btn fb-btn-primary">
              Spara ändringar
            </button>
          </form>
        </section>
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
      <span className="mb-1 block text-sm font-medium text-white/75">
        {label}
      </span>
      {children}
    </label>
  );
}