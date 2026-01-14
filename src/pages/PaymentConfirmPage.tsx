/**
 * PaymentConfirmPage.tsx
 * 
 * 결제 확인 페이지
 * - 선택한 플랜 및 행사 정보 확인
 * - 결제 금액 계산 및 표시
 * - 구독 회원: 스탠다드 플랜 무료 생성
 * - 결제 진행 버튼
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 이전 단계에서 저장한 임시 데이터 조회
 *    - Context/State에서 가져오거나
 *    - Firestore users/{uid}/draftWelcomeLogs/{draftId} 임시 저장 문서 조회
 * 
 * 2. 구독 상태 확인 (useSubscription 훅에서 처리)
 *    - 프리미엄: 스탠다드 플랜 무제한 무료
 *    - 라이트: 35개까지 무료, 이후 정상 가격
 * 
 * 3. 결제 처리 (Cloud Functions + 결제 PG사 연동)
 *    - Cloud Functions 호출: /api/payments/create
 *    - PG사 결제 창 연동 (토스페이먼츠, 아임포트 등)
 *    
 *    결제 요청 데이터:
 *    {
 *      userId: string,
 *      planType: "standard" | "free",
 *      eventName: string,
 *      eventDays: number,
 *      amount: number,
 *      eventSchedule: Date[]
 *    }
 * 
 * 4. 결제 성공 시 Firestore 저장
 *    - payments 컬렉션에 결제 기록 추가
 *    {
 *      id: string,
 *      userId: string,
 *      type: "웰컴록",
 *      productName: string,
 *      amount: number,
 *      paymentMethod: string,
 *      status: "완료",
 *      paidAt: Timestamp,
 *      welcomeLogId: string
 *    }
 *    
 *    - welcomeLogs 컬렉션에 웰컴록 문서 생성
 *    {
 *      ownerId: string,
 *      eventName: string,
 *      eventDates: Timestamp[],
 *      planType: "standard" | "free",
 *      status: "진행 준비중",
 *      visitorCount: 0,
 *      createdAt: Timestamp,
 *      createdDuringSubscription: boolean,
 *      subscriptionPlanAtCreation: string
 *    }
 * 
 * 5. 구독 회원 무료 생성 시
 *    - 결제 없이 바로 welcomeLogs 컬렉션에 문서 생성
 *    - users/{uid}/welcomeLogCountInPeriod 증가
 *    - payments 컬렉션에는 amount: 0으로 기록 (구독 혜택 사용 표시)
 * 
 * 6. 무료 플랜인 경우
 *    - 결제 없이 바로 welcomeLogs 컬렉션에 문서 생성
 *    - payments 컬렉션에는 amount: 0으로 기록 (선택사항)
 * ========================================
 */

import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Sparkles, Crown, Zap, Info } from "lucide-react";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/hooks/use-toast";

const PaymentConfirmPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";
  const { toast } = useToast();
  
  // 구독 상태 가져오기
  const { 
    subscription,
    isPremium, 
    isLight, 
    isSubscribed,
    canCreateFreeWelcomeLog, 
    remainingFreeCount,
    incrementWelcomeLogCount 
  } = useSubscription();

  // 스탠다드 플랜이고 구독 혜택 적용 가능한 경우
  const isSubscriptionBenefitApplicable = plan === "standard" && canCreateFreeWelcomeLog;

  const steps = [
    { id: 1, label: "플랜 선택", completed: true },
    { id: 2, label: "행사 정보 입력", completed: true },
    { id: 3, label: "웰컴록 커스텀", completed: true },
    { id: 4, label: plan === "free" || isSubscriptionBenefitApplicable ? "최종 확인" : "결제", completed: false, active: true },
    { id: 5, label: "생성 완료", completed: false },
  ];

  // TODO: 실제 데이터는 상태 관리나 API에서 가져와야 함
  const eventInfo = {
    plan: plan === "standard" ? "스탠다드" : "무료",
    eventName: "행사 이름 정보",
    eventDuration: plan === "standard" ? "3일" : "1일",
    eventSchedule: plan === "standard" 
      ? ["2024년 1월 15일 (1일차)", "2024년 1월 16일 (2일차)", "2024년 1월 17일 (3일차)"]
      : ["2024년 1월 15일"],
  };

  // 가격 계산 (스탠다드: 5,900원 기본 + 추가일당 1,900원)
  const calculatePrice = () => {
    if (plan === "free") return 0;
    
    // 구독 혜택 적용 시 0원
    if (isSubscriptionBenefitApplicable) return 0;
    
    const baseDays = parseInt(eventInfo.eventDuration) || 1;
    if (baseDays === 1) return 5900;
    return 5900 + (baseDays - 1) * 1900;
  };

  const totalPrice = calculatePrice();

  // 원래 가격 (할인 전)
  const originalPrice = (() => {
    if (plan === "free") return 0;
    const baseDays = parseInt(eventInfo.eventDuration) || 1;
    if (baseDays === 1) return 5900;
    return 5900 + (baseDays - 1) * 1900;
  })();

  const handleGoBack = () => {
    navigate(`/customize-qr?plan=${plan}`);
  };

  const handlePayment = () => {
    /**
     * ========================================
     * 💳 결제/생성 처리 로직
     * ========================================
     * 
     * 1. 구독 혜택 적용 (프리미엄/라이트 무료 생성):
     *    - PG 결제 없이 바로 웰컴록 생성
     *    - Firestore에 웰컴록 문서 추가
     *    - 라이트의 경우 welcomeLogCountInPeriod 증가
     *    
     *    🔥 FIREBASE 연동:
     *    const createWelcomeLogWithSubscription = async () => {
     *      const welcomeLogRef = await addDoc(collection(db, 'welcomeLogs'), {
     *        ownerId: auth.currentUser.uid,
     *        eventName: eventInfo.eventName,
     *        eventDates: eventInfo.eventSchedule,
     *        planType: "standard",
     *        status: "진행 준비중",
     *        visitorCount: 0,
     *        createdAt: serverTimestamp(),
     *        createdDuringSubscription: true,
     *        subscriptionPlanAtCreation: subscription.plan,
     *        paidAmount: 0
     *      });
     *      
     *      // 라이트 구독의 경우 카운트 증가
     *      if (isLight) {
     *        await updateDoc(doc(db, 'users', auth.currentUser.uid), {
     *          welcomeLogCountInPeriod: increment(1)
     *        });
     *      }
     *      
     *      navigate("/creation-complete?plan=standard&subscription=true");
     *    };
     * 
     * 2. PG 결제 (일반 회원 스탠다드 플랜):
     *    - 토스페이먼츠/아임포트 결제창 호출
     *    - 결제 성공 시 웰컴록 생성
     * 
     * 3. 무료 플랜:
     *    - 결제 없이 바로 웰컴록 생성
     * ========================================
     */
    
    // 구독 혜택으로 무료 생성
    if (isSubscriptionBenefitApplicable) {
      incrementWelcomeLogCount();
      toast({
        title: "웰컴록이 생성되었습니다!",
        description: isPremium 
          ? "프리미엄 구독 혜택으로 무료 생성되었습니다." 
          : `라이트 구독 혜택으로 무료 생성되었습니다. (남은 횟수: ${remainingFreeCount - 1}개)`,
      });
      navigate("/my-welcomelog");
      return;
    }
    
    // 무료 플랜은 결제 없이 바로 생성
    if (plan === "free") {
      navigate("/creation-complete?plan=free");
      return;
    }
    
    // 일반 회원 스탠다드 플랜: PG 결제 진행
    // TODO: PG 결제 연동 후 성공 시 이동
    console.log("결제 진행");
    navigate("/creation-complete?plan=standard");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AuthHeader currentPage="payment-confirm" />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">
            {plan === "free" || isSubscriptionBenefitApplicable ? "최종 확인" : "결제 정보 확인"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {plan === "free" || isSubscriptionBenefitApplicable 
              ? "생성하기 전 정보를 확인해주세요." 
              : "결제하기 전 정보를 확인해주세요."}
          </p>
        </div>

        {/* 진행 단계 표시 */}
        <div className="flex items-center justify-center gap-0 mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-4 h-4 rounded-full ${
                    step.completed || step.active
                      ? "bg-primary"
                      : "bg-transparent border-2 border-muted-foreground"
                  }`}
                />
                <span className="text-xs mt-1 text-muted-foreground whitespace-nowrap">
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 h-0.5 mx-1 ${
                    step.completed ? "bg-primary" : "bg-muted-foreground/30"
                  }`}
                  style={{ marginBottom: "1rem" }}
                />
              )}
            </div>
          ))}
        </div>

        {/* 구독 혜택 안내 배너 */}
        {isSubscriptionBenefitApplicable && (
          <div className="mb-6 p-4 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20">
            <div className="flex items-center gap-3">
              {isPremium ? (
                <Crown className="w-6 h-6 text-primary" />
              ) : (
                <Zap className="w-6 h-6 text-primary" />
              )}
              <div className="flex-1">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  {isPremium ? "프리미엄" : "라이트"} 구독 혜택 적용
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </h3>
                <p className="text-sm text-muted-foreground">
                  {isPremium 
                    ? "구독 기간 동안 스탠다드 플랜 웰컴록을 무제한으로 생성할 수 있습니다." 
                    : `구독 기간 동안 스탠다드 플랜 웰컴록을 35개까지 무료로 생성할 수 있습니다. (남은 횟수: ${remainingFreeCount}개)`
                  }
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 라이트 구독 한도 초과 안내 */}
        {isLight && plan === "standard" && !canCreateFreeWelcomeLog && (
          <div className="mb-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-500 mt-0.5" />
              <div>
                <h3 className="font-semibold text-foreground">무료 생성 한도 초과</h3>
                <p className="text-sm text-muted-foreground">
                  이번 구독 기간 동안 35개의 무료 웰컴록을 모두 사용하셨습니다.
                  <br />
                  추가 웰컴록은 정상 가격이 적용됩니다. 프리미엄으로 업그레이드하면 무제한으로 생성할 수 있습니다.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 결제 정보 카드 */}
        <div className="space-y-6">
          {/* 행사 기본 정보 */}
          <div className="border rounded-lg p-6 bg-card">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm">1</span>
              행사 기본 정보
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">선택하신 플랜</span>
                <span className="font-medium">{eventInfo.plan} 플랜</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-muted-foreground">행사 이름</span>
                <span className="font-medium">{eventInfo.eventName}</span>
              </div>
            </div>
          </div>

          {/* 행사 일정 */}
          <div className="border rounded-lg p-6 bg-card">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm">2</span>
              행사 일정
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">행사 기간</span>
                <span className="font-medium">{eventInfo.eventDuration}</span>
              </div>
              <div className="py-2">
                <span className="text-muted-foreground block mb-2">행사 일정 상세</span>
                <div className="space-y-1 mt-2">
                  {eventInfo.eventSchedule.map((date, index) => (
                    <div key={index} className="text-sm py-1 px-3 bg-muted rounded">
                      {date}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 총 결제 금액 */}
          <div className={`border rounded-lg p-6 ${
            isSubscriptionBenefitApplicable 
              ? "bg-gradient-to-r from-primary/5 to-accent/5 border-primary/30" 
              : "bg-primary/5 border-primary/20"
          }`}>
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">
                {isSubscriptionBenefitApplicable ? "적용 금액" : "총 결제하실 금액"}
              </span>
              <div className="text-right">
                {isSubscriptionBenefitApplicable && (
                  <span className="text-sm text-muted-foreground line-through mr-2">
                    ₩{originalPrice.toLocaleString()}
                  </span>
                )}
                <span className="text-2xl font-bold text-primary">
                  {plan === "free" || isSubscriptionBenefitApplicable 
                    ? "0원 (무료)" 
                    : `₩${totalPrice.toLocaleString()}`
                  }
                </span>
              </div>
            </div>
            {plan === "standard" && !isSubscriptionBenefitApplicable && (
              <p className="text-sm text-muted-foreground mt-2">
                기본 ₩5,900 + 추가일({parseInt(eventInfo.eventDuration) - 1}일) × ₩1,900
              </p>
            )}
            {isSubscriptionBenefitApplicable && (
              <p className="text-sm text-primary mt-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                {isPremium ? "프리미엄" : "라이트"} 구독 혜택 적용 (무제한{!isPremium && ` - 남은 횟수: ${remainingFreeCount}개`})
              </p>
            )}
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-4 mt-8">
          <Button
            variant="outline"
            className="flex-1 h-12"
            onClick={handleGoBack}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            뒤로가기
          </Button>
          <Button
            className="flex-1 h-12"
            onClick={handlePayment}
          >
            {plan === "free" || isSubscriptionBenefitApplicable ? (
              <>생성하기</>
            ) : (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                결제 진행
              </>
            )}
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentConfirmPage;
