/**
 * BOAuditLogs.tsx
 * 
 * 백오피스 - 감사 로그 페이지
 * - 관리자 계정 변경 이력 조회
 * - 사용자 등록/수정/삭제, 권한 변경 로그
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - auditLogs 컬렉션 조회
 *    - 관리자 계정 관련 변경 이력
 *    - 필터: actionType, 날짜 범위
 *    - 정렬: orderBy("timestamp", "desc")
 *    
 *    auditLogs 컬렉션 구조:
 *    {
 *      id: string,
 *      adminId: string,              // 작업 수행 관리자 UID
 *      adminName: string,
 *      adminEmail: string,
 *      actionType: "사용자등록" | "사용자수정" | "사용자삭제" | "권한변경" | "마스킹권한변경",
 *      targetUserId: string,         // 대상 사용자 UID
 *      targetUser: string,           // 대상 사용자 이름
 *      changeDetails: string,        // 변경 내용 상세
 *      previousValue?: object,       // 변경 전 값
 *      newValue?: object,            // 변경 후 값
 *      ipAddress: string,
 *      userAgent: string,
 *      timestamp: Timestamp
 *    }
 * 
 * 2. 감사 로그 자동 기록 (Cloud Functions 또는 클라이언트)
 *    - 관리자 CRUD 작업 시 자동으로 auditLogs에 기록
 *    - 클라이언트 IP 주소 수집
 * 
 * 3. 엑셀 다운로드 (Cloud Functions)
 *    - 필터링된 로그 데이터를 Excel로 변환
 * 
 * 4. 보안
 *    - 감사 로그는 삭제 불가 (읽기 전용)
 *    - super 역할만 조회 가능
 * ========================================
 */

import { useState } from "react";
import { Search, Download, UserPlus, UserMinus, Edit, Shield } from "lucide-react";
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

interface AuditLog {
  id: number;
  adminName: string;
  adminEmail: string;
  actionType: "사용자등록" | "사용자수정" | "사용자삭제" | "권한변경" | "마스킹권한변경";
  targetUser: string;
  changeDetails: string;
  ipAddress: string;
  timestamp: string;
}

const mockAuditLogs: AuditLog[] = [
  {
    id: 1,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "사용자등록",
    targetUser: "김운영",
    changeDetails: "신규 BO 사용자 등록 (역할: 운영자)",
    ipAddress: "192.168.1.100",
    timestamp: "2024-06-15 10:30:00",
  },
  {
    id: 2,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "권한변경",
    targetUser: "김운영",
    changeDetails: "접근 메뉴 추가: 콘텐츠 관리, 고객지원",
    ipAddress: "192.168.1.100",
    timestamp: "2024-06-20 14:15:30",
  },
  {
    id: 3,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "사용자등록",
    targetUser: "이상담",
    changeDetails: "신규 BO 사용자 등록 (역할: 상담원)",
    ipAddress: "192.168.1.100",
    timestamp: "2024-09-01 09:00:00",
  },
  {
    id: 4,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "마스킹권한변경",
    targetUser: "김운영",
    changeDetails: "마스킹 해제 권한: 불가 → 가능",
    ipAddress: "192.168.1.100",
    timestamp: "2024-10-15 11:22:45",
  },
  {
    id: 5,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "사용자수정",
    targetUser: "이상담",
    changeDetails: "이메일 변경: cs_old@welcomelog.com → cs@welcomelog.com",
    ipAddress: "192.168.1.100",
    timestamp: "2024-11-10 16:40:20",
  },
  {
    id: 6,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "권한변경",
    targetUser: "이상담",
    changeDetails: "접근 메뉴 추가: 대시보드",
    ipAddress: "192.168.1.100",
    timestamp: "2024-12-01 13:55:00",
  },
  {
    id: 7,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "마스킹권한변경",
    targetUser: "김운영",
    changeDetails: "마스킹 해제 권한: 가능 → 불가",
    ipAddress: "192.168.1.100",
    timestamp: "2025-01-05 09:30:15",
  },
  {
    id: 8,
    adminName: "관리자",
    adminEmail: "admin@welcomelog.com",
    actionType: "사용자삭제",
    targetUser: "박퇴사",
    changeDetails: "BO 사용자 삭제 (퇴사)",
    ipAddress: "192.168.1.100",
    timestamp: "2025-02-28 17:00:00",
  },
];

const BOAuditLogs = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [selectedRows, setSelectedRows] = useState<number[]>([]);

  const filteredLogs = mockAuditLogs.filter((log) => {
    const matchesSearch =
      searchQuery === "" ||
      log.adminName.includes(searchQuery) ||
      log.targetUser.includes(searchQuery) ||
      log.changeDetails.includes(searchQuery);

    const matchesAction = actionFilter === "all" || log.actionType === actionFilter;

    return matchesSearch && matchesAction;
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
      case "사용자등록":
        return "bg-green-100 text-green-700";
      case "사용자삭제":
        return "bg-red-100 text-red-700";
      case "사용자수정":
        return "bg-blue-100 text-blue-700";
      case "권한변경":
        return "bg-purple-100 text-purple-700";
      case "마스킹권한변경":
        return "bg-orange-100 text-orange-700";
      default:
        return "";
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case "사용자등록":
        return <UserPlus className="h-3 w-3" />;
      case "사용자삭제":
        return <UserMinus className="h-3 w-3" />;
      case "사용자수정":
        return <Edit className="h-3 w-3" />;
      case "권한변경":
      case "마스킹권한변경":
        return <Shield className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const isAllSelected = filteredLogs.length > 0 && selectedRows.length === filteredLogs.length;

  return (
    <BOLayout breadcrumb={["보안 관리", "감사로그"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">감사로그</h1>
            <p className="text-sm text-muted-foreground mt-1">
              BO 사용자 관리에서 수행된 모든 변경 사항을 기록합니다.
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
            <div className="w-44">
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="행위 유형" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="사용자등록">사용자등록</SelectItem>
                  <SelectItem value="사용자수정">사용자수정</SelectItem>
                  <SelectItem value="사용자삭제">사용자삭제</SelectItem>
                  <SelectItem value="권한변경">권한변경</SelectItem>
                  <SelectItem value="마스킹권한변경">마스킹권한변경</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="관리자명, 대상 사용자, 변경 내용 검색"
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
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">수행자</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">행위 유형</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">대상 사용자</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">변경 내용</th>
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
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-medium">{log.adminName}</div>
                        <div className="text-xs text-muted-foreground">{log.adminEmail}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={`gap-1 ${getActionBadgeStyle(log.actionType)}`}>
                        {getActionIcon(log.actionType)}
                        {log.actionType}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 font-medium">{log.targetUser}</td>
                    <td className="py-3 px-4 max-w-[300px]">
                      <span className="text-muted-foreground">{log.changeDetails}</span>
                    </td>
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

export default BOAuditLogs;