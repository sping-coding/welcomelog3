/**
 * TrialCustomizeQRPage.tsx
 * 
 * 체험 모드 - QR 코드 커스텀 페이지
 * - 간소화된 커스텀 화면 제공
 * - 체험 완료 후 상세 페이지로 이동
 * 
 * ========================================
 * 📝 체험 모드 안내
 * ========================================
 * 
 * 이 페이지는 비로그인 사용자를 위한 체험 페이지입니다.
 * 실제 커스터마이징 기능은 제한적으로 제공됩니다.
 * 
 * 실제 서비스에서 제공되는 기능:
 * - QR 코드 크기 및 색상 설정
 * - QR 코드 위치 조정
 * - 로고 삽입 (구독 회원 전용)
 * - 배경 이미지/색상 설정
 * - 배경 텍스트 추가
 * ========================================
 */

import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import { Button } from "@/components/ui/button";
import { useTrialMode } from "@/hooks/useTrialMode";

const TrialCustomizeQRPage = () => {
  const navigate = useNavigate();
  const { updateTrialData } = useTrialMode();

  const steps = [
    { label: "플랜 선택", active: true },
    { label: "행사 정보 입력", active: true },
    { label: "웰컴록 커스텀", active: true },
    { label: "생성 완료", active: false },
  ];

  const subSteps = [
    { id: 1, label: "로딩 및 엔딩 화면", active: false },
    { id: 2, label: "방명록 페이지", active: false },
    { id: 3, label: "QR 코드 및 배경", active: true },
  ];

  const handleComplete = () => {
    updateTrialData("qrCode", { configured: true });
    // 체험 모드 완료 - 상세 페이지로 이동
    navigate("/trial/detail");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TrialBanner />
      <Header />

      <main className="flex-1 container py-8 max-w-6xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-foreground mb-2">웰컴록 커스텀</h1>
          <p className="text-muted-foreground">QR 코드와 배경을 설정하세요.</p>
        </div>

        <div className="flex items-center justify-center mb-8">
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

        <div className="flex justify-center gap-4 mb-8">
          {subSteps.map((step) => (
            <div
              key={step.id}
              className={`px-4 py-2 rounded-full text-sm ${
                step.active
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {step.id}. {step.label}
            </div>
          ))}
        </div>

        <div className="border border-border rounded-lg p-6 min-h-[400px] flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              체험 모드에서는 간소화된 커스텀 화면을 제공합니다.
            </p>
            <p className="text-sm text-muted-foreground">
              실제 서비스에서는 QR 코드의 크기, 색상, 위치, 로고 삽입 및 배경 이미지, 텍스트 등을 자유롭게 커스터마이징할 수 있습니다.
            </p>
          </div>
        </div>

        <div className="flex justify-center gap-4 mt-8">
          <Button
            variant="outline"
            className="w-40 h-12 rounded-full"
            onClick={() => navigate("/trial/customize-guestbook")}
          >
            뒤로가기
          </Button>
          <Button
            className="w-40 h-12 rounded-full"
            onClick={handleComplete}
          >
            체험 완료
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TrialCustomizeQRPage;
