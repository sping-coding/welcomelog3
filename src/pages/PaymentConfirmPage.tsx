/**
 * PaymentConfirmPage.tsx
 * 
 * 결제 확인 페이지
 * - 선택한 플랜 및 행사 정보 확인
 * - 결제 금액 계산 및 표시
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
 * 2. 결제 처리 (Cloud Functions + 결제 PG사 연동)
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
 * 3. 결제 성공 시 Firestore 저장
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
 *      welcomeLogId: string      // 생성된 웰컴록 ID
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
 *      createdAt: Timestamp
 *    }
 * 
 * 4. 무료 플랜인 경우
 *    - 결제 없이 바로 welcomeLogs 컬렉션에 문서 생성
 *    - payments 컬렉션에는 amount: 0으로 기록 (선택사항)
 * ========================================
 */

import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard } from "lucide-react";

const PaymentConfirmPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";

  const steps = [
    { id: 1, label: "플랜 선택", completed: true },
    { id: 2, label: "행사 정보 입력", completed: true },
    { id: 3, label: "웰컴록 커스텀", completed: true },
    { id: 4, label: plan === "free" ? "최종 확인" : "결제", completed: false, active: true },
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
    const baseDays = parseInt(eventInfo.eventDuration) || 1;
    if (baseDays === 1) return 5900;
    return 5900 + (baseDays - 1) * 1900;
  };

  const totalPrice = calculatePrice();

  const handleGoBack = () => {
    navigate(`/customize-qr?plan=${plan}`);
  };

  const handlePayment = () => {
    /**
     * ========================================
     * 💳 PG 결제 연동 (스탠다드 플랜)
     * ========================================
     * 
     * 1. PG사 결제 모듈 초기화
     *    - 토스페이먼츠, 아임포트(포트원), NHN KCP 등
     *    - SDK 초기화 및 결제창 호출
     * 
     * 2. 결제 요청 데이터:
     *    {
     *      orderId: string,           // 주문 고유 ID
     *      orderName: "웰컴록 스탠다드 플랜",
     *      amount: totalPrice,        // 결제 금액
     *      customerEmail: string,
     *      customerName: string,
     *      successUrl: "/creation-complete",
     *      failUrl: "/payment-confirm?plan=standard"
     *    }
     * 
     * 3. 결제 성공 콜백:
     *    - Cloud Functions /api/payments/verify 호출
     *    - 결제 검증 후 Firestore에 결제 기록 저장
     *    - welcomeLogs 컬렉션에 웰컴록 생성
     *    - /creation-complete로 리다이렉트
     * 
     * 4. 결제 실패/취소 콜백:
     *    - 에러 메시지 표시
     *    - 결제 페이지 유지
     * ========================================
     */
    console.log("결제 진행");
    // 무료 플랜은 결제 없이 바로 생성
    if (plan === "free") {
      navigate("/creation-complete?plan=free");
    } else {
      // TODO: PG 결제 연동 후 성공 시 이동
      navigate("/creation-complete?plan=standard");
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AuthHeader currentPage="payment-confirm" />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">{plan === "free" ? "최종 확인" : "결제 정보 확인"}</h1>
          <p className="text-muted-foreground text-sm">
            {plan === "free" ? "생성하기 전 정보를 확인해주세요." : "결제하기 전 정보를 확인해주세요."}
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
          <div className="border rounded-lg p-6 bg-primary/5 border-primary/20">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">총 결제하실 금액</span>
              <span className="text-2xl font-bold text-primary">
                {plan === "free" ? "무료" : `₩${totalPrice.toLocaleString()}`}
              </span>
            </div>
            {plan === "standard" && (
              <p className="text-sm text-muted-foreground mt-2">
                기본 ₩5,900 + 추가일({parseInt(eventInfo.eventDuration) - 1}일) × ₩1,900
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
            {plan !== "free" && <CreditCard className="w-4 h-4 mr-2" />}
            {plan === "free" ? "웰컴록 생성" : "결제 진행"}
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PaymentConfirmPage;
