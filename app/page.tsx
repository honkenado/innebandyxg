import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl items-center px-6">
      <div>
        <h1 className="text-4xl font-semibold">Floorball XG</h1>
        <p className="mt-4 max-w-2xl text-lg text-gray-600">
          Logga farliga matchsituationer, räkna situationsbaserad xG och bygg
          analys för innebandy.
        </p>

        <div className="mt-6 flex gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-black px-5 py-3 text-white"
          >
            Kom igång
          </Link>
          <Link
            href="/dashboard"
            className="rounded-xl border px-5 py-3"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}