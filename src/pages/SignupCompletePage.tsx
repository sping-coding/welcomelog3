/**
 * SignupCompletePage.tsx
 * 
 * 회원가입 완료 페이지
 * - 축하 메시지 표시
 * - 목록 가기 / 웰컴록 생성 버튼 제공
 * 
 * ========================================
 * Firebase 연동: 불필요
 * ========================================
 * - 이 페이지는 순수 UI 컴포넌트로, 회원가입 완료 후 축하 메시지만 표시
 * - 실제 회원가입 처리는 SignupPage.tsx에서 Firebase Auth를 통해 완료됨
 * - 별도의 데이터 저장이나 조회가 필요하지 않음
 */

import { useNavigate } from "react-router-dom";
import { PartyPopper, Sparkles, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const SignupCompletePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container py-16 flex flex-col items-center justify-center">
        {/* 축하 아이콘 영역 */}
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
            <UserCheck className="w-12 h-12 text-primary" />
          </div>
          <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-amber-400 animate-pulse" />
          <PartyPopper className="absolute -bottom-2 -left-2 w-8 h-8 text-primary animate-bounce" />
        </div>

        {/* 축하 메시지 */}
        <h1 className="text-3xl font-bold text-foreground mb-4 text-center">
          회원가입 완료! 🎉
        </h1>
        <p className="text-lg text-muted-foreground text-center mb-2">
          웰컴록의 회원이 되신 것을 환영합니다!
        </p>
        <p className="text-muted-foreground text-center mb-8 max-w-md">
          이제 특별한 순간을 기록할 웰컴록을 만들어보세요.
          <br />
          방문객들의 소중한 메시지를 간직할 수 있습니다.
        </p>

        {/* 안내 카드 */}
        <div className="bg-secondary/30 border border-border rounded-lg p-6 mb-8 max-w-md w-full">
          <h3 className="font-semibold text-foreground mb-3">시작하기</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">1.</span>
              웰컴록 생성하기를 클릭하여 새 웰컴록을 만드세요.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">2.</span>
              행사 정보를 입력하고 디자인을 커스터마이징하세요.
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">3.</span>
              QR 코드를 다운로드하여 행사장에 비치해주세요.
            </li>
          </ul>
        </div>

        {/* 버튼 영역 */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button 
            variant="outline"
            size="lg"
            onClick={() => navigate("/my-welcomelog")}
            className="min-w-[160px]"
          >
            목록 가기
          </Button>
          <Button 
            size="lg"
            onClick={() => navigate("/create-welcomelog")}
            className="min-w-[160px]"
          >
            웰컴록 생성
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SignupCompletePage;
