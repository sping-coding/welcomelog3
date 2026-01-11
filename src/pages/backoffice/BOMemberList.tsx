/**
 * BOMemberList.tsx
 * 
 * 백오피스 - 회원 통합 조회 페이지
 * - 회원 목록 조회 (검색, 필터링)
 * - 회원 상세 정보 모달
 * - 비밀번호 초기화, 대리 로그인, 회원 탈퇴 처리
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - users 컬렉션 조회
 *    - 전체 회원 목록 조회 (관리자 권한 필요)
 *    - 필터 조건에 따른 쿼리:
 *      where("memberType", "==", filter)
 *      where("subscriptionStatus", "==", filter)
 *      where("status", "==", filter)
 *    
 *    users 컬렉션 구조:
 *    {
 *      uid: string,
 *      name: string,
 *      email: string,
 *      memberType: "개인" | "기업",
 *      subscriptionStatus: "일반" | "구독",
 *      subscriptionPlan: "없음" | "라이트" | "프리미엄",
 *      status: "활성" | "휴면" | "탈퇴",
 *      phone: string,
 *      createdAt: Timestamp,
 *      welcomeLogCount: number
 *    }
 * 
 * 2. 회원 상세 조회
 *    - users/{uid} 문서 조회
 *    - users/{uid}가 소유한 welcomeLogs 조회
 *    - subscriptions 컬렉션에서 해당 회원의 구독 정보 조회
 *    - 활동 로그 조회: activityLogs 컬렉션에서 userId로 필터
 * 
 * 3. 비밀번호 초기화 (Cloud Functions)
 *    - 관리자 권한으로 사용자 비밀번호 변경
 *    - Firebase Admin SDK 사용 필요
 *    - Cloud Functions: /api/admin/resetPassword
 *    - 이메일로 임시 비밀번호 전송
 * 
 * 4. 대리 로그인 (Cloud Functions)
 *    - 관리자 권한으로 커스텀 토큰 발급
 *    - signInWithCustomToken()으로 대리 로그인
 *    - 감사 로그 기록: auditLogs 컬렉션에 기록
 * 
 * 5. 회원 탈퇴 처리
 *    - users/{uid} 문서의 status를 "탈퇴"로 변경
 *    - Firebase Auth에서 계정 비활성화 (선택사항)
 *    - 관련 데이터 익명화 또는 삭제 처리
 * 
 * 6. 환불 처리 (Cloud Functions)
 *    - PG사 환불 API 호출
 *    - payments 컬렉션에 환불 기록 추가
 * ========================================
 */

import { useState, useMemo } from "react";
import { Search, RefreshCw, Filter, Eye, RotateCcw, LogIn, UserX, CreditCard, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import BOLayout from "@/components/backoffice/BOLayout";

interface Member {
  id: number;
  name: string;
  email: string;
  memberType: "개인" | "기업" | "비회원";
  subscriptionStatus: "일반" | "구독";
  subscriptionPlan: "없음" | "라이트" | "프리미엄";
  status: "활성" | "휴면" | "탈퇴";
  phone: string;
  joinDate: string;
  welcomeLogCount: number;
  transferorId?: number; // 비회원일 경우 양도자 ID
}

interface WelcomeLog {
  id: number;
  name: string;
  eventDates: string[]; // 행사일 배열 (복수일 지원)
  status: "진행예정" | "진행중" | "진행완료" | "삭제";
  visitors: number;
  guestbookCount: number;
  createdAt: string;
  price: number;
  owner: string;
  ownerEmail: string;
  ownerPhone: string;
  plan: "무료" | "스탠다드" | "프리미엄";
  transferorId?: number; // 비회원에게 양도된 경우 양도자 ID
  transferorName?: string; // 양도자명
  transferorEmail?: string; // 양도자 이메일
  transferorPhone?: string; // 양도자 연락처
}

interface Subscription {
  id: number;
  plan: string;
  startDate: string;
  endDate: string;
  status: "활성" | "해지예정" | "만료";
  paymentMethod: string;
  monthlyPrice: number;
  guestbookCountAfterSubscription: number; // 구독 후 생성된 방명록 개수
}

interface TransferHistory {
  id: number;
  welcomeLogId: number;
  welcomeLogName: string;
  transfereeName: string;
  transfereeMemberType: "회원" | "비회원";
  transfereeEmail: string;
  transferDate: string;
  status: "양수 대기" | "양도 완료" | "양도 실패" | "양도 취소";
}

interface Activity {
  id: number;
  type: string;
  description: string;
  date: string;
  ip: string;
}

interface Payment {
  id: number;
  type: "웰컴록" | "구독";
  description: string;
  amount: number;
  status: "결제완료" | "환불완료" | "환불진행중";
  paymentMethod: string;
  paymentDate: string;
  transactionId: string;
}

const mockMembers: Member[] = [
  { id: 1, name: "이성우", email: "leesung@naver.com", memberType: "개인", subscriptionStatus: "구독", subscriptionPlan: "프리미엄", status: "활성", phone: "01012345131", joinDate: "2025-12-11 13:07", welcomeLogCount: 3 },
  { id: 2, name: "(주)이벤트플래닝", email: "contact@eventplanning.co.kr", memberType: "기업", subscriptionStatus: "구독", subscriptionPlan: "프리미엄", status: "활성", phone: "0215552345", joinDate: "2025-12-02 14:22", welcomeLogCount: 12 },
  { id: 3, name: "백승훈", email: "baeksh@daum.net", memberType: "개인", subscriptionStatus: "구독", subscriptionPlan: "라이트", status: "활성", phone: "01098763456", joinDate: "2025-12-02 12:35", welcomeLogCount: 5 },
  { id: 4, name: "웨딩마스터", email: "info@weddingmaster.kr", memberType: "기업", subscriptionStatus: "일반", subscriptionPlan: "없음", status: "휴면", phone: "0313334567", joinDate: "2025-11-28 11:20", welcomeLogCount: 0 },
  { id: 5, name: "백민지", email: "baekmj@gmail.com", memberType: "개인", subscriptionStatus: "일반", subscriptionPlan: "없음", status: "활성", phone: "01055675678", joinDate: "2025-12-01 15:55", welcomeLogCount: 1 },
  { id: 6, name: "김양수", email: "yangsu.kim@example.com", memberType: "비회원", subscriptionStatus: "일반", subscriptionPlan: "없음", status: "활성", phone: "", joinDate: "2025-12-15 10:30", welcomeLogCount: 1, transferorId: 1 },
];

const mockWelcomeLogs: WelcomeLog[] = [
  { id: 1, name: "김우진 ♥ 이수아 결혼식", eventDates: ["2025-12-28", "2025-12-29"], status: "진행예정", visitors: 234, guestbookCount: 156, createdAt: "2025-12-10", price: 29000, owner: "김우진", ownerEmail: "kim@naver.com", ownerPhone: "010-1234-5678", plan: "프리미엄", transferorId: 1, transferorName: "이성우", transferorEmail: "leesung@naver.com", transferorPhone: "01012345131" },
  { id: 2, name: "2025 신년 모임", eventDates: ["2025-01-01"], status: "진행중", visitors: 45, guestbookCount: 28, createdAt: "2025-12-15", price: 19000, owner: "이수진", ownerEmail: "lee@gmail.com", ownerPhone: "010-2345-6789", plan: "스탠다드", transferorId: 1, transferorName: "이성우", transferorEmail: "leesung@naver.com", transferorPhone: "01012345131" },
  { id: 3, name: "박서준 돌잔치", eventDates: ["2024-11-15"], status: "진행완료", visitors: 89, guestbookCount: 67, createdAt: "2024-11-01", price: 29000, owner: "박서현", ownerEmail: "park@daum.net", ownerPhone: "010-3456-7890", plan: "프리미엄" },
  { id: 4, name: "이영희 생일파티", eventDates: ["2024-10-05"], status: "삭제", visitors: 30, guestbookCount: 20, createdAt: "2024-09-20", price: 0, owner: "", ownerEmail: "", ownerPhone: "", plan: "스탠다드", transferorId: 1, transferorName: "이성우", transferorEmail: "leesung@naver.com", transferorPhone: "01012345131" },
];

const mockSubscription: Subscription = {
  id: 1,
  plan: "프리미엄",
  startDate: "2025-11-01",
  endDate: "2026-10-31",
  status: "활성",
  paymentMethod: "신용카드 (****-1234)",
  monthlyPrice: 29000,
  guestbookCountAfterSubscription: 2, // 구독 후 생성된 방명록 개수
};

const mockTransferHistory: TransferHistory[] = [
  { id: 1, welcomeLogId: 1, welcomeLogName: "김우진 ♥ 이수아 결혼식", transfereeName: "김양수", transfereeMemberType: "비회원", transfereeEmail: "yangsu.kim@example.com", transferDate: "2025-12-15 10:30", status: "양도 완료" },
  { id: 2, welcomeLogId: 2, welcomeLogName: "2025 신년 모임", transfereeName: "박민수", transfereeMemberType: "회원", transfereeEmail: "parkminsoo@naver.com", transferDate: "2025-12-18 14:22", status: "양수 대기" },
  { id: 3, welcomeLogId: 4, welcomeLogName: "이영희 생일파티", transfereeName: "최지원", transfereeMemberType: "비회원", transfereeEmail: "choijiwon@gmail.com", transferDate: "2025-09-25 09:15", status: "양도 취소" },
];

const activityTypes = [
  "회원가입", "로그인", "결제", "구독", "구독 취소", "정보 수정", "환불", "웰컴록 생성", "웰컴록 삭제", "권한 양도", "권한 양수", "회원 전환"
];

const mockActivities: Activity[] = [
  { id: 1, type: "로그인", description: "웹사이트 로그인", date: "2025-12-19 14:30:22", ip: "192.168.1.100" },
  { id: 2, type: "웰컴록 삭제", description: "이영희 생일파티 웰컴록 삭제", date: "2025-12-19 14:25:10", ip: "192.168.1.100" },
  { id: 3, type: "결제", description: "프리미엄 요금제 결제 완료 (₩29,000)", date: "2025-12-18 10:15:33", ip: "192.168.1.100" },
  { id: 4, type: "정보 수정", description: "연락처 정보 수정", date: "2025-12-17 09:22:45", ip: "192.168.1.101" },
  { id: 5, type: "로그인", description: "모바일 앱 로그인", date: "2025-12-16 18:05:12", ip: "10.0.0.55" },
  { id: 6, type: "권한 양도", description: "김우진 ♥ 이수아 결혼식 웰컴록 권한 양도", date: "2025-12-15 10:30:00", ip: "192.168.1.100" },
  { id: 7, type: "구독", description: "프리미엄 요금제 구독 시작", date: "2025-11-01 10:00:00", ip: "192.168.1.100" },
  { id: 8, type: "회원가입", description: "신규 회원가입 완료", date: "2025-10-20 09:15:00", ip: "192.168.1.100" },
];

const mockPayments: Payment[] = [
  { id: 1, type: "웰컴록", description: "김우진 ♥ 이수아 결혼식 - 프리미엄", amount: 29000, status: "결제완료", paymentMethod: "신용카드 (****-1234)", paymentDate: "2025-12-10 14:30:00", transactionId: "TXN20251210143000001" },
  { id: 2, type: "구독", description: "프리미엄 요금제 월간 결제", amount: 29000, status: "결제완료", paymentMethod: "신용카드 (****-1234)", paymentDate: "2025-12-01 10:00:00", transactionId: "TXN20251201100000002" },
  { id: 3, type: "웰컴록", description: "2025 신년 모임 - 스탠다드", amount: 19000, status: "결제완료", paymentMethod: "카카오페이", paymentDate: "2025-11-15 09:22:00", transactionId: "TXN20251115092200003" },
  { id: 4, type: "구독", description: "프리미엄 요금제 월간 결제", amount: 29000, status: "결제완료", paymentMethod: "신용카드 (****-1234)", paymentDate: "2025-11-01 10:00:00", transactionId: "TXN20251101100000004" },
  { id: 5, type: "웰컴록", description: "이영희 생일파티 - 스탠다드", amount: 19000, status: "환불완료", paymentMethod: "네이버페이", paymentDate: "2025-09-20 11:15:00", transactionId: "TXN20250920111500005" },
];

const BOMemberList = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchType, setSearchType] = useState("name");
  const [searchQuery, setSearchQuery] = useState("");
  const [memberTypeFilter, setMemberTypeFilter] = useState("all");
  const [subscriptionStatusFilter, setSubscriptionStatusFilter] = useState("all");
  const [subscriptionPlanFilter, setSubscriptionPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [passwordResetOpen, setPasswordResetOpen] = useState(false);
  const [proxyLoginOpen, setProxyLoginOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [welcomeLogDetailOpen, setWelcomeLogDetailOpen] = useState(false);
  const [selectedWelcomeLog, setSelectedWelcomeLog] = useState<WelcomeLog | null>(null);
  const [planChangeOpen, setPlanChangeOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [cancelSubscriptionOpen, setCancelSubscriptionOpen] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState(mockSubscription);
  const [refundAlertOpen, setRefundAlertOpen] = useState(false);
  const [restoreAlertOpen, setRestoreAlertOpen] = useState(false);
  const [targetWelcomeLog, setTargetWelcomeLog] = useState<WelcomeLog | null>(null);
  const [cancelTransferAlertOpen, setCancelTransferAlertOpen] = useState(false);
  const [targetTransfer, setTargetTransfer] = useState<TransferHistory | null>(null);
  const [immediateRefundAlertOpen, setImmediateRefundAlertOpen] = useState(false);
  
  // 활동 기록 검색 상태
  const [activityTypeFilter, setActivityTypeFilter] = useState("all");
  const [activityStartDate, setActivityStartDate] = useState<Date | undefined>(undefined);
  const [activityEndDate, setActivityEndDate] = useState<Date | undefined>(undefined);
  const [activitySearchQuery, setActivitySearchQuery] = useState("");

  // 활동 기록 필터링
  const filteredActivities = useMemo(() => {
    return mockActivities.filter((activity) => {
      const matchesType = activityTypeFilter === "all" || activity.type === activityTypeFilter;
      
      const matchesSearch = activitySearchQuery === "" || 
        activity.description.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
        activity.type.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
        activity.ip.includes(activitySearchQuery);
      
      const activityDate = new Date(activity.date.replace(" ", "T"));
      const matchesStartDate = !activityStartDate || activityDate >= activityStartDate;
      const matchesEndDate = !activityEndDate || activityDate <= new Date(activityEndDate.getTime() + 24 * 60 * 60 * 1000 - 1);
      
      return matchesType && matchesSearch && matchesStartDate && matchesEndDate;
    });
  }, [activityTypeFilter, activitySearchQuery, activityStartDate, activityEndDate]);

  const handleViewWelcomeLogDetail = (log: WelcomeLog) => {
    setSelectedWelcomeLog(log);
    setWelcomeLogDetailOpen(true);
  };

  const filteredMembers = mockMembers.filter((member) => {
    const matchesSearch =
      searchQuery === "" ||
      (searchType === "name" && member.name.includes(searchQuery)) ||
      (searchType === "email" && member.email.includes(searchQuery)) ||
      (searchType === "phone" && member.phone.includes(searchQuery));
    const matchesMemberType =
      memberTypeFilter === "all" || member.memberType === memberTypeFilter;

    const matchesSubscriptionStatus =
      subscriptionStatusFilter === "all" || member.subscriptionStatus === subscriptionStatusFilter;

    const matchesSubscriptionPlan =
      subscriptionPlanFilter === "all" || member.subscriptionPlan === subscriptionPlanFilter;

    const matchesStatus =
      statusFilter === "all" || member.status === statusFilter;

    return matchesSearch && matchesMemberType && matchesSubscriptionStatus && matchesSubscriptionPlan && matchesStatus;
  });

  const handleViewDetail = (member: Member) => {
    setSelectedMember(member);
    setDetailModalOpen(true);
  };

  const handlePasswordReset = () => {
    if (!newPassword) {
      toast({
        title: "오류",
        description: "새 비밀번호를 입력해주세요.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "비밀번호 초기화 완료",
      description: "회원의 비밀번호가 성공적으로 초기화되었습니다.",
    });
    setPasswordResetOpen(false);
    setNewPassword("");
  };

  const handleProxyLogin = () => {
    if (selectedMember) {
      toast({
        title: "대리 로그인",
        description: `${selectedMember.name} 회원으로 대리 로그인합니다.`,
      });
      setProxyLoginOpen(false);
      setDetailModalOpen(false);
      // 실제 구현에서는 여기서 세션을 설정하고 리다이렉트
      navigate("/my-welcomelog");
    }
  };

  const handleWithdraw = () => {
    if (selectedMember) {
      toast({
        title: "회원 탈퇴 처리 완료",
        description: `${selectedMember.name} 회원이 탈퇴 처리되었습니다.`,
      });
      setWithdrawOpen(false);
      setDetailModalOpen(false);
    }
  };

  const handleOpenRefundAlert = (welcomeLog: WelcomeLog) => {
    setTargetWelcomeLog(welcomeLog);
    setRefundAlertOpen(true);
  };

  const handleOpenRestoreAlert = (welcomeLog: WelcomeLog) => {
    setTargetWelcomeLog(welcomeLog);
    setRestoreAlertOpen(true);
  };

  const handleRefund = () => {
    if (targetWelcomeLog) {
      toast({
        title: "환불 처리 완료",
        description: `${targetWelcomeLog.name} 웰컴록이 환불 처리되었습니다.`,
      });
      setRefundAlertOpen(false);
      setTargetWelcomeLog(null);
    }
  };

  const handleRestore = () => {
    if (targetWelcomeLog) {
      toast({
        title: "복구 완료",
        description: `${targetWelcomeLog.name} 웰컴록이 복구되었습니다.`,
      });
      setRestoreAlertOpen(false);
      setTargetWelcomeLog(null);
    }
  };

  const handleOpenPlanChange = () => {
    setSelectedPlan(mockSubscription.plan === "프리미엄" ? "프리미엄" : "라이트");
    setPlanChangeOpen(true);
  };

  const handlePlanChange = () => {
    if (selectedPlan && selectedPlan !== mockSubscription.plan) {
      toast({
        title: "요금제 변경 완료",
        description: `요금제가 ${selectedPlan}으로 변경되었습니다.`,
      });
    }
    setPlanChangeOpen(false);
  };

  const handleCancelSubscription = () => {
    // 구독 후 생성된 방명록이 없으면 즉시 환불 모달 표시
    if (subscriptionData.guestbookCountAfterSubscription === 0) {
      setCancelSubscriptionOpen(false);
      setImmediateRefundAlertOpen(true);
      return;
    }
    
    setSubscriptionData(prev => ({ ...prev, status: "해지예정" }));
    setCancelSubscriptionOpen(false);
    toast({
      title: "구독 해지 완료",
      description: `구독이 해지되었습니다. ${subscriptionData.endDate}까지 이용이 가능합니다.`,
    });
  };

  return (
    <BOLayout breadcrumb={["회원관리", "회원 통합 조회"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">회원 통합 조회</h1>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">회원구분</label>
              <Select value={memberTypeFilter} onValueChange={setMemberTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="개인">개인</SelectItem>
                  <SelectItem value="기업">기업</SelectItem>
                  <SelectItem value="비회원">비회원</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">구독 여부</label>
              <Select value={subscriptionStatusFilter} onValueChange={setSubscriptionStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="일반">일반</SelectItem>
                  <SelectItem value="구독">구독</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">구독 유형</label>
              <Select value={subscriptionPlanFilter} onValueChange={setSubscriptionPlanFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="라이트">라이트</SelectItem>
                  <SelectItem value="프리미엄">프리미엄</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">회원상태</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="활성">활성</SelectItem>
                  <SelectItem value="휴면">휴면</SelectItem>
                  <SelectItem value="탈퇴">탈퇴</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-muted-foreground mb-1 block">검색</label>
              <div className="flex gap-2">
                <Select value={searchType} onValueChange={setSearchType}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="name">이름</SelectItem>
                    <SelectItem value="email">이메일</SelectItem>
                    <SelectItem value="phone">연락처</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex-1 relative">
                  <Input
                    placeholder="검색어를 입력하세요."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10"
                  />
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
                <Button variant="outline" size="icon">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button className="gap-2">
                  <Search className="h-4 w-4" />
                  검색
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            총 <strong className="text-foreground">{filteredMembers.length}</strong> 건
          </span>
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="h-4 w-4" />
            필터
          </Button>
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원명</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이메일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원구분</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">구독 여부</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">구독 유형</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원상태</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">연락처</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">웰컴록 수</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">가입일 또는 양수일</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상세</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4 font-medium">{member.memberType === "비회원" ? "-" : member.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{member.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        member.memberType === "기업"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {member.memberType}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        member.subscriptionStatus === "구독"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {member.subscriptionStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        member.subscriptionPlan === "프리미엄"
                          ? "bg-purple-100 text-purple-700"
                          : member.subscriptionPlan === "라이트"
                          ? "bg-green-100 text-green-700"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {member.subscriptionPlan}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        member.status === "활성"
                          ? "bg-green-100 text-green-700"
                          : member.status === "휴면"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{member.memberType === "비회원" ? "-" : member.phone}</td>
                    <td className="py-3 px-4">{member.welcomeLogCount}</td>
                    <td className="py-3 px-4 text-muted-foreground">{member.joinDate}</td>
                    <td className="py-3 px-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetail(member)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Member Detail Modal */}
        <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-lg">회원 상세</DialogTitle>
                {selectedMember && (
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedMember.memberType === "기업" ? "bg-blue-100 text-blue-700" : "bg-muted text-muted-foreground"
                    }`}>{selectedMember.memberType}</span>
                    <span className="font-medium">{selectedMember.memberType === "비회원" ? "-" : selectedMember.name}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedMember.status === "활성"
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}>
                      {selectedMember.status}
                    </span>
                  </div>
                )}
              </div>
            </DialogHeader>

            {selectedMember && (
              <Tabs defaultValue="basic" className="mt-4">
                <TabsList className={`grid w-full ${selectedMember.memberType !== "비회원" ? "grid-cols-6" : "grid-cols-5"}`}>
                  <TabsTrigger value="basic">기본정보</TabsTrigger>
                  <TabsTrigger value="welcomelogs">웰컴록</TabsTrigger>
                  <TabsTrigger value="subscription">구독정보</TabsTrigger>
                  <TabsTrigger value="payments">결제내역</TabsTrigger>
                  {selectedMember.memberType !== "비회원" && (
                    <TabsTrigger value="transfer">권한 양도 내역</TabsTrigger>
                  )}
                  <TabsTrigger value="activity">활동기록</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="mt-6 space-y-6">
                  <div>
                    <h3 className="font-semibold mb-4">기본정보</h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">회원명</p>
                        <p className="font-medium">{selectedMember.memberType === "비회원" ? "-" : selectedMember.name}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">회원구분</p>
                        <p className="font-medium">{selectedMember.memberType}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">이메일</p>
                        <p className="font-medium">{selectedMember.email}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">회원상태</p>
                        <p className="font-medium">{selectedMember.status}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">연락처</p>
                        <p className="font-medium">{selectedMember.phone}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">가입일 또는 양수일</p>
                        <p className="font-medium">{selectedMember.joinDate}</p>
                      </div>
                      {selectedMember.memberType === "비회원" && selectedMember.transferorId && (
                        <div>
                          <p className="text-muted-foreground mb-1">양도자명</p>
                          <p 
                            className="font-medium text-primary cursor-pointer hover:underline"
                            onClick={() => {
                              const transferor = mockMembers.find(m => m.id === selectedMember.transferorId);
                              if (transferor) {
                                setSelectedMember(transferor);
                              }
                            }}
                          >
                            {mockMembers.find(m => m.id === selectedMember.transferorId)?.name || "-"}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-muted-foreground mb-1">구독 여부</p>
                        <p className="font-medium">{selectedMember.subscriptionStatus}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">구독 유형</p>
                        <p className="font-medium">{selectedMember.subscriptionPlan}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-2">
                    <Button variant="destructive" onClick={() => setPasswordResetOpen(true)} className="gap-2">
                      <RotateCcw className="h-4 w-4" />
                      비밀번호 초기화
                    </Button>
                    <Button variant="outline" onClick={() => setProxyLoginOpen(true)} className="gap-2">
                      <LogIn className="h-4 w-4" />
                      대리 로그인
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => setWithdrawOpen(true)} 
                      className="gap-2 text-destructive border-destructive hover:bg-destructive/10"
                      disabled={selectedMember?.status === "탈퇴"}
                    >
                      <UserX className="h-4 w-4" />
                      회원 탈퇴
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="welcomelogs" className="mt-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold">웰컴록 목록 ({mockWelcomeLogs.length}개)</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50">
                          <tr className="border-b border-border">
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">웰컴록명</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">행사 시작일</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">상태</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">방문자</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">생성일 또는 양수일</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">결제금액</th>
                            <th className="text-center py-3 px-4 font-medium text-muted-foreground">관리</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mockWelcomeLogs.map((log) => (
                            <tr 
                              key={log.id} 
                              className="border-b border-border/50 hover:bg-muted/30 cursor-pointer"
                              onClick={() => handleViewWelcomeLogDetail(log)}
                            >
                              <td className="py-3 px-4 font-medium">{log.name}</td>
                              <td className="py-3 px-4 text-muted-foreground">{log.eventDates[0]}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded text-xs ${
                                  log.status === "진행중"
                                    ? "bg-green-100 text-green-700"
                                    : log.status === "진행예정"
                                    ? "bg-blue-100 text-blue-700"
                                    : log.status === "삭제"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-muted text-muted-foreground"
                                }`}>
                                  {log.status}
                                </span>
                              </td>
                              <td className="py-3 px-4">{log.visitors}명</td>
                              <td className="py-3 px-4 text-muted-foreground">{log.createdAt}</td>
                              <td className="py-3 px-4">
                                {selectedMember?.memberType === "비회원" ? "-" : `₩${log.price.toLocaleString()}`}
                              </td>
                              <td className="py-3 px-4 text-center">
                                <div className="flex gap-1 justify-center">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenRefundAlert(log);
                                    }}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    환불
                                  </Button>
                                  {log.status === "삭제" && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenRestoreAlert(log);
                                      }}
                                      className="text-blue-600 hover:text-blue-700"
                                    >
                                      복구
                                    </Button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="subscription" className="mt-6">
                  <div className="space-y-6">
                    <h3 className="font-semibold">현재 구독 정보</h3>
                    {selectedMember.subscriptionStatus === "구독" ? (
                      <Card className="p-6">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">구독 요금제</p>
                            <p className="font-semibold text-lg">{mockSubscription.plan}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">구독 상태</p>
                            <span className={`px-2 py-0.5 rounded text-xs ${
                              mockSubscription.status === "활성"
                                ? "bg-green-100 text-green-700"
                                : mockSubscription.status === "해지예정"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-muted text-muted-foreground"
                            }`}>
                              {mockSubscription.status}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">월 결제 금액</p>
                            <p className="font-semibold">₩{mockSubscription.monthlyPrice.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">구독 시작일</p>
                            <p className="font-medium">{mockSubscription.startDate}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">구독 종료일</p>
                            <p className="font-medium">{mockSubscription.endDate}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">결제 수단</p>
                            <p className="font-medium">{mockSubscription.paymentMethod}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">구독 후 생성된 방명록</p>
                            <p className="font-semibold">
                              {subscriptionData.guestbookCountAfterSubscription}건
                              {subscriptionData.guestbookCountAfterSubscription === 0 && (
                                <span className="ml-2 text-xs text-green-600 font-normal">(즉시 환불 가능)</span>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="mt-6 pt-4 border-t border-border flex gap-2">
                          <Button variant="outline" size="sm" onClick={handleOpenPlanChange} className="gap-2">
                            <CreditCard className="h-4 w-4" />
                            요금제 변경
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-red-600 hover:text-red-700"
                            onClick={() => setCancelSubscriptionOpen(true)}
                            disabled={subscriptionData.status === "해지예정"}
                          >
                            {subscriptionData.status === "해지예정" ? "해지 예정" : "구독 해지"}
                          </Button>
                        </div>
                        {subscriptionData.status === "해지예정" && (
                          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-md">
                            <p className="text-sm text-orange-700">
                              ⚠️ 이 회원은 구독 해지가 예정되어 있습니다. <strong>{subscriptionData.endDate}</strong>까지 구독 혜택이 적용되며, 이후에는 구독 혜택이 적용되지 않습니다.
                            </p>
                          </div>
                        )}
                      </Card>
                    ) : (
                      <Card className="p-6 text-center text-muted-foreground">
                        <p>현재 구독 중인 요금제가 없습니다.</p>
                      </Card>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="payments" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">결제 내역 ({mockPayments.length}건)</h3>
                      <div className="text-sm text-muted-foreground">
                        총 결제 금액: <span className="font-semibold text-foreground">₩{mockPayments.filter(p => p.status === "결제완료").reduce((sum, p) => sum + p.amount, 0).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm table-fixed">
                        <thead className="bg-muted/50">
                          <tr className="border-b border-border">
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[80px]">결제유형</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[200px]">내용</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[100px]">결제금액</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[80px]">상태</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[140px]">결제수단</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[150px]">결제일시</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[180px]">거래번호</th>
                          </tr>
                        </thead>
                        <tbody>
                          {mockPayments.map((payment) => (
                            <tr key={payment.id} className="border-b border-border/50 hover:bg-muted/30">
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                                  payment.type === "웰컴록"
                                    ? "bg-purple-100 text-purple-700"
                                    : "bg-blue-100 text-blue-700"
                                }`}>
                                  {payment.type}
                                </span>
                              </td>
                              <td className="py-3 px-4 truncate" title={payment.description}>{payment.description}</td>
                              <td className="py-3 px-4 font-medium whitespace-nowrap">₩{payment.amount.toLocaleString()}</td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                                  payment.status === "결제완료"
                                    ? "bg-green-100 text-green-700"
                                    : payment.status === "환불완료"
                                    ? "bg-red-100 text-red-700"
                                    : "bg-orange-100 text-orange-700"
                                }`}>
                                  {payment.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-muted-foreground truncate" title={payment.paymentMethod}>{payment.paymentMethod}</td>
                              <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{payment.paymentDate}</td>
                              <td className="py-3 px-4 text-muted-foreground font-mono text-xs truncate" title={payment.transactionId}>{payment.transactionId}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>

                {selectedMember.memberType !== "비회원" && (
                  <TabsContent value="transfer" className="mt-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold">권한 양도 내역 ({mockTransferHistory.length}건)</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm table-fixed">
                          <thead className="bg-muted/50">
                            <tr className="border-b border-border">
                              <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[180px]">웰컴록명</th>
                              <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[100px]">양수인명</th>
                              <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[80px]">회원구분</th>
                              <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[180px]">양수인 이메일</th>
                              <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[140px]">양도 일자</th>
                              <th className="text-left py-3 px-4 font-medium text-muted-foreground w-[100px]">양도 현황</th>
                              <th className="text-center py-3 px-4 font-medium text-muted-foreground w-[100px]">관리</th>
                            </tr>
                          </thead>
                          <tbody>
                            {mockTransferHistory.map((transfer) => (
                              <tr key={transfer.id} className="border-b border-border/50 hover:bg-muted/30">
                                <td className="py-3 px-4 truncate" title={transfer.welcomeLogName}>{transfer.welcomeLogName}</td>
                                <td className="py-3 px-4 font-medium">{transfer.transfereeName}</td>
                                <td className="py-3 px-4">
                                  <span className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                                    transfer.transfereeMemberType === "회원"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-gray-100 text-gray-700"
                                  }`}>
                                    {transfer.transfereeMemberType}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-muted-foreground truncate" title={transfer.transfereeEmail}>{transfer.transfereeEmail}</td>
                                <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{transfer.transferDate}</td>
                                <td className="py-3 px-4">
                                  <span className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                                    transfer.status === "양도 완료"
                                      ? "bg-green-100 text-green-700"
                                      : transfer.status === "양수 대기"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : transfer.status === "양도 취소"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-orange-100 text-orange-700"
                                  }`}>
                                    {transfer.status}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-center">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={transfer.status !== "양수 대기"}
                                    onClick={() => {
                                      setTargetTransfer(transfer);
                                      setCancelTransferAlertOpen(true);
                                    }}
                                    className="text-red-600 hover:text-red-700 disabled:opacity-50"
                                  >
                                    양도 취소
                                  </Button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </TabsContent>
                )}

                <TabsContent value="activity" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">최근 활동 기록 ({filteredActivities.length}건)</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setActivityTypeFilter("all");
                          setActivityStartDate(undefined);
                          setActivityEndDate(undefined);
                          setActivitySearchQuery("");
                        }}
                        className="text-muted-foreground"
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        초기화
                      </Button>
                    </div>
                    
                    {/* 활동 검색 필터 */}
                    <div className="flex flex-wrap gap-3 p-4 bg-muted/30 rounded-lg">
                      <div className="flex-1 min-w-[200px]">
                        <label className="text-xs text-muted-foreground mb-1 block">검색</label>
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="활동 내용, IP 주소 검색..."
                            value={activitySearchQuery}
                            onChange={(e) => setActivitySearchQuery(e.target.value)}
                            className="pl-9 bg-background"
                          />
                        </div>
                      </div>
                      <div className="min-w-[150px]">
                        <label className="text-xs text-muted-foreground mb-1 block">활동 유형</label>
                        <Select value={activityTypeFilter} onValueChange={setActivityTypeFilter}>
                          <SelectTrigger className="bg-background">
                            <SelectValue placeholder="전체" />
                          </SelectTrigger>
                          <SelectContent className="bg-popover">
                            <SelectItem value="all">전체</SelectItem>
                            {activityTypes.map((type) => (
                              <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="min-w-[150px]">
                        <label className="text-xs text-muted-foreground mb-1 block">시작일</label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal bg-background",
                                !activityStartDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {activityStartDate ? format(activityStartDate, "yyyy-MM-dd", { locale: ko }) : "시작일"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 bg-popover" align="start">
                            <Calendar
                              mode="single"
                              selected={activityStartDate}
                              onSelect={setActivityStartDate}
                              initialFocus
                              className={cn("p-3 pointer-events-auto")}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="min-w-[150px]">
                        <label className="text-xs text-muted-foreground mb-1 block">종료일</label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full justify-start text-left font-normal bg-background",
                                !activityEndDate && "text-muted-foreground"
                              )}
                            >
                              <CalendarIcon className="mr-2 h-4 w-4" />
                              {activityEndDate ? format(activityEndDate, "yyyy-MM-dd", { locale: ko }) : "종료일"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 bg-popover" align="start">
                            <Calendar
                              mode="single"
                              selected={activityEndDate}
                              onSelect={setActivityEndDate}
                              initialFocus
                              className={cn("p-3 pointer-events-auto")}
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>

                    <div className="overflow-x-auto max-h-[300px] overflow-y-auto border border-border rounded-lg">
                      <table className="w-full text-sm">
                        <thead className="bg-muted/50 sticky top-0 z-10">
                          <tr className="border-b border-border">
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">유형</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">내용</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">일시</th>
                            <th className="text-left py-3 px-4 font-medium text-muted-foreground">IP 주소</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredActivities.length > 0 ? (
                            filteredActivities.map((activity) => (
                              <tr key={activity.id} className="border-b border-border/50 hover:bg-muted/30">
                                <td className="py-3 px-4">
                                  <span className={`px-2 py-0.5 rounded text-xs whitespace-nowrap ${
                                    activity.type === "로그인"
                                      ? "bg-blue-100 text-blue-700"
                                      : activity.type === "결제"
                                      ? "bg-green-100 text-green-700"
                                      : activity.type === "구독"
                                      ? "bg-indigo-100 text-indigo-700"
                                      : activity.type === "환불"
                                      ? "bg-red-100 text-red-700"
                                      : activity.type === "회원가입"
                                      ? "bg-cyan-100 text-cyan-700"
                                      : activity.type === "정보 수정"
                                      ? "bg-yellow-100 text-yellow-700"
                                      : activity.type === "웰컴록 삭제"
                                      ? "bg-rose-100 text-rose-700"
                                      : activity.type === "권한 양도"
                                      ? "bg-purple-100 text-purple-700"
                                      : activity.type === "권한 양수"
                                      ? "bg-violet-100 text-violet-700"
                                      : activity.type === "구독 취소"
                                      ? "bg-orange-100 text-orange-700"
                                      : activity.type === "웰컴록 생성"
                                      ? "bg-teal-100 text-teal-700"
                                      : activity.type === "회원 전환"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-muted text-muted-foreground"
                                  }`}>
                                    {activity.type}
                                  </span>
                                </td>
                                <td className="py-3 px-4">{activity.description}</td>
                                <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">{activity.date}</td>
                                <td className="py-3 px-4 text-muted-foreground font-mono text-xs">{activity.ip}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan={4} className="py-8 text-center text-muted-foreground">
                                검색 결과가 없습니다.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            )}

            <div className="flex justify-end pt-4 border-t border-border">
              <Button variant="outline" onClick={() => setDetailModalOpen(false)}>
                닫기
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Password Reset Alert Dialog */}
        <AlertDialog open={passwordResetOpen} onOpenChange={setPasswordResetOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>비밀번호 초기화</AlertDialogTitle>
              <AlertDialogDescription>
                {selectedMember?.name} 회원의 비밀번호를 초기화합니다. 새 비밀번호를 입력해주세요.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="py-4">
              <Input
                type="password"
                placeholder="새 비밀번호 입력"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setNewPassword("")}>취소</AlertDialogCancel>
              <AlertDialogAction onClick={handlePasswordReset}>초기화</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Proxy Login Alert Dialog */}
        <AlertDialog open={proxyLoginOpen} onOpenChange={setProxyLoginOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>대리 로그인</AlertDialogTitle>
              <AlertDialogDescription>
                {selectedMember?.name} 회원으로 대리 로그인하시겠습니까?
                <br />
                <br />
                대리 로그인 시 해당 회원의 권한으로 서비스를 이용할 수 있습니다.
                모든 활동은 감사 로그에 기록됩니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={handleProxyLogin} className="gap-2">
                <LogIn className="h-4 w-4" />
                대리 로그인
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Withdraw Alert Dialog */}
        <AlertDialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>회원 탈퇴</AlertDialogTitle>
              <AlertDialogDescription>
                정말로 <strong>{selectedMember?.name}</strong> 회원을 탈퇴 처리하시겠습니까?
                <br />
                <br />
                탈퇴 처리된 회원의 모든 데이터는 일정 기간 후 삭제되며, 
                이 작업은 되돌릴 수 없습니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={handleWithdraw} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 gap-2">
                <UserX className="h-4 w-4" />
                탈퇴 처리
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* WelcomeLog Detail Modal */}
        <Dialog open={welcomeLogDetailOpen} onOpenChange={setWelcomeLogDetailOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-lg">웰컴록 상세</DialogTitle>
                {selectedWelcomeLog && (
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedWelcomeLog.plan === "프리미엄"
                        ? "bg-purple-100 text-purple-700"
                        : selectedWelcomeLog.plan === "스탠다드"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {selectedWelcomeLog.plan}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedWelcomeLog.status === "진행중"
                        ? "bg-green-100 text-green-700"
                        : selectedWelcomeLog.status === "진행예정"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {selectedWelcomeLog.status}
                    </span>
                  </div>
                )}
              </div>
            </DialogHeader>

            {selectedWelcomeLog && (
              <div className="mt-4 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-4">웰컴록 정보</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">행사명</span>
                        <span className="font-medium">{selectedWelcomeLog.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">행사 일수</span>
                        <span>{selectedWelcomeLog.eventDates.length}일</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-muted-foreground">행사일</span>
                        <div className="text-right">
                          {selectedWelcomeLog.eventDates.map((date, index) => (
                            <div key={index}>{date}</div>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">생성일 또는 양수일</span>
                        <span>{selectedWelcomeLog.createdAt}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    {selectedMember?.memberType === "비회원" ? (
                      <>
                        <h3 className="font-semibold mb-4">양도자 정보</h3>
                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">이름</span>
                            <span 
                              className="font-medium text-primary cursor-pointer hover:underline"
                              onClick={() => {
                                const transferor = mockMembers.find(m => m.id === selectedWelcomeLog.transferorId);
                                if (transferor) {
                                  setWelcomeLogDetailOpen(false);
                                  setSelectedMember(transferor);
                                  setDetailModalOpen(true);
                                }
                              }}
                            >
                              {selectedWelcomeLog.transferorName || "-"}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">이메일</span>
                            <span>{selectedWelcomeLog.transferorEmail || "-"}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">연락처</span>
                            <span>{selectedWelcomeLog.transferorPhone || "-"}</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <>
                        <h3 className="font-semibold mb-4">소유자 정보</h3>
                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">이름</span>
                            <span className="font-medium">{selectedWelcomeLog.owner}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">이메일</span>
                            <span>{selectedWelcomeLog.ownerEmail}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">연락처</span>
                            <span>{selectedWelcomeLog.ownerPhone}</span>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-border">
                  <Button variant="outline" onClick={() => setWelcomeLogDetailOpen(false)}>
                    닫기
                  </Button>
                  <Button onClick={() => window.open(`/welcome-log/${selectedWelcomeLog.id}`, '_blank')}>
                    웰컴록 보기
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Plan Change Modal */}
        <Dialog open={planChangeOpen} onOpenChange={setPlanChangeOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>요금제 변경</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              <p className="text-sm text-muted-foreground">
                변경할 요금제를 선택해주세요.
              </p>
              <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan} className="space-y-4">
                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer">
                  <RadioGroupItem value="프리미엄" id="premium" />
                  <Label htmlFor="premium" className="flex-1 cursor-pointer">
                    <div className="font-semibold">프리미엄 요금제</div>
                    <div className="text-sm text-muted-foreground">₩29,000/월 - 모든 기능 이용 가능</div>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-4 border border-border rounded-lg hover:bg-muted/50 cursor-pointer">
                  <RadioGroupItem value="라이트" id="lite" />
                  <Label htmlFor="lite" className="flex-1 cursor-pointer">
                    <div className="font-semibold">라이트 요금제</div>
                    <div className="text-sm text-muted-foreground">₩9,900/월 - 기본 기능 이용 가능</div>
                  </Label>
                </div>
              </RadioGroup>
              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setPlanChangeOpen(false)}>
                  취소
                </Button>
                <Button onClick={handlePlanChange}>
                  요금제 변경
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Cancel Subscription Alert Dialog */}
        <AlertDialog open={cancelSubscriptionOpen} onOpenChange={setCancelSubscriptionOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>구독을 해지하시겠습니까?</AlertDialogTitle>
              <AlertDialogDescription className="space-y-2">
                <p>
                  구독을 해지하시면 <strong>{subscriptionData.endDate}</strong>까지 구독 혜택을 이용하실 수 있습니다.
                </p>
                <p>
                  구독 종료일 이후에는 구독 혜택이 적용되지 않으며, 다시 구독하시려면 새로운 결제가 필요합니다.
                </p>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={handleCancelSubscription} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                구독 해지
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Refund Alert Dialog */}
        <AlertDialog open={refundAlertOpen} onOpenChange={setRefundAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>환불 처리</AlertDialogTitle>
              <AlertDialogDescription>
                <strong>{targetWelcomeLog?.name}</strong> 웰컴록을 환불 처리하시겠습니까?
                <br />
                환불 처리 시 결제 금액 ₩{targetWelcomeLog?.price.toLocaleString()}이 환불됩니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={handleRefund} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                환불 처리
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Restore Alert Dialog */}
        <AlertDialog open={restoreAlertOpen} onOpenChange={setRestoreAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>웰컴록 복구</AlertDialogTitle>
              <AlertDialogDescription>
                <strong>{targetWelcomeLog?.name}</strong> 웰컴록을 복구하시겠습니까?
                <br />
                복구 시 삭제 상태가 해제되고 다시 사용할 수 있습니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={handleRestore}>
                복구
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Cancel Transfer Alert Dialog */}
        <AlertDialog open={cancelTransferAlertOpen} onOpenChange={setCancelTransferAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>권한 양도 취소</AlertDialogTitle>
              <AlertDialogDescription>
                <strong>{targetTransfer?.welcomeLogName}</strong> 웰컴록에 대한 권한 양도를 취소하시겠습니까?
                <br /><br />
                양도 취소 시 양수인 <strong>{targetTransfer?.transfereeName}</strong>({targetTransfer?.transfereeEmail})의 해당 웰컴록 권한이 회수되고, 원래 소유자에게 권한이 반환됩니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => {
                  if (targetTransfer) {
                    toast({
                      title: "권한 양도 취소 완료",
                      description: `${targetTransfer.welcomeLogName} 웰컴록의 권한 양도가 취소되었습니다.`,
                    });
                    setCancelTransferAlertOpen(false);
                    setTargetTransfer(null);
                  }
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                양도 취소
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Immediate Refund Alert Dialog (구독 후 방명록 0건인 경우) */}
        <AlertDialog open={immediateRefundAlertOpen} onOpenChange={setImmediateRefundAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>즉시 환불 처리</AlertDialogTitle>
              <AlertDialogDescription>
                이 회원은 구독 후 생성한 방명록이 없어 <strong>즉시 환불</strong>이 가능합니다.
                <br /><br />
                구독을 해지하고 결제 금액 ₩{subscriptionData.monthlyPrice.toLocaleString()}을 즉시 환불 처리하시겠습니까?
                <br /><br />
                <span className="text-green-600 font-medium">✓ 즉시 환불 대상: 구독 후 방명록 생성 내역이 없음</span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => {
                  toast({
                    title: "즉시 환불 처리 완료",
                    description: `₩${subscriptionData.monthlyPrice.toLocaleString()}이 즉시 환불 처리되었습니다.`,
                  });
                  setImmediateRefundAlertOpen(false);
                  setSubscriptionData(prev => ({ ...prev, status: "만료" }));
                }}
                className="bg-green-600 text-white hover:bg-green-700"
              >
                즉시 환불 처리
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </BOLayout>
  );
};

export default BOMemberList;
