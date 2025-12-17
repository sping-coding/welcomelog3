import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface TrialData {
  eventInfo?: {
    eventName: string;
    eventDuration: number;
    eventSchedule: string[];
  };
  loadingScreen?: Record<string, unknown>;
  endingScreen?: Record<string, unknown>;
  guestbook?: Record<string, unknown>;
  qrCode?: Record<string, unknown>;
  visitors?: Array<{
    id: string;
    name: string;
    relationship: string;
    message: string;
    registeredAt: string;
  }>;
}

interface TrialModeContextType {
  isTrialMode: boolean;
  setTrialMode: (value: boolean) => void;
  trialData: TrialData;
  setTrialData: (data: TrialData) => void;
  updateTrialData: (key: keyof TrialData, value: unknown) => void;
  clearTrialData: () => void;
}

const TRIAL_STORAGE_KEY = "welcomelog_trial_data";
const TRIAL_MODE_KEY = "welcomelog_trial_mode";

const TrialModeContext = createContext<TrialModeContextType | undefined>(undefined);

export const TrialModeProvider = ({ children }: { children: ReactNode }) => {
  const [isTrialMode, setIsTrialMode] = useState<boolean>(() => {
    const stored = localStorage.getItem(TRIAL_MODE_KEY);
    return stored === "true";
  });

  const [trialData, setTrialDataState] = useState<TrialData>(() => {
    const stored = localStorage.getItem(TRIAL_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  });

  useEffect(() => {
    localStorage.setItem(TRIAL_MODE_KEY, String(isTrialMode));
  }, [isTrialMode]);

  useEffect(() => {
    if (isTrialMode) {
      localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(trialData));
    }
  }, [trialData, isTrialMode]);

  const setTrialMode = (value: boolean) => {
    setIsTrialMode(value);
    if (!value) {
      clearTrialData();
    }
  };

  const setTrialData = (data: TrialData) => {
    setTrialDataState(data);
  };

  const updateTrialData = (key: keyof TrialData, value: unknown) => {
    setTrialDataState((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearTrialData = () => {
    setTrialDataState({});
    localStorage.removeItem(TRIAL_STORAGE_KEY);
    localStorage.removeItem(TRIAL_MODE_KEY);
  };

  return (
    <TrialModeContext.Provider
      value={{
        isTrialMode,
        setTrialMode,
        trialData,
        setTrialData,
        updateTrialData,
        clearTrialData,
      }}
    >
      {children}
    </TrialModeContext.Provider>
  );
};

export const useTrialMode = () => {
  const context = useContext(TrialModeContext);
  if (context === undefined) {
    throw new Error("useTrialMode must be used within a TrialModeProvider");
  }
  return context;
};
