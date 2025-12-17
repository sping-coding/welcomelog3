import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileX, Search, PlusCircle, ChevronDown, Calendar, Filter, Plus, Users, Trash2, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

// 예시 데이터
const initialWelcomeLogs = [
  {
    id: "1",
    eventName: "2024 송년회",
    startDate: "2024-12-20",
    endDate: "2024-12-20",
    status: "upcoming" as const, // 진행 준비중
    daysUntil: 13,
    visitorCount: 0,
    retentionDays: 30, // 보관 기간 (일수), null이면 무제한
    planType: "standard" as const, // 플랜 타입: standard, free, subscription
  },
  {
    id: "2",
    eventName: "신년 워크숍",
    startDate: "2025-01-05",
    endDate: "2025-01-07",
    status: "upcoming" as const,
    daysUntil: 29,
    visitorCount: 0,
    retentionDays: null, // 무제한
    planType: "subscription" as const,
  },
  {
    id: "3",
    eventName: "팀 빌딩 데이",
    startDate: "2024-12-07",
    endDate: "2024-12-07",
    status: "ongoing" as const, // 진행중
    daysUntil: 0,
    visitorCount: 42,
    retentionDays: 15,
    planType: "free" as const,
  },
  {
    id: "4",
    eventName: "가을 페스티벌",
    startDate: "2024-11-15",
    endDate: "2024-11-17",
    status: "completed" as const, // 진행 완료
    daysUntil: -22,
    visitorCount: 156,
    retentionDays: 7,
    planType: "standard" as const,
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
  const [searchQuery, setSearchQuery] = useState("");
  const [welcomeLogs, setWelcomeLogs] = useState(initialWelcomeLogs);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const filteredLogs = welcomeLogs.filter(log => 
    log.eventName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteClick = (e: React.MouseEvent, logId: string) => {
    e.stopPropagation(); // 카드 클릭 이벤트 전파 방지
    setSelectedLogId(logId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedLogId) {
      setWelcomeLogs(prev => prev.filter(log => log.id !== selectedLogId));
    }
    setDeleteDialogOpen(false);
    setSelectedLogId(null);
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
            {filteredLogs.map((log) => (
              <div 
                key={log.id}
                className="relative border border-border rounded-lg p-5 bg-card hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/my-welcomelog/${log.id}`)}
              >
                {/* 삭제 버튼 */}
                <button
                  onClick={(e) => handleDeleteClick(e, log.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                  aria-label="삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-start justify-between mb-3 pr-8">
                  {getStatusBadge(log.status, log.daysUntil)}
                </div>
                <h3 className="font-semibold text-foreground text-lg mb-2">
                  {log.eventName}
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {formatDateRange(log.startDate, log.endDate)}
                </p>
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
              </div>
            ))}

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
                if (selectedLog?.planType === "standard" && selectedLog.status === "upcoming") {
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
    </div>
  );
};

export default MyWelcomeLogPage;
