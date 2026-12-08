import { Suspense } from "react";
import TabataCardsClient from "../ui/TabataCardsClient";
import TabataHandler from "@/ui/TabataHandler";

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

        <div className="space-y-4 mb-8">
          <Suspense fallback={<div>Loading tabatas...</div>}>
            <TabataCards />
          </Suspense>
        </div>

        <TabataHandler />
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

async function getTabatas({pageNumber, pageSize }: {pageNumber: number, pageSize: number}): Promise<{ tabatas: Tabata[], totalPages: number }> {
  const response = await fetch(
    `${process.env.API_URL}/api/tabatas?pageNumber=${pageNumber}&pageSize=${pageSize}`,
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
  const pageSize = 1;
  const initialData = await getTabatas({ pageNumber: 1, pageSize });

  return (
    <TabataCardsClient
      apiUrl={process.env.API_URL || ""}
      initialTabatas={initialData.tabatas}
      initialTotalPages={initialData.totalPages}
      pageSize={pageSize}
    />
  );
}