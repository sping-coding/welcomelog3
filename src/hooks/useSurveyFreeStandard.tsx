/**
 * useSurveyFreeStandard.tsx
 * 
 * 설문 조사 참여 시 스탠다드 1회 무료 혜택 관리 Hook
 * 
 * ========================================
 * 🎁 설문 조사 이벤트 정책
 * ========================================
 * 
 * 1. 설문 조사 참여 시 스탠다드 플랜 1회 무료 제공
 * 2. 행사 일정은 1일만 선택 가능 (무료 플랜과 동일)
 * 3. 나머지 커스텀 기능은 스탠다드와 동일
 * 4. 회원가입 첫 무료와 별도로 1회 추가 제공
 * 
 * ========================================
 * 🔥 FIREBASE 연동 시 변경사항
 * ========================================
 * 
 * 현재는 localStorage에 저장하지만,
 * Firebase 연동 시 다음과 같이 변경:
 * 
 * 1. Firestore users 컬렉션에 필드 추가:
 *    users/{uid} {
 *      ...
 *      hasUsedSurveyFreeStandard: boolean,  // 설문 무료 스탠다드 사용 여부
 *      surveyFreeStandardUsedAt: Timestamp | null,  // 사용 일시
 *      surveyCompletedAt: Timestamp | null  // 설문 완료 일시
 *    }
 * 
 * 2. 설문 조사 완료 시:
 *    - surveyCompletedAt = serverTimestamp() 로 업데이트
 * 
 * 3. 웰컴록 생성 시:
 *    - surveyFreeStandard 플랜으로 생성된 경우
 *    - hasUsedSurveyFreeStandard = true 로 업데이트
 * 
 * 4. 로그인 시:
 *    - Firestore에서 hasUsedSurveyFreeStandard 값 확인
 *    - Context에 반영
 * ========================================
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

const STORAGE_KEY = "welcomelog_survey_free_standard_used";
const SURVEY_COMPLETED_KEY = "welcomelog_survey_completed";

interface SurveyFreeStandardContextType {
  /** 설문 무료 스탠다드를 이미 사용했는지 여부 */
  hasUsedSurveyFreeStandard: boolean;
  /** 설문 조사를 완료했는지 여부 */
  hasSurveyCompleted: boolean;
  /** 설문 무료 스탠다드 사용 가능 여부 (= 설문 완료 && !사용완료) */
  canUseSurveyFreeStandard: boolean;
  /** 설문 조사 완료 처리 */
  markSurveyCompleted: () => void;
  /** 설문 무료 스탠다드 사용 처리 */
  markSurveyFreeStandardUsed: () => void;
  /** 상태 초기화 (테스트/개발용) */
  resetSurveyFreeStandard: () => void;
}

const SurveyFreeStandardContext = createContext<SurveyFreeStandardContextType | undefined>(undefined);

export const SurveyFreeStandardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [hasUsedSurveyFreeStandard, setHasUsedSurveyFreeStandard] = useState<boolean>(() => {
    // localStorage에서 초기값 로드
    // TODO: Firebase 연동 시 Firestore에서 값 로드
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "true";
  });

  const [hasSurveyCompleted, setHasSurveyCompleted] = useState<boolean>(() => {
    // TODO: Firebase 연동 시 Firestore에서 surveyCompletedAt 확인
    const stored = localStorage.getItem(SURVEY_COMPLETED_KEY);
    return stored === "true";
  });

  // 상태 변경 시 localStorage에 저장
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(hasUsedSurveyFreeStandard));
  }, [hasUsedSurveyFreeStandard]);

  useEffect(() => {
    localStorage.setItem(SURVEY_COMPLETED_KEY, String(hasSurveyCompleted));
  }, [hasSurveyCompleted]);

  const markSurveyCompleted = () => {
    setHasSurveyCompleted(true);
    // TODO: Firebase 연동 시 Firestore 업데이트
    // await updateDoc(doc(db, "users", uid), { 
    //   surveyCompletedAt: serverTimestamp()
    // });
  };

  const markSurveyFreeStandardUsed = () => {
    setHasUsedSurveyFreeStandard(true);
    // TODO: Firebase 연동 시 Firestore 업데이트
    // await updateDoc(doc(db, "users", uid), { 
    //   hasUsedSurveyFreeStandard: true,
    //   surveyFreeStandardUsedAt: serverTimestamp()
    // });
  };

  const resetSurveyFreeStandard = () => {
    setHasUsedSurveyFreeStandard(false);
    setHasSurveyCompleted(false);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SURVEY_COMPLETED_KEY);
  };

  return (
    <SurveyFreeStandardContext.Provider
      value={{
        hasUsedSurveyFreeStandard,
        hasSurveyCompleted,
        canUseSurveyFreeStandard: hasSurveyCompleted && !hasUsedSurveyFreeStandard,
        markSurveyCompleted,
        markSurveyFreeStandardUsed,
        resetSurveyFreeStandard,
      }}
    >
      {children}
    </SurveyFreeStandardContext.Provider>
  );
};

export const useSurveyFreeStandard = () => {
  const context = useContext(SurveyFreeStandardContext);
  if (!context) {
    throw new Error("useSurveyFreeStandard must be used within SurveyFreeStandardProvider");
  }
  return context;
};

export default SurveyFreeStandardContext;
