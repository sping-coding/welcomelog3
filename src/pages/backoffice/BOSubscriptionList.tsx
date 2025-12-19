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

interface Subscription {
  id: number;
  memberNo: string;
  memberName: string;
  email: string;
  plan: "Basic" | "Premium" | "Enterprise";
  status: "활성" | "만료" | "취소";
  startDate: string;
  endDate: string;
  amount: number;
  autoRenewal: boolean;
}

const mockSubscriptions: Subscription[] = [
  { id: 1, memberNo: "1037197650", memberName: "이 *우", email: "kim****@naver.com", plan: "Premium", status: "활성", startDate: "2025-12-01", endDate: "2026-12-01", amount: 99000, autoRenewal: true },
  { id: 2, memberNo: "1057186098", memberName: "백 *훈", email: "baek****@daum.net", plan: "Basic", status: "활성", startDate: "2025-11-15", endDate: "2026-11-15", amount: 49000, autoRenewal: true },
  { id: 3, memberNo: "1087654321", memberName: "김 *미", email: "kim2****@gmail.com", plan: "Enterprise", status: "활성", startDate: "2025-10-01", endDate: "2026-10-01", amount: 199000, autoRenewal: false },
  { id: 4, memberNo: "1098765432", memberName: "정 *수", email: "jung****@naver.com", plan: "Premium", status: "만료", startDate: "2024-12-01", endDate: "2025-12-01", amount: 99000, autoRenewal: false },
  { id: 5, memberNo: "1109876543", memberName: "최 *희", email: "choi****@daum.net", plan: "Basic", status: "취소", startDate: "2025-06-01", endDate: "2025-09-01", amount: 49000, autoRenewal: false },
];

const BOSubscriptionList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredSubscriptions = mockSubscriptions.filter((sub) => {
    const matchesSearch =
      searchQuery === "" ||
      sub.memberName.includes(searchQuery) ||
      sub.email.includes(searchQuery);

    const matchesPlan = planFilter === "all" || sub.plan === planFilter;
    const matchesStatus = statusFilter === "all" || sub.status === statusFilter;

    return matchesSearch && matchesPlan && matchesStatus;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW" }).format(amount);
  };

  return (
    <BOLayout breadcrumb={["구독/결제 관리", "구독 현황"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">구독 현황</h1>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="flex flex-wrap gap-4">
            <div className="w-32">
              <Select value={planFilter} onValueChange={setPlanFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="플랜" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="Basic">Basic</SelectItem>
                  <SelectItem value="Premium">Premium</SelectItem>
                  <SelectItem value="Enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-32">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="활성">활성</SelectItem>
                  <SelectItem value="만료">만료</SelectItem>
                  <SelectItem value="취소">취소</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="회원명 또는 이메일 검색"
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

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">전체 구독</p>
            <p className="text-2xl font-bold">{mockSubscriptions.length}</p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">활성 구독</p>
            <p className="text-2xl font-bold text-green-600">
              {mockSubscriptions.filter((s) => s.status === "활성").length}
            </p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">이번 달 매출</p>
            <p className="text-2xl font-bold text-primary">₩12,450,000</p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">자동결제 비율</p>
            <p className="text-2xl font-bold">68%</p>
          </Card>
        </div>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredSubscriptions.length}</strong> 건
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원번호</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원명</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이메일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">플랜</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">상태</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">시작일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">만료일</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">금액</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">자동결제</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상세</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubscriptions.map((sub) => (
                  <tr key={sub.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{sub.memberNo}</td>
                    <td className="py-3 px-4 font-medium">{sub.memberName}</td>
                    <td className="py-3 px-4 text-muted-foreground">{sub.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        sub.plan === "Enterprise"
                          ? "bg-purple-100 text-purple-700"
                          : sub.plan === "Premium"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {sub.plan}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        sub.status === "활성"
                          ? "bg-green-100 text-green-700"
                          : sub.status === "만료"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">{sub.startDate}</td>
                    <td className="py-3 px-4">{sub.endDate}</td>
                    <td className="py-3 px-4 text-right">{formatCurrency(sub.amount)}</td>
                    <td className="py-3 px-4 text-center">
                      {sub.autoRenewal ? (
                        <span className="text-green-600">O</span>
                      ) : (
                        <span className="text-muted-foreground">X</span>
                      )}
                    </td>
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

export default BOSubscriptionList;
