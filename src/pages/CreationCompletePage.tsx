/**
 * CreationCompletePage.tsx
 * 
 * 웰컴록 생성 완료 페이지
 * - 축하 메시지 표시
 * - 다음 단계 안내
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 이 페이지는 정적 표시 페이지로 Firebase 연동 불필요.
 * 
 * 결제/생성 완료 후 리다이렉트되는 페이지로,
 * 이전 단계에서 Firestore에 웰컴록 데이터가 이미 저장됨.
 * 
 * 선택적 연동:
 * - 생성된 웰컴록 ID를 URL 파라미터로 받아서
 *   "웰컴록 상세보기" 버튼에 직접 링크 연결 가능
 * ========================================
 */

import { useNavigate } from "react-router-dom";
import { PartyPopper, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const CreationCompletePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader currentPage="creation-complete" />
      
      <main className="flex-1 container py-16 flex flex-col items-center justify-center">
        {/* 축하 아이콘 영역 */}
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
            <Check className="w-12 h-12 text-primary" />
          </div>
          <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-amber-400 animate-pulse" />
          <PartyPopper className="absolute -bottom-2 -left-2 w-8 h-8 text-primary animate-bounce" />
        </div>

        {/* 축하 메시지 */}
        <h1 className="text-3xl font-bold text-foreground mb-4 text-center">
          웰컴록 생성 완료! 🎉
        </h1>
        <p className="text-lg text-muted-foreground text-center mb-2">
          축하드립니다!
        </p>
        <p className="text-muted-foreground text-center mb-8 max-w-md">
          특별한 순간을 기록할 웰컴록이 성공적으로 만들어졌어요.
          <br />
          이제 행사에서 QR 코드를 전시해주세요!
        </p>

        {/* 안내 카드 */}
        <div className="bg-secondary/30 border border-border rounded-lg p-6 mb-8 max-w-md w-full">
          <h3 className="font-semibold text-foreground mb-3">다음 단계</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">1.</span>
              웰컴록 상세 페이지에서 QR 코드를 다운로드하세요.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">2.</span>
              행사장에 QR 코드를 비치해주세요.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">3.</span>
              방문객들의 데이터를 실시간으로 확인하세요.
            </li>
          </ul>
        </div>

        {/* 버튼 */}
        <Button 
          size="lg"
          onClick={() => navigate("/my-welcomelog")}
          className="min-w-[200px]"
        >
          목록가기
        </Button>
      </main>

      <Footer />
    </div>
  );
};

export default CreationCompletePage;
