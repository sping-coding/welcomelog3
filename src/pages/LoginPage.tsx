import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const securityQuestions = [
  "어린 시절 가장 친했던 친구의 이름은?",
  "처음으로 키운 반려동물의 이름은?",
  "태어난 도시는 어디인가요?",
  "가장 좋아하는 영화 제목은?",
  "초등학교 담임선생님 성함은?",
  "어머니의 처녀 시절 성함은?",
];

const LoginPage = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSecurityQuestion, setResetSecurityQuestion] = useState("");
  const [resetSecurityAnswer, setResetSecurityAnswer] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: 로그인 로직 구현
    console.log("Login attempt:", { email, rememberEmail });
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resetEmail) {
      toast({ title: "이메일을 입력해주세요.", variant: "destructive" });
      return;
    }

    if (!resetSecurityQuestion) {
      toast({ title: "보안 질문을 선택해주세요.", variant: "destructive" });
      return;
    }

    if (!resetSecurityAnswer) {
      toast({ title: "보안 질문의 답변을 입력해주세요.", variant: "destructive" });
      return;
    }

    // TODO: 이메일과 보안 질문/답변 일치 여부 확인 후 링크 전송
    console.log("Password reset request:", { resetEmail, resetSecurityQuestion, resetSecurityAnswer });
    toast({ title: "비밀번호 재설정 링크가 이메일로 전송되었습니다." });
    setForgotPasswordOpen(false);
    setResetEmail("");
    setResetSecurityQuestion("");
    setResetSecurityAnswer("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* 로그인 타이틀 */}
          <div className="flex items-center justify-center mb-10">
            <div className="flex-1 h-px bg-border" />
            <h1 className="px-6 text-2xl font-semibold text-foreground">로그인</h1>
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {/* 이메일 입력 */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground font-medium">
                이메일
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일을 입력하세요"
                className="h-12 rounded-full border-border bg-background px-5"
              />
            </div>

            {/* 비밀번호 입력 */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground font-medium">
                비밀번호
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  className="h-12 rounded-full border-border bg-background px-5 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* 이메일 저장 체크박스 */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={rememberEmail}
                onCheckedChange={(checked) => setRememberEmail(checked as boolean)}
                className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <Label
                htmlFor="remember"
                className="text-sm text-muted-foreground cursor-pointer"
              >
                이메일 저장
              </Label>
            </div>

            {/* 로그인 버튼 */}
            <Button
              type="submit"
              className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              Log In
            </Button>

            {/* 비밀번호 찾기 */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => setForgotPasswordOpen(true)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors underline"
              >
                비밀번호를 잊어버렸어요.
              </button>
            </div>
          </form>

          {/* 회원가입 안내 */}
          <div className="mt-12 text-center">
            <p className="text-sm text-muted-foreground">
              웰컴록 계정이 없으시나요?{" "}
              <Link
                to="/signup"
                className="text-primary font-medium hover:underline"
              >
                30초 만에 가입하기
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer />

      {/* 비밀번호 찾기 모달 */}
      <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader className="text-center">
            <DialogTitle className="text-xl font-semibold text-foreground">
              비밀번호 찾기
            </DialogTitle>
          </DialogHeader>
          <div className="text-center text-sm text-muted-foreground mb-4">
            회원가입 때 입력한 이메일과 보안 질문을 입력해주세요.<br />
            정보가 일치하면 해당 이메일로 비밀번호 재설정 링크를 보내드릴게요.
          </div>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reset-email" className="text-foreground font-medium">
                이메일
              </Label>
              <Input
                id="reset-email"
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="이메일을 입력하세요"
                className="h-12 rounded-full border-border bg-background px-5"
              />
            </div>

            {/* 보안 질문 */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">보안 질문</Label>
              <Select value={resetSecurityQuestion} onValueChange={setResetSecurityQuestion}>
                <SelectTrigger className="h-12 rounded-full border-border bg-background px-5">
                  <SelectValue placeholder="보안 질문을 선택해주세요" />
                </SelectTrigger>
                <SelectContent className="bg-background border-border z-50">
                  {securityQuestions.map((question, index) => (
                    <SelectItem key={index} value={question}>
                      {question}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* 보안 질문 답변 */}
            <div className="space-y-2">
              <Label htmlFor="reset-security-answer" className="text-foreground font-medium">
                보안 질문 답변
              </Label>
              <Input
                id="reset-security-answer"
                type="text"
                value={resetSecurityAnswer}
                onChange={(e) => setResetSecurityAnswer(e.target.value)}
                placeholder="보안 질문의 답변을 입력하세요"
                className="h-12 rounded-full border-border bg-background px-5"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              링크 전송
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoginPage;
