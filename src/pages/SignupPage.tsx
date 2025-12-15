import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Upload, X, ArrowLeft } from "lucide-react";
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
  const [businessNumber, setBusinessNumber] = useState("");
  const [businessNumberVerified, setBusinessNumberVerified] = useState(false);
  const [businessCertificate, setBusinessCertificate] = useState<File | null>(null);
  const [businessCertificatePreview, setBusinessCertificatePreview] = useState<string | null>(null);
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

    if (userType === "business" && !businessNumber) {
      toast({ title: "사업자 번호를 입력해주세요.", variant: "destructive" });
      return;
    }

    if (userType === "business" && !businessNumberVerified) {
      toast({ title: "사업자 번호 확인을 완료해주세요.", variant: "destructive" });
      return;
    }

    if (userType === "business" && !businessCertificate) {
      toast({ title: "사업자 등록증 이미지를 첨부해주세요.", variant: "destructive" });
      return;
    }

    if (!agreeTerms) {
      toast({ title: "개인정보취급방침에 동의해주세요.", variant: "destructive" });
      return;
    }

    // 회원가입 성공 시 나의 웰컴록 페이지로 이동
    toast({ title: "회원가입이 완료되었습니다!" });
    navigate("/my-welcomelog");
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

            {/* 사업자 번호 (기업 선택 시만 표시) */}
            {userType === "business" && (
              <div className="space-y-2">
                <Label htmlFor="businessNumber" className="text-foreground font-medium">
                  사업자 번호
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="businessNumber"
                    type="text"
                    value={businessNumber}
                    onChange={(e) => {
                      setBusinessNumber(e.target.value);
                      setBusinessNumberVerified(false);
                    }}
                    placeholder="사업자 번호를 입력하세요 (예: 123-45-67890)"
                    className="h-12 rounded-full border-border bg-background px-5 flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (!businessNumber) {
                        toast({ title: "사업자 번호를 입력해주세요.", variant: "destructive" });
                        return;
                      }
                      // 사업자 번호 확인 로직 (UI만 구현)
                      setBusinessNumberVerified(true);
                      toast({ title: "사업자 번호가 확인되었습니다." });
                    }}
                    className="h-12 rounded-full px-6"
                  >
                    확인
                  </Button>
                </div>
                {businessNumberVerified && (
                  <p className="text-xs text-primary pl-2">사업자 번호가 확인되었습니다.</p>
                )}
              </div>
            )}

            {/* 사업자 등록증 이미지 (기업 선택 시만 표시) */}
            {userType === "business" && (
              <div className="space-y-2">
                <Label className="text-foreground font-medium">
                  사업자 등록증 이미지
                </Label>
                {!businessCertificatePreview ? (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary/50 transition-colors bg-muted/30">
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">클릭하여 이미지 업로드</span>
                    <span className="text-xs text-muted-foreground mt-1">JPG, PNG 파일 (최대 10MB)</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/jpg"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 10 * 1024 * 1024) {
                            toast({ title: "파일 크기가 10MB를 초과합니다.", variant: "destructive" });
                            return;
                          }
                          setBusinessCertificate(file);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setBusinessCertificatePreview(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>
                ) : (
                  <div className="relative w-full">
                    <img
                      src={businessCertificatePreview}
                      alt="사업자 등록증"
                      className="w-full h-40 object-contain border border-border rounded-2xl bg-muted/30"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setBusinessCertificate(null);
                        setBusinessCertificatePreview(null);
                      }}
                      className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            )}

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
