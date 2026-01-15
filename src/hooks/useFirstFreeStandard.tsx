/**
 * useFirstFreeStandard.tsx
 * 
 * 회원가입 후 첫 1회 스탠다드 무료 혜택 관리 Hook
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
 *      hasUsedFirstFreeStandard: boolean,  // 첫 무료 스탠다드 사용 여부
 *      firstFreeStandardUsedAt: Timestamp | null  // 사용 일시
 *    }
 * 
 * 2. 웰컴록 생성 시:
 *    - firstFreeStandard 플랜으로 생성된 경우
 *    - hasUsedFirstFreeStandard = true 로 업데이트
 * 
 * 3. 로그인 시:
 *    - Firestore에서 hasUsedFirstFreeStandard 값 확인
 *    - Context에 반영
 * ========================================
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

const STORAGE_KEY = "welcomelog_first_free_standard_used";

interface FirstFreeStandardContextType {
  /** 첫 무료 스탠다드를 이미 사용했는지 여부 */
  hasUsedFirstFreeStandard: boolean;
  /** 첫 무료 스탠다드 사용 가능 여부 (= !hasUsedFirstFreeStandard) */
  canUseFirstFreeStandard: boolean;
  /** 첫 무료 스탠다드 사용 처리 */
  markFirstFreeStandardUsed: () => void;
  /** 상태 초기화 (테스트/개발용) */
  resetFirstFreeStandard: () => void;
}

const FirstFreeStandardContext = createContext<FirstFreeStandardContextType | undefined>(undefined);

export const FirstFreeStandardProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [hasUsedFirstFreeStandard, setHasUsedFirstFreeStandard] = useState<boolean>(() => {
    // localStorage에서 초기값 로드
    // TODO: Firebase 연동 시 Firestore에서 값 로드
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "true";
  });

  // 상태 변경 시 localStorage에 저장
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(hasUsedFirstFreeStandard));
  }, [hasUsedFirstFreeStandard]);

  const markFirstFreeStandardUsed = () => {
    setHasUsedFirstFreeStandard(true);
    // TODO: Firebase 연동 시 Firestore 업데이트
    // await updateDoc(doc(db, "users", uid), { 
    //   hasUsedFirstFreeStandard: true,
    //   firstFreeStandardUsedAt: serverTimestamp()
    // });
  };

  const resetFirstFreeStandard = () => {
    setHasUsedFirstFreeStandard(false);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <FirstFreeStandardContext.Provider
      value={{
        hasUsedFirstFreeStandard,
        canUseFirstFreeStandard: !hasUsedFirstFreeStandard,
        markFirstFreeStandardUsed,
        resetFirstFreeStandard,
      }}
    >
      {children}
    </FirstFreeStandardContext.Provider>
  );
};

export const useFirstFreeStandard = () => {
  const context = useContext(FirstFreeStandardContext);
  if (!context) {
    throw new Error("useFirstFreeStandard must be used within FirstFreeStandardProvider");
  }
  return context;
};

export default FirstFreeStandardContext;
