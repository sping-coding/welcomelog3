/**
 * SignupPage.tsx
 * 
 * 회원가입 페이지
 * - 이메일, 비밀번호 (조건 검증), 보안 질문 입력
 * - 이용자 구분 (개인/기업) 선택
 * - 기업 선택 시 담당자명 추가 입력
 * - 휴대전화 인증
 * - 개인정보취급방침 동의
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firebase 인증 (Authentication)
 *    - createUserWithEmailAndPassword(): 이메일/비밀번호로 계정 생성
 *    - 회원가입 성공 시 user.uid 반환
 * 
 * 2. Firestore 데이터베이스 - users 컬렉션에 문서 생성
 *    {
 *      uid: string,              // Firebase Auth에서 반환된 UID
 *      email: string,            // 입력받은 이메일
 *      password: string,         // Firebase Auth에서 관리 (Firestore 저장 X)
 *      securityQuestion: string, // 선택한 보안 질문
 *      securityAnswer: string,   // 보안 질문 답변 (암호화하여 저장)
 *      memberType: "개인" | "기업",  // 이용자 구분
 *      name: string,             // 이용자명 또는 기업명
 *      managerName?: string,     // 담당자명 (기업만 해당)
 *      phone: string,            // 휴대전화 번호
 *      phoneVerified: boolean,   // 휴대전화 인증 여부
 *      status: "활성",           // 기본값: 활성
 *      subscriptionStatus: "일반", // 기본값: 일반 (구독 안함)
 *      subscriptionPlan: "없음",  // 기본값: 없음
 *      welcomeLogCount: 0,       // 생성한 웰컴록 수
 *      createdAt: Timestamp,     // 가입일시
 *      lastLoginAt: Timestamp,   // 마지막 로그인
 *      agreedTermsAt: Timestamp  // 약관 동의 일시
 *    }
 * 
 * 3. 휴대전화 인증 (선택사항)
 *    - Firebase Phone Authentication 또는 외부 SMS 인증 서비스
 *    - signInWithPhoneNumber(): Firebase 전화번호 인증
 *    - 또는 Cloud Functions를 통한 SMS 발송 (Twilio, NHN Cloud 등)
 * 
 * 4. 이메일 중복 체크
 *    - fetchSignInMethodsForEmail(): 이메일 중복 확인
 *    - 또는 Firestore에서 email 필드로 쿼리
 * ========================================
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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

const SignupPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [userType, setUserType] = useState("");
  const [userName, setUserName] = useState("");
  const [managerName, setManagerName] = useState(""); // 기업 담당자명
  const [phone, setPhone] = useState(""); // Pass 인증으로 받아온 휴대전화 번호
  const [phoneVerified, setPhoneVerified] = useState(false); // Pass 인증 완료 여부
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  // 비밀번호 유효성 검사
  const hasLetterNumberAndSpecialChar = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(password);
  const isValidLength = password.length >= 8 && password.length <= 16;
  
  // 비밀번호 확인 유효성 검사
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;
  const passwordsDontMatch = confirmPassword.length > 0 && password !== confirmPassword;

  // 이메일 형식 검사
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateEmail = (value: string) => {
    if (value && !isValidEmail(value)) {
      setEmailError("올바른 이메일 형식이 아닙니다.");
    } else {
      setEmailError("");
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();

    // 유효성 검사
    if (!email) {
      toast({ title: "이메일을 입력해주세요.", variant: "destructive" });
      return;
    }

    if (!isValidEmail(email)) {
      setEmailError("올바른 이메일 형식이 아닙니다.");
      toast({ title: "올바른 이메일 형식을 입력해주세요.", variant: "destructive" });
      return;
    }

    if (!password) {
      toast({ title: "비밀번호를 입력해주세요.", variant: "destructive" });
      return;
    }

    if (!hasLetterNumberAndSpecialChar || !isValidLength) {
      toast({ title: "비밀번호 조건을 확인해주세요.", variant: "destructive" });
      return;
    }

    if (!confirmPassword) {
      toast({ title: "비밀번호 확인을 입력해주세요.", variant: "destructive" });
      return;
    }

    if (password !== confirmPassword) {
      toast({ title: "비밀번호가 일치하지 않습니다.", variant: "destructive" });
      return;
    }

    if (!securityQuestion) {
      toast({ title: "보안 질문을 선택해주세요.", variant: "destructive" });
      return;
    }

    if (!securityAnswer) {
      toast({ title: "보안 질문의 답변을 입력해주세요.", variant: "destructive" });
      return;
    }

    if (!userType) {
      toast({ title: "이용자 구분을 선택해주세요.", variant: "destructive" });
      return;
    }

    if (!userName) {
      toast({ title: userType === "personal" ? "이용자명을 입력해주세요." : "기업명을 입력해주세요.", variant: "destructive" });
      return;
    }

    // 기업 사용자일 경우 담당자명 검증
    if (userType === "business" && !managerName) {
      toast({ title: "담당자명을 입력해주세요.", variant: "destructive" });
      return;
    }

    // 휴대전화 검증
    if (!phone) {
      toast({ title: "휴대전화 번호를 입력해주세요.", variant: "destructive" });
      return;
    }

    if (!phoneVerified) {
      toast({ title: "휴대전화 인증을 완료해주세요.", variant: "destructive" });
      return;
    }

    if (!agreeTerms) {
      toast({ title: "개인정보취급방침에 동의해주세요.", variant: "destructive" });
      return;
    }

    // 회원가입 성공 시 회원가입 완료 페이지로 이동
    toast({ title: "회원가입이 완료되었습니다!" });
    navigate("/signup-complete");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* 돌아가기 버튼 */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm">돌아가기</span>
          </button>

          {/* 회원가입 타이틀 */}
          <div className="flex items-center justify-center mb-10">
            <div className="flex-1 h-px bg-border" />
            <h1 className="px-6 text-2xl font-semibold text-foreground">회원가입</h1>
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={handleSignup} className="space-y-6">
            {/* 이메일 입력 */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="email" className="text-foreground font-medium">
                  이메일
                </Label>
                {emailError && (
                  <span className="text-xs text-destructive">{emailError}</span>
                )}
              </div>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  validateEmail(e.target.value);
                }}
                onBlur={(e) => validateEmail(e.target.value)}
                placeholder="이메일을 입력하세요"
                className="h-12 rounded-full border-border bg-background px-5"
              />
              <p className="text-xs text-primary pl-2">
                비밀번호 분실 시 비밀번호 재설정 링크를 해당 이메일로 보내드리오니,<br />
                꼭 본인의 이메일을 작성해주세요.
              </p>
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
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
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

            {/* 비밀번호 확인 */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-foreground font-medium">
                비밀번호 확인
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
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
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {/* 비밀번호 확인 조건 안내 */}
              {confirmPassword.length > 0 && (
                <p className={`text-xs pl-2 ${passwordsMatch ? "text-primary" : "text-destructive"}`}>
                  {passwordsMatch ? "비밀번호가 일치합니다." : "비밀번호가 다릅니다."}
                </p>
              )}
            </div>

            {/* 본인 식별 보안 질문 */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">본인 식별 보안 질문</Label>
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
              <Label htmlFor="securityAnswer" className="text-foreground font-medium">
                보안 질문 답변
              </Label>
              <Input
                id="securityAnswer"
                type="text"
                value={securityAnswer}
                onChange={(e) => setSecurityAnswer(e.target.value)}
                placeholder="보안 질문의 답변을 입력하세요"
                className="h-12 rounded-full border-border bg-background px-5"
              />
            </div>

            {/* 이용자 구분 */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">이용자 구분</Label>
              <RadioGroup value={userType} onValueChange={setUserType} className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="personal" id="personal" />
                  <Label htmlFor="personal" className="cursor-pointer">개인</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="business" id="business" />
                  <Label htmlFor="business" className="cursor-pointer">기업</Label>
                </div>
              </RadioGroup>
            </div>

            {/* 이용자명 또는 기업명 */}
            <div className="space-y-2">
              <Label htmlFor="userName" className="text-foreground font-medium">
                {userType === "business" ? "기업명" : "이용자명"}
              </Label>
              <Input
                id="userName"
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder={userType === "business" ? "기업명을 입력하세요" : "이용자명을 입력하세요"}
                className="h-12 rounded-full border-border bg-background px-5"
              />
            </div>

            {/* 기업 사용자의 경우 담당자명 입력 */}
            {userType === "business" && (
              <div className="space-y-2">
                <Label htmlFor="managerName" className="text-foreground font-medium">
                  담당자명
                </Label>
                <Input
                  id="managerName"
                  type="text"
                  value={managerName}
                  onChange={(e) => setManagerName(e.target.value)}
                  placeholder="담당자명을 입력하세요"
                  className="h-12 rounded-full border-border bg-background px-5"
                />
              </div>
            )}

            {/* 휴대전화 - Pass 인증 */}
            <div className="space-y-2">
              <Label className="text-foreground font-medium">
                휴대전화
              </Label>
              {phoneVerified ? (
                // Pass 인증 완료 시 인증된 번호 표시
                <div className="flex items-center gap-2">
                  <div className="h-12 rounded-full border border-border bg-muted px-5 flex items-center flex-1">
                    <span className="text-foreground">{phone}</span>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-12 rounded-full px-4"
                    disabled
                  >
                    인증완료
                  </Button>
                </div>
              ) : (
                // Pass 인증 버튼
                <Button
                  type="button"
                  onClick={() => {
                    /**
                     * ========================================
                     * 🔐 Pass 인증 API 연동 위치
                     * ========================================
                     * 
                     * 1. Pass 인증 SDK 초기화 및 팝업 호출
                     *    - NICE, KG이니시스, 다날 등 Pass 인증 서비스 SDK 사용
                     *    - 예시 (NICE Pass):
                     *      window.open(passAuthUrl, 'passAuth', 'width=500,height=600');
                     * 
                     * 2. 인증 완료 콜백 처리
                     *    - Pass 인증 완료 후 callback URL로 결과 전달됨
                     *    - 서버에서 인증 결과 검증 후 휴대전화 번호 반환
                     *    - 예시:
                     *      const result = await verifyPassAuth(authToken);
                     *      if (result.success) {
                     *        setPhone(result.phoneNumber); // 인증된 휴대전화 번호 설정
                     *        setPhoneVerified(true);
                     *      }
                     * 
                     * 3. 필요한 환경변수/설정
                     *    - PASS_CLIENT_ID: Pass 서비스 클라이언트 ID
                     *    - PASS_CLIENT_SECRET: Pass 서비스 시크릿 키
                     *    - PASS_CALLBACK_URL: 인증 완료 후 콜백 URL
                     * 
                     * 4. 서버 API 엔드포인트 필요
                     *    - POST /api/auth/pass/init: Pass 인증 초기화
                     *    - POST /api/auth/pass/verify: Pass 인증 결과 검증
                     * ========================================
                     */
                    
                    // 테스트용 임시 코드 (실제 구현 시 삭제)
                    toast({ title: "Pass 인증 팝업이 열립니다." });
                    // 임시: 인증 성공 시뮬레이션
                    setTimeout(() => {
                      setPhone("010-1234-5678"); // 실제로는 Pass 인증 결과에서 받아온 번호
                      setPhoneVerified(true);
                      toast({ title: "Pass 인증이 완료되었습니다." });
                    }, 1000);
                  }}
                  className="w-full h-12 rounded-full"
                >
                  Pass 인증하기
                </Button>
              )}
              {phoneVerified && (
                <p className="text-xs text-primary pl-2">Pass 인증이 완료되었습니다.</p>
              )}
            </div>

            {/* 약관 동의 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="terms"
                  checked={agreeTerms}
                  onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
                  className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                />
                <Label htmlFor="terms" className="text-sm text-muted-foreground cursor-pointer">
                  개인정보취급방침을 읽고 동의합니다.
                </Label>
              </div>
              <button
                type="button"
                onClick={() => setTermsModalOpen(true)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors underline"
              >
                [ 자세히 보기 ]
              </button>
            </div>

            {/* 회원가입 버튼 */}
            <Button
              type="submit"
              className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
            >
              회원가입
            </Button>
          </form>
        </div>
      </main>

      <Footer />

      {/* 약관 모달 */}
      <Dialog open={termsModalOpen} onOpenChange={setTermsModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-foreground">
              개인정보취급방침
            </DialogTitle>
          </DialogHeader>
          <div className="text-sm text-muted-foreground space-y-4 py-4">
            <p>
              <strong>1. 개인정보의 수집 및 이용 목적</strong><br />
              회사는 수집한 개인정보를 다음의 목적을 위해 활용합니다.
            </p>
            <p>
              - 서비스 제공에 관한 계약 이행 및 서비스 제공에 따른 요금정산<br />
              - 회원 관리: 회원제 서비스 이용에 따른 본인확인, 개인 식별, 불량회원의 부정 이용 방지와 비인가 사용 방지, 가입 의사 확인, 연령확인, 불만처리 등 민원처리, 고지사항 전달
            </p>
            <p>
              <strong>2. 수집하는 개인정보 항목</strong><br />
              회사는 회원가입, 서비스 이용 등을 위해 아래와 같은 개인정보를 수집하고 있습니다.
            </p>
            <p>
              - 수집항목: 이메일, 비밀번호, 이용자명/기업명<br />
              - 개인정보 수집방법: 홈페이지(회원가입)
            </p>
            <p>
              <strong>3. 개인정보의 보유 및 이용기간</strong><br />
              회사는 개인정보 수집 및 이용목적이 달성된 후에는 해당 정보를 지체 없이 파기합니다. 단, 관계법령의 규정에 의하여 보존할 필요가 있는 경우 회사는 아래와 같이 관계법령에서 정한 일정한 기간 동안 회원정보를 보관합니다.
            </p>
            <p>
              - 계약 또는 청약철회 등에 관한 기록: 5년<br />
              - 대금결제 및 재화 등의 공급에 관한 기록: 5년<br />
              - 소비자의 불만 또는 분쟁처리에 관한 기록: 3년
            </p>
          </div>
          <Button
            onClick={() => setTermsModalOpen(false)}
            className="w-full h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
          >
            확인
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SignupPage;
