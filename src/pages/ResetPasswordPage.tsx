/**
 * ResetPasswordPage.tsx
 * 
 * 비밀번호 재설정 페이지
 * - 이메일 링크를 통해 접근
 * - 새 비밀번호 입력 및 확인
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firebase 인증 (Authentication)
 *    - URL에서 oobCode (비밀번호 재설정 코드) 추출
 *    - verifyPasswordResetCode(): 재설정 코드 유효성 검증
 *    - confirmPasswordReset(): 새 비밀번호로 변경
 * 
 * 2. 사용 예시:
 *    const urlParams = new URLSearchParams(window.location.search);
 *    const oobCode = urlParams.get('oobCode');
 *    
 *    // 코드 검증
 *    await verifyPasswordResetCode(auth, oobCode);
 *    
 *    // 비밀번호 변경
 *    await confirmPasswordReset(auth, oobCode, newPassword);
 * 
 * 3. Firestore 업데이트 (선택사항)
 *    - users 컬렉션의 passwordChangedAt 필드 업데이트
 * ========================================
 */

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const ResetPasswordPage = () => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 비밀번호 유효성 검사
  const hasLetterNumberAndSpecialChar = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(newPassword);
  const isValidLength = newPassword.length >= 8 && newPassword.length <= 16;

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: 비밀번호 변경 로직 구현
    console.log("Password reset:", { newPassword, confirmPassword });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* 비밀번호 재설정 타이틀 */}
          <div className="flex items-center justify-center mb-6">
            <div className="flex-1 h-px bg-border" />
            <h1 className="px-6 text-2xl font-semibold text-foreground">비밀번호 재설정</h1>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* 서브 타이틀 */}
          <p className="text-center text-sm text-muted-foreground mb-10">
            변경하실 비밀번호를 입력해주세요.
          </p>

          <form onSubmit={handleResetPassword} className="space-y-6">
            {/* 변경할 비밀번호 입력 */}
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-foreground font-medium">
                변경할 비밀번호
              </Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="새 비밀번호를 입력하세요"
                  className="h-12 rounded-full border-border bg-background px-5 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showNewPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
                >
                  {showNewPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {/* 비밀번호 조건 안내 */}
              <ul className="text-xs space-y-1 pl-4 list-disc">
                <li className={hasLetterNumberAndSpecialChar ? "text-primary" : "text-destructive"}>
                  영문자, 숫자, 특수문자를 최소 한 자 이상 포함해주세요.
                </li>
                <li className={isValidLength ? "text-primary" : "text-destructive"}>
                  최소 8자, 최대 16자 이내의 비밀번호를 입력해주세요.
                </li>
              </ul>
            </div>

            {/* 비밀번호 확인 입력 */}
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-foreground font-medium">
                비밀번호 확인
              </Label>
              <div className="relative">
                <Input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="비밀번호를 다시 입력하세요"
                  className="h-12 rounded-full border-border bg-background px-5 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showConfirmPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* 비밀번호 변경 버튼 */}
            <Button
              type="submit"
              className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              비밀번호 변경
            </Button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ResetPasswordPage;
