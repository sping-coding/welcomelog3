/**
 * BOWelcomeLogList.tsx
 * 
 * 백오피스 - 웰컴록 현황 페이지
 * - 전체 웰컴록 목록 조회 (검색, 필터링)
 * - 웰컴록 상세 정보 모달 (기본정보, 통계, 방명록)
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - welcomeLogs 컬렉션 조회
 *    - 관리자 권한으로 전체 웰컴록 조회
 *    - 필터 조건에 따른 쿼리:
 *      where("status", "==", filter)
 *    
 *    welcomeLogs 컬렉션 구조:
 *    {
 *      id: string,
 *      name: string,               // 행사명
 *      ownerId: string,            // 소유자 UID
 *      owner: string,              // 소유자 이름
 *      ownerEmail: string,
 *      ownerPhone: string,
 *      eventDate: Timestamp,       // 행사일
 *      eventLocation: string,      // 행사 장소
 *      createdAt: Timestamp,
 *      status: "진행 예정" | "진행중" | "진행 완료",
 *      visitors: number,           // 총 방문자 수
 *      guestbookCount: number,     // 방명록 수
 *      plan: "무료" | "스탠다드" | "프리미엄",
 *      theme: string,              // 선택한 테마
 *      password?: string           // 비밀번호 (암호화)
 *    }
 * 
 * 2. 소유자 정보 조회
 *    - welcomeLog.ownerId로 users 컬렉션에서 조회
 *    - 또는 welcomeLogs 문서에 소유자 정보 중복 저장 (비정규화)
 * 
 * 3. 방명록 조회
 *    - welcomeLogs/{id}/visitors 서브컬렉션 조회
 *    - 또는 guestbooks 컬렉션에서 welcomeLogId로 필터
 *    
 *    visitors 서브컬렉션 구조:
 *    {
 *      id: string,
 *      author: string,             // 작성자 이름
 *      message: string,            // 메시지 내용
 *      relationship: string,       // 관계
 *      createdAt: Timestamp
 *    }
 * 
 * 4. 통계 데이터
 *    - welcomeLogs 문서의 visitors, guestbookCount 필드 사용
 *    - 참여율 = guestbookCount / visitors * 100
 * 
 * 5. 엑셀 다운로드 (Cloud Functions)
 *    - 조회된 웰컴록 데이터를 Excel 파일로 변환
 * ========================================
 */

import { useState } from "react";
import { Search, Eye, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BOLayout from "@/components/backoffice/BOLayout";

interface WelcomeLog {
  id: number;
  name: string;
  owner: string;
  ownerEmail: string;
  ownerPhone: string;
  eventDate: string;
  eventLocation: string;
  createdAt: string;
  status: "진행 예정" | "진행중" | "진행 완료";
  visitors: number;
  guestbookCount: number;
  plan: "무료" | "스탠다드" | "프리미엄";
  theme: string;
  password?: string;
}

interface GuestbookEntry {
  id: number;
  author: string;
  message: string;
  createdAt: string;
}

const mockWelcomeLogs: WelcomeLog[] = [
  { id: 1, name: "김우진 ♥ 이수아 결혼식", owner: "김우진", ownerEmail: "kim@naver.com", ownerPhone: "010-1234-5678", eventDate: "2025-12-28", eventLocation: "그랜드 웨딩홀", createdAt: "2025-12-10", status: "진행 예정", visitors: 234, guestbookCount: 156, plan: "프리미엄", theme: "로맨틱 핑크" },
  { id: 2, name: "2025 신년 모임", owner: "이수진", ownerEmail: "lee@gmail.com", ownerPhone: "010-2345-6789", eventDate: "2025-01-01", eventLocation: "카페 더블랙", createdAt: "2025-12-15", status: "진행 예정", visitors: 45, guestbookCount: 28, plan: "스탠다드", theme: "모던 블랙" },
  { id: 3, name: "박서준 돌잔치", owner: "박서현", ownerEmail: "park@daum.net", ownerPhone: "010-3456-7890", eventDate: "2025-01-15", eventLocation: "베이비가든", createdAt: "2025-12-01", status: "진행중", visitors: 89, guestbookCount: 67, plan: "프리미엄", theme: "파스텔 블루" },
  { id: 4, name: "최영희 칠순잔치", owner: "최영수", ownerEmail: "choi@naver.com", ownerPhone: "010-4567-8901", eventDate: "2024-11-20", eventLocation: "팔레스호텔", createdAt: "2024-11-01", status: "진행 완료", visitors: 156, guestbookCount: 120, plan: "스탠다드", theme: "클래식 골드" },
  { id: 5, name: "정수민 생일파티", owner: "정수민", ownerEmail: "jung@gmail.com", ownerPhone: "010-5678-9012", eventDate: "2024-10-15", eventLocation: "파티룸 스퀘어", createdAt: "2024-10-01", status: "진행 완료", visitors: 32, guestbookCount: 15, plan: "무료", theme: "심플 화이트" },
];

const mockGuestbooks: GuestbookEntry[] = [
  { id: 1, author: "이모 김영숙", message: "우진아, 결혼 축하해! 행복하게 살아~", createdAt: "2025-12-20 14:30" },
  { id: 2, author: "대학친구 민수", message: "드디어 결혼하는구나! 정말 축하해 친구야!", createdAt: "2025-12-20 15:45" },
  { id: 3, author: "직장동료 현정", message: "두 분의 앞날에 행복만 가득하길 바랍니다!", createdAt: "2025-12-21 09:20" },
];

const BOWelcomeLogList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<WelcomeLog | null>(null);

  const filteredLogs = mockWelcomeLogs.filter((log) => {
    const matchesSearch =
      searchQuery === "" ||
      log.name.includes(searchQuery) ||
      log.owner.includes(searchQuery);

    const matchesStatus =
      statusFilter === "all" || log.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (log: WelcomeLog) => {
    setSelectedLog(log);
    setDetailModalOpen(true);
  };

  return (
    <BOLayout breadcrumb={["웰컴록 관리", "웰컴록 현황"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">웰컴록 현황</h1>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="flex flex-wrap gap-4">
            <div className="w-40">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="진행 예정">진행 예정</SelectItem>
                  <SelectItem value="진행중">진행중</SelectItem>
                  <SelectItem value="진행 완료">진행 완료</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="행사명 또는 소유자 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button className="gap-2">
              <Search className="h-4 w-4" />
              검색
            </Button>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              엑셀 다운로드
            </Button>
          </div>
        </Card>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredLogs.length}</strong> 건
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">행사명</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">소유자</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이메일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">행사일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">생성일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">상태</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">방문자</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">방명록</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상세</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{log.id}</td>
                    <td className="py-3 px-4 font-medium max-w-[200px] truncate">{log.name}</td>
                    <td className="py-3 px-4">{log.owner}</td>
                    <td className="py-3 px-4 text-muted-foreground">{log.ownerEmail}</td>
                    <td className="py-3 px-4">{log.eventDate}</td>
                    <td className="py-3 px-4 text-muted-foreground">{log.createdAt}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        log.status === "진행중"
                          ? "bg-green-100 text-green-700"
                          : log.status === "진행 예정"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">{log.visitors}명</td>
                    <td className="py-3 px-4 text-right">{log.guestbookCount}건</td>
                    <td className="py-3 px-4 text-center">
                      <Button variant="ghost" size="sm" onClick={() => handleViewDetail(log)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Detail Modal */}
        <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-lg">웰컴록 상세</DialogTitle>
                {selectedLog && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{selectedLog.plan}</Badge>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedLog.status === "진행중"
                        ? "bg-green-100 text-green-700"
                        : selectedLog.status === "진행 예정"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {selectedLog.status}
                    </span>
                  </div>
                )}
              </div>
            </DialogHeader>

            {selectedLog && (
              <Tabs defaultValue="basic" className="mt-4">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">기본정보</TabsTrigger>
                  <TabsTrigger value="stats">통계</TabsTrigger>
                  <TabsTrigger value="guestbook">방명록</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="mt-6 space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h3 className="font-semibold mb-4">웰컴록 정보</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">행사명</span>
                          <span className="font-medium">{selectedLog.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">행사일</span>
                          <span>{selectedLog.eventDate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">장소</span>
                          <span>{selectedLog.eventLocation}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">테마</span>
                          <span>{selectedLog.theme}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">생성일</span>
                          <span>{selectedLog.createdAt}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold mb-4">소유자 정보</h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">이름</span>
                          <span className="font-medium">{selectedLog.owner}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">이메일</span>
                          <span>{selectedLog.ownerEmail}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">연락처</span>
                          <span>{selectedLog.ownerPhone}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="stats" className="mt-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card className="p-4">
                      <p className="text-sm text-muted-foreground">총 방문자</p>
                      <p className="text-2xl font-bold">{selectedLog.visitors}명</p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-sm text-muted-foreground">방명록 수</p>
                      <p className="text-2xl font-bold">{selectedLog.guestbookCount}건</p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-sm text-muted-foreground">참여율</p>
                      <p className="text-2xl font-bold">
                        {selectedLog.visitors > 0 
                          ? Math.round((selectedLog.guestbookCount / selectedLog.visitors) * 100) 
                          : 0}%
                      </p>
                    </Card>
                    <Card className="p-4">
                      <p className="text-sm text-muted-foreground">플랜</p>
                      <p className="text-2xl font-bold">{selectedLog.plan}</p>
                    </Card>
                  </div>
                </TabsContent>

                <TabsContent value="guestbook" className="mt-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold">최근 방명록 ({mockGuestbooks.length}건)</h3>
                    <div className="space-y-3">
                      {mockGuestbooks.map((entry) => (
                        <Card key={entry.id} className="p-4">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium">{entry.author}</span>
                            <span className="text-xs text-muted-foreground">{entry.createdAt}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{entry.message}</p>
                        </Card>
                      ))}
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
      </div>
    </BOLayout>
  );
};

export default BOWelcomeLogList;
