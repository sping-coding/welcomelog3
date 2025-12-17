import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  User, 
  CreditCard, 
  Receipt, 
  Ticket, 
  Shield, 
  LogOut, 
  ChevronRight,
  Eye,
  EyeOff,
  Download,
  AlertTriangle,
  Crown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const securityQuestions = [
  "어린 시절 가장 친했던 친구의 이름은?",
  "처음으로 키운 반려동물의 이름은?",
  "태어난 도시는 어디인가요?",
  "가장 좋아하는 영화 제목은?",
  "초등학교 담임선생님 성함은?",
  "어머니의 처녀 시절 성함은?",
];

// Mock data
const mockUserData = {
  email: "user@example.com",
  userName: "홍길동",
  userType: "personal" as "personal" | "business",
  subscriptionPlan: null as "light" | "premium" | null, // null = 구독 없음
  subscriptionExpiry: null as string | null,
};

const mockPaymentHistory = [
  { id: 1, date: "2024-01-15", description: "Standard 웰컴록 생성 (3일)", amount: 9700, status: "완료" },
  { id: 2, date: "2024-01-10", description: "Standard 웰컴록 생성 (1일)", amount: 5900, status: "완료" },
];

const mockCoupons = [
  { id: 1, code: "WELCOME2024", name: "신규 가입 할인", discount: "10%", expiry: "2024-12-31", used: false },
];

const MyPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  // 내 정보
  const [userData] = useState(mockUserData);

  // 보안 설정
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [securityQuestion, setSecurityQuestion] = useState("");
  const [securityAnswer, setSecurityAnswer] = useState("");

  // 쿠폰 관리
  const [couponCode, setCouponCode] = useState("");
  const [coupons] = useState(mockCoupons);

  // 결제 내역
  const [paymentHistory] = useState(mockPaymentHistory);

  // 비밀번호 유효성 검사
  const hasLetterNumberAndSpecialChar = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(newPassword);
  const isValidLength = newPassword.length >= 8 && newPassword.length <= 16;
  const passwordsMatch = newPassword === confirmPassword && confirmPassword.length > 0;

  const handlePasswordChange = () => {
    if (!currentPassword) {
      toast({ title: "현재 비밀번호를 입력해주세요.", variant: "destructive" });
      return;
    }
    if (!hasLetterNumberAndSpecialChar || !isValidLength) {
      toast({ title: "비밀번호 조건을 확인해주세요.", variant: "destructive" });
      return;
    }
    if (!passwordsMatch) {
      toast({ title: "새 비밀번호가 일치하지 않습니다.", variant: "destructive" });
      return;
    }
    toast({ title: "비밀번호가 변경되었습니다." });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleSecurityQuestionChange = () => {
    if (!securityQuestion) {
      toast({ title: "보안 질문을 선택해주세요.", variant: "destructive" });
      return;
    }
    if (!securityAnswer) {
      toast({ title: "보안 질문의 답변을 입력해주세요.", variant: "destructive" });
      return;
    }
    toast({ title: "보안 질문이 변경되었습니다." });
    setSecurityQuestion("");
    setSecurityAnswer("");
  };

  const handleCouponRegister = () => {
    if (!couponCode.trim()) {
      toast({ title: "쿠폰 코드를 입력해주세요.", variant: "destructive" });
      return;
    }
    toast({ title: "쿠폰이 등록되었습니다." });
    setCouponCode("");
  };

  const handleLogout = () => {
    toast({ title: "로그아웃 되었습니다." });
    navigate("/");
  };

  const handleDeleteAccount = () => {
    toast({ title: "회원 탈퇴가 완료되었습니다." });
    navigate("/");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />

      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          <h1 className="text-2xl font-bold text-foreground mb-8">마이 페이지</h1>

          <div className="space-y-8">
            {/* 내 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  내 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground text-sm">이메일</Label>
                    <p className="text-foreground font-medium">{userData.email}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground text-sm">
                      {userData.userType === "business" ? "기업명" : "이용자명"}
                    </Label>
                    <p className="text-foreground font-medium">{userData.userName}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground text-sm">이용자 구분</Label>
                  <p className="text-foreground font-medium">
                    {userData.userType === "personal" ? "개인" : "기업"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* 구독 정보 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  구독 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {userData.subscriptionPlan ? (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-muted-foreground text-sm">현재 플랜</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Crown className="h-5 w-5 text-primary" />
                          <p className="text-foreground font-semibold text-lg">
                            {userData.subscriptionPlan === "light" ? "라이트 플랜" : "프리미엄 플랜"}
                          </p>
                        </div>
                      </div>
                      {userData.subscriptionPlan === "light" && (
                        <Button onClick={() => navigate("/subscription")} className="rounded-full">
                          프리미엄 업그레이드
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      )}
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">구독 만료일</Label>
                      <p className="text-foreground font-medium">{userData.subscriptionExpiry}</p>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground mb-4">현재 구독 중인 플랜이 없습니다.</p>
                    <Button onClick={() => navigate("/subscription")} className="rounded-full">
                      구독하기
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 결제 내역 관리 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  결제 내역 관리
                </CardTitle>
              </CardHeader>
              <CardContent>
                {paymentHistory.length > 0 ? (
                  <div className="space-y-4">
                    {paymentHistory.map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-4 bg-muted/30 rounded-xl"
                      >
                        <div>
                          <p className="font-medium text-foreground">{payment.description}</p>
                          <p className="text-sm text-muted-foreground">{payment.date}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="font-semibold text-foreground">
                              ₩{payment.amount.toLocaleString()}
                            </p>
                            <p className="text-xs text-primary">{payment.status}</p>
                          </div>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-6">결제 내역이 없습니다.</p>
                )}
              </CardContent>
            </Card>

            {/* 쿠폰 관리 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-primary" />
                  쿠폰 관리
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 쿠폰 등록 */}
                <div className="flex gap-2">
                  <Input
                    placeholder="쿠폰 코드를 입력하세요"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="h-12 rounded-full px-5"
                  />
                  <Button onClick={handleCouponRegister} className="h-12 rounded-full px-6">
                    등록
                  </Button>
                </div>

                {/* 보유 쿠폰 목록 */}
                <Separator />
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">보유 쿠폰</h4>
                  {coupons.length > 0 ? (
                    <div className="space-y-3">
                      {coupons.map((coupon) => (
                        <div
                          key={coupon.id}
                          className={`p-4 rounded-xl border ${
                            coupon.used ? "bg-muted/50 border-muted" : "bg-primary/5 border-primary/20"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-foreground">{coupon.name}</p>
                              <p className="text-sm text-muted-foreground">
                                코드: {coupon.code} · 만료: {coupon.expiry}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-primary">{coupon.discount}</p>
                              {coupon.used && (
                                <p className="text-xs text-muted-foreground">사용완료</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">보유한 쿠폰이 없습니다.</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 보안 설정 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  보안 설정
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* 비밀번호 변경 */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-foreground">비밀번호 변경</h4>
                  
                  <div className="space-y-3">
                    <div className="relative">
                      <Input
                        type={showCurrentPassword ? "text" : "password"}
                        placeholder="현재 비밀번호"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="h-12 rounded-full px-5 pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showCurrentPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>

                    <div className="relative">
                      <Input
                        type={showNewPassword ? "text" : "password"}
                        placeholder="새 비밀번호"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="h-12 rounded-full px-5 pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>

                    {newPassword.length > 0 && (
                      <ul className="text-xs space-y-1 pl-4 list-disc">
                        <li className={hasLetterNumberAndSpecialChar ? "text-primary" : "text-destructive"}>
                          영문자, 숫자, 특수문자를 최소 한 자 이상 포함
                        </li>
                        <li className={isValidLength ? "text-primary" : "text-destructive"}>
                          최소 8자, 최대 16자
                        </li>
                      </ul>
                    )}

                    <div className="relative">
                      <Input
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="새 비밀번호 확인"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="h-12 rounded-full px-5 pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                      >
                        {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </div>

                    {confirmPassword.length > 0 && (
                      <p className={`text-xs pl-2 ${passwordsMatch ? "text-primary" : "text-destructive"}`}>
                        {passwordsMatch ? "비밀번호가 일치합니다." : "비밀번호가 다릅니다."}
                      </p>
                    )}

                    <Button onClick={handlePasswordChange} variant="outline" className="rounded-full">
                      비밀번호 변경
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* 보안 질문 변경 */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-foreground">보안 질문 변경</h4>
                  
                  <div className="space-y-3">
                    <Select value={securityQuestion} onValueChange={setSecurityQuestion}>
                      <SelectTrigger className="h-12 rounded-full px-5">
                        <SelectValue placeholder="새 보안 질문을 선택해주세요" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-border z-50">
                        {securityQuestions.map((question, index) => (
                          <SelectItem key={index} value={question}>
                            {question}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Input
                      placeholder="보안 질문의 답변을 입력하세요"
                      value={securityAnswer}
                      onChange={(e) => setSecurityAnswer(e.target.value)}
                      className="h-12 rounded-full px-5"
                    />

                    <Button onClick={handleSecurityQuestionChange} variant="outline" className="rounded-full">
                      보안 질문 변경
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 로그아웃 & 회원탈퇴 */}
            <Card>
              <CardContent className="py-6 space-y-4">
                <Button
                  variant="outline"
                  className="w-full h-12 rounded-full justify-start gap-3"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  로그아웃
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full h-12 rounded-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <AlertTriangle className="h-5 w-5" />
                      회원 탈퇴
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>정말 탈퇴하시겠습니까?</AlertDialogTitle>
                      <AlertDialogDescription>
                        회원 탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.
                        진행 중인 웰컴록과 구독 정보도 모두 삭제됩니다.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full">취소</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeleteAccount}
                        className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        탈퇴하기
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MyPage;
