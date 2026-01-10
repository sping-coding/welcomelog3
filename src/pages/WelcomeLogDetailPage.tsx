/**
 * WelcomeLogDetailPage.tsx
 * 
 * 웰컴록 상세 페이지
 * - 방문자 데이터 목록 (검색, 필터, 수정, 삭제, 수동 추가)
 * - 통계 (일별/시간대별 방문자 차트, 관계 분포)
 * - 행사 정보 수정 (이름, 일정 추가)
 * - QR 코드 보기/수정, 커스텀 수정
 * - 보안 설정 (비밀번호 설정/변경)
 * - 권한 양도 (회원/비회원)
 * - 무료 플랜 제한 (엑셀 다운로드 시 광고 시청)
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - welcomeLogs/{welcomeLogId} 문서 조회
 *    {
 *      id: string,
 *      eventName: string,
 *      eventDates: Timestamp[],    // 행사 일정 배열
 *      status: "진행중" | "진행 준비중" | "진행 완료",
 *      totalVisitors: number,
 *      todayVisitors: number,
 *      retentionPeriod: string,
 *      planType: "standard" | "free" | "subscription",
 *      password?: string,          // 암호화된 비밀번호
 *      securityEnabled: boolean,
 *      ownerId: string,
 *      createdAt: Timestamp,
 *      updatedAt: Timestamp
 *    }
 * 
 * 2. Firestore - welcomeLogs/{welcomeLogId}/visitors 서브컬렉션
 *    {
 *      id: string,
 *      name: string,               // 방문자 이름
 *      message: string,            // 방명록 메시지
 *      relationship: string,       // 관계 (친구, 가족, 직장동료 등)
 *      visitTime: Timestamp,       // 방문 시간
 *      isEdited: boolean,          // 수정 여부
 *      isManuallyAdded: boolean,   // 수동 추가 여부
 *      customFields?: {            // 커스텀 컬럼 데이터
 *        [columnId: string]: string
 *      }
 *    }
 * 
 * 3. 방문자 CRUD 작업
 *    - 조회: getDocs(collection(db, "welcomeLogs", id, "visitors"))
 *    - 추가: addDoc(collection(db, "welcomeLogs", id, "visitors"), data)
 *    - 수정: updateDoc(doc(db, "welcomeLogs", id, "visitors", visitorId), data)
 *    - 삭제: deleteDoc(doc(db, "welcomeLogs", id, "visitors", visitorId))
 * 
 * 4. 통계 데이터 (Firestore 또는 Cloud Functions로 집계)
 *    - welcomeLogs/{id}/stats/daily: 일별 방문자 통계
 *    - welcomeLogs/{id}/stats/hourly: 시간대별 방문자 통계
 *    - welcomeLogs/{id}/stats/relationships: 관계 분포 통계
 * 
 * 5. 권한 양도 - transfers 컬렉션에 문서 생성
 *    {
 *      welcomeLogId: string,
 *      welcomeLogName: string,
 *      fromUserId: string,
 *      fromUserName: string,
 *      toUserEmail: string,
 *      isNonMember: boolean,
 *      tempPassword?: string,      // 비회원용 임시 비밀번호
 *      status: "pending",
 *      createdAt: Timestamp
 *    }
 * 
 * 6. 행사 일정 추가 시 결제 처리
 *    - Cloud Functions 호출하여 추가 결제 진행
 *    - payments 컬렉션에 결제 기록 추가
 * 
 * 7. 엑셀 다운로드
 *    - Cloud Functions에서 데이터 취합 후 Excel 파일 생성
 *    - Firebase Storage에 임시 저장 후 다운로드 URL 반환
 * ========================================
 */

import { useState, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { format, addDays, isBefore, isAfter, startOfDay } from "date-fns";
import { ko } from "date-fns/locale";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import QRDetailModal from "@/components/QRDetailModal";
import CustomizeModal from "@/components/CustomizeModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useTransferMode } from "@/hooks/useTransferMode";
import {
  ArrowLeft,
  Download,
  Edit,
  QrCode,
  Trash2,
  Users,
  TrendingUp,
  Clock,
  MessageSquare,
  RefreshCw,
  Plus,
  Search,
  Filter,
  Calendar,
  Minus,
  Columns,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  Send,
  Crown,
  PlayCircle,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

// Sample data
const getWelcomeLogData = (id: string | undefined) => {
  // 무료 플랜 웰컴록 (id: 9)
  if (id === "9") {
    return {
      id: "9",
      eventName: "무료 플랜 이벤트",
      eventDate: "2024-12-30",
      createdAt: "2024-12-15",
      status: "진행 준비중" as "진행중" | "진행 준비중" | "진행 완료",
      dDay: 9,
      totalVisitors: 12,
      todayVisitors: 0,
      retentionPeriod: "7일",
      planType: "free" as "standard" | "free" | "subscription",
    };
  }
  
  // 기본 스탠다드 플랜
  return {
    id: "1",
    eventName: "결혼식 방명록",
    eventDate: "2025-01-15",
    createdAt: "2024-12-01",
    status: "진행중" as "진행중" | "진행 준비중" | "진행 완료",
    dDay: 327,
    totalVisitors: 156,
    todayVisitors: 23,
    retentionPeriod: "무제한",
    planType: "standard" as "standard" | "free" | "subscription",
  };
};

const sampleVisitors = [
  {
    id: 1,
    name: "김철수",
    message: "결혼 축하드립니다! 행복하세요 💕",
    relationship: "친구",
    visitTime: "2025-01-15 14:32:15",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 2,
    name: "이영희",
    message: "두 분의 앞날을 축복합니다.",
    relationship: "직장동료",
    visitTime: "2025-01-15 14:28:42",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 3,
    name: "박민수",
    message: "항상 행복하세요!",
    relationship: "가족",
    visitTime: "2025-01-15 14:25:33",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 4,
    name: "정수진",
    message: "결혼 진심으로 축하해요~",
    relationship: "친구",
    visitTime: "2025-01-15 14:20:18",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 5,
    name: "최지훈",
    message: "행복한 가정 꾸리세요!",
    relationship: "지인",
    visitTime: "2025-01-15 14:15:55",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 6,
    name: "홍길동",
    message: "축하합니다!",
    relationship: "친구",
    visitTime: "2025-01-15 14:10:22",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 7,
    name: "김영수",
    message: "두 분의 행복을 빕니다.",
    relationship: "가족",
    visitTime: "2025-01-15 14:05:11",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 8,
    name: "이민정",
    message: "사랑하는 두 분 축하해요!",
    relationship: "지인",
    visitTime: "2025-01-15 14:00:33",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 9,
    name: "박지영",
    message: "항상 함께하세요!",
    relationship: "친구",
    visitTime: "2025-01-15 13:55:44",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 10,
    name: "최현우",
    message: "결혼 축하드립니다!",
    relationship: "직장동료",
    visitTime: "2025-01-15 13:50:22",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 11,
    name: "정민호",
    message: "영원한 사랑을 빕니다!",
    relationship: "친구",
    visitTime: "2025-01-15 13:45:11",
    isEdited: false,
    isManuallyAdded: false,
  },
  {
    id: 12,
    name: "김수진",
    message: "행복하세요!",
    relationship: "가족",
    visitTime: "2025-01-15 13:40:55",
    isEdited: false,
    isManuallyAdded: false,
  },
];

const dailyVisitorData = [
  { date: "01/10", visitors: 5 },
  { date: "01/11", visitors: 18 },
  { date: "01/12", visitors: 25 },
  { date: "01/13", visitors: 32 },
  { date: "01/14", visitors: 45 },
  { date: "01/15", visitors: 62 },
];

const relationshipData = [
  { name: "친구", value: 29, color: "#1b7f8d" },
  { name: "가족", value: 22, color: "#f4ebd0" },
  { name: "지인", value: 31, color: "#94a3b8" },
  { name: "직장동료", value: 18, color: "#64748b" },
];

const hourlyData = [
  { hour: "10시", visitors: 5 },
  { hour: "11시", visitors: 12 },
  { hour: "12시", visitors: 18 },
  { hour: "13시", visitors: 32 },
  { hour: "14시", visitors: 38 },
  { hour: "15시", visitors: 22 },
  { hour: "16시", visitors: 8 },
];

interface CustomColumn {
  id: string;
  name: string;
}

const WelcomeLogDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const { addTransfer, addTransferredWelcomeLog, receivedWelcomeLogs } = useTransferMode();
  
  // id에 따른 웰컴록 데이터 가져오기
  const welcomeLog = getWelcomeLogData(id);
  
  // 양도받은 웰컴록인지 확인
  const isReceivedWelcomeLog = id ? receivedWelcomeLogs.includes(id) : false;
  
  const [activeTab, setActiveTab] = useState("visitors");
  const [searchQuery, setSearchQuery] = useState("");
  const [relationshipFilter, setRelationshipFilter] = useState("전체");
  const [visitors, setVisitors] = useState(sampleVisitors);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddColumnModalOpen, setIsAddColumnModalOpen] = useState(false);
  const [isAddDateModalOpen, setIsAddDateModalOpen] = useState(false);
  const [selectedVisitor, setSelectedVisitor] = useState<typeof sampleVisitors[0] | null>(null);
  const [editForm, setEditForm] = useState({ name: "", relationship: "", message: "" });
  const [eventName, setEventName] = useState(welcomeLog.eventName);
  const [customColumns, setCustomColumns] = useState<CustomColumn[]>([]);
  const [newColumnName, setNewColumnName] = useState("");
  
  // 행사 일정 관련 상태
  const [eventDays, setEventDays] = useState(1);
  const [selectedDates, setSelectedDates] = useState<Date[]>([new Date("2025-01-15")]);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isCustomizeModalOpen, setIsCustomizeModalOpen] = useState(false);
  
  // 보안 설정 관련 상태
  const [securityEnabled, setSecurityEnabled] = useState(false);
  const [savedPassword, setSavedPassword] = useState<string | null>(null);
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [oldPasswordInput, setOldPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  
  // 삭제 비밀번호 확인 상태
  const [isDeletePasswordDialogOpen, setIsDeletePasswordDialogOpen] = useState(false);
  const [deletePasswordInput, setDeletePasswordInput] = useState("");
  const [showDeletePassword, setShowDeletePassword] = useState(false);

  // 권한 양도 관련 상태
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferTab, setTransferTab] = useState<"member" | "nonmember">("member");
  const [transferMemberEmail, setTransferMemberEmail] = useState("");
  const [transferNonMemberEmail, setTransferNonMemberEmail] = useState("");
  const [transferNonMemberPassword, setTransferNonMemberPassword] = useState("");
  const [transferNonMemberPasswordConfirm, setTransferNonMemberPasswordConfirm] = useState("");
  const [showTransferPassword, setShowTransferPassword] = useState(false);
  const [showTransferPasswordConfirm, setShowTransferPasswordConfirm] = useState(false);
  const [isTransferConfirmOpen, setIsTransferConfirmOpen] = useState(false);
  const [isTransferSuccessOpen, setIsTransferSuccessOpen] = useState(false);
  const [isUnregisteredMemberAlertOpen, setIsUnregisteredMemberAlertOpen] = useState(false);

  // 무료 플랜 제한 Alert 상태
  const [isFreePlanAlertOpen, setIsFreePlanAlertOpen] = useState(false);
  const [freePlanAlertMessage, setFreePlanAlertMessage] = useState("");
  const [isAdWatchAlertOpen, setIsAdWatchAlertOpen] = useState(false);
  const [hasDownloadedExcel, setHasDownloadedExcel] = useState(false);

  // Mock 등록된 회원 이메일 목록 (실제로는 백엔드에서 확인)
  const registeredMembers = ["user@example.com", "member@welcomelog.com", "test@test.com"];
  
  // 무료 플랜인지 확인
  const isFreePlan = welcomeLog.planType === "free";

  const MAX_EVENT_DAYS = 30;
  const MAX_CUSTOM_COLUMNS = 2;
  const basePrice = 5900;
  const additionalDayPrice = 1900;

  // 오늘부터 90일 이내만 선택 가능
  const today = startOfDay(new Date());
  const maxDate = addDays(today, 90);

  const disabledDays = (date: Date) => {
    const d = startOfDay(date);
    return isBefore(d, today) || isAfter(d, maxDate);
  };

  const sortedDates = useMemo(() => {
    return [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
  }, [selectedDates]);

  const additionalPrice = (eventDays - 1) * additionalDayPrice;

  const filteredVisitors = visitors.filter((visitor) => {
    const matchesSearch =
      visitor.name.includes(searchQuery) || visitor.message.includes(searchQuery);
    const matchesRelationship =
      relationshipFilter === "전체" || visitor.relationship === relationshipFilter;
    return matchesSearch && matchesRelationship;
  });

  const handleEditClick = (visitor: typeof sampleVisitors[0]) => {
    setSelectedVisitor(visitor);
    setEditForm({
      name: visitor.name,
      relationship: visitor.relationship,
      message: visitor.message,
    });
    setIsEditModalOpen(true);
  };

  const handleEditSave = () => {
    if (selectedVisitor) {
      // 실제 데이터가 변경되었는지 확인
      const hasChanged = 
        editForm.name !== selectedVisitor.name ||
        editForm.relationship !== selectedVisitor.relationship ||
        editForm.message !== selectedVisitor.message;
      
      setVisitors(
        visitors.map((v) =>
          v.id === selectedVisitor.id
            ? { ...v, ...editForm, isEdited: hasChanged ? true : v.isEdited }
            : v
        )
      );
    }
    setIsEditModalOpen(false);
    setSelectedVisitor(null);
  };

  const handleAddVisitor = () => {
    const newVisitor = {
      id: visitors.length + 1,
      name: editForm.name,
      message: editForm.message,
      relationship: editForm.relationship,
      visitTime: new Date().toISOString().replace("T", " ").slice(0, 19),
      isEdited: false,
      isManuallyAdded: true,
    };
    setVisitors([newVisitor, ...visitors]);
    setIsAddModalOpen(false);
    setEditForm({ name: "", relationship: "", message: "" });
  };

  const handleAddColumn = () => {
    if (customColumns.length >= MAX_CUSTOM_COLUMNS) {
      toast({
        title: "컬럼 추가 제한",
        description: `컬럼은 최대 ${MAX_CUSTOM_COLUMNS}개까지만 추가할 수 있습니다.`,
        variant: "destructive",
      });
      return;
    }
    if (newColumnName.trim()) {
      setCustomColumns([...customColumns, { id: Date.now().toString(), name: newColumnName.trim() }]);
      setNewColumnName("");
      setIsAddColumnModalOpen(false);
    }
  };

  const handleIncreaseDays = () => {
    if (eventDays >= MAX_EVENT_DAYS) {
      toast({
        title: "행사 기간 제한",
        description: `행사 기간은 최대 ${MAX_EVENT_DAYS}일까지 설정할 수 있습니다.`,
        variant: "destructive",
      });
      return;
    }
    setEventDays((prev) => prev + 1);
  };

  const handleDecreaseDays = () => {
    if (eventDays > selectedDates.length) {
      setEventDays((prev) => prev - 1);
    }
  };

  const handleMultiDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    const dateTime = startOfDay(date).getTime();
    const isAlreadySelected = selectedDates.some(
      (d) => startOfDay(d).getTime() === dateTime
    );

    if (isAlreadySelected) {
      if (selectedDates.length > 1) {
        setSelectedDates((prev) =>
          prev.filter((d) => startOfDay(d).getTime() !== dateTime)
        );
      }
    } else {
      if (selectedDates.length < eventDays) {
        setSelectedDates((prev) => [...prev, date]);
      }
    }
  };

  const isDateSelected = (date: Date) => {
    return selectedDates.some(
      (d) => startOfDay(d).getTime() === startOfDay(date).getTime()
    );
  };

  const handleSaveSchedule = () => {
    if (selectedDates.length === eventDays) {
      setIsAddDateModalOpen(false);
      toast({
        title: "일정 저장 완료",
        description: "행사 일정이 저장되었습니다.",
      });
    }
  };

  const handleDeleteClick = () => {
    if (savedPassword) {
      // 비밀번호가 설정된 경우 비밀번호 확인 먼저
      setIsDeletePasswordDialogOpen(true);
    } else {
      // 비밀번호가 없는 경우 바로 삭제 확인
      setIsDeleteDialogOpen(true);
    }
  };

  const handleDeletePasswordSubmit = () => {
    if (deletePasswordInput === savedPassword) {
      setIsDeletePasswordDialogOpen(false);
      setDeletePasswordInput("");
      setShowDeletePassword(false);
      setIsDeleteDialogOpen(true);
    } else {
      toast({
        title: "오류",
        description: "비밀번호가 일치하지 않습니다.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteWelcomeLog = () => {
    /**
     * ========================================
     * 💳 PG 환불 연동 (웰컴록 상세페이지 삭제)
     * ========================================
     * 
     * 1. 환불 조건 확인:
     *    - 스탠다드 플랜 + 행사 시작 전(status === "진행 준비중")인 경우만 환불
     *    - 무료 플랜은 환불 없이 삭제
     *    - 진행 중/완료된 경우 환불 불가
     * 
     * 2. Cloud Functions /api/payments/refund 호출:
     *    {
     *      paymentId: string,         // 원 결제 ID
     *      welcomeLogId: id,          // 현재 웰컴록 ID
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
     *    - /my-welcomelog로 리다이렉트
     * 
     * 5. 환불 실패 시:
     *    - 에러 메시지 표시
     *    - 삭제 취소
     * ========================================
     */
    navigate("/my-welcomelog");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "진행중":
        return <Badge className="bg-green-500 text-white hover:bg-green-600">진행중</Badge>;
      case "진행 준비중":
        return <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">진행 준비중</Badge>;
      case "진행 완료":
        return <Badge className="bg-gray-500 text-white hover:bg-gray-600">진행 완료</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader currentPage="my-welcomelog" />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        {/* 무료 플랜 업그레이드 배너 */}
        {isFreePlan && (
          <div className="mb-6 p-4 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Crown className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium text-foreground">스탠다드 플랜으로 업그레이드</p>
                <p className="text-sm text-muted-foreground">통계, 컬럼 추가, 일정 관리 등 모든 기능을 사용해보세요</p>
              </div>
            </div>
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => navigate("/payment-confirm?plan=standard&upgrade=true")}
            >
              <Crown className="w-4 h-4 mr-2" />
              업그레이드
            </Button>
          </div>
        )}

        {/* Header Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate("/my-welcomelog")}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            대시보드로 돌아가기
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            {/* 엑셀 다운로드 - 무료는 광고 시청 후 1회만 */}
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => {
                if (isFreePlan) {
                  if (hasDownloadedExcel) {
                    toast({
                      title: "다운로드 제한",
                      description: "무료 플랜은 엑셀 다운로드가 1회만 가능합니다.",
                      variant: "destructive",
                    });
                  } else {
                    setIsAdWatchAlertOpen(true);
                  }
                } else {
                  // 스탠다드/구독은 바로 다운로드
                  toast({
                    title: "다운로드 시작",
                    description: "엑셀 파일이 다운로드됩니다.",
                  });
                }
              }}
            >
              <Download className="w-4 h-4 mr-2" />
              엑셀 다운로드
              {isFreePlan && (
                <Badge variant="outline" className="ml-2 text-xs bg-yellow-50 text-yellow-700 border-yellow-300">
                  {hasDownloadedExcel ? "완료" : "광고"}
                </Badge>
              )}
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsCustomizeModalOpen(true)}
            >
              <Edit className="w-4 h-4 mr-2" />
              커스텀 수정
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsQRModalOpen(true)}>
              <QrCode className="w-4 h-4 mr-2" />
              QR 상세보기
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteClick}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              삭제
            </Button>
          </div>
        </div>

        {/* Event Info Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <QrCode className="w-6 h-6 text-primary" />
                </div>
                <div>
<div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold">{welcomeLog.eventName}</h1>
                    {getStatusBadge(welcomeLog.status)}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <Badge 
                      variant="outline" 
                      className={cn(
                        "mr-1",
                        welcomeLog.planType === "free" && "bg-gray-100 text-gray-700 border-gray-300",
                        welcomeLog.planType === "standard" && "bg-blue-100 text-blue-700 border-blue-300",
                        welcomeLog.planType === "subscription" && "bg-purple-100 text-purple-700 border-purple-300"
                      )}
                    >
                      {welcomeLog.planType === "free" && "무료 플랜"}
                      {welcomeLog.planType === "standard" && "스탠다드 플랜"}
                      {welcomeLog.planType === "subscription" && "구독 요금제"}
                    </Badge>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      행사 시작일: {welcomeLog.eventDate}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      생성일: {welcomeLog.createdAt}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">D+{welcomeLog.dDay}</div>
                  <div className="text-xs text-muted-foreground">행사까지</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{welcomeLog.totalVisitors}</div>
                  <div className="text-xs text-muted-foreground">총 방문자</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">+{welcomeLog.todayVisitors}</div>
                  <div className="text-xs text-muted-foreground">오늘 방문</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="visitors" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              방문자 데이터
            </TabsTrigger>
            <TabsTrigger value="statistics" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              통계
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Edit className="w-4 h-4" />
              설정
            </TabsTrigger>
          </TabsList>

          {/* Visitor Data Tab */}
          <TabsContent value="visitors">
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">방문자 데이터</CardTitle>
                    <Badge variant="secondary">{visitors.length}명</Badge>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        if (isFreePlan) {
                          setFreePlanAlertMessage("컬럼 추가 기능은 스탠다드 플랜만 사용 가능합니다.");
                          setIsFreePlanAlertOpen(true);
                          return;
                        }
                        if (customColumns.length >= MAX_CUSTOM_COLUMNS) {
                          toast({
                            title: "컬럼 추가 제한",
                            description: `컬럼은 최대 ${MAX_CUSTOM_COLUMNS}개까지만 추가할 수 있습니다.`,
                            variant: "destructive",
                          });
                          return;
                        }
                        setIsAddColumnModalOpen(true);
                      }}
                    >
                      <Columns className="w-4 h-4 mr-2" />
                      컬럼 추가하기 ({customColumns.length}/{MAX_CUSTOM_COLUMNS})
                    </Button>
                    <Button
                      size="sm"
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => {
                        setEditForm({ name: "", relationship: "친구", message: "" });
                        setIsAddModalOpen(true);
                      }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      수동 추가
                    </Button>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="이름 또는 메시지 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 w-48"
                      />
                    </div>
                    <Select value={relationshipFilter} onValueChange={setRelationshipFilter}>
                      <SelectTrigger className="w-24">
                        <Filter className="w-4 h-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="전체">전체</SelectItem>
                        <SelectItem value="친구">친구</SelectItem>
                        <SelectItem value="가족">가족</SelectItem>
                        <SelectItem value="지인">지인</SelectItem>
                        <SelectItem value="직장동료">직장동료</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[500px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">#</TableHead>
                        <TableHead>이름</TableHead>
                        <TableHead>축하 메시지</TableHead>
                        <TableHead className="w-24">관계</TableHead>
                        {customColumns.map((col) => (
                          <TableHead key={col.id} className="w-28">{col.name}</TableHead>
                        ))}
                        <TableHead className="w-36">방문 시간</TableHead>
                        <TableHead className="w-16">수정</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredVisitors.slice(0, 10).map((visitor, index) => (
                        <TableRow key={visitor.id}>
                          <TableCell>{index + 1}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1 flex-wrap">
                              {visitor.name}
                              {visitor.isManuallyAdded && (
                                <Badge variant="outline" className="ml-1 text-xs bg-blue-50 text-blue-600 border-blue-200">
                                  수동 추가됨
                                </Badge>
                              )}
                              {visitor.isEdited && (
                                <Badge variant="outline" className="ml-1 text-xs">
                                  수정됨
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">{visitor.message}</TableCell>
                          <TableCell>
                            <Badge variant="secondary">{visitor.relationship}</Badge>
                          </TableCell>
                          {customColumns.map((col) => (
                            <TableCell key={col.id}>
                              <Input 
                                placeholder="입력해주세요."
                                className="h-8 w-24"
                              />
                            </TableCell>
                          ))}
                          <TableCell className="text-sm text-muted-foreground">
                            {visitor.visitTime.split(" ").map((part, i) => (
                              <div key={i}>{part}</div>
                            ))}
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEditClick(visitor)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics">
            {isFreePlan ? (
              <Card>
                <CardContent className="py-16 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-8 h-8 text-primary" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold">통계 기능은 스탠다드 플랜 전용입니다</h3>
                      <p className="text-muted-foreground max-w-md">
                        일별 방문자 추이, 관계별 분포, 시간대별 방문자 분포 등 상세한 통계를 확인하려면 스탠다드 플랜으로 업그레이드하세요.
                      </p>
                    </div>
                    <Button 
                      className="mt-4 bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => navigate("/payment-confirm?plan=standard&upgrade=true")}
                    >
                      <Crown className="w-4 h-4 mr-2" />
                      스탠다드로 업그레이드
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold">156</div>
                          <div className="text-sm text-muted-foreground">총 방문자</div>
                        </div>
                        <Users className="w-8 h-8 text-primary/30" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold">26</div>
                          <div className="text-sm text-muted-foreground">일평균 방문</div>
                        </div>
                        <TrendingUp className="w-8 h-8 text-primary/30" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold">14시</div>
                          <div className="text-sm text-muted-foreground">피크 시간대</div>
                        </div>
                        <Clock className="w-8 h-8 text-primary/30" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Charts */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">일별 방문자 추이</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={dailyVisitorData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Line
                              type="monotone"
                              dataKey="visitors"
                              stroke="#1b7f8d"
                              strokeWidth={2}
                              dot={{ fill: "#1b7f8d", r: 4 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">관계별 분포</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={relationshipData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={80}
                              dataKey="value"
                              label={({ name, value }) => `${name} ${value}%`}
                            >
                              {relationshipData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="md:col-span-2">
                    <CardHeader>
                      <CardTitle className="text-base">시간대별 방문자 분포</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={hourlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Bar dataKey="visitors" fill="#1b7f8d" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">기본 정보</CardTitle>
                <p className="text-sm text-muted-foreground">
                  웰컴록의 기본 정보를 수정합니다.
                </p>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>행사 이름</Label>
                  <Input
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="행사 이름을 입력하세요"
                  />
                  <Button 
                    size="sm"
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => {
                      toast({
                        title: "저장 완료",
                        description: "행사 이름이 저장되었습니다.",
                      });
                    }}
                  >
                    이름 저장
                  </Button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>행사 일정</Label>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        if (isFreePlan) {
                          setFreePlanAlertMessage("일정 수정 및 추가 기능은 스탠다드 플랜만 사용 가능합니다.");
                          setIsFreePlanAlertOpen(true);
                          return;
                        }
                        setIsAddDateModalOpen(true);
                      }}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      일정 수정 및 추가
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {sortedDates.map((date, index) => (
                      <div key={index} className="flex items-center gap-4 p-3 bg-muted rounded-lg">
                        <span className="text-sm font-medium">{index + 1}일차 웰컴록</span>
                        <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-primary text-primary-foreground rounded-md">
                          <Calendar className="w-4 h-4" />
                          <span>{format(date, "yyyy-MM-dd")}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{format(date, "yyyy.MM.dd (EEE)", { locale: ko })}</span>
                        {!isFreePlan && sortedDates.length >= 2 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => {
                              const newDates = selectedDates.filter(
                                (d) => startOfDay(d).getTime() !== startOfDay(date).getTime()
                              );
                              setSelectedDates(newDates);
                              setEventDays(newDates.length);
                              toast({
                                title: "일정 삭제",
                                description: `${index + 1}일차 웰컴록이 삭제되었습니다.`,
                              });
                            }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    * 행사 일정 변경 과 환불 및 부분 환불은 1일차 웰컴록 시작 2일 전까지만 가능 합니다.
                  </p>
                </div>

                {/* 보안 설정 */}
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" />
                    <Label className="text-base font-semibold">보안 설정</Label>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    웰컴록 접근 시 비밀번호를 요청하여 보안을 강화합니다.
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm">비밀번호 보호 활성화</span>
                    <Switch
                      checked={securityEnabled}
                      onCheckedChange={(checked) => {
                        setSecurityEnabled(checked);
                        if (!checked) {
                          setSavedPassword(null);
                          setIsEditingPassword(false);
                          setOldPasswordInput("");
                          setNewPasswordInput("");
                        }
                      }}
                    />
                  </div>

                  {securityEnabled && (
                    <div className="space-y-3">
                      {/* 비밀번호가 설정되지 않은 경우: 초기 설정 */}
                      {!savedPassword && !isEditingPassword && (
                        <>
                          <div className="space-y-2">
                            <Label>비밀번호 (4자리 숫자)</Label>
                            <div className="relative">
                              <Input
                                type={showNewPassword ? "text" : "password"}
                                value={newPasswordInput}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                                  setNewPasswordInput(value);
                                }}
                                placeholder="4자리 숫자 입력"
                                maxLength={4}
                                className="pr-10"
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              >
                                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              방문자가 웰컴록에 접근할 때 이 비밀번호를 입력해야 합니다.
                            </p>
                          </div>
                          <Button
                            size="sm"
                            disabled={newPasswordInput.length !== 4}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                            onClick={() => {
                              setSavedPassword(newPasswordInput);
                              setNewPasswordInput("");
                              setShowNewPassword(false);
                              toast({
                                title: "저장 완료",
                                description: "보안 비밀번호가 설정되었습니다.",
                              });
                            }}
                          >
                            비밀번호 저장
                          </Button>
                        </>
                      )}

                      {/* 비밀번호가 설정된 경우: 설정 완료 표시 */}
                      {savedPassword && !isEditingPassword && (
                        <div className="p-4 bg-muted rounded-lg space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Lock className="w-4 h-4 text-primary" />
                              <span className="text-sm font-medium">비밀번호가 설정되어 있습니다</span>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setIsEditingPassword(true)}
                            >
                              <Edit className="w-4 h-4 mr-1" />
                              수정
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            비밀번호: ****
                          </p>
                        </div>
                      )}

                      {/* 비밀번호 수정 모드 */}
                      {savedPassword && isEditingPassword && (
                        <div className="space-y-4 p-4 border rounded-lg">
                          <div className="space-y-2">
                            <Label>현재 비밀번호</Label>
                            <div className="relative">
                              <Input
                                type={showOldPassword ? "text" : "password"}
                                value={oldPasswordInput}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                                  setOldPasswordInput(value);
                                }}
                                placeholder="현재 비밀번호 입력"
                                maxLength={4}
                                className="pr-10"
                              />
                              <button
                                type="button"
                                onClick={() => setShowOldPassword(!showOldPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              >
                                {showOldPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>새 비밀번호 (4자리 숫자)</Label>
                            <div className="relative">
                              <Input
                                type={showNewPassword ? "text" : "password"}
                                value={newPasswordInput}
                                onChange={(e) => {
                                  const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                                  setNewPasswordInput(value);
                                }}
                                placeholder="새 비밀번호 입력"
                                maxLength={4}
                                className="pr-10"
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                              >
                                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                              </button>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setIsEditingPassword(false);
                                setOldPasswordInput("");
                                setNewPasswordInput("");
                                setShowOldPassword(false);
                                setShowNewPassword(false);
                              }}
                            >
                              취소
                            </Button>
                            <Button
                              size="sm"
                              disabled={oldPasswordInput.length !== 4 || newPasswordInput.length !== 4}
                              className="bg-primary text-primary-foreground hover:bg-primary/90"
                              onClick={() => {
                                if (oldPasswordInput !== savedPassword) {
                                  toast({
                                    title: "오류",
                                    description: "현재 비밀번호가 일치하지 않습니다.",
                                    variant: "destructive",
                                  });
                                  return;
                                }
                                setSavedPassword(newPasswordInput);
                                setIsEditingPassword(false);
                                setOldPasswordInput("");
                                setNewPasswordInput("");
                                setShowOldPassword(false);
                                setShowNewPassword(false);
                                toast({
                                  title: "변경 완료",
                                  description: "비밀번호가 변경되었습니다.",
                                });
                              }}
                            >
                              비밀번호 변경
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* 권한 양도 - 양도받은 웰컴록은 미노출 */}
                {!isReceivedWelcomeLog && (
                  <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-primary" />
                      <Label className="text-base font-semibold">권한 양도</Label>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      이 웰컴록의 권한을 다른 사용자에게 양도할 수 있습니다.
                    </p>
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (isFreePlan) {
                          setFreePlanAlertMessage("권한 양도 기능은 스탠다드 플랜만 사용 가능합니다.");
                          setIsFreePlanAlertOpen(true);
                          return;
                        }
                        setIsTransferModalOpen(true);
                      }}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      권한 양도하기
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Edit Visitor Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>방문자 데이터 수정</DialogTitle>
            <p className="text-sm text-muted-foreground">
              방문자 데이터를 수정합니다. 수정된 데이터는 표시됩니다.
            </p>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>이름</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                className="border-primary"
              />
            </div>
            <div className="space-y-2">
              <Label>관계</Label>
              <Select
                value={editForm.relationship}
                onValueChange={(value) => setEditForm({ ...editForm, relationship: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="친구">친구</SelectItem>
                  <SelectItem value="가족">가족</SelectItem>
                  <SelectItem value="지인">지인</SelectItem>
                  <SelectItem value="직장동료">직장동료</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>축하 메시지</Label>
              <Textarea
                value={editForm.message}
                onChange={(e) => setEditForm({ ...editForm, message: e.target.value })}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditModalOpen(false)}>
              취소
            </Button>
            <Button
              onClick={handleEditSave}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              저장
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Visitor Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>방문자 데이터 수동 추가</DialogTitle>
            <p className="text-sm text-muted-foreground">
              방문자 데이터를 직접 입력하여 추가합니다.
            </p>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>이름</Label>
              <Input
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="방문자 이름"
              />
            </div>
            <div className="space-y-2">
              <Label>관계</Label>
              <Select
                value={editForm.relationship}
                onValueChange={(value) => setEditForm({ ...editForm, relationship: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="친구">친구</SelectItem>
                  <SelectItem value="가족">가족</SelectItem>
                  <SelectItem value="지인">지인</SelectItem>
                  <SelectItem value="직장동료">직장동료</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>축하 메시지</Label>
              <Textarea
                value={editForm.message}
                onChange={(e) => setEditForm({ ...editForm, message: e.target.value })}
                placeholder="축하 메시지를 입력하세요"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddModalOpen(false)}>
              취소
            </Button>
            <Button
              onClick={handleAddVisitor}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              추가
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Column Modal */}
      <Dialog open={isAddColumnModalOpen} onOpenChange={setIsAddColumnModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>컬럼 추가하기</DialogTitle>
            <p className="text-sm text-muted-foreground">
              방문자 데이터에 추가할 컬럼 이름을 입력해주세요. (최대 {MAX_CUSTOM_COLUMNS}개)
            </p>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>컬럼 이름</Label>
              <Input
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                placeholder="예: 전화번호, 선물 여부"
                maxLength={20}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddColumnModalOpen(false)}>
              취소
            </Button>
            <Button
              onClick={handleAddColumn}
              disabled={!newColumnName.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              추가
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Date Modal */}
      <Dialog open={isAddDateModalOpen} onOpenChange={setIsAddDateModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>행사 일정 수정 및 추가</DialogTitle>
            <p className="text-sm text-muted-foreground">
              행사 일정을 추가하거나 변경합니다.
            </p>
          </DialogHeader>
          <div className="space-y-6">
            {/* 행사 기간 조절 */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">• 행사 기간 :</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleDecreaseDays}
                  disabled={eventDays <= selectedDates.length || eventDays <= 1}
                  className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-sm font-medium w-12 text-center">{eventDays} 일</span>
                <button
                  onClick={handleIncreaseDays}
                  className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-right">
              ( 추가 행사 기간 1일 당 +1,900원)
            </p>

            {/* 일정 선택 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">• 행사 일정</span>
                <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                  <PopoverTrigger asChild>
                    <button className="flex items-center gap-1 text-sm text-primary hover:underline">
                      <Calendar className="h-4 w-4" />
                      <span>일정 선택</span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <div className="p-3">
                      <p className="text-sm text-muted-foreground mb-1 text-center">
                        {eventDays}일 중 {selectedDates.length}일 선택됨
                      </p>
                      <p className="text-xs text-red-500 mb-2 text-center">
                        결제일로부터 90일 이내 일자만 지정 가능
                      </p>
                      <CalendarComponent
                        mode="single"
                        selected={undefined}
                        onDayClick={(date) => handleMultiDateSelect(date)}
                        disabled={disabledDays}
                        modifiers={{
                          selected: (date) => isDateSelected(date),
                        }}
                        modifiersStyles={{
                          selected: {
                            backgroundColor: "hsl(var(--primary))",
                            color: "hsl(var(--primary-foreground))",
                          },
                        }}
                        className={cn("pointer-events-auto")}
                        components={{
                          DayContent: ({ date }) => {
                            const sortedTemp = [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
                            const dayIndex = sortedTemp.findIndex(
                              (d) => startOfDay(d).getTime() === startOfDay(date).getTime()
                            );
                            const isSelected = dayIndex !== -1;
                            return (
                              <div className="relative flex items-center justify-center w-full h-full">
                                <span>{date.getDate()}</span>
                                {isSelected && (
                                  <span className="absolute -bottom-1 text-[9px] font-medium">
                                    {dayIndex + 1}일
                                  </span>
                                )}
                              </div>
                            );
                          },
                        }}
                      />
                      <div className="flex justify-end mt-2">
                        <Button
                          size="sm"
                          onClick={() => setIsCalendarOpen(false)}
                          disabled={selectedDates.length < eventDays}
                        >
                          확인 ({selectedDates.length}/{eventDays})
                        </Button>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {/* 일정 입력 리스트 */}
              {Array.from({ length: eventDays }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border border-border rounded-lg p-3"
                >
                  <span className="text-sm text-foreground">{index + 1}일차 웰컴록</span>
                  <span className="text-sm text-muted-foreground">
                    {sortedDates[index]
                      ? format(sortedDates[index], "yyyy.MM.dd (EEE)", { locale: ko })
                      : "일정을 선택해주세요."}
                  </span>
                </div>
              ))}
            </div>

            {/* 추가 결제 금액 */}
            {additionalPrice > 0 && (
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm font-medium text-foreground">추가 결제 금액 :</span>
                <span className="text-sm font-bold text-primary">
                  +{additionalPrice.toLocaleString()} 원
                </span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDateModalOpen(false)}>
              취소
            </Button>
            <Button
              onClick={handleSaveSchedule}
              disabled={selectedDates.length !== eventDays}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              결제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 삭제 비밀번호 확인 다이얼로그 */}
      <Dialog 
        open={isDeletePasswordDialogOpen} 
        onOpenChange={(open) => {
          setIsDeletePasswordDialogOpen(open);
          if (!open) {
            setDeletePasswordInput("");
            setShowDeletePassword(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              비밀번호 확인
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              삭제를 진행하려면 비밀번호를 입력해주세요.
            </p>
            <div className="space-y-2">
              <Label>비밀번호 (4자리 숫자)</Label>
              <div className="relative">
                <Input
                  type={showDeletePassword ? "text" : "password"}
                  value={deletePasswordInput}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                    setDeletePasswordInput(value);
                  }}
                  placeholder="비밀번호를 입력하세요"
                  maxLength={4}
                  className="pr-10"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && deletePasswordInput.length === 4) {
                      handleDeletePasswordSubmit();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowDeletePassword(!showDeletePassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showDeletePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDeletePasswordDialogOpen(false);
                setDeletePasswordInput("");
                setShowDeletePassword(false);
              }}
            >
              취소
            </Button>
            <Button
              disabled={deletePasswordInput.length !== 4}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeletePasswordSubmit}
            >
              확인
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>웰컴록 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              {welcomeLog.planType === "standard" && welcomeLog.status !== "진행 완료"
                ? "정말 삭제 하시겠습니까? 행사 시작 전이므로 결제하신 5,900원이 자동 환불 처리됩니다."
                : "정말 삭제 하시겠습니까?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteWelcomeLog}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* QR 상세보기 모달 - 무료 플랜 여부 전달 */}
      <QRDetailModal
        open={isQRModalOpen}
        onOpenChange={setIsQRModalOpen}
        isFreePlan={isFreePlan}
      />

      {/* 커스텀 수정 모달 */}
      <CustomizeModal
        open={isCustomizeModalOpen}
        onOpenChange={setIsCustomizeModalOpen}
        isFreePlan={isFreePlan}
      />

      {/* 권한 양도 모달 */}
      <Dialog 
        open={isTransferModalOpen} 
        onOpenChange={(open) => {
          setIsTransferModalOpen(open);
          if (!open) {
            setTransferMemberEmail("");
            setTransferNonMemberEmail("");
            setTransferNonMemberPassword("");
            setTransferNonMemberPasswordConfirm("");
            setShowTransferPassword(false);
            setShowTransferPasswordConfirm(false);
            setTransferTab("member");
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="w-5 h-5 text-primary" />
              권한 양도
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* 탭 선택 */}
            <div className="flex gap-2">
              <Button
                variant={transferTab === "member" ? "default" : "outline"}
                className={transferTab === "member" ? "flex-1 bg-primary text-primary-foreground" : "flex-1"}
                onClick={() => setTransferTab("member")}
              >
                웰컴록 회원에게 양도
              </Button>
              <Button
                variant={transferTab === "nonmember" ? "default" : "outline"}
                className={transferTab === "nonmember" ? "flex-1 bg-primary text-primary-foreground" : "flex-1"}
                onClick={() => setTransferTab("nonmember")}
              >
                웰컴록 비회원에게 양도
              </Button>
            </div>

            {/* 회원에게 양도 */}
            {transferTab === "member" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  이미 웰컴록 계정이 있는 사용자에게 권한을 양도합니다. 
                  양도 대상자가 로그인하면 권한 양도 확인 알림이 표시됩니다.
                </p>
                <div className="space-y-2">
                  <Label>양도받을 회원 이메일</Label>
                  <Input
                    type="email"
                    value={transferMemberEmail}
                    onChange={(e) => setTransferMemberEmail(e.target.value)}
                    placeholder="example@email.com"
                  />
                </div>
                <Button
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={!transferMemberEmail || !transferMemberEmail.includes("@")}
                  onClick={() => {
                    // 등록된 회원인지 확인
                    if (!registeredMembers.includes(transferMemberEmail.toLowerCase())) {
                      setIsUnregisteredMemberAlertOpen(true);
                      return;
                    }
                    setIsTransferConfirmOpen(true);
                  }}
                >
                  권한 양도하기
                </Button>
              </div>
            )}

            {/* 비회원에게 양도 */}
            {transferTab === "nonmember" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  웰컴록 계정이 없는 사용자에게 권한을 양도합니다. 
                  양도받을 분이 입력하신 이메일과 임시 비밀번호로 로그인하여 권한을 수락할 수 있습니다.
                </p>
                <div className="space-y-2">
                  <Label>양도받을 분의 이메일</Label>
                  <Input
                    type="email"
                    value={transferNonMemberEmail}
                    onChange={(e) => setTransferNonMemberEmail(e.target.value)}
                    placeholder="example@email.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label>임시 비밀번호</Label>
                  <div className="relative">
                    <Input
                      type={showTransferPassword ? "text" : "password"}
                      value={transferNonMemberPassword}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                        setTransferNonMemberPassword(value);
                      }}
                      placeholder="임시 비밀번호 4자리 숫자를 입력해주세요."
                      maxLength={4}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowTransferPassword(!showTransferPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showTransferPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>임시 비밀번호 확인</Label>
                  <div className="relative">
                    <Input
                      type={showTransferPasswordConfirm ? "text" : "password"}
                      value={transferNonMemberPasswordConfirm}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^0-9]/g, "").slice(0, 4);
                        setTransferNonMemberPasswordConfirm(value);
                      }}
                      placeholder="임시 비밀번호 4자리 숫자를 입력해주세요."
                      maxLength={4}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowTransferPasswordConfirm(!showTransferPasswordConfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showTransferPasswordConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {transferNonMemberPassword && transferNonMemberPasswordConfirm && 
                   transferNonMemberPassword !== transferNonMemberPasswordConfirm && (
                    <p className="text-xs text-destructive">비밀번호가 일치하지 않습니다.</p>
                  )}
                </div>
                <Button
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={
                    !transferNonMemberEmail || 
                    !transferNonMemberEmail.includes("@") ||
                    !transferNonMemberPassword ||
                    transferNonMemberPassword !== transferNonMemberPasswordConfirm
                  }
                  onClick={() => setIsTransferConfirmOpen(true)}
                >
                  권한 양도하기
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 권한 양도 확인 Alert */}
      <AlertDialog open={isTransferConfirmOpen} onOpenChange={setIsTransferConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>권한 양도 확인</AlertDialogTitle>
            <AlertDialogDescription>
              정말 권한을 양도할까요? 상대방이 권한 양도를 수락하면 해당 웰컴록에 접근하실 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                // 양도 데이터 저장
                const targetEmail = transferTab === "member" ? transferMemberEmail : transferNonMemberEmail;
                addTransfer({
                  welcomeLogId: id || "1",
                  welcomeLogName: welcomeLog.eventName,
                  fromUserName: "현재 사용자", // TODO: 실제 사용자명
                  fromUserEmail: "user@example.com", // TODO: 실제 사용자 이메일
                  toUserEmail: targetEmail,
                  isNonMember: transferTab === "nonmember",
                  tempPassword: transferTab === "nonmember" ? transferNonMemberPassword : undefined,
                });
                
                setIsTransferConfirmOpen(false);
                setIsTransferModalOpen(false);
                setTransferMemberEmail("");
                setTransferNonMemberEmail("");
                setTransferNonMemberPassword("");
                setTransferNonMemberPasswordConfirm("");
                setShowTransferPassword(false);
                setShowTransferPasswordConfirm(false);
                setTransferTab("member");
                setIsTransferSuccessOpen(true);
              }}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              네
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 권한 양도 완료 Alert */}
      <AlertDialog open={isTransferSuccessOpen} onOpenChange={setIsTransferSuccessOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>양도 완료</AlertDialogTitle>
            <AlertDialogDescription>
              권한이 양도 되었습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => setIsTransferSuccessOpen(false)}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 등록되지 않은 회원 Alert */}
      <AlertDialog open={isUnregisteredMemberAlertOpen} onOpenChange={setIsUnregisteredMemberAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>알림</AlertDialogTitle>
            <AlertDialogDescription>
              등록되지 않은 회원입니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => setIsUnregisteredMemberAlertOpen(false)}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 무료 플랜 제한 Alert */}
      <AlertDialog open={isFreePlanAlertOpen} onOpenChange={setIsFreePlanAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              스탠다드 플랜 전용 기능
            </AlertDialogTitle>
            <AlertDialogDescription>
              {freePlanAlertMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>닫기</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setIsFreePlanAlertOpen(false);
                navigate("/payment-confirm?plan=standard&upgrade=true");
              }}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Crown className="w-4 h-4 mr-2" />
              업그레이드
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 광고 시청 후 다운로드 Alert */}
      <AlertDialog open={isAdWatchAlertOpen} onOpenChange={setIsAdWatchAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <PlayCircle className="w-5 h-5 text-primary" />
              광고 시청 후 다운로드
            </AlertDialogTitle>
            <AlertDialogDescription>
              무료 플랜은 광고를 시청한 후 엑셀 다운로드가 가능합니다. (1회만 가능)
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setIsAdWatchAlertOpen(false);
                setHasDownloadedExcel(true);
                toast({
                  title: "광고 시청 완료",
                  description: "엑셀 파일이 다운로드됩니다.",
                });
              }}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <PlayCircle className="w-4 h-4 mr-2" />
              광고 보기
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
};

export default WelcomeLogDetailPage;
