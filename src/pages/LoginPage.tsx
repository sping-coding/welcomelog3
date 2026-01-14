/**
 * LoginPage.tsx
 * 
 * 로그인 페이지
 * - 이메일/비밀번호 로그인
 * - 관리자 로그인 지원 (백오피스 접근)
 * - 비밀번호 찾기 (보안 질문 확인 후 이메일 전송)
 * - 웰컴록 양도 수락 처리 (회원/비회원)
 * - 휴면 회원 해제 처리
 * - 비회원 양도 시 비밀번호 변경 및 보안 설정
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firebase 인증 (Authentication)
 *    - signInWithEmailAndPassword(): 이메일/비밀번호 로그인
 *    - 로그인 시 Firebase Auth에서 사용자 인증 처리
 *    - 로그인 성공 시 user.uid를 통해 Firestore에서 사용자 정보 조회
 * 
 * 2. Firestore 데이터베이스
 *    - users 컬렉션: 사용자 정보 조회
 *      {
 *        uid: string,           // Firebase Auth UID
 *        email: string,         // 이메일
 *        name: string,          // 이름 (개인) 또는 기업명
 *        memberType: "개인" | "기업",
 *        managerName?: string,  // 기업 담당자명 (기업만)
 *        phone: string,         // 휴대전화
 *        securityQuestion: string,  // 보안 질문
 *        securityAnswer: string,    // 보안 질문 답변 (암호화 저장)
 *        status: "활성" | "휴면" | "탈퇴",
 *        isAdmin: boolean,      // 관리자 여부
 *        createdAt: Timestamp,
 *        lastLoginAt: Timestamp
 *      }
 *    
 *    - transfers 컬렉션: 양도 정보 조회
 *      {
 *        welcomeLogId: string,
 *        welcomeLogName: string,
 *        fromUserId: string,
 *        fromUserName: string,
 *        toUserEmail: string,
 *        isNonMember: boolean,
 *        tempPassword?: string,  // 비회원용 임시 비밀번호 (암호화)
 *        status: "pending" | "accepted" | "rejected",
 *        createdAt: Timestamp
 *      }
 * 
 * 3. 비밀번호 찾기
 *    - sendPasswordResetEmail(): Firebase Auth 비밀번호 재설정 이메일 전송
 *    - 보안 질문 확인 후 이메일 전송 (Firestore에서 securityQuestion/Answer 검증)
 * 
 * 4. 휴면 회원 처리
 *    - Firestore users 컬렉션에서 status 필드 업데이트
 *    - 휴면 해제 시 status: "활성"으로 변경, lastLoginAt 업데이트
 * 
 * 5. 이메일 저장 기능
 *    - localStorage 사용 (현재 그대로 유지)
 * ========================================
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Gift } from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
// [권한 양도 기능 주석 처리]
// import { useTransferMode } from "@/hooks/useTransferMode";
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
  const navigate = useNavigate();
  const { toast } = useToast();
  // [권한 양도 기능 주석 처리]
  // const { 
  //   getPendingTransferForUser, 
  //   checkNonMemberLogin, 
  //   acceptTransfer, 
  //   addTransferredWelcomeLog,
  //   setIsTemporaryMember 
  // } = useTransferMode();
  const getPendingTransferForUser = (_email: string) => null as any;
  const checkNonMemberLogin = (_email: string, _password: string) => null as any;
  const acceptTransfer = (_welcomeLogId: string) => {};
  const addTransferredWelcomeLog = (_welcomeLogId: string) => {};
  const setIsTemporaryMember = (_value: boolean) => {};
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberEmail, setRememberEmail] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSecurityQuestion, setResetSecurityQuestion] = useState("");
  const [resetSecurityAnswer, setResetSecurityAnswer] = useState("");

  // [권한 양도 기능 주석 처리] 양도 수락 관련 상태
  const [transferAlertOpen, setTransferAlertOpen] = useState(false);
  const [currentTransfer, setCurrentTransfer] = useState<{
    welcomeLogId: string;
    welcomeLogName: string;
    fromUserName: string;
    isNonMember: boolean;
  } | null>(null);

  // [권한 양도 기능 주석 처리] 비회원 비밀번호 변경 관련 상태
  const [passwordChangeModalOpen, setPasswordChangeModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showNewPasswordConfirm, setShowNewPasswordConfirm] = useState(false);
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);

  // 휴면 회원 관련 상태
  const [dormantAlertOpen, setDormantAlertOpen] = useState(false);
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(false);

  // 비밀번호 유효성 검사
  const hasLetter = /[a-zA-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
  const isLengthValid = newPassword.length >= 8 && newPassword.length <= 16;
  const isPasswordValid = hasLetter && hasNumber && hasSpecial && isLengthValid;
  const passwordsMatch = newPassword === newPasswordConfirm;

  const { login: adminLogin } = useAdminAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Admin 로그인 체크
    const isAdminLogin = adminLogin(email, password);
    if (isAdminLogin) {
      toast({
        title: "관리자 로그인 성공",
        description: "Back Office로 이동합니다.",
      });
      navigate("/backoffice");
      return;
    }
    
    // 비회원 양도 로그인 체크
    const nonMemberTransfer = checkNonMemberLogin(email, password);
    if (nonMemberTransfer) {
      setCurrentTransfer({
        welcomeLogId: nonMemberTransfer.welcomeLogId,
        welcomeLogName: nonMemberTransfer.welcomeLogName,
        fromUserName: nonMemberTransfer.fromUserName,
        isNonMember: true,
      });
      setTransferAlertOpen(true);
      return;
    }
    
    // 기존 회원 양도 체크 (실제로는 로그인 성공 후 체크)
    const pendingTransfer = getPendingTransferForUser(email);
    if (pendingTransfer) {
      setCurrentTransfer({
        welcomeLogId: pendingTransfer.welcomeLogId,
        welcomeLogName: pendingTransfer.welcomeLogName,
        fromUserName: pendingTransfer.fromUserName,
        isNonMember: false,
      });
      setTransferAlertOpen(true);
      return;
    }
    
    // 휴면 회원 체크 (테스트용: dormant@test.com으로 로그인 시 휴면 회원 처리)
    if (email === "dormant@test.com") {
      setDormantAlertOpen(true);
      return;
    }
    
    // 일반 로그인 처리 (TODO: 실제 로그인 로직)
    console.log("Login attempt:", { email, rememberEmail });
    navigate("/my-welcomelog");
  };

  const handleDormantRelease = () => {
    setDormantAlertOpen(false);
    setWelcomeModalOpen(true);
  };

  const handleWelcomeComplete = () => {
    setWelcomeModalOpen(false);
    toast({
      title: "휴면 해제 완료",
      description: "휴면 상태가 해제되었습니다.",
    });
    navigate("/my-welcomelog");
  };

  const handleTransferAccept = () => {
    if (!currentTransfer) return;
    
    if (currentTransfer.isNonMember) {
      // 비회원인 경우 비밀번호 변경 모달 표시
      setTransferAlertOpen(false);
      setPasswordChangeModalOpen(true);
    } else {
      // 기존 회원인 경우 바로 양도 수락
      acceptTransfer(currentTransfer.welcomeLogId);
      addTransferredWelcomeLog(currentTransfer.welcomeLogId);
      setTransferAlertOpen(false);
      toast({
        title: "양도 수락 완료",
        description: "웰컴록이 성공적으로 양도되었습니다.",
      });
      navigate(`/my-welcomelog/${currentTransfer.welcomeLogId}`);
    }
  };

  const handlePasswordChangeComplete = () => {
    if (!currentTransfer) return;
    
    if (!isPasswordValid || !passwordsMatch || !securityQuestion || !securityAnswer || !agreedTerms) {
      toast({
        title: "입력 확인",
        description: "모든 필드를 올바르게 입력해주세요.",
        variant: "destructive",
      });
      return;
    }
    
    // 양도 수락 및 임시 회원 처리
    acceptTransfer(currentTransfer.welcomeLogId);
    addTransferredWelcomeLog(currentTransfer.welcomeLogId);
    setIsTemporaryMember(true);
    setPasswordChangeModalOpen(false);
    
    toast({
      title: "양도 수락 완료",
      description: "웰컴록이 성공적으로 양도되었습니다. 임시 회원으로 가입되었습니다.",
    });
    
    // 해당 웰컴록으로 이동
    navigate(`/my-welcomelog/${currentTransfer.welcomeLogId}`);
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

      {/* 양도 수락 Alert */}
      <AlertDialog open={transferAlertOpen} onOpenChange={setTransferAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-5 h-5 text-primary" />
              <AlertDialogTitle>웰컴록 양도 알림</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="space-y-2">
              <p className="font-medium text-foreground">
                {currentTransfer?.fromUserName}님께서 양도하신 웰컴록이 있습니다.
              </p>
              <p className="text-sm">
                웰컴록명: <span className="font-medium">{currentTransfer?.welcomeLogName}</span>
              </p>
              <p className="mt-4">양도 수락하시겠습니까?</p>
              <p className="text-sm text-muted-foreground">
                양도 수락을 하시면 해당 웰컴록은 즉시 본인에게 권한이 귀속됩니다.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleTransferAccept}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              수락
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 비회원 비밀번호 변경 모달 */}
      <Dialog open={passwordChangeModalOpen} onOpenChange={setPasswordChangeModalOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-foreground">
              보안 설정
            </DialogTitle>
          </DialogHeader>
          <div className="text-sm text-muted-foreground mb-4">
            보안을 위해 비밀번호 변경과 보안 질문 설정을 해주세요.
          </div>
          <div className="space-y-4">
            {/* 새 비밀번호 */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">새 비밀번호</Label>
              <div className="relative">
                <Input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="새 비밀번호를 입력하세요"
                  className="h-12 rounded-full border-border bg-background px-5 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <div className="text-xs space-y-1">
                <p className={hasLetter ? "text-primary" : "text-destructive"}>
                  • 영문자 포함
                </p>
                <p className={hasNumber ? "text-primary" : "text-destructive"}>
                  • 숫자 포함
                </p>
                <p className={hasSpecial ? "text-primary" : "text-destructive"}>
                  • 특수문자 포함
                </p>
                <p className={isLengthValid ? "text-primary" : "text-destructive"}>
                  • 8~16자리
                </p>
              </div>
            </div>

            {/* 비밀번호 확인 */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">비밀번호 확인</Label>
              <div className="relative">
                <Input
                  type={showNewPasswordConfirm ? "text" : "password"}
                  value={newPasswordConfirm}
                  onChange={(e) => setNewPasswordConfirm(e.target.value)}
                  placeholder="비밀번호를 다시 입력하세요"
                  className="h-12 rounded-full border-border bg-background px-5 pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPasswordConfirm(!showNewPasswordConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNewPasswordConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {newPasswordConfirm && !passwordsMatch && (
                <p className="text-xs text-destructive">비밀번호가 일치하지 않습니다.</p>
              )}
            </div>

            {/* 보안 질문 */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">보안 질문</Label>
              <Select value={securityQuestion} onValueChange={setSecurityQuestion}>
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
              <Label className="text-foreground font-medium">보안 질문 답변</Label>
              <Input
                type="text"
                value={securityAnswer}
                onChange={(e) => setSecurityAnswer(e.target.value)}
                placeholder="보안 질문의 답변을 입력하세요"
                className="h-12 rounded-full border-border bg-background px-5"
              />
            </div>

            {/* 약관 동의 */}
            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                id="terms"
                checked={agreedTerms}
                onCheckedChange={(checked) => setAgreedTerms(checked as boolean)}
                className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <Label
                htmlFor="terms"
                className="text-sm text-muted-foreground cursor-pointer"
              >
                이용약관 및 개인정보 처리방침에 동의합니다.
              </Label>
            </div>

            <Button
              onClick={handlePasswordChangeComplete}
              disabled={!isPasswordValid || !passwordsMatch || !securityQuestion || !securityAnswer || !agreedTerms}
              className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              완료
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* 휴면 회원 해제 모달 */}
      <AlertDialog open={dormantAlertOpen} onOpenChange={setDormantAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-semibold">휴면 계정 알림</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2 pt-2">
              <p>
                안녕하세요, 고객님.
              </p>
              <p>
                고객님의 계정은 장기간 미접속으로 인해 <span className="font-medium text-foreground">휴면 상태</span>로 전환되었습니다.
              </p>
              <p className="pt-2">
                휴면 해제를 진행하시겠습니까?
              </p>
              <p className="text-xs text-muted-foreground pt-2">
                휴면 해제 시 기존 데이터와 서비스를 다시 이용하실 수 있습니다.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDormantRelease}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              휴면 해제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 휴면 해제 완료 환영 모달 */}
      <Dialog open={welcomeModalOpen} onOpenChange={setWelcomeModalOpen}>
        <DialogContent className="sm:max-w-md text-center">
          <div className="flex flex-col items-center py-6">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Gift className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-bold text-foreground mb-2">
              웰컴록에 오신 것을 환영합니다!
            </DialogTitle>
            <p className="text-muted-foreground mb-6">
              휴면 상태가 해제되었습니다.<br />
              다시 만나 뵙게 되어 반갑습니다.
            </p>
            <Button
              onClick={handleWelcomeComplete}
              className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              나의 웰컴록으로 이동
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoginPage;
