import { useState } from "react";
import { Search, Eye, Download } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import BOLayout from "@/components/backoffice/BOLayout";

interface WelcomeLog {
  id: number;
  name: string;
  owner: string;
  ownerEmail: string;
  eventDate: string;
  createdAt: string;
  status: "진행 예정" | "진행중" | "진행 완료";
  visitors: number;
  guestbookCount: number;
}

const mockWelcomeLogs: WelcomeLog[] = [
  { id: 1, name: "김우진 ♥ 이수아 결혼식", owner: "김우진", ownerEmail: "kim@naver.com", eventDate: "2025-12-28", createdAt: "2025-12-10", status: "진행 예정", visitors: 234, guestbookCount: 156 },
  { id: 2, name: "2025 신년 모임", owner: "이수진", ownerEmail: "lee@gmail.com", eventDate: "2025-01-01", createdAt: "2025-12-15", status: "진행 예정", visitors: 45, guestbookCount: 28 },
  { id: 3, name: "박서준 돌잔치", owner: "박서현", ownerEmail: "park@daum.net", eventDate: "2025-01-15", createdAt: "2025-12-01", status: "진행중", visitors: 89, guestbookCount: 67 },
  { id: 4, name: "최영희 칠순잔치", owner: "최영수", ownerEmail: "choi@naver.com", eventDate: "2024-11-20", createdAt: "2024-11-01", status: "진행 완료", visitors: 156, guestbookCount: 120 },
  { id: 5, name: "정수민 생일파티", owner: "정수민", ownerEmail: "jung@gmail.com", eventDate: "2024-10-15", createdAt: "2024-10-01", status: "진행 완료", visitors: 32, guestbookCount: 15 },
];

const BOWelcomeLogList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredLogs = mockWelcomeLogs.filter((log) => {
    const matchesSearch =
      searchQuery === "" ||
      log.name.includes(searchQuery) ||
      log.owner.includes(searchQuery);

    const matchesStatus =
      statusFilter === "all" || log.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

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
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </BOLayout>
  );
};

export default BOWelcomeLogList;
