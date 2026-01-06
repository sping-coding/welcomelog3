/**
 * BOActivityLogs.tsx
 * 
 * 백오피스 - 활동 로그 페이지
 * - 관리자 활동 이력 조회
 * - 로그인, 회원정보 조회, 마스킹 해제 등 기록
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - activityLogs 컬렉션 조회
 *    - 관리자 활동 이력
 *    - 필터: actionType, 관리자, 날짜 범위
 *    - 정렬: orderBy("timestamp", "desc")
 *    
 *    activityLogs 컬렉션 구조:
 *    {
 *      id: string,
 *      adminId: string,              // 관리자 UID
 *      adminName: string,
 *      adminEmail: string,
 *      actionType: "로그인" | "회원정보조회" | "마스킹해제" | "로그아웃",
 *      menu: string,                 // 접근한 메뉴
 *      targetMemberId?: string,      // 조회 대상 회원 UID
 *      targetMember?: string,        // 조회 대상 회원 이름
 *      personalInfoType?: string,    // 조회한 개인정보 종류
 *      ipAddress: string,
 *      userAgent: string,
 *      timestamp: Timestamp
 *    }
 * 
 * 2. 활동 로그 자동 기록
 *    - 로그인/로그아웃: Firebase Auth 이벤트 연동
 *    - 회원 정보 조회: 페이지 접근 시 기록
 *    - 마스킹 해제: 해제 버튼 클릭 시 기록
 * 
 * 3. 엑셀 다운로드 (Cloud Functions)
 *    - 필터링된 로그 데이터를 Excel로 변환
 * 
 * 4. 보안
 *    - 활동 로그는 삭제 불가 (읽기 전용)
 *    - 관리자 권한에 따른 조회 범위 제한
 * ========================================
 */

import { useState } from "react";
import { Search, Download, Eye, LogIn } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import BOLayout from "@/components/backoffice/BOLayout";

interface ActivityLog {
  id: number;
  adminName: string;
  adminEmail: string;
  actionType: "로그인" | "회원정보조회" | "마스킹해제" | "로그아웃";
  menu: string;
  targetMember: string;
  personalInfoType: string;
  ipAddress: string;
  timestamp: string;
}

const mockActivityLogs: ActivityLog[] = [
  {
    id: 1,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "로그인",
    menu: "-",
    targetMember: "-",
    personalInfoType: "-",
    ipAddress: "192.168.1.100",
    timestamp: "2025-12-21 09:30:15",
  },
  {
    id: 2,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "회원정보조회",
    menu: "회원관리",
    targetMember: "김철수 (user001)",
    personalInfoType: "-",
    ipAddress: "192.168.1.100",
    timestamp: "2025-12-21 09:32:45",
  },
  {
    id: 3,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "마스킹해제",
    menu: "회원관리",
    targetMember: "김철수 (user001)",
    personalInfoType: "휴대폰번호",
    ipAddress: "192.168.1.100",
    timestamp: "2025-12-21 09:33:02",
  },
  {
    id: 4,
    adminName: "김운영",
    adminEmail: "operator@welcomelog.com",
    actionType: "로그인",
    menu: "-",
    targetMember: "-",
    personalInfoType: "-",
    ipAddress: "192.168.1.150",
    timestamp: "2025-12-21 10:15:30",
  },
  {
    id: 5,
    adminName: "김운영",
    adminEmail: "operator@welcomelog.com",
    actionType: "회원정보조회",
    menu: "회원관리",
    targetMember: "이영희 (user025)",
    personalInfoType: "-",
    ipAddress: "192.168.1.150",
    timestamp: "2025-12-21 10:18:22",
  },
  {
    id: 6,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "마스킹해제",
    menu: "회원관리",
    targetMember: "이영희 (user025)",
    personalInfoType: "이메일",
    ipAddress: "192.168.1.100",
    timestamp: "2025-12-21 10:25:00",
  },
  {
    id: 7,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "회원정보조회",
    menu: "회원관리",
    targetMember: "박지민 (user042)",
    personalInfoType: "-",
    ipAddress: "192.168.1.100",
    timestamp: "2025-12-21 11:05:10",
  },
  {
    id: 8,
    adminName: "이상담",
    adminEmail: "cs@welcomelog.com",
    actionType: "로그인",
    menu: "-",
    targetMember: "-",
    personalInfoType: "-",
    ipAddress: "192.168.1.200",
    timestamp: "2025-12-21 13:00:05",
  },
  {
    id: 9,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "로그아웃",
    menu: "-",
    targetMember: "-",
    personalInfoType: "-",
    ipAddress: "192.168.1.100",
    timestamp: "2025-12-21 18:30:00",
  },
];

const BOActivityLogs = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [adminFilter, setAdminFilter] = useState("all");
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  const filteredLogs = mockActivityLogs.filter((log) => {
    const matchesSearch =
      searchQuery === "" ||
      log.adminName.includes(searchQuery) ||
      log.targetMember.includes(searchQuery);

    const matchesAction = actionFilter === "all" || log.actionType === actionFilter;
    const matchesAdmin = adminFilter === "all" || log.adminEmail === adminFilter;

    return matchesSearch && matchesAction && matchesAdmin;
  });

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(filteredLogs.map((log) => log.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedRows([...selectedRows, id]);
    } else {
      setSelectedRows(selectedRows.filter((rowId) => rowId !== id));
    }
  };

  const handleExcelDownload = () => {
    if (selectedRows.length === 0) {
      toast({ title: "다운로드할 항목을 선택해주세요.", variant: "destructive" });
      return;
    }
    toast({ title: `${selectedRows.length}건의 로그를 엑셀로 다운로드합니다.` });
    // Actual download logic here
  };

  const getActionBadgeStyle = (actionType: string) => {
    switch (actionType) {
      case "로그인":
        return "bg-green-100 text-green-700";
      case "로그아웃":
        return "bg-muted text-muted-foreground";
      case "회원정보조회":
        return "bg-blue-100 text-blue-700";
      case "마스킹해제":
        return "bg-orange-100 text-orange-700";
      default:
        return "";
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case "로그인":
      case "로그아웃":
        return <LogIn className="h-3 w-3" />;
      case "회원정보조회":
      case "마스킹해제":
        return <Eye className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const uniqueAdmins = [...new Set(mockActivityLogs.map((log) => log.adminEmail))];
  const isAllSelected = filteredLogs.length > 0 && selectedRows.length === filteredLogs.length;

  return (
    <BOLayout breadcrumb={["보안 관리", "행위로그"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">행위로그</h1>
            <p className="text-sm text-muted-foreground mt-1">
              관리자 접속 이력 및 회원 정보 조회 기록을 확인할 수 있습니다.
            </p>
          </div>
          <Button variant="outline" className="gap-2" onClick={handleExcelDownload}>
            <Download className="h-4 w-4" />
            엑셀 다운로드 {selectedRows.length > 0 && `(${selectedRows.length})`}
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="flex flex-wrap gap-4">
            <div className="w-40">
              <Select value={adminFilter} onValueChange={setAdminFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="관리자" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체 관리자</SelectItem>
                  {uniqueAdmins.map((email) => (
                    <SelectItem key={email} value={email}>
                      {mockActivityLogs.find((l) => l.adminEmail === email)?.adminName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40">
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="행위 유형" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="로그인">로그인</SelectItem>
                  <SelectItem value="로그아웃">로그아웃</SelectItem>
                  <SelectItem value="회원정보조회">회원정보조회</SelectItem>
                  <SelectItem value="마스킹해제">마스킹해제</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="관리자명 또는 대상 검색"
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
          </div>
        </Card>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredLogs.length}</strong> 건
          {selectedRows.length > 0 && (
            <span className="ml-2">
              (<strong className="text-foreground">{selectedRows.length}</strong> 건 선택됨)
            </span>
          )}
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="py-3 px-4 w-12">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">관리자</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이메일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">행위 유형</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">메뉴</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">대상 회원</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">개인정보</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">IP 주소</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">일시</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">
                      <Checkbox
                        checked={selectedRows.includes(log.id)}
                        onCheckedChange={(checked) => handleSelectRow(log.id, checked as boolean)}
                      />
                    </td>
                    <td className="py-3 px-4">{log.id}</td>
                    <td className="py-3 px-4 font-medium">{log.adminName}</td>
                    <td className="py-3 px-4 text-muted-foreground">{log.adminEmail}</td>
                    <td className="py-3 px-4">
                      <Badge className={`gap-1 ${getActionBadgeStyle(log.actionType)}`}>
                        {getActionIcon(log.actionType)}
                        {log.actionType}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">{log.menu}</td>
                    <td className="py-3 px-4">{log.targetMember}</td>
                    <td className="py-3 px-4">{log.personalInfoType}</td>
                    <td className="py-3 px-4 text-muted-foreground font-mono text-xs">
                      {log.ipAddress}
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{log.timestamp}</td>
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

export default BOActivityLogs;