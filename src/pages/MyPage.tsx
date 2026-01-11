/**
 * MyPage.tsx
 * 
 * 마이페이지
 * - 내 정보 (이메일, 이름, 휴대전화 변경)
 * - 구독 정보 (현재 플랜, 웰컴록 사용량, 플랜 업그레이드/해지)
 * - 결제 내역 (영수증 다운로드, 환불 요청)
 * - 쿠폰 관리 (쿠폰 등록, 사용 내역)
 * - 1:1 문의 (문의 등록, 답변 확인)
 * - 보안 설정 (비밀번호 변경, 보안 질문 변경)
 * - 계정 관리 (로그아웃, 회원 탈퇴)
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 사용자 정보 조회 (Firestore)
 *    - users/{uid} 문서에서 현재 로그인 사용자 정보 조회
 *    {
 *      email, name, memberType, phone,
 *      subscriptionPlan, subscriptionExpiry,
 *      securityQuestion, securityAnswer
 *    }
 * 
 * 2. 사용자 정보 수정 (Firestore)
 *    - users/{uid} 문서 업데이트
 *    - 휴대전화 변경 시 phone 필드 업데이트
 *    - 휴대전화 인증: Firebase Phone Auth 또는 외부 SMS 서비스
 * 
 * 3. 비밀번호 변경 (Firebase Auth)
 *    - reauthenticateWithCredential(): 현재 비밀번호 확인
 *    - updatePassword(): 새 비밀번호로 변경
 * 
 * 4. 보안 질문 변경 (Firestore)
 *    - users/{uid} 문서의 securityQuestion, securityAnswer 업데이트
 *    - 답변은 암호화하여 저장
 * 
 * 5. 결제 내역 조회 (Firestore)
 *    - payments 컬렉션에서 userId로 필터
 *    - orderBy("paidAt", "desc")
 *    {
 *      id, date, description, amount, status,
 *      eventEndDate, canRefund, paymentMethod
 *    }
 * 
 * 6. 환불 요청 (Cloud Functions)
 *    - /api/payments/refund 호출
 *    - PG사 환불 API 연동
 *    - payments 문서 status 업데이트
 * 
 * 7. 쿠폰 관리 (Firestore)
 *    - userCoupons 컬렉션: 사용자별 보유 쿠폰
 *    - coupons 컬렉션: 쿠폰 마스터 데이터
 *    - 쿠폰 등록: 코드 검증 후 userCoupons에 추가
 *    {
 *      code, name, discount, expiry, used, usedAt, usedFor
 *    }
 * 
 * 8. 1:1 문의 (Firestore)
 *    - inquiries 컬렉션
 *    - 문의 등록: addDoc()
 *    - 내 문의 조회: where("userId", "==", uid)
 *    {
 *      userId, title, content, status,
 *      createdAt, answer, answeredAt
 *    }
 * 
 * 9. 로그아웃 (Firebase Auth)
 *    - signOut()
 * 
 * 10. 회원 탈퇴 (Firebase Auth + Firestore)
 *    - reauthenticateWithCredential(): 비밀번호 확인
 *    - users/{uid} 문서 status: "탈퇴" 업데이트
 *    - 선택적으로 Firebase Auth 계정 삭제: deleteUser()
 *    - Cloud Functions로 관련 데이터 익명화/삭제 처리
 * 
 * 11. 구독 관리 (Firestore + Cloud Functions)
 *    - subscriptions 컬렉션에서 현재 구독 정보 조회
 *    - 플랜 업그레이드: Cloud Functions 호출
 *    - 구독 해지: subscriptions 문서 상태 변경
 * ========================================
 */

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
  Crown,
  MessageSquare,
  Bell,
  ExternalLink,
  Undo2,
  UserX,
  Send
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { useTransferMode } from "@/hooks/useTransferMode";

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
  phone: "010-1234-5678",
  subscriptionPlan: "light" as "light" | "premium" | null,
  subscriptionExpiry: "2024-12-31",
  subscriptionStartDate: "2024-11-01", // 구독 시작일 (결제일 기준)
  subscriptionCancelled: false, // 구독 취소 여부
  welcomeLogUsed: 12,
  welcomeLogLimit: 50,
  currentSecurityQuestion: "어린 시절 가장 친했던 친구의 이름은?",
  currentSecurityAnswer: "민수",
};

const mockPaymentHistory = [
  { id: 1, date: "2024-01-15", description: "Standard 웰컴록 생성 (3일)", amount: 9700, status: "완료", eventEndDate: "2024-01-18", canRefund: false, paymentMethod: "신용카드", cardNumber: "**** **** **** 1234" },
  { id: 2, date: "2024-01-10", description: "Standard 웰컴록 생성 (1일)", amount: 5900, status: "완료", eventEndDate: "2025-01-15", canRefund: true, paymentMethod: "신용카드", cardNumber: "**** **** **** 5678" },
  { id: 3, date: "2024-01-05", description: "Standard 웰컴록 생성 (2일)", amount: 7800, status: "환불완료", eventEndDate: "2024-01-07", canRefund: false, paymentMethod: "계좌이체", cardNumber: "" },
];

const mockCoupons = [
  { id: 1, code: "WELCOME2024", name: "신규 가입 할인", discount: "10%", expiry: "2024-12-31", used: false },
  { id: 2, code: "SUMMER2024", name: "여름 시즌 할인", discount: "15%", expiry: "2024-08-31", used: true },
];

const mockCouponUsageHistory = [
  { id: 1, code: "SUMMER2024", name: "여름 시즌 할인", discount: "15%", usedDate: "2024-07-15", usedFor: "Standard 웰컴록 생성 (2일)" },
];

const mockInquiries = [
  {
    id: 1,
    title: "결제 오류 문의",
    content: "결제가 정상적으로 처리되지 않았습니다.",
    status: "답변완료",
    createdAt: "2024-01-15",
    answer: "안녕하세요. 결제 오류 확인 결과, 일시적인 네트워크 문제로 인한 것으로 확인되었습니다.",
    answeredAt: "2024-01-16"
  },
  {
    id: 2,
    title: "QR 코드 인식 불량",
    status: "답변대기",
    createdAt: "2024-01-20",
    content: "",
    answer: null,
    answeredAt: null
  },
];

const mockNotices = [
  { id: 1, title: "웰컴록 서비스 업데이트 안내", date: "2024-01-20", type: "notice" as const },
  { id: 2, title: "설날 이벤트 - 20% 할인 쿠폰 증정!", date: "2024-01-18", type: "event" as const },
  { id: 3, title: "개인정보처리방침 개정 안내", date: "2024-01-15", type: "notice" as const },
];

const MyPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { pendingTransfers } = useTransferMode();

  // 내 정보
  const [userData, setUserData] = useState(mockUserData);
  
  // 휴대전화 변경
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [newPhone, setNewPhone] = useState("");
  const [newPhoneVerified, setNewPhoneVerified] = useState(false);

  // 아코디언 상태
  const [openAccordions, setOpenAccordions] = useState<string[]>([]);

  // 보안 설정 모달
  const [securityDialogOpen, setSecurityDialogOpen] = useState(false);
  const [securityPasswordInput, setSecurityPasswordInput] = useState("");
  const [securityUnlocked, setSecurityUnlocked] = useState(false);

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
  const [couponUsageHistory] = useState(mockCouponUsageHistory);

  // 결제 내역
  const [paymentHistory, setPaymentHistory] = useState(mockPaymentHistory);

  // 환불 다이얼로그
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [selectedPaymentForRefund, setSelectedPaymentForRefund] = useState<typeof mockPaymentHistory[0] | null>(null);

  // 결제 상세 모달
  const [paymentDetailDialogOpen, setPaymentDetailDialogOpen] = useState(false);

  // 쿠폰 사용 내역 모달
  const [couponUsageDialogOpen, setCouponUsageDialogOpen] = useState(false);

  // 회원 탈퇴 모달
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);
  const [withdrawPassword, setWithdrawPassword] = useState("");
  const [withdrawReason, setWithdrawReason] = useState("");
  const [withdrawConfirmText, setWithdrawConfirmText] = useState("");
  const [showWithdrawPassword, setShowWithdrawPassword] = useState(false);

  // 1:1 문의
  const [inquiries] = useState(mockInquiries);
  const [inquiryTitle, setInquiryTitle] = useState("");
  const [inquiryContent, setInquiryContent] = useState("");

  // 구독 취소 관련 상태
  const [cancelSubscriptionDialogOpen, setCancelSubscriptionDialogOpen] = useState(false);

  // ========================================
  // 비밀번호 유효성 검사 변수들
  // ========================================
  
  /**
   * hasLetterNumberAndSpecialChar
   * - 비밀번호에 영문자, 숫자, 특수문자가 각각 최소 1개 이상 포함되어 있는지 검사
   * - 정규표현식으로 세 가지 조건을 모두 만족하는지 확인
   */
  const hasLetterNumberAndSpecialChar = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/.test(newPassword);
  
  /**
   * isValidLength
   * - 비밀번호 길이가 8자 이상 16자 이하인지 검사
   */
  const isValidLength = newPassword.length >= 8 && newPassword.length <= 16;
  
  /**
   * passwordsMatch
   * - 새 비밀번호와 비밀번호 확인 입력값이 일치하는지 검사
   * - 비밀번호 확인 입력값이 비어있지 않아야 함
   */
  const passwordsMatch = newPassword === confirmPassword && confirmPassword.length > 0;

  // ========================================
  // 이벤트 핸들러 함수들
  // ========================================

  /**
   * handleSecurityAccordionClick
   * - 보안 설정 아코디언 클릭 시 호출되는 함수
   * - 보안이 잠금 해제되지 않은 상태라면 비밀번호 확인 다이얼로그를 표시
   * 
   * @description 보안 설정은 민감한 정보를 다루므로 먼저 비밀번호 확인이 필요함
   */
  const handleSecurityAccordionClick = () => {
    if (!securityUnlocked) {
      setSecurityDialogOpen(true);
    }
  };

  /**
   * handleSecurityPasswordVerify
   * - 보안 설정 접근을 위한 비밀번호 확인 성공 시 호출되는 함수
   * - 보안 잠금을 해제하고 다이얼로그를 닫은 후 보안 아코디언을 자동으로 펼침
   * 
   * @description 실제 구현 시 Firebase Auth의 reauthenticateWithCredential()로 비밀번호 검증 필요
   */
  const handleSecurityPasswordVerify = () => {
    setSecurityUnlocked(true);
    setSecurityDialogOpen(false);
    setSecurityPasswordInput("");
    setOpenAccordions(prev => [...prev, "security"]);
  };

  /**
   * handlePasswordChange
   * - 비밀번호 변경 버튼 클릭 시 호출되는 함수
   * - 현재 비밀번호 입력 여부, 새 비밀번호 유효성, 비밀번호 일치 여부를 순차적으로 검증
   * - 모든 검증 통과 시 비밀번호 변경 처리 후 입력 필드 초기화
   * 
   * @description 실제 구현 시 Firebase Auth의 updatePassword() 함수 연동 필요
   */
  const handlePasswordChange = () => {
    // 현재 비밀번호 입력 여부 검증
    if (!currentPassword) {
      toast({ title: "현재 비밀번호를 입력해주세요.", variant: "destructive" });
      return;
    }
    // 새 비밀번호 유효성 검증 (영문/숫자/특수문자 포함, 8-16자)
    if (!hasLetterNumberAndSpecialChar || !isValidLength) {
      toast({ title: "비밀번호 조건을 확인해주세요.", variant: "destructive" });
      return;
    }
    // 새 비밀번호와 확인 비밀번호 일치 검증
    if (!passwordsMatch) {
      toast({ title: "새 비밀번호가 일치하지 않습니다.", variant: "destructive" });
      return;
    }
    // 모든 검증 통과 - 비밀번호 변경 성공 처리
    toast({ title: "비밀번호가 변경되었습니다." });
    // 입력 필드 초기화
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  /**
   * handleSecurityQuestionChange
   * - 보안 질문 변경 버튼 클릭 시 호출되는 함수
   * - 새 보안 질문과 답변 입력 여부를 검증
   * - 검증 통과 시 보안 질문 변경 처리 후 입력 필드 초기화
   * 
   * @description 실제 구현 시 Firestore의 users/{uid} 문서 업데이트 필요
   *              답변은 암호화하여 저장하는 것이 보안상 안전함
   */
  const handleSecurityQuestionChange = () => {
    // 새 보안 질문 선택 여부 검증
    if (!securityQuestion) {
      toast({ title: "보안 질문을 선택해주세요.", variant: "destructive" });
      return;
    }
    // 보안 질문 답변 입력 여부 검증
    if (!securityAnswer) {
      toast({ title: "보안 질문의 답변을 입력해주세요.", variant: "destructive" });
      return;
    }
    // 보안 질문 변경 성공 처리
    toast({ title: "보안 질문이 변경되었습니다." });
    // 입력 필드 초기화
    setSecurityQuestion("");
    setSecurityAnswer("");
  };

  /**
   * handleCouponRegister
   * - 쿠폰 등록 버튼 클릭 시 호출되는 함수
   * - 쿠폰 코드 입력 여부를 검증하고, 유효한 쿠폰인 경우 등록 처리
   * 
   * @description 실제 구현 시:
   *   1. coupons 컬렉션에서 쿠폰 코드 유효성 검증
   *   2. 쿠폰 사용 기한 및 사용 가능 여부 확인
   *   3. userCoupons 컬렉션에 해당 쿠폰 추가
   */
  const handleCouponRegister = () => {
    // 쿠폰 코드 입력 여부 검증 (공백 제거 후 확인)
    if (!couponCode.trim()) {
      toast({ title: "쿠폰 코드를 입력해주세요.", variant: "destructive" });
      return;
    }
    // 쿠폰 등록 성공 처리
    toast({ title: "쿠폰이 등록되었습니다." });
    // 입력 필드 초기화
    setCouponCode("");
  };

  /**
   * handleRefundRequest
   * - 환불 요청 버튼 클릭 시 호출되는 함수
   * - 환불할 결제 정보를 state에 저장하고 환불 확인 다이얼로그를 표시
   * 
   * @param payment - 환불을 요청할 결제 내역 객체
   */
  const handleRefundRequest = (payment: typeof mockPaymentHistory[0]) => {
    setSelectedPaymentForRefund(payment);
    setRefundDialogOpen(true);
  };

  const handleRefundConfirm = () => {
    /**
     * ========================================
     * 💳 PG 환불 연동 (마이페이지 결제 내역)
     * ========================================
     * 
     * 1. 환불 조건 재확인:
     *    - canRefund === true (행사 시작 전)
     *    - status !== "환불완료"
     * 
     * 2. Cloud Functions /api/payments/refund 호출:
     *    {
     *      paymentId: selectedPaymentForRefund.id,
     *      refundAmount: selectedPaymentForRefund.amount,
     *      reason: "마이페이지에서 환불 요청"
     *    }
     * 
     * 3. PG사 환불 API 호출:
     *    - 토스페이먼츠: POST /payments/{paymentKey}/cancel
     *    - 아임포트: POST /payments/cancel
     * 
     * 4. 환불 완료 후:
     *    - payments 컬렉션 문서 status: "환불완료" 업데이트
     *    - 연관된 welcomeLogs 문서 삭제
     *    - UI 상태 업데이트
     * 
     * 5. 환불 실패 시:
     *    - 에러 메시지 표시
     * ========================================
     */
    if (selectedPaymentForRefund) {
      setPaymentHistory(prev => 
        prev.map(p => 
          p.id === selectedPaymentForRefund.id 
            ? { ...p, status: "환불완료", canRefund: false }
            : p
        )
      );
      toast({ title: "환불 요청이 완료되었습니다." });
    }
    setRefundDialogOpen(false);
    setSelectedPaymentForRefund(null);
  };

  /**
   * handleInquirySubmit
   * - 1:1 문의 등록 버튼 클릭 시 호출되는 함수
   * - 문의 제목과 내용 입력 여부를 검증하고, 문의 등록 처리
   * 
   * @description 실제 구현 시:
   *   1. Firestore의 inquiries 컬렉션에 새 문의 문서 생성
   *   2. 문의 상태는 "답변대기"로 초기 설정
   *   3. 관리자에게 새 문의 알림 발송 (선택적)
   */
  const handleInquirySubmit = () => {
    // 문의 제목 입력 여부 검증
    if (!inquiryTitle.trim()) {
      toast({ title: "문의 제목을 입력해주세요.", variant: "destructive" });
      return;
    }
    // 문의 내용 입력 여부 검증
    if (!inquiryContent.trim()) {
      toast({ title: "문의 내용을 입력해주세요.", variant: "destructive" });
      return;
    }
    // 문의 등록 성공 처리
    toast({ title: "문의가 등록되었습니다." });
    // 입력 필드 초기화
    setInquiryTitle("");
    setInquiryContent("");
  };

  /**
   * handleLogout
   * - 로그아웃 버튼 클릭 시 호출되는 함수
   * - 로그아웃 처리 후 메인 페이지로 이동
   * 
   * @description 실제 구현 시 Firebase Auth의 signOut() 함수 호출 필요
   */
  const handleLogout = () => {
    toast({ title: "로그아웃 되었습니다." });
    navigate("/");
  };

  /**
   * handleDeleteAccount
   * - 회원 탈퇴 버튼 클릭 시 호출되는 함수
   * - 비밀번호 확인 및 "탈퇴합니다" 문구 입력 검증 후 탈퇴 처리
   * 
   * @description 실제 구현 시:
   *   1. Firebase Auth의 reauthenticateWithCredential()로 비밀번호 검증
   *   2. Firestore의 users/{uid} 문서 status를 "탈퇴"로 업데이트
   *   3. 선택적으로 Firebase Auth 계정 삭제 (deleteUser())
   *   4. Cloud Functions로 관련 데이터 익명화/삭제 처리
   */
  const handleDeleteAccount = () => {
    // 비밀번호 입력 여부 검증
    if (!withdrawPassword) {
      toast({ title: "비밀번호를 입력해주세요.", variant: "destructive" });
      return;
    }
    // 확인 문구 정확히 입력 여부 검증
    if (withdrawConfirmText !== "탈퇴합니다") {
      toast({ title: "확인 문구를 정확히 입력해주세요.", variant: "destructive" });
      return;
    }
    // 회원 탈퇴 성공 처리
    toast({ title: "회원 탈퇴가 완료되었습니다." });
    // 다이얼로그 닫기 및 입력 필드 초기화
    setWithdrawDialogOpen(false);
    setWithdrawPassword("");
    setWithdrawReason("");
    setWithdrawConfirmText("");
    // 메인 페이지로 이동
    navigate("/");
  };

  /**
   * getSubscriptionEndDate
   * - 구독 만료일을 계산하여 반환하는 함수
   * - 구독 시작일(결제일)로부터 30일 후를 계산
   * 
   * @returns {string} "YYYY년 M월 D일" 형식의 만료일 문자열
   *                   구독 시작일이 없으면 빈 문자열 반환
   */
  const getSubscriptionEndDate = () => {
    // 구독 시작일이 없으면 빈 문자열 반환
    if (!userData.subscriptionStartDate) return "";
    // 구독 시작일을 Date 객체로 변환
    const startDate = new Date(userData.subscriptionStartDate);
    const endDate = new Date(startDate);
    // 30일 추가하여 만료일 계산
    endDate.setDate(endDate.getDate() + 30);
    // "YYYY년 M월 D일" 형식으로 반환
    return `${endDate.getFullYear()}년 ${endDate.getMonth() + 1}월 ${endDate.getDate()}일`;
  };

  const handleCancelSubscription = () => {
    /**
     * ========================================
     * 💳 PG 구독 취소 연동
     * ========================================
     * 
     * 1. 구독 취소 요청:
     *    - 즉시 환불이 아닌 다음 결제 중단
     *    - 현재 결제 기간까지는 정상 이용 가능
     * 
     * 2. Cloud Functions /api/subscriptions/cancel 호출:
     *    {
     *      userId: string,
     *      subscriptionId: string,
     *      cancelReason: string
     *    }
     * 
     * 3. PG사 정기결제 해지:
     *    - 토스페이먼츠: 빌링키 비활성화
     *    - 아임포트: 정기결제 스케줄 삭제
     * 
     * 4. Firestore 업데이트:
     *    - subscriptions 문서 상태: "cancelled"
     *    - users/{uid} subscriptionCancelled: true
     *    - 다음 결제일에 자동 해지
     * 
     * 5. 취소 완료 후:
     *    - 알림 메시지 표시
     *    - UI 상태 업데이트 (취소 상태 반영)
     * ========================================
     */
    setUserData(prev => ({ ...prev, subscriptionCancelled: true }));
    setCancelSubscriptionDialogOpen(false);
    toast({ 
      title: "구독 취소가 완료되었습니다.", 
      description: `${getSubscriptionEndDate()}까지 이용 가능합니다.`
    });
  };

  /**
   * handleResubscribe
   * - 다시 구독하기 버튼 클릭 시 호출되는 함수
   * - 구독 페이지로 이동하여 새로운 구독을 진행하도록 유도
   */
  const handleResubscribe = () => {
    navigate("/subscription");
  };

  /**
   * handleAccordionChange
   * - 아코디언 열림/닫힘 상태 변경 시 호출되는 함수
   * - 보안 설정 아코디언의 경우 잠금 해제 여부를 확인하여 접근 제어
   * 
   * @param value - 현재 열려있는 아코디언 항목들의 value 배열
   */
  const handleAccordionChange = (value: string[]) => {
    // 보안 설정 아코디언이 포함되어 있고, 아직 잠금 해제되지 않은 경우 무시
    if (value.includes("security") && !securityUnlocked) {
      return;
    }
    // 열린 아코디언 상태 업데이트
    setOpenAccordions(value);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />

      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          <h1 className="text-2xl font-bold text-foreground mb-8">마이 페이지</h1>

          <Accordion 
            type="multiple" 
            value={openAccordions}
            onValueChange={handleAccordionChange}
            className="space-y-4"
          >
            {/* 내 정보 */}
            <AccordionItem value="my-info" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  <span className="font-semibold">내 정보</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                <div className="space-y-4">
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
                  
                  {/* 휴대전화 정보 - Pass 인증 */}
                  <div>
                    <Label className="text-muted-foreground text-sm">휴대전화</Label>
                    {isEditingPhone ? (
                      <div className="flex flex-col gap-2 mt-1">
                        {newPhoneVerified ? (
                          // Pass 인증 완료 시
                          <div className="flex items-center gap-2">
                            <div className="h-10 rounded-full border border-border bg-muted px-4 flex items-center flex-1">
                              <span className="text-foreground text-sm">{newPhone}</span>
                            </div>
                            <Button
                              type="button"
                              onClick={() => {
                                setUserData(prev => ({ ...prev, phone: newPhone }));
                                setIsEditingPhone(false);
                                setNewPhone("");
                                setNewPhoneVerified(false);
                                toast({ title: "휴대전화가 변경되었습니다." });
                              }}
                              size="sm"
                              className="h-10 rounded-full px-4"
                            >
                              저장
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => {
                                setIsEditingPhone(false);
                                setNewPhone("");
                                setNewPhoneVerified(false);
                              }}
                              size="sm"
                              className="h-10 rounded-full px-4"
                            >
                              취소
                            </Button>
                          </div>
                        ) : (
                          // Pass 인증 버튼
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              onClick={() => {
                                /**
                                 * ========================================
                                 * 🔐 Pass 인증 API 연동 위치 (마이페이지 휴대전화 변경)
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
                                 *        setNewPhone(result.phoneNumber); // 인증된 새 휴대전화 번호 설정
                                 *        setNewPhoneVerified(true);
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
                                 * 
                                 * 5. 추가 검증 (선택)
                                 *    - 기존 번호와 다른 번호인지 확인
                                 *    - 이미 다른 계정에서 사용 중인 번호인지 확인
                                 * ========================================
                                 */
                                
                                // 테스트용 임시 코드 (실제 구현 시 삭제)
                                toast({ title: "Pass 인증 팝업이 열립니다." });
                                // 임시: 인증 성공 시뮬레이션
                                setTimeout(() => {
                                  setNewPhone("010-9876-5432"); // 실제로는 Pass 인증 결과에서 받아온 번호
                                  setNewPhoneVerified(true);
                                  toast({ title: "Pass 인증이 완료되었습니다." });
                                }, 1000);
                              }}
                              className="flex-1 h-10 rounded-full"
                            >
                              Pass 인증하기
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => {
                                setIsEditingPhone(false);
                                setNewPhone("");
                                setNewPhoneVerified(false);
                              }}
                              size="sm"
                              className="h-10 rounded-full px-4"
                            >
                              취소
                            </Button>
                          </div>
                        )}
                        {newPhoneVerified && (
                          <p className="text-xs text-primary">Pass 인증이 완료되었습니다. 저장 버튼을 눌러 변경을 완료하세요.</p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-foreground font-medium">{userData.phone}</p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setIsEditingPhone(true);
                            setNewPhone(userData.phone);
                          }}
                          className="h-8 rounded-full px-3 text-xs"
                        >
                          수정
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 구독 정보 */}
            <AccordionItem value="subscription" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  <span className="font-semibold">구독 정보</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                {userData.subscriptionPlan ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-muted-foreground text-sm">현재 플랜</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Crown className="h-5 w-5 text-primary" />
                          <p className="text-foreground font-semibold text-lg">
                            {userData.subscriptionPlan === "light" ? "라이트 플랜" : "프리미엄 플랜"}
                          </p>
                          {userData.subscriptionCancelled && (
                            <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                              취소됨
                            </span>
                          )}
                        </div>
                      </div>
                      {userData.subscriptionPlan === "light" && !userData.subscriptionCancelled && (
                        <Button onClick={() => navigate("/subscription")} className="rounded-full">
                          프리미엄 업그레이드
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      )}
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-sm">
                        {userData.subscriptionCancelled ? "이용 가능 기간" : "구독 만료일"}
                      </Label>
                      <p className="text-foreground font-medium">{userData.subscriptionExpiry}</p>
                      {userData.subscriptionCancelled && (
                        <p className="text-sm text-muted-foreground mt-1">
                          위 날짜 이후에는 서비스 이용이 중단됩니다.
                        </p>
                      )}
                    </div>
                    
                    {userData.subscriptionPlan === "light" && !userData.subscriptionCancelled && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-muted-foreground text-sm">이번 달 웰컴록 사용량</Label>
                          <span className="text-sm font-semibold text-foreground">
                            {userData.welcomeLogUsed} / {userData.welcomeLogLimit}개
                          </span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${(userData.welcomeLogUsed / userData.welcomeLogLimit) * 100}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {userData.welcomeLogLimit - userData.welcomeLogUsed}개 남음
                        </p>
                      </div>
                    )}

                    {userData.subscriptionPlan === "premium" && !userData.subscriptionCancelled && (
                      <div className="p-4 bg-muted/30 rounded-xl">
                        <p className="text-sm text-muted-foreground">
                          무제한으로 웰컴록을 생성할 수 있습니다.
                        </p>
                      </div>
                    )}

                    {/* 구독 취소/다시 구독하기 */}
                    {userData.subscriptionCancelled ? (
                      <div className="space-y-3 mt-4">
                        <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
                          <p className="text-sm text-foreground">
                            구독이 취소되었습니다. {getSubscriptionEndDate()}까지 현재 플랜의 모든 기능을 이용하실 수 있습니다.
                          </p>
                        </div>
                        <Button 
                          onClick={handleResubscribe} 
                          className="w-full rounded-full"
                        >
                          다시 구독하기
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex justify-end mt-2">
                        <button 
                          onClick={() => setCancelSubscriptionDialogOpen(true)}
                          className="text-xs text-muted-foreground hover:text-destructive hover:underline transition-colors"
                        >
                          구독 취소
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground mb-4">현재 구독 중인 플랜이 없습니다.</p>
                    <Button onClick={() => navigate("/subscription")} className="rounded-full">
                      구독하기
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* 결제 내역 관리 */}
            <AccordionItem value="payment" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-primary" />
                  <span className="font-semibold">결제 내역 관리</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                {paymentHistory.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex justify-end">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-primary hover:text-primary"
                        onClick={() => setPaymentDetailDialogOpen(true)}
                      >
                        더보기
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </div>
                    {paymentHistory.slice(0, 3).map((payment) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-4 bg-muted/30 rounded-xl"
                      >
                        <div>
                          <p className="font-medium text-foreground">{payment.description}</p>
                          <p className="text-sm text-muted-foreground">{payment.date}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-semibold text-foreground">
                              ₩{payment.amount.toLocaleString()}
                            </p>
                            <p className={`text-xs ${payment.status === "환불완료" ? "text-muted-foreground" : "text-primary"}`}>
                              {payment.status}
                            </p>
                          </div>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Download className="h-4 w-4" />
                            </Button>
                            {payment.canRefund && payment.status !== "환불완료" && (
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => handleRefundRequest(payment)}
                              >
                                <Undo2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <p className="text-xs text-muted-foreground">
                      * 기간이 지난 웰컴록은 환불이 불가합니다.
                    </p>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-6">결제 내역이 없습니다.</p>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* 쿠폰 관리 */}
            <AccordionItem value="coupon" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Ticket className="h-5 w-5 text-primary" />
                  <span className="font-semibold">쿠폰 관리</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6 space-y-6">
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

                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3">보유 쿠폰</h4>
                  {coupons.filter(c => !c.used).length > 0 ? (
                    <div className="space-y-3">
                      {coupons.filter(c => !c.used).map((coupon) => (
                        <div
                          key={coupon.id}
                          className="p-4 rounded-xl bg-primary/5 border border-primary/20"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-foreground">{coupon.name}</p>
                              <p className="text-sm text-muted-foreground">
                                코드: {coupon.code} · 만료: {coupon.expiry}
                              </p>
                            </div>
                            <p className="text-lg font-bold text-primary">{coupon.discount}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">보유한 쿠폰이 없습니다.</p>
                  )}
                </div>

                <Separator />

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-foreground">쿠폰 사용 내역</h4>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-primary hover:text-primary"
                      onClick={() => setCouponUsageDialogOpen(true)}
                    >
                      더보기
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                  {couponUsageHistory.length > 0 ? (
                    <div className="space-y-3">
                      {couponUsageHistory.map((usage) => (
                        <div
                          key={usage.id}
                          className="p-4 rounded-xl bg-muted/50 border border-muted"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-foreground">{usage.name}</p>
                              <p className="text-sm text-muted-foreground">
                                코드: {usage.code} · 사용일: {usage.usedDate}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                사용처: {usage.usedFor}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-lg font-bold text-muted-foreground">{usage.discount}</p>
                              <p className="text-xs text-muted-foreground">사용완료</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">쿠폰 사용 내역이 없습니다.</p>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 1:1 문의 관리 */}
            <AccordionItem value="inquiry" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  <span className="font-semibold">1:1 문의 관리</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6 space-y-6">
                {/* 문의 내역 */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-foreground">1:1 문의 내역</h4>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-primary hover:text-primary"
                      onClick={() => navigate("/faq?tab=inquiry")}
                    >
                      더보기
                      <ExternalLink className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                  {inquiries.length > 0 ? (
                    <div className="space-y-3">
                      {inquiries.slice(0, 2).map((inquiry) => (
                        <div
                          key={inquiry.id}
                          className="p-4 rounded-xl bg-muted/30 border"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-foreground">{inquiry.title}</p>
                              <p className="text-sm text-muted-foreground">{inquiry.createdAt}</p>
                            </div>
                            <span className={`text-xs px-3 py-1 rounded-full ${
                              inquiry.status === "답변완료" 
                                ? "bg-primary/10 text-primary" 
                                : "bg-muted text-muted-foreground"
                            }`}>
                              {inquiry.status}
                            </span>
                          </div>
                          {inquiry.status === "답변완료" && inquiry.answer && (
                            <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                              <p className="text-xs text-primary mb-1">답변</p>
                              <p className="text-sm text-foreground line-clamp-2">{inquiry.answer}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">문의 내역이 없습니다.</p>
                  )}
                </div>

                <Separator />

                {/* 문의하기 */}
                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-foreground">문의하기</h4>
                  <Input
                    placeholder="문의 제목을 입력하세요"
                    value={inquiryTitle}
                    onChange={(e) => setInquiryTitle(e.target.value)}
                    className="h-12 rounded-full px-5"
                  />
                  <textarea
                    placeholder="문의 내용을 입력하세요"
                    value={inquiryContent}
                    onChange={(e) => setInquiryContent(e.target.value)}
                    className="w-full h-24 p-4 rounded-xl border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <div className="flex justify-end">
                    <Button onClick={handleInquirySubmit} className="rounded-full px-6">
                      문의하기
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* 권한 양도 내역 */}
            <AccordionItem value="transfer-history" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <Send className="h-5 w-5 text-primary" />
                  <span className="font-semibold">권한 양도 내역</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6">
                {pendingTransfers.length > 0 ? (
                  <div className="space-y-3">
                    {pendingTransfers.map((transfer, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-xl bg-muted/30 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="font-medium text-foreground">{transfer.welcomeLogName}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${
                                transfer.isNonMember 
                                  ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" 
                                  : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                              }`}>
                                {transfer.isNonMember ? "비회원" : "회원"}
                              </span>
                            </span>
                            <span>양수자: {transfer.toUserEmail}</span>
                            <span>양도일: {new Date(transfer.createdAt).toLocaleDateString("ko-KR")}</span>
                          </div>
                        </div>
                        <span className={`text-xs px-3 py-1 rounded-full whitespace-nowrap ${
                          transfer.status === "accepted" 
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" 
                            : transfer.status === "rejected"
                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                        }`}>
                          {transfer.status === "accepted" ? "수락됨" : transfer.status === "rejected" ? "거절됨" : "대기중"}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Send className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground">권한 양도 내역이 없습니다.</p>
                  </div>
                )}
              </AccordionContent>
            </AccordionItem>

            {/* 보안 설정 */}
            <AccordionItem value="security" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger 
                className="hover:no-underline"
                onClick={(e) => {
                  if (!securityUnlocked) {
                    e.preventDefault();
                    handleSecurityAccordionClick();
                  }
                }}
              >
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <span className="font-semibold">보안 설정</span>
                  {!securityUnlocked && (
                    <span className="text-xs text-muted-foreground ml-2">(비밀번호 확인 필요)</span>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6 space-y-6">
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

                <div className="space-y-4">
                  <h4 className="text-sm font-medium text-foreground">보안 질문 변경</h4>
                  
                  <div className="p-4 bg-muted/30 rounded-xl space-y-2">
                    <div>
                      <Label className="text-muted-foreground text-xs">현재 보안 질문</Label>
                      <p className="text-sm text-foreground">{userData.currentSecurityQuestion}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground text-xs">현재 답변</Label>
                      <p className="text-sm text-foreground">{userData.currentSecurityAnswer}</p>
                    </div>
                  </div>
                  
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
              </AccordionContent>
            </AccordionItem>

            {/* 로그아웃 & 회원탈퇴 */}
            <AccordionItem value="account" className="border rounded-xl px-6 bg-card">
              <AccordionTrigger className="hover:no-underline">
                <div className="flex items-center gap-2">
                  <LogOut className="h-5 w-5 text-primary" />
                  <span className="font-semibold">계정 관리</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pt-4 pb-6 space-y-4">
                <Button
                  variant="outline"
                  className="w-full h-12 rounded-full justify-start gap-3"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  로그아웃
                </Button>

                <Button
                  variant="ghost"
                  className="w-full h-12 rounded-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => setWithdrawDialogOpen(true)}
                >
                  <AlertTriangle className="h-5 w-5" />
                  회원 탈퇴
                </Button>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </main>

      {/* 보안 설정 비밀번호 확인 모달 */}
      <Dialog open={securityDialogOpen} onOpenChange={setSecurityDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>비밀번호 확인</DialogTitle>
            <DialogDescription>
              보안 설정을 변경하려면 현재 비밀번호를 입력해주세요.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              type="password"
              placeholder="현재 비밀번호"
              value={securityPasswordInput}
              onChange={(e) => setSecurityPasswordInput(e.target.value)}
              className="h-12 rounded-full px-5"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSecurityDialogOpen(false)} className="rounded-full">
              취소
            </Button>
            <Button onClick={handleSecurityPasswordVerify} className="rounded-full">
              확인
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 회원 탈퇴 모달 */}
      <Dialog open={withdrawDialogOpen} onOpenChange={(open) => {
        setWithdrawDialogOpen(open);
        if (!open) {
          setWithdrawPassword("");
          setWithdrawReason("");
          setWithdrawConfirmText("");
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <UserX className="h-5 w-5" />
              회원 탈퇴
            </DialogTitle>
            <DialogDescription>
              탈퇴 시 모든 데이터가 영구 삭제되며 복구할 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* 경고 안내 */}
            <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="space-y-1 text-sm">
                  <p className="font-medium text-destructive">탈퇴 시 삭제되는 정보</p>
                  <ul className="text-muted-foreground space-y-0.5 list-disc list-inside">
                    <li>생성한 모든 웰컴록 및 방명록 데이터</li>
                    <li>구독 정보 및 결제 내역</li>
                    <li>보유 쿠폰 및 혜택</li>
                    <li>1:1 문의 내역</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* 탈퇴 사유 */}
            <div className="space-y-2">
              <Label>탈퇴 사유 (선택)</Label>
              <Select value={withdrawReason} onValueChange={setWithdrawReason}>
                <SelectTrigger className="h-12 rounded-lg">
                  <SelectValue placeholder="탈퇴 사유를 선택해주세요" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="not-using">서비스를 잘 사용하지 않음</SelectItem>
                  <SelectItem value="expensive">가격이 비쌈</SelectItem>
                  <SelectItem value="hard-to-use">사용이 어려움</SelectItem>
                  <SelectItem value="found-alternative">다른 서비스 이용</SelectItem>
                  <SelectItem value="other">기타</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 비밀번호 확인 */}
            <div className="space-y-2">
              <Label>비밀번호 확인 <span className="text-destructive">*</span></Label>
              <div className="relative">
                <Input
                  type={showWithdrawPassword ? "text" : "password"}
                  placeholder="현재 비밀번호를 입력해주세요"
                  value={withdrawPassword}
                  onChange={(e) => setWithdrawPassword(e.target.value)}
                  className="h-12 rounded-lg pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowWithdrawPassword(!showWithdrawPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showWithdrawPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* 확인 문구 입력 */}
            <div className="space-y-2">
              <Label>확인 문구 입력 <span className="text-destructive">*</span></Label>
              <p className="text-xs text-muted-foreground">
                탈퇴를 진행하려면 <span className="font-semibold text-foreground">"탈퇴합니다"</span>를 입력해주세요.
              </p>
              <Input
                type="text"
                placeholder="탈퇴합니다"
                value={withdrawConfirmText}
                onChange={(e) => setWithdrawConfirmText(e.target.value)}
                className="h-12 rounded-lg"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              variant="outline" 
              onClick={() => setWithdrawDialogOpen(false)} 
              className="rounded-full"
            >
              취소
            </Button>
            <Button 
              onClick={handleDeleteAccount}
              disabled={!withdrawPassword || withdrawConfirmText !== "탈퇴합니다"}
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              탈퇴하기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 환불 확인 다이얼로그 */}
      <AlertDialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>환불을 요청하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedPaymentForRefund && (
                <>
                  <span className="block mb-2">{selectedPaymentForRefund.description}</span>
                  <span className="block font-semibold">
                    환불 금액: ₩{selectedPaymentForRefund.amount.toLocaleString()}
                  </span>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">취소</AlertDialogCancel>
            <AlertDialogAction onClick={handleRefundConfirm} className="rounded-full">
              환불 요청
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 결제 내역 상세 모달 */}
      <Dialog open={paymentDetailDialogOpen} onOpenChange={setPaymentDetailDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>결제 내역 상세</DialogTitle>
            <DialogDescription>
              전체 결제 내역을 확인할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {paymentHistory.map((payment) => (
              <div
                key={payment.id}
                className="p-4 bg-muted/30 rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">{payment.description}</p>
                    <p className="text-sm text-muted-foreground">{payment.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      ₩{payment.amount.toLocaleString()}
                    </p>
                    <p className={`text-xs ${payment.status === "환불완료" ? "text-muted-foreground" : "text-primary"}`}>
                      {payment.status}
                    </p>
                  </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">결제 수단</p>
                    <p className="font-medium text-foreground">{payment.paymentMethod}</p>
                  </div>
                  {payment.cardNumber && (
                    <div>
                      <p className="text-muted-foreground">카드 번호</p>
                      <p className="font-medium text-foreground">{payment.cardNumber}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-muted-foreground">행사 종료일</p>
                    <p className="font-medium text-foreground">{payment.eventEndDate}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">환불 가능 여부</p>
                    <p className={`font-medium ${payment.canRefund ? "text-primary" : "text-muted-foreground"}`}>
                      {payment.canRefund ? "환불 가능" : "환불 불가"}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" className="rounded-full">
                    <Download className="h-4 w-4 mr-1" />
                    영수증
                  </Button>
                  {payment.canRefund && payment.status !== "환불완료" && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="rounded-full text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/10"
                      onClick={() => {
                        setPaymentDetailDialogOpen(false);
                        handleRefundRequest(payment);
                      }}
                    >
                      환불 요청
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDetailDialogOpen(false)} className="rounded-full">
              닫기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 쿠폰 사용 내역 상세 모달 */}
      <Dialog open={couponUsageDialogOpen} onOpenChange={setCouponUsageDialogOpen}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>쿠폰 사용 내역</DialogTitle>
            <DialogDescription>
              사용한 쿠폰 내역을 확인할 수 있습니다.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {couponUsageHistory.length > 0 ? (
              couponUsageHistory.map((usage) => (
                <div
                  key={usage.id}
                  className="p-4 bg-muted/30 rounded-xl space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{usage.name}</p>
                      <p className="text-sm text-muted-foreground">
                        코드: {usage.code}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-muted-foreground">{usage.discount}</p>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">사용일</p>
                      <p className="font-medium text-foreground">{usage.usedDate}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">사용처</p>
                      <p className="font-medium text-foreground">{usage.usedFor}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-6">쿠폰 사용 내역이 없습니다.</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCouponUsageDialogOpen(false)} className="rounded-full">
              닫기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 구독 취소 확인 다이얼로그 */}
      <AlertDialog open={cancelSubscriptionDialogOpen} onOpenChange={setCancelSubscriptionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>구독을 취소하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>
                구독을 취소하시면 결제일로부터 30일 후인 <strong>{getSubscriptionEndDate()}</strong>까지 
                현재 플랜의 모든 기능을 이용하실 수 있습니다.
              </p>
              <p>
                해당 날짜 이후에는 자동 결제가 진행되지 않으며, 무료 플랜으로 전환됩니다.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">취소</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleCancelSubscription}
              className="rounded-full bg-destructive hover:bg-destructive/90"
            >
              구독 취소
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
};

export default MyPage;
