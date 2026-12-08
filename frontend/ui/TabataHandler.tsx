'use client'

import { Pause, Play, Timer, TimerOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useTabataSettings } from "../helpers/TabataSettingsContext";

export default function TabataHandler({apiUrl}: {apiUrl: string}) {
  const [timerStarted, setTimerStarted] = useState(false);
  const { settings, setSettings } = useTabataSettings();
  const { workSeconds, restSeconds, roundCount } = settings;

  const [error, setError] = useState<string | null>(null);

  async function insert({workSeconds, restSeconds, roundCount}: { workSeconds: number, restSeconds: number, roundCount: number} ) {
    setError(null);

    try {
      fetch(
        `${apiUrl}/api/tabatas`,
        {
          method: 'POST',
          body: JSON.stringify({
            RoundCount: roundCount,
            WorkSeconds: workSeconds,
            RestSeconds: restSeconds,
          }),
          headers: {
            'Accept': 'application/json, text/plain, */*',
            'Content-Type': 'application/json'
          }
        }
      ).then(res => res.json())
      .then(res => alert(res.message));
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to create a new tabata"
      );
    }
  }

  useEffect(() => {
    setSettings({
      timerStarted: timerStarted,
      workSeconds: settings.workSeconds,
      restSeconds: settings.restSeconds,
      roundCount: settings.roundCount,
    });

    const tabata: { workSeconds: number, restSeconds: number, roundCount: number} = {
      workSeconds: settings.workSeconds,
      restSeconds: settings.restSeconds,
      roundCount: settings.roundCount
    };

    if (timerStarted) insert(tabata);
  }, [timerStarted]);

  return (
    <div className="bg-linear-to-b from-orange-300 to-orange-400 shadow-lg border-2 p-6 rounded-4xl border-gray-800 w-fit max-w-4xl">
      <div className="relative">
        <TabataForm
          timerStarted={timerStarted}
          setTimerStarted={setTimerStarted}
          workSeconds={workSeconds}
          setWorkSeconds={(value) =>
            setSettings((current) => ({ ...current, workSeconds: value }))
          }
          restSeconds={restSeconds}
          setRestSeconds={(value) =>
            setSettings((current) => ({ ...current, restSeconds: value }))
          }
          roundCount={roundCount}
          setRoundCount={(value) =>
            setSettings((current) => ({ ...current, roundCount: value }))
          }
        />

        {timerStarted && (
          <div className="absolute inset-0">
            <TabataTimer
              setTimerStarted={setTimerStarted}
              workSeconds={workSeconds}
              restSeconds={restSeconds}
              roundCount={roundCount}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function TabataTimer({setTimerStarted, workSeconds, restSeconds, roundCount}: {setTimerStarted: (started: boolean) => void, workSeconds: number, restSeconds: number, roundCount: number}) {
  const [currentRound, setCurrentRound] = useState(1);
  const [isWorkPhase, setIsWorkPhase] = useState(true);
  const [timeLeft, setTimeLeft] = useState(workSeconds);

  const [isPaused, setIsPaused] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    
    if (!isPaused && timeLeft <= 0) {
      if (isWorkPhase) {
        if (currentRound < roundCount) {
          setIsWorkPhase(false);
          setTimeLeft(restSeconds);
        } else {
          setFinished(true);
          return;
        }
      } else {
        setCurrentRound((prevRound) => prevRound + 1);
        setIsWorkPhase(true);
        setTimeLeft(workSeconds);
      }
    }

    const timerId = setInterval(() => {
      if (!isPaused) {
        setTimeLeft((prevTime) => prevTime - 1);
      }
    }, 1000);

    return () => clearInterval(timerId);
  }, [isPaused, timeLeft, isWorkPhase, currentRound, roundCount, workSeconds, restSeconds, setTimerStarted]);

  useEffect(() => {
    if (!finished) return;

    const timeoutId = setTimeout(() => setTimerStarted(false), 3000);
    return () => clearTimeout(timeoutId);
  }, [finished, setTimerStarted]);
  
  return (
    <>
    {finished ? (
    <div className="flex flex-col h-full items-center justify-center gap-2">
      <h1 className="w-full text-center text-2xl font-bold text-gray-800">Nice work!</h1>
      <h1 className="w-full text-center text-xl font-bold text-gray-800">Returning to main menu...</h1>
    </div>
    ) : (
    <div className="flex flex-col h-full items-center justify-center gap-2">
      <div className="relative flex-1">
        <div className="h-full flex flex-col items-center justify-center">
          <p className="text-gray-800 font-semibold text-center">
            Work: {workSeconds}s | Rest: {restSeconds}s | Rounds: {roundCount}
          </p>

            <div className=" w-full my-auto relative">
              { isPaused &&
              <div className="z-1 absolute -left-10 -right-10 bottom-0 top-0 flex justify-center items-center">
                <div className="w-full h-full shadow-lg p-4 border-2 rounded-sm bg-gray-200 flex flex-col justify-center items-center">
                  <Pause className="text-gray-800 size-16" />
                  <h1 className="w-full text-center text-4xl font-bold text-gray-800">Paused</h1>
                </div>
              </div>
              }

              <h1 className="w-full text-center text-2xl font-bold text-gray-800">Round {currentRound} / {roundCount}</h1>

              <h1 className="w-full text-center text-4xl font-bold text-gray-800">
                {timeLeft}s <span className={isWorkPhase ? "text-green-700" : "text-blue-700"}>
                  {isWorkPhase ? "work" : "rest"}
                </span>
              </h1>

              <div className="mt-2 flex-none w-full h-8">
                <progress
                  className="w-full h-full [&::-webkit-progress-bar]:border-2 [&::-webkit-progress-bar]:border-gray-800 [&::-webkit-progress-bar]:shadow [&::-webkit-progress-bar]:rounded-lg [&::-webkit-progress-value]:rounded-[7px] [&::-webkit-progress-bar]:bg-gray-800 [&::-moz-progress-bar]:bg-gray-200 [&::-webkit-progress-value]:bg-gray-200"
                  value={isWorkPhase ? workSeconds - timeLeft : restSeconds - timeLeft}
                  max={isWorkPhase ? workSeconds : restSeconds}
                />
              </div>
          </div>
        </div>
      </div>

      <div className="w-full flex gap-2">
        <button onClick={() => setIsPaused(!isPaused)} className="flex flex-col items-center w-full shadow-sm rounded-lg border-2 bg-linear-to-b from-gray-700 to-gray-800 border-gray-800 px-4 py-2 font-semibold text-gray-200 disabled:opacity-50">
          {isPaused ? <Play className="inline-block size-6" strokeWidth={2} /> : <Pause className="inline-block size-6" strokeWidth={2} />}
          
          <div className="">
              <h3 className="text-left text-lg font-semibold text-gray-200">{isPaused ? "Resume" : "Pause"}</h3>
          </div>
        </button>

        <button disabled={isPaused} onClick={() => setTimerStarted(false)} className="flex flex-col justify-center items-center w-fit mx-auto shadow-sm rounded-lg border-2 bg-linear-to-b from-red-600 to-red-700 border-gray-800 px-4 py-2 font-semibold text-gray-200 disabled:opacity-50">
          <TimerOff className="inline-block size-6" strokeWidth={2} />
          
          <div className="">
              <h3 className="text-left text-lg font-semibold text-gray-200">Stop</h3>
          </div>
        </button>
      </div>
    </div>
    )}
    </>
  );
}

function TabataForm({
    timerStarted, setTimerStarted,
    workSeconds, setWorkSeconds,
    restSeconds, setRestSeconds,
    roundCount, setRoundCount
  }: {
    timerStarted: boolean, setTimerStarted: (started: boolean) => void,
    workSeconds: number, setWorkSeconds: (seconds: number) => void,
    restSeconds: number, setRestSeconds: (seconds: number) => void,
    roundCount: number, setRoundCount: (count: number) => void
  }) {

  function timerString() {
    const workMinutes = Math.floor(workSeconds / 60);
    const workRemainingSeconds = workSeconds % 60;
    const restMinutes = Math.floor(restSeconds / 60);
    const restRemainingSeconds = restSeconds % 60;

    const totalTime = workSeconds * roundCount + restSeconds * (roundCount - 1);
    const totalTimeString = !(workSeconds <= 0 || restSeconds <= 0 || roundCount <= 0) ? `${Math.floor(totalTime / 60)}:${(totalTime % 60).toString().padStart(2, '0')}` : '0:00';

    return `${workMinutes}:${workRemainingSeconds.toString().padStart(2, '0')} | ${restMinutes}:${restRemainingSeconds.toString().padStart(2, '0')} | ${roundCount} => ${totalTimeString}`;
  }

  return (
    <form className={timerStarted ? "opacity-0" : ""} onSubmit={(e) => onSubmit(e, setTimerStarted)}>
      <fieldset disabled={timerStarted} className={timerStarted ? "pointer-events-none" : ""}>
        <table className="w-fit mb-2">
          <tbody className="">
            <tr>
              <td className="pr-1 pb-2">
                <label htmlFor="workSeconds">
                  <h3 className="text-lg font-semibold text-gray-800">Work for:</h3>
                </label>
              </td>
              <td className="px-1 pb-2">
                <input className="w-18 rounded-sm  border-2  border-gray-800 px-3 py-1.5 font-semibold" name="workSeconds" id="workSeconds"
                  min="0" max="3600" step="1" type="number"
                  value={workSeconds} onChange={(e) => setWorkSeconds(parseInt(e.target.value) || 0)} />
              </td>
              <td className="pl-1 pb-2">
                <label htmlFor="workSeconds">
                  <h3 className="text-lg font-semibold text-gray-800">seconds</h3>
                </label>
              </td>
            </tr>

            <tr>
              <td className="pr-1 pb-2">
                <label htmlFor="restSeconds">
                  <h3 className="text-lg font-semibold text-gray-800">Rest for:</h3>
                </label>
              </td>
              <td className="px-1 pb-2">
                <input className="w-18 rounded-sm  border-2  border-gray-800 px-3 py-1.5 font-semibold" name="restSeconds" id="restSeconds"
                  min="0" max="3600" step="1" type="number"
                  value={restSeconds} onChange={(e) => setRestSeconds(parseInt(e.target.value) || 0)} />
              </td>
              <td className="pl-1 pb-2">
                <label htmlFor="restSeconds">
                  <h3 className="text-lg font-semibold text-gray-800">seconds</h3>
                </label>
              </td>
            </tr>

            <tr>
              <td className="pr-1 pb-2">
                <label htmlFor="roundCount">
                  <h3 className="text-lg font-semibold text-gray-800">Repeat for:</h3>
                </label>
              </td>
              <td className="px-1 pb-2">
                <input className="w-18 rounded-sm  border-2  border-gray-800 px-3 py-1.5 font-semibold" name="roundCount" id="roundCount"
                  min="0" max="3600" step="1" type="number"
                  value={roundCount} onChange={(e) => setRoundCount(parseInt(e.target.value) || 0)} />
              </td>
              <td className="pl-1 pb-2">
                <label htmlFor="roundCount">
                  <h3 className="text-lg font-semibold text-gray-800">rounds</h3>
                </label>
              </td>
            </tr>
          </tbody>
        </table>
        
        <h3 className="text-center text-base font-semibold text-gray-800 ">{timerString()}</h3>

        <button type="submit" disabled={timerStarted || roundCount <= 0 || workSeconds <= 0 || restSeconds <= 0} className="flex flex-col items-center w-full shadow-sm rounded-lg border-2 bg-linear-to-b from-gray-700 to-gray-800 border-gray-800 px-4 py-2 font-semibold text-gray-200 disabled:opacity-50">
          <Timer className="inline-block size-6" strokeWidth={2} />
          <div className="">
              <h3 className="text-left text-lg font-semibold text-gray-200">Start timer</h3>
          </div>
        </button>
      </fieldset>
    </form>
  );
}

function onSubmit(event: React.SubmitEvent<HTMLFormElement>, setTimerStarted: (started: boolean) => void) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const roundCount = formData.get("roundCount");
  const workSeconds = formData.get("workSeconds");
  const restSeconds = formData.get("restSeconds");

  //alert(`Form submitted with round count: ${roundCount}, work seconds: ${workSeconds}, rest seconds: ${restSeconds}`);

  setTimerStarted(true);
}