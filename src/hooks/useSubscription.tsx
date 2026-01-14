/**
 * useSubscription.tsx
 * 
 * 구독 상태 관리 훅
 * - 현재 구독 플랜 (없음/라이트/프리미엄)
 * - 구독 기간 내 웰컴록 생성 개수 추적
 * - 구독 혜택 적용 여부 판단
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore 컬렉션 구조:
 * 
 *    users/{uid} 문서:
 *    {
 *      email: string,
 *      name: string,
 *      subscriptionStatus: "일반" | "구독",
 *      subscriptionPlan: "없음" | "라이트" | "프리미엄",
 *      subscriptionStartDate: Timestamp,    // 구독 시작일
 *      subscriptionEndDate: Timestamp,      // 구독 종료일
 *      welcomeLogCountInPeriod: number,     // 현재 구독 기간 내 생성한 웰컴록 수
 *      lastResetDate: Timestamp             // 마지막 카운트 리셋 날짜
 *    }
 * 
 * 2. 구독 상태 실시간 조회:
 *    import { doc, onSnapshot } from 'firebase/firestore';
 *    
 *    useEffect(() => {
 *      const unsubscribe = onSnapshot(
 *        doc(db, 'users', auth.currentUser.uid),
 *        (doc) => {
 *          const data = doc.data();
 *          setSubscription({
 *            plan: data.subscriptionPlan,
 *            startDate: data.subscriptionStartDate?.toDate(),
 *            endDate: data.subscriptionEndDate?.toDate(),
 *            welcomeLogCount: data.welcomeLogCountInPeriod
 *          });
 *        }
 *      );
 *      return () => unsubscribe();
 *    }, []);
 * 
 * 3. 웰컴록 생성 시 카운트 증가:
 *    import { updateDoc, increment } from 'firebase/firestore';
 *    
 *    const incrementWelcomeLogCount = async () => {
 *      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
 *        welcomeLogCountInPeriod: increment(1)
 *      });
 *    };
 * 
 * 4. 구독 기간 만료 체크 (Cloud Functions 권장):
 *    - 매일 스케줄 함수로 만료된 구독 처리
 *    - 새 구독 기간 시작 시 welcomeLogCountInPeriod 리셋
 * 
 * ========================================
 */

import React, { createContext, useContext, useState, ReactNode } from "react";

// 구독 플랜 타입
export type SubscriptionPlan = "없음" | "라이트" | "프리미엄";

// 구독 정보 인터페이스
export interface SubscriptionInfo {
  plan: SubscriptionPlan;
  startDate: Date | null;
  endDate: Date | null;
  welcomeLogCount: number;          // 현재 기간 내 생성한 웰컴록 수
  maxWelcomeLogCount: number;       // 기간 내 최대 생성 가능 수 (프리미엄: 무제한 = -1)
}

// 컨텍스트 타입
interface SubscriptionContextType {
  subscription: SubscriptionInfo;
  isSubscribed: boolean;                    // 구독 중인지 여부
  isPremium: boolean;                       // 프리미엄 구독인지
  isLight: boolean;                         // 라이트 구독인지
  canCreateFreeWelcomeLog: boolean;         // 무료로 스탠다드 웰컴록 생성 가능한지
  remainingFreeCount: number;               // 남은 무료 생성 횟수 (-1: 무제한)
  incrementWelcomeLogCount: () => void;     // 웰컴록 생성 시 카운트 증가
  setMockSubscription: (plan: SubscriptionPlan) => void; // Mock용 구독 설정
}

const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

// 라이트 구독의 기간 내 최대 웰컴록 생성 수
const LIGHT_MAX_WELCOMELOG_COUNT = 35;

export const SubscriptionProvider = ({ children }: { children: ReactNode }) => {
  /**
   * ========================================
   * 🔥 FIREBASE 연동 시 변경 사항
   * ========================================
   * 
   * Mock useState를 Firebase onSnapshot 리스너로 대체:
   * 
   * const [subscription, setSubscription] = useState<SubscriptionInfo>({...});
   * 
   * useEffect(() => {
   *   if (!auth.currentUser) return;
   *   
   *   const unsubscribe = onSnapshot(
   *     doc(db, 'users', auth.currentUser.uid),
   *     (snapshot) => {
   *       if (snapshot.exists()) {
   *         const data = snapshot.data();
   *         setSubscription({
   *           plan: data.subscriptionPlan || "없음",
   *           startDate: data.subscriptionStartDate?.toDate() || null,
   *           endDate: data.subscriptionEndDate?.toDate() || null,
   *           welcomeLogCount: data.welcomeLogCountInPeriod || 0,
   *           maxWelcomeLogCount: data.subscriptionPlan === "프리미엄" 
   *             ? -1 
   *             : data.subscriptionPlan === "라이트" 
   *               ? LIGHT_MAX_WELCOMELOG_COUNT 
   *               : 0
   *         });
   *       }
   *     }
   *   );
   *   return () => unsubscribe();
   * }, [auth.currentUser]);
   * 
   * ========================================
   */

  // ===== MOCK 데이터 (테스트용) =====
  // 실제 구현 시 Firebase에서 가져옴
  const [subscription, setSubscription] = useState<SubscriptionInfo>({
    plan: "프리미엄",  // "없음" | "라이트" | "프리미엄" 로 변경하여 테스트
    startDate: new Date("2024-01-01"),
    endDate: new Date("2024-12-31"),
    welcomeLogCount: 10,  // 현재 기간 내 생성한 웰컴록 수 (라이트 테스트 시 사용)
    maxWelcomeLogCount: -1,  // 프리미엄: -1 (무제한), 라이트: 35
  });

  // 구독 상태 계산
  const isSubscribed = subscription.plan !== "없음";
  const isPremium = subscription.plan === "프리미엄";
  const isLight = subscription.plan === "라이트";

  // 무료로 스탠다드 웰컴록 생성 가능 여부
  const canCreateFreeWelcomeLog = (() => {
    if (isPremium) return true;  // 프리미엄은 무제한
    if (isLight) {
      // 라이트는 35개까지 무료
      return subscription.welcomeLogCount < LIGHT_MAX_WELCOMELOG_COUNT;
    }
    return false;  // 일반 회원은 무료 생성 불가
  })();

  // 남은 무료 생성 횟수
  const remainingFreeCount = (() => {
    if (isPremium) return -1;  // 무제한
    if (isLight) {
      return Math.max(0, LIGHT_MAX_WELCOMELOG_COUNT - subscription.welcomeLogCount);
    }
    return 0;
  })();

  // 웰컴록 생성 카운트 증가
  const incrementWelcomeLogCount = () => {
    /**
     * 🔥 FIREBASE 연동:
     * 
     * const incrementWelcomeLogCount = async () => {
     *   if (!auth.currentUser) return;
     *   
     *   await updateDoc(doc(db, 'users', auth.currentUser.uid), {
     *     welcomeLogCountInPeriod: increment(1)
     *   });
     *   
     *   // 웰컴록 문서 생성도 함께 처리
     *   await addDoc(collection(db, 'welcomeLogs'), {
     *     ownerId: auth.currentUser.uid,
     *     eventName: eventName,
     *     eventDates: eventDates,
     *     planType: "standard",
     *     status: "진행 준비중",
     *     visitorCount: 0,
     *     createdAt: serverTimestamp(),
     *     createdDuringSubscription: true,  // 구독 중 생성 여부
     *     subscriptionPlanAtCreation: subscription.plan  // 생성 시 구독 플랜
     *   });
     * };
     */
    setSubscription(prev => ({
      ...prev,
      welcomeLogCount: prev.welcomeLogCount + 1
    }));
  };

  // Mock용 구독 설정 함수 (테스트용)
  const setMockSubscription = (plan: SubscriptionPlan) => {
    setSubscription({
      plan,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30일 후
      welcomeLogCount: 10,
      maxWelcomeLogCount: plan === "프리미엄" ? -1 : plan === "라이트" ? LIGHT_MAX_WELCOMELOG_COUNT : 0,
    });
  };

  return (
    <SubscriptionContext.Provider
      value={{
        subscription,
        isSubscribed,
        isPremium,
        isLight,
        canCreateFreeWelcomeLog,
        remainingFreeCount,
        incrementWelcomeLogCount,
        setMockSubscription,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = () => {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error("useSubscription must be used within SubscriptionProvider");
  }
  return context;
};
