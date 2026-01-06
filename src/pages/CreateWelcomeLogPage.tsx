/**
 * CreateWelcomeLogPage.tsx
 * 
 * 웰컴록 생성 - 플랜 선택 페이지
 * - Standard / Free 플랜 선택
 * - 플랜별 기능 안내
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 사용자 구독 상태 확인 (Firestore)
 *    - users 컬렉션에서 현재 사용자의 subscriptionStatus 확인
 *    - 구독 회원인 경우 다른 UI 또는 플로우 제공 가능
 * 
 * 2. 선택한 플랜 정보는 다음 단계로 전달
 *    - URL 파라미터 또는 Context/State로 전달
 *    - 최종 결제 완료 시 Firestore에 저장
 * 
 * 3. 플랜 가격 정보 (Firestore - 선택사항)
 *    - settings/pricing 문서에서 동적으로 가격 정보 로드 가능
 *    {
 *      standard: {
 *        basePrice: 5900,
 *        additionalDayPrice: 1900
 *      },
 *      subscription: {
 *        light: { monthly: 59000, annual: 47200 },
 *        premium: { monthly: 99000, annual: 79000 }
 *      }
 *    }
 * ========================================
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const CreateWelcomeLogPage = () => {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<"standard" | "free">("standard");

  const steps = [
    { label: "플랜 선택", active: true },
    { label: "행사 정보 입력", active: false },
    { label: "웰컴록 커스텀", active: false },
    { label: "결제", active: false },
    { label: "생성 완료", active: false },
  ];

  const standardFeatures = [
    "QR코드 무제한 스캔",
    "방명록 메시지 무제한 수집",
    "실시간 방명록 확인",
    "다양한 디자인 템플릿 제공",
  ];

  const freeFeatures = [
    "QR코드 100회 스캔",
    "방명록 메시지 50개 수집",
    "기본 디자인 템플릿",
    "하루 행사 전용",
  ];

  const handlePlanSelect = () => {
    navigate(`/event-info?plan=${selectedPlan}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />
      
      <main className="flex-1 container py-8 max-w-4xl mx-auto">
        {/* 페이지 타이틀 */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">웰컴록 플랜 선택</h1>
          <p className="text-muted-foreground">생성하실 웰컴록 플랜을 선택해주세요</p>
        </div>

        {/* 진행 단계 표시 */}
        <div className="flex items-center justify-center mb-12">
          {steps.map((step, index) => (
            <div key={step.label} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-4 h-4 rounded-full border-2 ${
                    step.active
                      ? "bg-primary border-primary"
                      : "bg-background border-muted-foreground"
                  }`}
                />
                <span
                  className={`text-xs mt-2 whitespace-nowrap ${
                    step.active ? "text-foreground font-medium" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="w-12 h-px bg-muted-foreground mx-2 mb-5" />
              )}
            </div>
          ))}
        </div>

        {/* 플랜 카드 영역 */}
        <div className="space-y-6">
          {/* Standard 플랜 */}
          <div
            className={`border rounded-lg p-6 cursor-pointer transition-colors ${
              selectedPlan === "standard"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
            onClick={() => setSelectedPlan("standard")}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4">
                <div
                  className={`w-5 h-5 rounded-full border-2 mt-1 flex items-center justify-center ${
                    selectedPlan === "standard"
                      ? "border-primary"
                      : "border-muted-foreground"
                  }`}
                >
                  {selectedPlan === "standard" && (
                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Standard</h3>
                  <p className="text-sm text-muted-foreground">
                    특별한 날 성공적인 행사를 위한 선택
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-foreground">5,900원 / 1일</p>
                <p className="text-xs text-muted-foreground">( 추가 행사일 1일 당 +1,900원 )</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 ml-9">
              {standardFeatures.map((feature) => (
                <div key={feature} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Free 플랜 */}
          <div
            className={`border rounded-lg p-6 cursor-pointer transition-colors ${
              selectedPlan === "free"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
            onClick={() => setSelectedPlan("free")}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-4">
                <div
                  className={`w-5 h-5 rounded-full border-2 mt-1 flex items-center justify-center ${
                    selectedPlan === "free"
                      ? "border-primary"
                      : "border-muted-foreground"
                  }`}
                >
                  {selectedPlan === "free" && (
                    <div className="w-2.5 h-2.5 rounded-full bg-primary" />
                  )}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-foreground">Free</h3>
                  <p className="text-sm text-muted-foreground">
                    무료로 웰컴록을 체험해보세요.
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-foreground">0원 / 1일</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 ml-9">
              {freeFeatures.map((feature) => (
                <div key={feature} className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 하단 버튼 영역 */}
        <div className="flex justify-center gap-4 mt-12">
          <Button
            variant="outline"
            className="w-40 h-12 rounded-full border-muted-foreground text-muted-foreground hover:bg-muted"
            onClick={() => navigate("/my-welcomelog")}
          >
            뒤로가기
          </Button>
          <Button
            className="w-40 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handlePlanSelect}
          >
            플랜 선택
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateWelcomeLogPage;
