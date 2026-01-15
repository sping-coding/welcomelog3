/**
 * PaymentConfirmPage.tsx
 * 
 * 결제 확인 페이지 (웰컴록 생성 4단계)
 * - 선택한 플랜 및 행사 정보 확인
 * - 결제 금액 계산 및 표시
 * - 결제 진행 버튼
 * 
 * ========================================
 * 🎁 첫 1회 무료 스탠다드 정책 적용
 * ========================================
 * 
 * 1. plan="first-free-standard"인 경우:
 *    - 결제 금액 0원 (isFree = true)
 *    - 황금색 테마로 무료 혜택 강조 표시
 *    - "🎁 신규 가입 첫 1회 무료 혜택이 적용되었습니다!" 메시지
 * 
 * 2. 웰컴록 생성 완료 시:
 *    - markFirstFreeStandardUsed() 호출
 *    - localStorage (추후 Firestore) 에 사용 완료 기록
 * 
 * ========================================
 * 📋 설문 조사 이벤트 정책 적용
 * ========================================
 * 
 * 1. plan="survey-free-standard"인 경우:
 *    - 결제 금액 0원 (isFree = true)
 *    - 파란색 테마로 설문 혜택 강조 표시
 *    - "📋 설문 조사 참여 무료 혜택이 적용되었습니다!" 메시지
 * 
 * 2. 웰컴록 생성 완료 시:
 *    - markSurveyFreeStandardUsed() 호출
 *    - localStorage (추후 Firestore) 에 사용 완료 기록
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 이전 단계에서 저장한 임시 데이터 조회
 *    - WelcomeLogCreationContext에서 가져옴
 * 
 * 2. 결제 처리 (Cloud Functions + 결제 PG사 연동)
 *    - Cloud Functions 호출: /api/payments/create
 *    - PG사 결제 창 연동 (토스페이먼츠, 아임포트 등)
 * 
 * 3. 결제 성공 시 Firestore 저장
 *    - createWelcomeLog() 함수 호출
 *    - payments 컬렉션에 결제 기록 추가
 * 
 * 4. 첫 무료 스탠다드 사용 처리 (Firestore)
 *    - plan="first-free-standard"인 경우
 *    - users/{uid}.hasUsedFirstFreeStandard = true 업데이트
 * 
 * 5. 설문 무료 스탠다드 사용 처리 (Firestore)
 *    - plan="survey-free-standard"인 경우
 *    - users/{uid}.hasUsedSurveyFreeStandard = true 업데이트
 * ========================================
 */

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CreditCard, Loader2, Gift, ClipboardList } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useWelcomeLogCreation } from "@/contexts/WelcomeLogCreationContext";
import { useFirstFreeStandard } from "@/hooks/useFirstFreeStandard";
import { useSurveyFreeStandard } from "@/hooks/useSurveyFreeStandard";
import { createWelcomeLog } from "@/services/welcomeLogService";

const PaymentConfirmPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";
  const template = searchParams.get("template"); // 템플릿 사용 여부
  const { toast } = useToast();
  const { creationData, getFullWelcomeLogData, resetCreationData } = useWelcomeLogCreation();
  const { markFirstFreeStandardUsed } = useFirstFreeStandard();
  const { markSurveyFreeStandardUsed } = useSurveyFreeStandard();
  const [isProcessing, setIsProcessing] = useState(false);

  // first-free-standard, survey-free-standard는 무료로 처리
  const isFirstFreeStandard = plan === "first-free-standard";
  const isSurveyFreeStandard = plan === "survey-free-standard";
  const isFree = plan === "free" || isFirstFreeStandard || isSurveyFreeStandard;

  // 템플릿 사용 시 단계 표시 변경
  const steps = template
    ? [
        { id: 1, label: "플랜 선택", completed: true },
        { id: 2, label: "행사 정보 입력", completed: true },
        { id: 3, label: "템플릿 선택", completed: true },
        { id: 4, label: isFree ? "최종 확인" : "결제", completed: false, active: true },
        { id: 5, label: "생성 완료", completed: false },
      ]
    : [
        { id: 1, label: "플랜 선택", completed: true },
        { id: 2, label: "행사 정보 입력", completed: true },
        { id: 3, label: "웰컴록 커스텀", completed: true },
        { id: 4, label: isFree ? "최종 확인" : "결제", completed: false, active: true },
        { id: 5, label: "생성 완료", completed: false },
      ];

  // Context에서 행사 정보 가져오기 (없으면 기본값)
  const eventInfo = creationData.eventInfo || {
    eventName: "행사 이름 정보",
    eventDays: plan === "standard" ? 3 : 1,
    eventDates: plan === "standard" 
      ? [new Date("2024-01-15"), new Date("2024-01-16"), new Date("2024-01-17")]
      : [new Date("2024-01-15")],
  };

  const formatEventSchedule = () => {
    return eventInfo.eventDates.map((date, index) => {
      const d = new Date(date);
      return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${index + 1}일차)`;
    });
  };

  // 가격 계산 (스탠다드: 5,900원 기본 + 추가일당 1,900원, first-free-standard와 free는 무료)
  const calculatePrice = () => {
    if (isFree) return 0;
    const baseDays = eventInfo.eventDays || 1;
    if (baseDays === 1) return 5900;
    return 5900 + (baseDays - 1) * 1900;
  };

  const totalPrice = calculatePrice();

  const handleGoBack = () => {
    // 템플릿 사용 시 템플릿 선택 페이지로, 아니면 QR 커스텀 페이지로
    if (template) {
      navigate(`/template-select?plan=${plan}`);
    } else {
      navigate(`/customize-qr?plan=${plan}`);
    }
  };

  /**
   * 결제/생성 처리
   * 
   * ========================================
   * 🔥 FIREBASE 연동 시 변경사항
   * ========================================
   * 
   * 1. 스탠다드 플랜 (결제 필요):
   *    - PG사 결제 모듈 호출
   *    - 결제 성공 콜백에서 아래 로직 실행
   * 
   * 2. 무료 플랜 (결제 불필요):
   *    - 바로 아래 로직 실행
   * 
   * 3. welcomeLogService.createWelcomeLog() 호출:
   *    - 현재: localStorage에 저장
   *    - Firebase 연동 후: Firestore에 저장
   * ========================================
   */
  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      // 웰컴록 데이터 생성
      const welcomeLogData = getFullWelcomeLogData();
      
      if (!welcomeLogData) {
        toast({
          title: "오류",
          description: "행사 정보가 없습니다. 처음부터 다시 시작해주세요.",
          variant: "destructive",
        });
        navigate("/create-welcomelog");
        return;
      }

      /**
       * ========================================
       * 💳 PG 결제 연동 포인트 (스탠다드 플랜)
       * ========================================
       * 
       * if (plan === "standard") {
       *   // 1. PG사 결제창 호출
       *   const paymentResult = await callPaymentGateway({
       *     orderId: `order_${Date.now()}`,
       *     orderName: `웰컴록 스탠다드 플랜 - ${welcomeLogData.eventName}`,
       *     amount: totalPrice,
       *     customerEmail: currentUser.email,
       *     customerName: currentUser.name,
       *   });
       *   
       *   if (!paymentResult.success) {
       *     throw new Error(paymentResult.message);
       *   }
       *   
       *   // 2. 결제 검증 (Cloud Functions)
       *   await verifyPayment(paymentResult.paymentKey);
       *   
       *   // 3. payments 컬렉션에 결제 기록 추가
       *   await addDoc(collection(db, "payments"), {
       *     userId: currentUser.uid,
       *     type: "웰컴록",
       *     productName: welcomeLogData.eventName,
       *     amount: totalPrice,
       *     paymentMethod: paymentResult.method,
       *     status: "완료",
       *     paidAt: Timestamp.now(),
       *     welcomeLogId: newWelcomeLog.id,
       *   });
       * }
       * ========================================
       */

      // 웰컴록 생성 (Firestore 또는 localStorage에 저장)
      // TODO: Firebase 연동 시 ownerId를 실제 인증된 사용자 UID로 변경
      const newWelcomeLog = await createWelcomeLog({
        ...welcomeLogData,
        ownerId: "user_temp_001", // Firebase Auth UID로 대체 필요
      });

      console.log("✅ 웰컴록 생성 완료:", newWelcomeLog);

      // 첫 무료 스탠다드 사용 처리
      if (isFirstFreeStandard) {
        markFirstFreeStandardUsed();
        console.log("✅ 첫 무료 스탠다드 혜택 사용 완료");
      }

      // 설문 무료 스탠다드 사용 처리
      if (isSurveyFreeStandard) {
        markSurveyFreeStandardUsed();
        console.log("✅ 설문 무료 스탠다드 혜택 사용 완료");
      }

      // 생성 데이터 초기화
      resetCreationData();

      toast({
        title: "웰컴록 생성 완료!",
        description: isFirstFreeStandard 
          ? "첫 무료 혜택으로 웰컴록이 성공적으로 생성되었습니다." 
          : isSurveyFreeStandard
          ? "설문 참여 무료 혜택으로 웰컴록이 성공적으로 생성되었습니다."
          : "웰컴록이 성공적으로 생성되었습니다.",
      });

      // 생성 완료 페이지로 이동 (생성된 웰컴록 ID 전달)
      navigate(`/creation-complete?plan=${plan}&id=${newWelcomeLog.id}`);

    } catch (error) {
      console.error("웰컴록 생성 실패:", error);
      toast({
        title: "생성 실패",
        description: "웰컴록 생성 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AuthHeader currentPage="payment-confirm" />

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">{isFree ? "최종 확인" : "결제 정보 확인"}</h1>
          <p className="text-muted-foreground text-sm">
            {isFree ? "생성하기 전 정보를 확인해주세요." : "결제하기 전 정보를 확인해주세요."}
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
                <span className="font-medium flex items-center gap-2">
                  {isFirstFreeStandard && <Gift className="h-4 w-4 text-amber-500" />}
                  {isSurveyFreeStandard && <ClipboardList className="h-4 w-4 text-blue-500" />}
                  {isFirstFreeStandard ? "스탠다드 (첫 1회 무료)" : isSurveyFreeStandard ? "스탠다드 (설문 참여 무료)" : plan === "standard" ? "스탠다드" : plan === "subscription" ? "구독" : "무료"} 플랜
                </span>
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
                <span className="font-medium">{eventInfo.eventDays}일</span>
              </div>
              <div className="py-2">
                <span className="text-muted-foreground block mb-2">행사 일정 상세</span>
                <div className="space-y-1 mt-2">
                  {formatEventSchedule().map((date, index) => (
                    <div key={index} className="text-sm py-1 px-3 bg-muted rounded">
                      {date}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 총 결제 금액 */}
          <div className={`border rounded-lg p-6 ${isFirstFreeStandard ? "bg-amber-50 border-amber-200" : isSurveyFreeStandard ? "bg-blue-50 border-blue-200" : "bg-primary/5 border-primary/20"}`}>
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">총 결제하실 금액</span>
              <span className={`text-2xl font-bold ${isFirstFreeStandard ? "text-amber-600" : isSurveyFreeStandard ? "text-blue-600" : "text-primary"}`}>
                {isFree ? "무료" : `₩${totalPrice.toLocaleString()}`}
              </span>
            </div>
            {isFirstFreeStandard && (
              <p className="text-sm text-amber-600 mt-2 flex items-center gap-1">
                <Gift className="h-4 w-4" />
                🎁 신규 가입 첫 1회 무료 혜택이 적용되었습니다!
              </p>
            )}
            {isSurveyFreeStandard && (
              <p className="text-sm text-blue-600 mt-2 flex items-center gap-1">
                <ClipboardList className="h-4 w-4" />
                📋 설문 조사에 참여해주셔서 감사합니다! 무료 혜택이 적용되었습니다.
              </p>
            )}
            {plan === "standard" && eventInfo.eventDays > 1 && (
              <p className="text-sm text-muted-foreground mt-2">
                기본 ₩5,900 + 추가일({eventInfo.eventDays - 1}일) × ₩1,900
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
            disabled={isProcessing}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            뒤로가기
          </Button>
          <Button
            className="flex-1 h-12"
            onClick={handlePayment}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                처리 중...
              </>
            ) : (
              <>
                {!isFree && <CreditCard className="w-4 h-4 mr-2" />}
                {isFree ? "웰컴록 생성" : "결제 진행"}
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
