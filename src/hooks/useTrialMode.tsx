/**
 * useTrialMode.tsx
 * 
 * 체험 모드 관리 훅
 * - 비로그인 사용자의 웰컴록 체험 데이터 관리
 * - localStorage에 임시 저장
 * 
 * ========================================
 * 🔥 FIREBASE 연동 시 고려사항
 * ========================================
 * 
 * 이 훅은 로그인하지 않은 사용자용이므로 Firebase 연동 불필요.
 * 
 * 체험 완료 후 회원가입 시:
 * 1. trialData를 Firestore welcomeLogs 컬렉션으로 마이그레이션
 * 2. 회원가입 성공 후 clearTrialData() 호출
 * 
 * 마이그레이션 플로우:
 * 1. 회원가입 완료 → user.uid 획득
 * 2. trialData 조회
 * 3. welcomeLogs 컬렉션에 새 문서 생성 (ownerId: user.uid)
 * 4. 체험 중 입력한 이벤트 정보, 커스텀 설정 등 저장
 * 5. localStorage 데이터 삭제 (clearTrialData)
 * ========================================
 */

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
