import { Suspense } from "react";
import TabataCardsClient from "../ui/TabataCardsClient";
import TabataHandler from "@/ui/TabataHandler";
import { TabataSettingsProvider } from "@/helpers/TabataSettingsContext";

import { Tabata } from "@/helpers/Tabata";

export default function Home() {
  return (
    <main className="min-h-screen bg-linear-to-b from-sky-700 to-sky-800 p-10">
      <div className="mx-auto max-w-4xl">
        <TabataSettingsProvider>
          <div className="w-full max-w-4xl mx-auto mb-8">
            <h1 className="mb-8 text-6xl font-bold text-gray-100 underline underline-offset-8 italic text-shadow-lg">
              Tabata Timer
            </h1>
          </div>

          <div className="w-full max-w-4xl mx-auto mb-4">
            <h2 className="mb-4 text-4xl font-semibold text-gray-200 italic text-shadow-lg">
              Timer
            </h2>

            <TabataHandler apiUrl={process.env.API_URL || ""} />
          </div>

          <div className="w-full max-w-4xl mx-auto">
            <h2 className="mb-4 text-4xl font-semibold text-gray-200 italic text-shadow-lg">
              Recent Tabatas
            </h2>

            <div className="space-y-4 mb-8">
              <Suspense fallback={<div>Loading tabatas...</div>}>
                <TabataCards />
              </Suspense>
            </div>
          </div>
        </TabataSettingsProvider>
      </div>
    </main>
  );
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
  const pageSize = 3;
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