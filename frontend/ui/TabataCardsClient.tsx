"use client";

import { useState } from "react";

interface Tabata {
  id: number;
  roundCount: number;
  workSeconds: number;
  restSeconds: number;
  createdAtUtc: string;
}

interface TabataCardsClientProps {
  apiUrl: string;
  initialTabatas: Tabata[];
  initialTotalPages: number;
  pageSize: number;
}

export default function TabataCardsClient({
  apiUrl,
  initialTabatas,
  initialTotalPages,
  pageSize,
}: TabataCardsClientProps) {
  const [tabatas, setTabatas] = useState(initialTabatas);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    setIsLoading(true);
    setError(null);

    try {
      const nextPage = pageNumber + 1;
      const response = await fetch(
        `${apiUrl}/api/tabatas?pageNumber=${nextPage}&pageSize=${pageSize}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch more tabatas");
      }

      const data: { tabatas: Tabata[]; totalPages: number } =
        await response.json();

      setTabatas((currentTabatas) => [...currentTabatas, ...data.tabatas]);
      setPageNumber(nextPage);
      setTotalPages(data.totalPages);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to fetch more tabatas"
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {tabatas.map((tabata) => (
        <div className="rounded-lg bg-white p-6 shadow-sm" key={tabata.id}>
          <h3 className="text-lg font-semibold">Tabata {tabata.id}</h3>
          <p className="mt-2 text-gray-600">
            Rounds: {tabata.roundCount} | Work: {tabata.workSeconds}s | Rest:{" "}
            {tabata.restSeconds}s
          </p>
        </div>
      ))}

      {error && <p role="alert" className="text-red-600">{error}</p>}

      {pageNumber < totalPages && (
        <button
          className="shadow-sm w-full max-w-4xl rounded-lg bg-gray-200 px-4 py-2 font-semibold text-gray-600 disabled:opacity-50"
          disabled={isLoading}
          onClick={loadMore}
          type="button"
        >
          {isLoading ? "Loading..." : "Load more"}
        </button>
      )}
    </>
  );
}
