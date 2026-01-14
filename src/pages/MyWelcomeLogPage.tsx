/**
 * MyWelcomeLogPage.tsx
 * 
 * 나의 웰컴록 목록 페이지
 * - 생성한 웰컴록 카드 목록 (상태 배지, 방문자 수, 남은 기간)
 * - 검색 및 필터링 (날짜, 상태)
 * - 웰컴록 삭제 (비밀번호 보호 시 인증 필요)
 * - 양도된 웰컴록 표시 (접근 제한)
 * - 새 웰컴록 생성 버튼
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore 데이터베이스 - welcomeLogs 컬렉션 조회
 *    - 현재 로그인한 사용자의 웰컴록 목록 조회
 *    - 쿼리: where("ownerId", "==", currentUser.uid)
 *    
 *    welcomeLogs 컬렉션 구조:
 *    {
 *      id: string,              // 문서 ID
 *      ownerId: string,         // 소유자 UID (Firebase Auth)
 *      eventName: string,       // 행사 이름
 *      startDate: Timestamp,    // 시작일
 *      endDate: Timestamp,      // 종료일
 *      status: "upcoming" | "ongoing" | "completed",
 *      visitorCount: number,    // 방문자 수
 *      planType: "free" | "standard" | "subscription",
 *      retentionDays: number | null,  // 데이터 보관 기간 (null = 무제한)
 *      hasPassword: boolean,    // 비밀번호 설정 여부
 *      password?: string,       // 비밀번호 (암호화)
 *      isTransferred: boolean,  // 양도 여부
 *      transferredTo?: string,  // 양도받은 사람 UID
 *      createdAt: Timestamp,
 *      updatedAt: Timestamp
 *    }
 * 
 * 2. 웰컴록 삭제
 *    - Firestore에서 해당 문서 삭제
 *    - 관련 서브컬렉션 (visitors, guestbook) 함께 삭제
 *    - Cloud Functions로 일괄 삭제 처리 권장
 * 
 * 3. 실시간 업데이트 (선택사항)
 *    - onSnapshot()으로 실시간 변경사항 반영
 *    - 방문자 수, 상태 변경 등 실시간 표시
 * 
 * 4. 스탠다드 플랜 삭제 시 환불 처리
 *    - Cloud Functions에서 결제 취소 API 호출
 *    - payments 컬렉션에 환불 기록 추가
 * ========================================
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FileX, Search, PlusCircle, ChevronDown, Calendar, Filter, Plus, Users, Trash2, Clock, Lock, Eye, EyeOff, Send, Undo2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { useToast } from "@/hooks/use-toast";
// [권한 양도 기능 주석 처리]
// import { useTransferMode } from "@/hooks/useTransferMode";

/**
 * 예시 데이터
 * 
 * ========================================
 * 📌 정렬 기준: 최신 등록순 (createdAt DESC)
 * ========================================
 * 
 * Firebase 연동 시:
 * - 쿼리: orderBy("createdAt", "desc")
 * - 실시간 정렬된 데이터를 받아오므로 클라이언트 정렬 불필요
 * 
 * 현재 목데이터는 배열 순서가 곧 최신 등록순임
 * ========================================
 */
const initialWelcomeLogs = [
  // [권한 양도 기능 주석 처리] 양도됨 2개
  // {
  //   id: "1",
  //   eventName: "2025 신년 워크숍",
  //   startDate: "2025-01-01",
  //   endDate: "2025-01-02",
  //   status: "upcoming" as const,
  //   daysUntil: 11,
  //   visitorCount: 0,
  //   retentionDays: 30,
  //   planType: "standard" as const,
  //   hasPassword: false,
  //   password: null,
  //   isTransferred: true,
  // },
  // {
  //   id: "2",
  //   eventName: "가을 페스티벌",
  //   startDate: "2024-11-15",
  //   endDate: "2024-11-17",
  //   status: "completed" as const,
  //   daysUntil: -36,
  //   visitorCount: 156,
  //   retentionDays: 7,
  //   planType: "standard" as const,
  //   hasPassword: false,
  //   password: null,
  //   isTransferred: true,
  // },
  // 스탠다드 플랜 2개 (진행중 / 양도됨)
  {
    id: "3",
    eventName: "2024 크리스마스 파티",
    startDate: "2024-12-21",
    endDate: "2024-12-21",
    status: "ongoing" as const,
    daysUntil: 0,
    visitorCount: 42,
    retentionDays: 15,
    planType: "standard" as const,
    hasPassword: false,
    password: null,
    isTransferred: false,
  },
  // [권한 양도 기능 주석 처리] 양도된 스탠다드 플랜
  // {
  //   id: "4",
  //   eventName: "팀 점심 모임",
  //   startDate: "2024-12-28",
  //   endDate: "2024-12-28",
  //   status: "upcoming" as const,
  //   daysUntil: 7,
  //   visitorCount: 0,
  //   retentionDays: 7,
  //   planType: "standard" as const,
  //   hasPassword: false,
  //   password: null,
  //   isTransferred: true,
  // },
  // [권한 양도 기능 주석 처리] 무료 플랜 2개 (양도됨)
  // {
  //   id: "5",
  //   eventName: "권한 양도된 이벤트 A",
  //   startDate: "2024-12-15",
  //   endDate: "2024-12-15",
  //   status: "completed" as const,
  //   daysUntil: -6,
  //   visitorCount: 89,
  //   retentionDays: 30,
  //   planType: "free" as const,
  //   hasPassword: false,
  //   password: null,
  //   isTransferred: true,
  // },
  // {
  //   id: "6",
  //   eventName: "권한 양도된 이벤트 B",
  //   startDate: "2024-12-10",
  //   endDate: "2024-12-10",
  //   status: "completed" as const,
  //   daysUntil: -11,
  //   visitorCount: 45,
  //   retentionDays: 30,
  //   planType: "free" as const,
  //   hasPassword: false,
  //   password: null,
  //   isTransferred: true,
  // },
  // 비밀번호 걸려있는 것 2개 (무료 플랜)
  {
    id: "7",
    eventName: "비밀번호 보호 이벤트 A",
    startDate: "2024-12-25",
    endDate: "2024-12-25",
    status: "upcoming" as const,
    daysUntil: 4,
    visitorCount: 0,
    retentionDays: null,
    planType: "free" as const,
    hasPassword: true,
    password: "1234",
    isTransferred: false,
  },
  {
    id: "8",
    eventName: "비밀번호 보호 이벤트 B",
    startDate: "2025-01-15",
    endDate: "2025-01-15",
    status: "upcoming" as const,
    daysUntil: 25,
    visitorCount: 0,
    retentionDays: 30,
    planType: "free" as const,
    hasPassword: true,
    password: "5678",
    isTransferred: false,
  },
  // 무료 플랜 (양도 안 됨, 비밀번호 없음)
  {
    id: "9",
    eventName: "무료 플랜 이벤트",
    startDate: "2024-12-30",
    endDate: "2024-12-30",
    status: "upcoming" as const,
    daysUntil: 9,
    visitorCount: 12,
    retentionDays: 7,
    planType: "free" as const,
    hasPassword: false,
    password: null,
    isTransferred: false,
  },
];

const getStatusBadge = (status: "upcoming" | "ongoing" | "completed", daysUntil: number) => {
  switch (status) {
    case "ongoing":
      return <Badge className="bg-green-500 hover:bg-green-500 text-white">진행중</Badge>;
    case "upcoming":
      return <Badge className="bg-primary hover:bg-primary text-primary-foreground">D-{daysUntil}</Badge>;
    case "completed":
      return <Badge className="bg-[#94A3B8] hover:bg-[#94A3B8] text-white">진행 완료</Badge>;
  }
};

const formatDateRange = (startDate: string, endDate: string) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  if (startDate === endDate) {
    return formatDate(startDate);
  }
  return `${formatDate(startDate)} ~ ${formatDate(endDate)}`;
};

const MyWelcomeLogPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  // [권한 양도 기능 주석 처리]
  // const { transferredWelcomeLogs, receivedWelcomeLogs, cancelTransfer, getPendingTransferForWelcomeLog, addTransfer, addTransferredWelcomeLog, resetTransferToPending, pendingTransfers } = useTransferMode();
  const transferredWelcomeLogs: string[] = [];
  const receivedWelcomeLogs: string[] = [];
  const cancelTransfer = (_welcomeLogId: string) => {};
  const getPendingTransferForWelcomeLog = (_welcomeLogId: string) => null as any;
  
  const [searchQuery, setSearchQuery] = useState("");
  const [welcomeLogs, setWelcomeLogs] = useState(initialWelcomeLogs);
  const [hideTransferred, setHideTransferred] = useState(false);

  // [권한 양도 기능 주석 처리] 테스트용 양도 데이터 초기화
  // useEffect(() => {
  //   const existingTransfer1 = pendingTransfers.find(t => t.welcomeLogId === "1");
  //   const existingTransfer4 = pendingTransfers.find(t => t.welcomeLogId === "4");
  //   
  //   if (!existingTransfer1) {
  //     addTransfer({
  //       welcomeLogId: "1",
  //       welcomeLogName: "2025 신년 워크숍",
  //       fromUserName: "홍길동",
  //       fromUserEmail: "user@example.com",
  //       toUserEmail: "recipient1@example.com",
  //       isNonMember: false,
  //     });
  //     addTransferredWelcomeLog("1");
  //   } else if (existingTransfer1.status !== "pending") {
  //     resetTransferToPending("1");
  //   }
  //   
  //   if (!existingTransfer4) {
  //     addTransfer({
  //       welcomeLogId: "4",
  //       welcomeLogName: "팀 점심 모임",
  //       fromUserName: "홍길동",
  //       fromUserEmail: "user@example.com",
  //       toUserEmail: "recipient2@example.com",
  //       isNonMember: true,
  //       tempPassword: "ABC123",
  //     });
  //     addTransferredWelcomeLog("4");
  //   } else if (existingTransfer4.status !== "pending") {
  //     resetTransferToPending("4");
  //   }
  // }, []);
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  
  // 비밀번호 입력 모달 상태
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [targetLogId, setTargetLogId] = useState<string | null>(null);
  const [passwordPurpose, setPasswordPurpose] = useState<"access" | "delete">("access");

  // [권한 양도 기능 주석 처리] 양도 취소 다이얼로그 상태
  // const [cancelTransferDialogOpen, setCancelTransferDialogOpen] = useState(false);
  // const [cancelTransferLogId, setCancelTransferLogId] = useState<string | null>(null);
  const [cancelTransferDialogOpen, setCancelTransferDialogOpen] = useState(false);
  const [cancelTransferLogId, setCancelTransferLogId] = useState<string | null>(null);

  // [권한 양도 기능 주석 처리] 특정 웰컴록이 양도됨 (원래 소유자 입장)
  const isTransferred = (logId: string) => {
    const log = welcomeLogs.find(l => l.id === logId);
    return log?.isTransferred || transferredWelcomeLogs.includes(logId);
  };

  // [권한 양도 기능 주석 처리] 특정 웰컴록의 양도가 대기 중인지 확인
  const isPendingTransfer = (_logId: string) => {
    // return !!getPendingTransferForWelcomeLog(logId);
    return false;
  };
  
  // [권한 양도 기능 주석 처리] 특정 웰컴록이 양도받음
  const isReceived = (logId: string) => receivedWelcomeLogs.includes(logId);

  const filteredLogs = welcomeLogs.filter(log => {
    const matchesSearch = log.eventName.toLowerCase().includes(searchQuery.toLowerCase());
    const transferred = isTransferred(log.id);
    const pendingTransfer = isPendingTransfer(log.id);
    
    // 양도된 웰컴록 숨기기 필터 적용 (단, 양도 대기중인 것은 제외)
    if (hideTransferred && transferred && !pendingTransfer) {
      return false;
    }
    
    return matchesSearch;
  });

  const handleCardClick = (log: typeof initialWelcomeLogs[0]) => {
    // 양도된 웰컴록은 클릭 불가
    if (isTransferred(log.id)) {
      toast({
        title: "접근 불가",
        description: "권한이 양도된 웰컴록입니다.",
        variant: "destructive",
      });
      return;
    }
    
    if (log.hasPassword && log.password) {
      setTargetLogId(log.id);
      setPasswordPurpose("access");
      setPasswordDialogOpen(true);
    } else {
      navigate(`/my-welcomelog/${log.id}`);
    }
  };

  const handlePasswordSubmit = () => {
    // 임시: 비밀번호 검증 없이 바로 진입
    setPasswordDialogOpen(false);
    setPasswordInput("");
    setShowPassword(false);
    
    if (passwordPurpose === "access") {
      navigate(`/my-welcomelog/${targetLogId}`);
    } else if (passwordPurpose === "delete") {
      setSelectedLogId(targetLogId);
      setDeleteDialogOpen(true);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, logId: string) => {
    e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
    const targetLog = welcomeLogs.find(log => log.id === logId);
    
    if (targetLog?.hasPassword && targetLog.password) {
      // 비밀번호가 설정된 경우 비밀번호 확인 먼저
      setTargetLogId(logId);
      setPasswordPurpose("delete");
      setPasswordDialogOpen(true);
    } else {
      // 비밀번호가 없는 경우 바로 삭제 확인
      setSelectedLogId(logId);
      setDeleteDialogOpen(true);
    }
  };

  const handleConfirmDelete = () => {
    /**
     * ========================================
     * 💳 PG 환불 연동 (웰컴록 삭제 시)
     * ========================================
     * 
     * 1. 환불 조건 확인:
     *    - 스탠다드 플랜 + 행사 시작 전(status === "upcoming")인 경우만 환불
     *    - 무료 플랜은 환불 없이 삭제
     *    - 행사 중/완료된 경우 환불 불가
     * 
     * 2. Cloud Functions /api/payments/refund 호출:
     *    {
     *      paymentId: string,         // 원 결제 ID
     *      welcomeLogId: string,      // 삭제할 웰컴록 ID
     *      refundAmount: number,      // 환불 금액 (전액)
     *      reason: "사용자 요청에 의한 삭제"
     *    }
     * 
     * 3. PG사 환불 API 호출:
     *    - 토스페이먼츠: POST /payments/{paymentKey}/cancel
     *    - 아임포트: POST /payments/cancel
     * 
     * 4. 환불 완료 후:
     *    - payments 컬렉션에 환불 기록 추가
     *    - welcomeLogs 문서 삭제
     *    - 관련 서브컬렉션(visitors, guestbook) 삭제
     * 
     * 5. 환불 실패 시:
     *    - 에러 메시지 표시
     *    - 삭제 취소
     * ========================================
     */
    if (selectedLogId) {
      setWelcomeLogs(prev => prev.filter(log => log.id !== selectedLogId));
    }
    setDeleteDialogOpen(false);
    setSelectedLogId(null);
  };

  const handleCancelTransferClick = (e: React.MouseEvent, logId: string) => {
    e.stopPropagation();
    setCancelTransferLogId(logId);
    setCancelTransferDialogOpen(true);
  };

  const handleConfirmCancelTransfer = () => {
    if (cancelTransferLogId) {
      cancelTransfer(cancelTransferLogId);
      // 로컬 상태에서도 양도 상태 업데이트
      setWelcomeLogs(prev => prev.map(log => 
        log.id === cancelTransferLogId ? { ...log, isTransferred: false } : log
      ));
      toast({
        title: "양도 취소 완료",
        description: "권한 양도가 취소되었습니다.",
      });
    }
    setCancelTransferDialogOpen(false);
    setCancelTransferLogId(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader currentPage="my-welcomelog" />
      
      <main className="flex-1 container py-8">
        {/* 페이지 타이틀 */}
        <h1 className="text-2xl font-bold text-center mb-8">나의 웰컴록</h1>

        {/* 필터 및 검색 영역 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors">
              <Calendar className="h-4 w-4" />
              <span>전체</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            <button className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors">
              <Filter className="h-4 w-4" />
              <span>전체</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            {/* [권한 양도 기능 주석 처리] 양도된 웰컴록 숨기기 토글 */}
            {/* <div className="flex items-center gap-2">
              <Switch
                id="hide-transferred"
                checked={hideTransferred}
                onCheckedChange={setHideTransferred}
              />
              <Label htmlFor="hide-transferred" className="text-sm text-muted-foreground cursor-pointer">
                양도된 웰컴록 숨기기
              </Label>
            </div> */}
          </div>
          <div className="relative w-full sm:w-64">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="검색"
              className="h-10 pr-10 rounded-md border-border bg-background"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        {/* 총 건수 */}
        <p className="text-sm text-muted-foreground mb-6">총 {filteredLogs.length}건</p>

        {/* 웰컴록 목록 또는 빈 상태 */}
        {welcomeLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border rounded-lg">
            <div className="w-20 h-20 mb-4 flex items-center justify-center text-muted-foreground">
              <FileX className="w-16 h-16" />
            </div>
            <p className="text-center text-muted-foreground mb-2">
              생성하신 웰컴록이 없어요.
            </p>
            <p className="text-center text-muted-foreground text-sm mb-6">
              특별한 날 특별한 웰컴록을 만들어보세요.
            </p>
            <Button 
              className="rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => navigate("/create-welcomelog")}
            >
              웰컴록 생성하기
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 웰컴록 카드들 */}
            {filteredLogs.map((log) => {
              const transferred = isTransferred(log.id);
              const pendingTransfer = isPendingTransfer(log.id);
              
              return (
                <div 
                  key={log.id}
                  className={`relative border border-border rounded-lg p-5 bg-card transition-shadow ${
                    transferred 
                      ? "opacity-60 cursor-not-allowed" 
                      : "hover:shadow-md cursor-pointer"
                  }`}
                  onClick={() => handleCardClick(log)}
                >
                  {/* 우측 상단 아이콘들 */}
                  <div className="absolute top-3 right-3 flex items-center gap-1">
                    {/* 양도됨 표시 */}
                    {transferred && (
                      <div className="p-1.5 text-muted-foreground">
                        <Send className="w-4 h-4" />
                      </div>
                    )}
                    {/* 자물쇠 아이콘 */}
                    {!transferred && log.hasPassword && (
                      <div className="p-1.5 text-primary">
                        <Lock className="w-4 h-4" />
                      </div>
                    )}
                    {/* 삭제 버튼 - 양도된 경우 미노출 */}
                    {!transferred && (
                      <button
                        onClick={(e) => handleDeleteClick(e, log.id)}
                        className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                        aria-label="삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* 상태 배지 - 양도 대기중/양도됨 표시 */}
                  <div className="flex items-start justify-between mb-3 pr-16">
                    {transferred ? (
                      pendingTransfer ? (
                        <Badge className="bg-amber-500 hover:bg-amber-500 text-white">양도 대기중</Badge>
                      ) : (
                        <Badge className="bg-muted hover:bg-muted text-muted-foreground">양도됨</Badge>
                      )
                    ) : (
                      getStatusBadge(log.status, log.daysUntil)
                    )}
                  </div>
                  
                  <h3 className="font-semibold text-foreground text-lg mb-2">
                    {log.eventName}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {formatDateRange(log.startDate, log.endDate)}
                  </p>
                  
                  {/* 양도된 경우 인원수, 남은 일수 미노출 */}
                  {!transferred && (
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{log.visitorCount}명</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {log.retentionDays === null ? "무제한" : `${log.retentionDays}일 남음`}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* 양도 취소 버튼 - 양도 대기 중인 경우에만 표시 */}
                  {transferred && pendingTransfer && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2 text-muted-foreground hover:text-foreground"
                        onClick={(e) => handleCancelTransferClick(e, log.id)}
                      >
                        <Undo2 className="w-4 h-4" />
                        양도 취소
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* 웰컴록 추가 버튼 */}
            <div 
              className="border border-dashed border-border rounded-lg p-5 bg-card hover:bg-secondary/30 transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[140px]"
              onClick={() => navigate("/create-welcomelog")}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                <Plus className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm text-muted-foreground">웰컴록 생성하기</p>
            </div>
          </div>
        )}
      </main>

      <Footer />

      {/* 삭제 확인 다이얼로그 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>웰컴록 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const selectedLog = welcomeLogs.find(log => log.id === selectedLogId);
                if (selectedLog?.planType === "standard" && (selectedLog.status as string) === "upcoming") {
                  return "정말 삭제 하시겠습니까? 행사 시작 전이므로 결제하신 5,900원이 자동 환불 처리됩니다.";
                }
                return "정말 삭제 하시겠습니까?";
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 비밀번호 입력 다이얼로그 */}
      <Dialog 
        open={passwordDialogOpen} 
        onOpenChange={(open) => {
          setPasswordDialogOpen(open);
          if (!open) {
            setPasswordInput("");
            setShowPassword(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              비밀번호 입력
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              이 웰컴록은 비밀번호로 보호되어 있습니다.
            </p>
            <div className="space-y-2">
              <Label>비밀번호 (4자리 숫자)</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={passwordInput}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                    setPasswordInput(value);
                  }}
                  placeholder="비밀번호를 입력하세요"
                  maxLength={4}
                  className="pr-10"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && passwordInput.length === 4) {
                      handlePasswordSubmit();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPasswordDialogOpen(false);
                setPasswordInput("");
                setShowPassword(false);
              }}
            >
              취소
            </Button>
            <Button
              disabled={passwordInput.length !== 4}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={handlePasswordSubmit}
            >
              확인
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 양도 취소 확인 다이얼로그 */}
      <AlertDialog open={cancelTransferDialogOpen} onOpenChange={setCancelTransferDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>권한 양도 취소</AlertDialogTitle>
            <AlertDialogDescription>
              {(() => {
                const transfer = cancelTransferLogId ? getPendingTransferForWelcomeLog(cancelTransferLogId) : null;
                if (transfer) {
                  return `${transfer.toUserEmail}님에게 요청한 권한 양도를 취소하시겠습니까? 취소 후 해당 웰컴록에 다시 접근할 수 있습니다.`;
                }
                return "권한 양도를 취소하시겠습니까?";
              })()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>돌아가기</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirmCancelTransfer}
            >
              양도 취소
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default MyWelcomeLogPage;
