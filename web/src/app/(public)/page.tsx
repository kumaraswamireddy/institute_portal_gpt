import InstitutesList from "./_components/institutes-list";

export const revalidate = 0; // always fresh in dev

export default async function HomePage() {
  // Server Component: initial load with first page
  // Apis are client-safe too; here we render a client list which will fetch itself.
  return (
    <main className="mx-auto max-w-5xl p-6 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Explore Institutes</h1>
        <p className="text-sm text-gray-600">
          Search institutes and browse their courses.
        </p>
      </header>
      <InstitutesList />
    </main>
  );
}
