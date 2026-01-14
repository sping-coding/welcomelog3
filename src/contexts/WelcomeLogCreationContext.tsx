/**
 * WelcomeLogCreationContext.tsx
 * 
 * 웰컴록 생성 흐름에서 사용되는 임시 데이터 관리 Context
 * 
 * ========================================
 * 🔥 FIREBASE 연동 시 변경사항
 * ========================================
 * 
 * 현재는 메모리/sessionStorage에 임시 저장하지만,
 * Firebase 연동 시 다음과 같이 변경할 수 있습니다:
 * 
 * 1. Firestore에 임시 문서 저장:
 *    - users/{uid}/draftWelcomeLogs/{draftId} 컬렉션 사용
 *    - 결제 완료 시 실제 welcomeLogs 컬렉션으로 이동
 *    - 세션 종료 시 자동 삭제 (Cloud Functions 스케줄러)
 * 
 * 2. 결제 성공 콜백에서:
 *    - draftWelcomeLogs 문서를 welcomeLogs로 복사
 *    - draftWelcomeLogs 문서 삭제
 * ========================================
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { WelcomeLogData, WelcomeLogCustomization, QRSettings, GuestbookSettings } from "@/types/welcomeLog";

interface EventInfo {
  eventName: string;
  eventDays: number;
  eventDates: Date[];
  groomName?: string;
  brideName?: string;
  venue?: string;
  description?: string;
}

interface CreationData {
  planType: "free" | "standard" | "subscription";
  eventInfo: EventInfo | null;
  customization: WelcomeLogCustomization | null;
  qrSettings: QRSettings | null;
  guestbookSettings: GuestbookSettings | null;
}

interface WelcomeLogCreationContextType {
  creationData: CreationData;
  setPlanType: (plan: "free" | "standard" | "subscription") => void;
  setEventInfo: (info: EventInfo) => void;
  setCustomization: (customization: WelcomeLogCustomization) => void;
  setQRSettings: (settings: QRSettings) => void;
  setGuestbookSettings: (settings: GuestbookSettings) => void;
  resetCreationData: () => void;
  getFullWelcomeLogData: () => Omit<WelcomeLogData, "id" | "createdAt" | "updatedAt" | "ownerId"> | null;
}

const STORAGE_KEY = "welcomeLogCreationData";

const defaultCreationData: CreationData = {
  planType: "standard",
  eventInfo: null,
  customization: null,
  qrSettings: null,
  guestbookSettings: null,
};

const WelcomeLogCreationContext = createContext<WelcomeLogCreationContextType | undefined>(undefined);

export const WelcomeLogCreationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [creationData, setCreationData] = useState<CreationData>(() => {
    // sessionStorage에서 초기 데이터 로드
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // Date 객체 복원
        if (parsed.eventInfo?.eventDates) {
          parsed.eventInfo.eventDates = parsed.eventInfo.eventDates.map(
            (d: string) => new Date(d)
          );
        }
        return parsed;
      }
    } catch (e) {
      console.error("Failed to load creation data from storage:", e);
    }
    return defaultCreationData;
  });

  // creationData 변경 시 sessionStorage에 저장
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(creationData));
    } catch (e) {
      console.error("Failed to save creation data to storage:", e);
    }
  }, [creationData]);

  const setPlanType = (plan: "free" | "standard" | "subscription") => {
    setCreationData(prev => ({ ...prev, planType: plan }));
  };

  const setEventInfo = (info: EventInfo) => {
    setCreationData(prev => ({ ...prev, eventInfo: info }));
  };

  const setCustomization = (customization: WelcomeLogCustomization) => {
    setCreationData(prev => ({ ...prev, customization }));
  };

  const setQRSettings = (settings: QRSettings) => {
    setCreationData(prev => ({ ...prev, qrSettings: settings }));
  };

  const setGuestbookSettings = (settings: GuestbookSettings) => {
    setCreationData(prev => ({ ...prev, guestbookSettings: settings }));
  };

  const resetCreationData = () => {
    setCreationData(defaultCreationData);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  /**
   * 최종 웰컴록 데이터 생성
   * 결제 완료 시 이 데이터를 Firestore에 저장
   */
  const getFullWelcomeLogData = (): Omit<WelcomeLogData, "id" | "createdAt" | "updatedAt" | "ownerId"> | null => {
    if (!creationData.eventInfo) {
      console.error("Event info is required");
      return null;
    }

    const { eventInfo, planType, customization, qrSettings, guestbookSettings } = creationData;
    const sortedDates = [...eventInfo.eventDates].sort((a, b) => a.getTime() - b.getTime());
    
    const formatDate = (date: Date): string => {
      return date.toISOString().split("T")[0]; // YYYY-MM-DD
    };

    return {
      eventName: eventInfo.eventName,
      eventDates: eventInfo.eventDates,
      startDate: formatDate(sortedDates[0]),
      endDate: formatDate(sortedDates[sortedDates.length - 1]),
      status: "upcoming",
      visitorCount: 0,
      planType,
      retentionDays: planType === "subscription" ? null : planType === "standard" ? 30 : 7,
      hasPassword: false,
      isTransferred: false,
      customization: customization || undefined,
      qrSettings: qrSettings || undefined,
      guestbookSettings: guestbookSettings || undefined,
    };
  };

  return (
    <WelcomeLogCreationContext.Provider
      value={{
        creationData,
        setPlanType,
        setEventInfo,
        setCustomization,
        setQRSettings,
        setGuestbookSettings,
        resetCreationData,
        getFullWelcomeLogData,
      }}
    >
      {children}
    </WelcomeLogCreationContext.Provider>
  );
};

export const useWelcomeLogCreation = () => {
  const context = useContext(WelcomeLogCreationContext);
  if (!context) {
    throw new Error("useWelcomeLogCreation must be used within WelcomeLogCreationProvider");
  }
  return context;
};

export default WelcomeLogCreationContext;
