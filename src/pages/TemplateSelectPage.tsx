/**
 * TemplateSelectPage.tsx
 * 
 * 템플릿 선택 페이지
 * - 6가지 템플릿 중 하나 선택
 * - 선택 후 결제 페이지로 이동
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 템플릿 데이터 (Firestore - 선택사항)
 *    - templates 컬렉션에서 동적으로 템플릿 로드 가능
 *    {
 *      id: string,
 *      name: string,
 *      description: string,
 *      customization: WelcomeLogCustomization,
 *      qrSettings: QRSettings,
 *      guestbookSettings: GuestbookSettings
 *    }
 * 
 * 2. 사용자 선택 저장
 *    - WelcomeLogCreationContext에 템플릿 데이터 저장
 *    - 결제 완료 시 해당 템플릿 설정으로 웰컴록 생성
 * ========================================
 */

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useWelcomeLogCreation } from "@/contexts/WelcomeLogCreationContext";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

// 템플릿 타입 정의
interface Template {
  id: string;
  name: string;
  description: string;
  icon: string;
}

// 템플릿 목록
const templates: Template[] = [
  {
    id: "default",
    name: "기본 템플릿",
    description: "모든 행사에 어울리는 깔끔한 기본 디자인",
    icon: "📋",
  },
  {
    id: "wedding",
    name: "결혼식 템플릿",
    description: "아름다운 결혼식을 위한 로맨틱한 디자인",
    icon: "💒",
  },
  {
    id: "funeral",
    name: "장례식 템플릿",
    description: "엄숙하고 정중한 추모를 위한 디자인",
    icon: "🕯️",
  },
  {
    id: "seminar",
    name: "기업 세미나 템플릿",
    description: "전문적인 비즈니스 행사를 위한 디자인",
    icon: "🏢",
  },
  {
    id: "birthday",
    name: "돌잔치 템플릿",
    description: "아기의 첫 생일을 축하하는 귀여운 디자인",
    icon: "🎂",
  },
  {
    id: "filial",
    name: "효도 잔치 템플릿",
    description: "부모님의 장수를 축하하는 따뜻한 디자인",
    icon: "🎉",
  },
];

// 템플릿별 기본 설정값 (추후 Firebase에서 가져올 수 있음)
const getTemplateSettings = (templateId: string) => {
  switch (templateId) {
    case "wedding":
      return {
        customization: {
          backgroundColor: "#FDF2F8",
          primaryColor: "#EC4899",
          titleText: "환영합니다",
          subTitleText: "저희 결혼식에 오신 것을 환영합니다",
          fontFamily: "serif",
        },
        qrSettings: {
          dotColor: "#EC4899",
          backgroundColor: "#FFFFFF",
          dotStyle: "rounded" as const,
          cornerStyle: "square" as const,
          cornerDotStyle: "dot" as const,
        },
        guestbookSettings: {
          isEnabled: true,
          title: "축하 메시지를 남겨주세요",
          placeholder: "신랑 신부에게 따뜻한 메시지를 남겨주세요.",
        },
      };
    case "funeral":
      return {
        customization: {
          backgroundColor: "#1F2937",
          primaryColor: "#6B7280",
          titleText: "삼가 조의를 표합니다",
          subTitleText: "고인의 명복을 빕니다",
          fontFamily: "serif",
        },
        qrSettings: {
          dotColor: "#374151",
          backgroundColor: "#FFFFFF",
          dotStyle: "square" as const,
          cornerStyle: "square" as const,
          cornerDotStyle: "square" as const,
        },
        guestbookSettings: {
          isEnabled: true,
          title: "조문록",
          placeholder: "고인에 대한 추모의 글을 남겨주세요.",
        },
      };
    case "seminar":
      return {
        customization: {
          backgroundColor: "#1E3A5F",
          primaryColor: "#3B82F6",
          titleText: "환영합니다",
          subTitleText: "세미나에 참석해주셔서 감사합니다",
          fontFamily: "sans-serif",
        },
        qrSettings: {
          dotColor: "#1E40AF",
          backgroundColor: "#FFFFFF",
          dotStyle: "square" as const,
          cornerStyle: "square" as const,
          cornerDotStyle: "square" as const,
        },
        guestbookSettings: {
          isEnabled: true,
          title: "참석자 방명록",
          placeholder: "세미나에 대한 의견을 남겨주세요.",
        },
      };
    case "birthday":
      return {
        customization: {
          backgroundColor: "#FEFCE8",
          primaryColor: "#FBBF24",
          titleText: "첫 번째 생일을 축하합니다",
          subTitleText: "우리 아기의 돌잔치에 오신 것을 환영합니다",
          fontFamily: "sans-serif",
        },
        qrSettings: {
          dotColor: "#F59E0B",
          backgroundColor: "#FFFFFF",
          dotStyle: "dots" as const,
          cornerStyle: "dot" as const,
          cornerDotStyle: "dot" as const,
        },
        guestbookSettings: {
          isEnabled: true,
          title: "축하 메시지",
          placeholder: "아기에게 축하의 말씀을 남겨주세요.",
        },
      };
    case "filial":
      return {
        customization: {
          backgroundColor: "#FEF3C7",
          primaryColor: "#DC2626",
          titleText: "장수를 축하합니다",
          subTitleText: "효도 잔치에 오신 것을 환영합니다",
          fontFamily: "serif",
        },
        qrSettings: {
          dotColor: "#B91C1C",
          backgroundColor: "#FFFFFF",
          dotStyle: "rounded" as const,
          cornerStyle: "square" as const,
          cornerDotStyle: "dot" as const,
        },
        guestbookSettings: {
          isEnabled: true,
          title: "축하 인사",
          placeholder: "건강과 장수를 기원하는 메시지를 남겨주세요.",
        },
      };
    default:
      return {
        customization: {
          backgroundColor: "#FFFFFF",
          primaryColor: "#6366F1",
          titleText: "환영합니다",
          subTitleText: "방문해주셔서 감사합니다",
          fontFamily: "sans-serif",
        },
        qrSettings: {
          dotColor: "#4F46E5",
          backgroundColor: "#FFFFFF",
          dotStyle: "rounded" as const,
          cornerStyle: "square" as const,
          cornerDotStyle: "dot" as const,
        },
        guestbookSettings: {
          isEnabled: true,
          title: "방명록",
          placeholder: "방문 소감을 남겨주세요.",
        },
      };
  }
};

const TemplateSelectPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { creationData, setCustomization, setQRSettings, setGuestbookSettings } = useWelcomeLogCreation();
  
  const plan = searchParams.get("plan") || "standard";
  const isStandard = plan === "standard";
  
  const [selectedTemplate, setSelectedTemplate] = useState<string>("default");

  // 가격 계산 (행사 일수 기반)
  const basePrice = 5900;
  const additionalDayPrice = 1900;
  const eventDays = creationData.eventInfo?.eventDays || 1;
  const totalPrice = isStandard 
    ? basePrice + (eventDays - 1) * additionalDayPrice 
    : 0;

  const steps = [
    { label: "플랜 선택", active: true },
    { label: "행사 정보 입력", active: true },
    { label: "템플릿 선택", active: true },
    { label: "결제", active: false },
    { label: "생성 완료", active: false },
  ];

  const handleSelectTemplate = () => {
    if (!selectedTemplate) {
      toast({
        title: "선택 오류",
        description: "템플릿을 선택해주세요.",
        variant: "destructive",
      });
      return;
    }

    // 선택한 템플릿의 설정값 가져오기
    const templateSettings = getTemplateSettings(selectedTemplate);
    
    // Context에 템플릿 설정 저장
    setCustomization(templateSettings.customization as any);
    setQRSettings(templateSettings.qrSettings as any);
    setGuestbookSettings(templateSettings.guestbookSettings as any);

    // 결제 페이지로 이동
    navigate(`/subscription-payment?plan=${plan}&template=${selectedTemplate}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />

      <main className="flex-1 container py-8 max-w-4xl mx-auto">
        {/* 페이지 타이틀 */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">템플릿 선택</h1>
          <p className="text-muted-foreground">원하시는 템플릿을 선택해주세요.</p>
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

        {/* 템플릿 선택 영역 */}
        <div className="border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold text-foreground mb-6 border-b border-border pb-2">
            템플릿 선택
          </h2>
          
          <RadioGroup
            value={selectedTemplate}
            onValueChange={setSelectedTemplate}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {templates.map((template) => (
              <div key={template.id} className="relative">
                <RadioGroupItem
                  value={template.id}
                  id={template.id}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={template.id}
                  className={`flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all
                    ${selectedTemplate === template.id 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                    }`}
                >
                  <span className="text-3xl">{template.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium text-foreground mb-1">
                      {template.name}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {template.description}
                    </p>
                  </div>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center
                    ${selectedTemplate === template.id 
                      ? "border-primary" 
                      : "border-muted-foreground"
                    }`}
                  >
                    {selectedTemplate === template.id && (
                      <div className="w-3 h-3 rounded-full bg-primary" />
                    )}
                  </div>
                </Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* 선택된 행사 정보 요약 */}
        {creationData.eventInfo && (
          <div className="border border-border rounded-lg p-6 mt-6">
            <h2 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-2">
              행사 정보 요약
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">행사 이름</span>
                <span className="text-foreground font-medium">{creationData.eventInfo.eventName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">행사 기간</span>
                <span className="text-foreground font-medium">{creationData.eventInfo.eventDays}일</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">선택된 플랜</span>
                <span className="text-foreground font-medium">{isStandard ? "Standard" : "Free"}</span>
              </div>
            </div>
          </div>
        )}

        {/* 총 결제 금액 */}
        <div className="flex items-center justify-between border-t border-border mt-8 pt-6">
          <span className="text-lg font-semibold text-foreground">총 결제 금액 :</span>
          <span className="text-lg font-bold text-foreground">
            {totalPrice.toLocaleString()} 원
          </span>
        </div>

        {/* 하단 버튼 영역 */}
        <div className="flex justify-center gap-4 mt-8">
          <Button
            variant="outline"
            className="w-40 h-12 rounded-full border-muted-foreground text-muted-foreground hover:bg-muted"
            onClick={() => navigate(`/event-info?plan=${plan}`)}
          >
            뒤로가기
          </Button>
          <Button
            className="w-40 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleSelectTemplate}
          >
            템플릿 선택
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TemplateSelectPage;
