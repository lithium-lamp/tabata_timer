"use client";

import { createContext, useContext, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

export interface TabataSettings {
  timerStarted: boolean;
  workSeconds: number;
  restSeconds: number;
  roundCount: number;
}

interface TabataSettingsContextValue {
  settings: TabataSettings;
  setSettings: Dispatch<SetStateAction<TabataSettings>>;
}

const TabataSettingsContext = createContext<TabataSettingsContextValue | null>(
  null
);

export function TabataSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<TabataSettings>({
    timerStarted: false,
    workSeconds: 0,
    restSeconds: 0,
    roundCount: 0,
  });

  return (
    <TabataSettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </TabataSettingsContext.Provider>
  );
}

export function useTabataSettings() {
  const context = useContext(TabataSettingsContext);

  if (!context) {
    throw new Error(
      "useTabataSettings must be used within a TabataSettingsProvider"
    );
  }

  return context;
}
