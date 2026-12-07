import { Suspense } from "react";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 p-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-900">
          Tabata Timer
        </h1>

        <h2 className="mb-4 text-xl font-semibold text-gray-700">
          Your Tabatas
        </h2>

        <div className="space-y-4">
          <Suspense fallback={<div>Loading tabatas...</div>}>
            <TabataCards />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

interface Tabata {
  id: number;
  roundCount: number;
  workSeconds: number;
  restSeconds: number;
  createdAtUtc: string;
}

async function getTabatas(): Promise<Tabata[]> {
  const response = await fetch(
    `${process.env.API_URL}/api/tabatas`,
    {
      cache: "no-store",
    }
  );
  
  if (!response.ok) {
    throw new Error("Failed to fetch tabatas");
  }

  return response.json();
}

async function TabataCards() {
  const tabatas: Tabata[] = await getTabatas();

  return (
    <>
      {tabatas.map((tabata: Tabata) => (
        <TabataCard tabata={tabata} key={tabata.id} />
      ))}
    </>
  );
}

function TabataCard({ tabata }: { tabata: Tabata }) {
  return (
    <div className="rounded-lg bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">
          Tabata {tabata.id}
        </h3>

        <p className="mt-2 text-gray-600">
          Rounds: {tabata.roundCount} | Work: {tabata.workSeconds}s | Rest: {tabata.restSeconds}s
        </p>
    </div>
  );
}