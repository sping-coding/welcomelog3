/**
 * TemplateSelectPage.tsx
 * 
 * 템플릿 선택 페이지
 * - 6가지 템플릿 중 하나 선택
 * - 미리보기 기능
 * - 선택 후 결제 페이지로 이동
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 템플릿 데이터 (Firestore - 선택사항)
 *    - templates 컬렉션에서 동적으로 템플릿 로드 가능
 * 
 * 2. 사용자 선택 저장
 *    - WelcomeLogCreationContext에 템플릿 데이터 저장
 *    - 결제 완료 시 해당 템플릿 설정으로 웰컴록 생성
 * ========================================
 */

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useWelcomeLogCreation } from "@/contexts/WelcomeLogCreationContext";
import { templateConfigs, getTemplateConfigById, TemplateConfig } from "@/data/templateConfigs";
import TemplatePreviewModal from "@/components/TemplatePreviewModal";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const TemplateSelectPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { creationData, setCustomization, setQRSettings, setGuestbookSettings } = useWelcomeLogCreation();
  
  const plan = searchParams.get("plan") || "standard";
  const isStandard = plan === "standard";
  
  const [selectedTemplate, setSelectedTemplate] = useState<string>("default");
  const [previewTemplate, setPreviewTemplate] = useState<TemplateConfig | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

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

  const handlePreview = (templateId: string) => {
    const template = getTemplateConfigById(templateId);
    if (template) {
      setPreviewTemplate(template);
      setIsPreviewOpen(true);
    }
  };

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
    const template = getTemplateConfigById(selectedTemplate);
    if (!template) {
      toast({
        title: "오류",
        description: "템플릿 정보를 찾을 수 없습니다.",
        variant: "destructive",
      });
      return;
    }
    
    // Context에 템플릿 설정 저장
    // 새로운 템플릿 구조를 사용하여 저장
    // TODO: Firebase 연동 시 이 설정들이 실제 웰컴록 생성에 사용됨
    // 현재는 sessionStorage에 템플릿 ID를 저장하여 커스텀 페이지에서 초기값으로 사용
    sessionStorage.setItem("selectedTemplateId", template.id);
    sessionStorage.setItem("templateSettings", JSON.stringify({
      welcomeLogSettings: template.welcomeLogSettings,
      guestbookSettings: template.guestbookSettings,
      qrSettings: template.qrSettings,
    }));

    // 결제 페이지로 이동
    navigate(`/payment-confirm?plan=${plan}&template=${selectedTemplate}`);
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
            {templateConfigs.map((template) => (
              <div key={template.id} className="relative group">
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
                  {/* 템플릿 미니 프리뷰 */}
                  <div 
                    className="w-14 h-20 rounded-md flex items-center justify-center text-2xl shrink-0 shadow-sm"
                    style={{ backgroundColor: template.welcomeLogSettings.loading.bgColor }}
                  >
                    {template.icon}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground mb-1 flex items-center gap-2">
                      {template.name}
                      {/* 컬러 인디케이터 */}
                      <span 
                        className="w-3 h-3 rounded-full inline-block"
                        style={{ backgroundColor: template.welcomeLogSettings.loading.textColor }}
                      />
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {template.description}
                    </p>
                    {/* 미리보기 버튼 */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handlePreview(template.id);
                      }}
                      className="mt-2 text-xs text-primary hover:underline flex items-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      미리보기
                    </button>
                  </div>
                  
                  {/* 선택 표시 */}
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0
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
              <div className="flex justify-between">
                <span className="text-muted-foreground">선택된 템플릿</span>
                <span className="text-foreground font-medium">
                  {templateConfigs.find(t => t.id === selectedTemplate)?.name || "-"}
                </span>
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

      {/* 미리보기 모달 */}
      <TemplatePreviewModal
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        template={previewTemplate}
      />
    </div>
  );
};

export default TemplateSelectPage;
