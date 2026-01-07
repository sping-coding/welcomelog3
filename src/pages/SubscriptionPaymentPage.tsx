/**
 * SubscriptionPaymentPage.tsx
 * 
 * 구독 결제 페이지
 * - 라이트/프리미엄 플랜 결제
 * - 월간/연간 결제 주기 선택
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 구독 결제 처리 (Cloud Functions + 결제 PG사)
 *    - 정기결제(빌링키) 발급 및 등록
 *    - Cloud Functions: /api/subscriptions/create
 *    
 *    요청 데이터:
 *    {
 *      userId: string,
 *      plan: "light" | "premium",
 *      billingCycle: "monthly" | "annual",
 *      amount: number
 *    }
 * 
 * 2. 결제 성공 시 Firestore 업데이트
 *    - users/{uid} 문서 업데이트:
 *    {
 *      subscriptionStatus: "구독",
 *      subscriptionPlan: "라이트" | "프리미엄",
 *      subscriptionStartDate: Timestamp,
 *      subscriptionEndDate: Timestamp,
 *      billingCycle: "monthly" | "annual"
 *    }
 *    
 *    - subscriptions 컬렉션에 구독 기록 추가:
 *    {
 *      userId: string,
 *      plan: "light" | "premium",
 *      billingCycle: "monthly" | "annual",
 *      monthlyPrice: number,
 *      status: "활성",
 *      startDate: Timestamp,
 *      endDate: Timestamp,
 *      nextPaymentDate: Timestamp,
 *      paymentMethod: string,
 *      billingKey: string          // 암호화된 빌링키
 *    }
 *    
 *    - payments 컬렉션에 결제 기록 추가:
 *    {
 *      userId: string,
 *      type: "구독",
 *      productName: string,
 *      amount: number,
 *      status: "완료",
 *      paidAt: Timestamp,
 *      subscriptionId: string
 *    }
 * 
 * 3. 정기결제 스케줄링
 *    - Cloud Scheduler로 매월/매년 자동 결제 처리
 *    - 결제 실패 시 재시도 로직 및 알림 발송
 * ========================================
 */

import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Check } from "lucide-react";

const SubscriptionPaymentPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "light";
  const billing = searchParams.get("billing") || "monthly";

  const isAnnual = billing === "annual";
  const isPremium = plan === "premium";

  // 가격 정보
  const lightMonthlyPrice = 59000;
  const lightAnnualPrice = 47200;
  const premiumMonthlyPrice = 99000;
  const premiumAnnualPrice = 79000;

  const getPrice = () => {
    if (isPremium) {
      return isAnnual ? premiumAnnualPrice : premiumMonthlyPrice;
    }
    return isAnnual ? lightAnnualPrice : lightMonthlyPrice;
  };

  const getTotalPrice = () => {
    const monthlyPrice = getPrice();
    return isAnnual ? monthlyPrice * 12 : monthlyPrice;
  };

  const planInfo = {
    name: isPremium ? "프리미엄" : "라이트",
    billingCycle: isAnnual ? "연간" : "월간",
    monthlyPrice: getPrice(),
    totalPrice: getTotalPrice(),
    features: isPremium
      ? [
          "무제한 웰컴록 생성",
          "무제한 방문객 등록",
          "프리미엄 커스터마이징",
          "고급 통계 분석",
          "데이터 내보내기 (CSV, Excel, PDF)",
          "로고 삽입 기능",
          "광고 제거",
          "우선 고객 지원",
        ]
      : [
          "월 50개 웰컴록 생성",
          "무제한 방문객 등록",
          "프리미엄 커스터마이징",
          "고급 통계 분석",
          "데이터 내보내기 (CSV, Excel)",
          "로고 삽입 기능",
          "광고 제거",
        ],
  };

  const handleGoBack = () => {
    navigate("/subscription");
  };

  const handlePayment = () => {
    /**
     * ========================================
     * 💳 PG 정기결제 연동 (구독 플랜)
     * ========================================
     * 
     * 1. PG사 정기결제(빌링) 모듈 초기화
     *    - 토스페이먼츠 빌링키 발급
     *    - 아임포트(포트원) 정기결제
     * 
     * 2. 빌링키 발급 요청:
     *    {
     *      customerKey: userId,
     *      successUrl: "/subscription/complete",
     *      failUrl: "/subscription/payment"
     *    }
     * 
     * 3. 빌링키 발급 성공 후:
     *    - Cloud Functions /api/subscriptions/create 호출
     *    - 첫 결제 실행 요청 데이터:
     *    {
     *      userId: string,
     *      billingKey: string,
     *      plan: "light" | "premium",
     *      billingCycle: "monthly" | "annual",
     *      amount: planInfo.totalPrice
     *    }
     * 
     * 4. 정기결제 등록 완료:
     *    - Firestore subscriptions 컬렉션에 구독 정보 저장
     *    - users/{uid} 구독 상태 업데이트
     *    - payments 컬렉션에 첫 결제 기록 추가
     *    - /subscription/complete로 리다이렉트
     * 
     * 5. 실패/취소 시:
     *    - 에러 메시지 표시
     *    - 결제 페이지 유지
     * ========================================
     */
    console.log("구독 결제 진행:", { plan, billing });
    // TODO: PG 정기결제 연동 후 성공 시 이동
    navigate(`/subscription/complete?plan=${plan}`);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AuthHeader currentPage="subscription-payment" />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">구독 결제 확인</h1>
          <p className="text-muted-foreground text-sm">
            결제하기 전 구독 정보를 확인해주세요.
          </p>
        </div>

        {/* 결제 정보 카드 */}
        <div className="space-y-6">
          {/* 구독 플랜 정보 */}
          <div className="border rounded-lg p-6 bg-card">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm">
                1
              </span>
              구독 플랜 정보
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">선택하신 플랜</span>
                <span className="font-medium">{planInfo.name} 플랜</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-muted-foreground">결제 주기</span>
                <span className="font-medium">
                  {planInfo.billingCycle} 결제
                  {isAnnual && (
                    <span className="ml-2 text-xs text-primary font-bold">
                      20% 할인
                    </span>
                  )}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-muted-foreground">월 요금</span>
                <span className="font-medium">
                  ₩{planInfo.monthlyPrice.toLocaleString()}/월
                </span>
              </div>
            </div>
          </div>

          {/* 포함된 기능 */}
          <div className="border rounded-lg p-6 bg-card">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm">
                2
              </span>
              포함된 기능
            </h2>
            <ul className="space-y-2">
              {planInfo.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-3">
                  <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                    <Check className="h-3 w-3 text-primary" />
                  </div>
                  <span className="text-sm text-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 총 결제 금액 */}
          <div className="border rounded-lg p-6 bg-primary/5 border-primary/20">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">총 결제하실 금액</span>
              <span className="text-2xl font-bold text-primary">
                ₩{planInfo.totalPrice.toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {isAnnual
                ? `₩${planInfo.monthlyPrice.toLocaleString()}/월 × 12개월 (연간 결제)`
                : `매월 ₩${planInfo.monthlyPrice.toLocaleString()} 자동 결제`}
            </p>
            {isAnnual && (
              <p className="text-sm text-primary mt-1">
                월간 결제 대비 연 ₩
                {(
                  (isPremium
                    ? premiumMonthlyPrice - premiumAnnualPrice
                    : lightMonthlyPrice - lightAnnualPrice) * 12
                ).toLocaleString()}{" "}
                절약!
              </p>
            )}
          </div>

          {/* 안내 사항 */}
          <div className="border rounded-lg p-4 bg-muted/30">
            <p className="text-xs text-muted-foreground">
              • 구독은 결제일로부터 시작되며, {isAnnual ? "1년" : "매월"} 자동 갱신됩니다.
              <br />
              • 구독 취소는 마이페이지에서 언제든지 가능합니다.
              <br />
              • 취소 시 남은 기간은 정상적으로 이용 가능합니다.
            </p>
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
          <Button className="flex-1 h-12" onClick={handlePayment}>
            <CreditCard className="w-4 h-4 mr-2" />
            결제 진행
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SubscriptionPaymentPage;
