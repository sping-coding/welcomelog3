/**
 * SubscriptionCompletePage.tsx
 * 
 * 구독 완료 페이지
 * - 라이트/프리미엄 플랜 구독 완료 표시
 * - 플랜별 혜택 안내
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 이 페이지는 정적 표시 페이지로 Firebase 연동 불필요.
 * 
 * 결제 완료 후 리다이렉트되는 페이지로,
 * 이전 단계에서 Firestore에 구독 데이터가 이미 저장됨.
 * ========================================
 */

import { useNavigate, useSearchParams } from "react-router-dom";
import { PartyPopper, Sparkles, Check, Crown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const SubscriptionCompletePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "light";
  
  const isPremium = plan === "premium";

  const planInfo = {
    name: isPremium ? "프리미엄" : "라이트",
    icon: isPremium ? Crown : Star,
    color: isPremium ? "text-amber-500" : "text-primary",
    bgColor: isPremium ? "bg-amber-500/10" : "bg-primary/10",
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

  const PlanIcon = planInfo.icon;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader currentPage="subscription-complete" />
      
      <main className="flex-1 container py-16 flex flex-col items-center justify-center">
        {/* 축하 아이콘 영역 */}
        <div className="relative mb-8">
          <div className={`w-24 h-24 rounded-full ${planInfo.bgColor} flex items-center justify-center`}>
            <PlanIcon className={`w-12 h-12 ${planInfo.color}`} />
          </div>
          <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-amber-400 animate-pulse" />
          <PartyPopper className="absolute -bottom-2 -left-2 w-8 h-8 text-primary animate-bounce" />
        </div>

        {/* 축하 메시지 */}
        <h1 className="text-3xl font-bold text-foreground mb-4 text-center">
          {planInfo.name} 구독 완료! 🎉
        </h1>
        <p className="text-lg text-muted-foreground text-center mb-2">
          축하드립니다!
        </p>
        <p className="text-muted-foreground text-center mb-8 max-w-md">
          {isPremium 
            ? "프리미엄 요금제로 모든 기능을 무제한으로 이용하실 수 있습니다."
            : "라이트 요금제로 다양한 프리미엄 기능을 이용하실 수 있습니다."}
        </p>

        {/* 혜택 카드 */}
        <div className={`border rounded-lg p-6 mb-8 max-w-md w-full ${isPremium ? 'bg-amber-500/5 border-amber-500/20' : 'bg-secondary/30 border-border'}`}>
          <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
            <Check className={`w-5 h-5 ${planInfo.color}`} />
            {planInfo.name} 플랜 혜택
          </h3>
          <ul className="space-y-2">
            {planInfo.features.map((feature, index) => (
              <li key={index} className="flex items-center gap-3 text-sm">
                <div className={`flex-shrink-0 w-5 h-5 rounded-full ${planInfo.bgColor} flex items-center justify-center`}>
                  <Check className={`h-3 w-3 ${planInfo.color}`} />
                </div>
                <span className="text-foreground">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 안내 메시지 */}
        <p className="text-sm text-muted-foreground text-center mb-8 max-w-md">
          구독 관리는 마이페이지에서 언제든지 가능합니다.
          <br />
          이제 웰컴록을 만들어보세요!
        </p>

        {/* 버튼 */}
        <div className="flex gap-4">
          <Button 
            variant="outline"
            size="lg"
            onClick={() => navigate("/my-page")}
          >
            마이페이지
          </Button>
          <Button 
            size="lg"
            onClick={() => navigate("/my-welcomelog")}
            className="min-w-[200px]"
          >
            웰컴록 만들기
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SubscriptionCompletePage;
