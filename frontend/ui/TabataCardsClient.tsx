"use client";

import { TimerReset } from "lucide-react";
import { useState } from "react";

import { Tabata } from "@/helpers/Tabata";
import { useTabataSettings } from "../helpers/TabataSettingsContext";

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
  pageSize
}: TabataCardsClientProps) {
  const { settings, setSettings } = useTabataSettings();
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

    function timerString({workSeconds, restSeconds, roundCount}: {workSeconds: number, restSeconds: number, roundCount: number}) {
      const workMinutes = Math.floor(workSeconds / 60);
      const workRemainingSeconds = workSeconds % 60;
      const restMinutes = Math.floor(restSeconds / 60);
      const restRemainingSeconds = restSeconds % 60;

      const totalTime = workSeconds * roundCount + restSeconds * (roundCount - 1);
      const totalTimeString = !(workSeconds <= 0 || restSeconds <= 0 || roundCount <= 0) ? `${Math.floor(totalTime / 60)}:${(totalTime % 60).toString().padStart(2, '0')}` : '0:00';

      return `${workMinutes}:${workRemainingSeconds.toString().padStart(2, '0')} | ${restMinutes}:${restRemainingSeconds.toString().padStart(2, '0')} | ${roundCount} => ${totalTimeString}`;
    }

  return (
    <div className="space-y-4 mx-auto w-full">
      {tabatas.map((tabata: Tabata) => (
        <button
          type="button"
          onClick={() => {
              if (!settings.timerStarted) {
                setSettings({
                  timerStarted: false,
                  workSeconds: tabata.workSeconds,
                  restSeconds: tabata.restSeconds,
                  roundCount: tabata.roundCount,
                });
              }
            }
          }
          className="w-full max-w-xl flex items-center gap-3 rounded-4xl bg-linear-to-b from-orange-300 to-orange-400 p-6 shadow border-2 border-gray-800"
          key={tabata.id}
        >
          <div className="size-12 bg-linear-to-b from-gray-700 to-gray-800 rounded-xl border-2 border-gray-800 flex justify-center items-center">
            <TimerReset className="size-6 text-gray-200" />
          </div>
          
          <div>
            <h3 className="text-left text-lg font-semibold">{timerString({workSeconds: tabata.workSeconds, restSeconds: tabata.restSeconds, roundCount: tabata.roundCount})}</h3>

            <p className="text-gray-800 font-semibold">
              Work: {tabata.workSeconds}s | Rest: {tabata.restSeconds}s | Rounds: {tabata.roundCount}
            </p>
          </div>
        </button>
      ))}

      {error && <p role="alert" className="text-red-600">{error}</p>}

      {pageNumber < totalPages && (
        <div className="w-full">
          <button
            className="shadow w-full max-w-xl rounded-2xl bg-linear-to-b from-gray-700 to-gray-800 border-2 border-gray-800 px-4 py-2 font-semibold text-gray-200 disabled:opacity-50 text-xl"
            disabled={isLoading}
            onClick={loadMore}
            type="button"
          >
            {isLoading ? "Loading..." : "Load more tabatas"}
          </button>
        </div>
      )}
    </div>
  );
}
