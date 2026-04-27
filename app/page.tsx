import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto flex min-h-screen max-w-5xl items-center px-4 py-10 md:px-6">
        <section className="fb-card w-full overflow-hidden p-6 md:p-10">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.25em] text-cyan-200/60">
              Floorball XG
            </p>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-6xl">
              Logga, analysera och förstå innebandy bättre.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-7 text-white/65 md:text-lg">
              Live-logga matcher, bygg situationsbaserad xG och samla analys,
              laguppställningar och matchdata på ett ställe.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="fb-btn fb-btn-primary">
                Logga in
              </Link>

              <Link href="/register" className="fb-btn fb-btn-ghost">
                Skapa konto
              </Link>

              <Link href="/join-team" className="fb-btn fb-btn-ghost">
                Gå med i lag
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-3 md:grid-cols-3">
            <div className="fb-panel p-4">
              <span className="fb-badge fb-badge-home">Live</span>
              <h2 className="mt-3 text-lg font-semibold">Matchloggning</h2>
              <p className="mt-2 text-sm fb-muted">
                Logga skott, mål, block, räddningar och farliga situationer.
              </p>
            </div>

            <div className="fb-panel p-4">
              <span className="fb-badge fb-badge-blue">Analys</span>
              <h2 className="mt-3 text-lg font-semibold">XG & trender</h2>
              <p className="mt-2 text-sm fb-muted">
                Följ shot maps, zoner, matchbilder och lagets utveckling.
              </p>
            </div>

            <div className="fb-panel p-4">
              <span className="fb-badge fb-badge-orange">Lag</span>
              <h2 className="mt-3 text-lg font-semibold">Förening & lag</h2>
              <p className="mt-2 text-sm fb-muted">
                Koppla spelare och tränare till rätt lag med LAG-ID.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}