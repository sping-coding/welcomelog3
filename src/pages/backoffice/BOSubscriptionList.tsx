/**
 * BOSubscriptionList.tsx
 * 
 * 백오피스 - 구독 현황 페이지
 * - 구독 목록 조회 (검색, 필터링)
 * - 구독 상세 정보 모달
 * - 구독 통계 (활성 구독 수, 이번 달 매출, 자동결제 비율)
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - subscriptions 컬렉션 조회
 *    - 관리자 권한으로 전체 구독 현황 조회
 *    - 필터 조건에 따른 쿼리:
 *      where("plan", "==", filter)
 *      where("status", "==", filter)
 *    
 *    subscriptions 컬렉션 구조:
 *    {
 *      id: string,
 *      userId: string,              // 구독자 UID
 *      memberName: string,          // 회원명
 *      email: string,
 *      phone: string,
 *      plan: "Basic" | "Premium" | "Enterprise",
 *      status: "활성" | "만료" | "취소",
 *      startDate: Timestamp,        // 시작일
 *      endDate: Timestamp,          // 만료일
 *      amount: number,              // 월 결제 금액
 *      autoRenewal: boolean,        // 자동결제 여부
 *      paymentMethod: string,       // 결제 수단
 *      billingKey?: string,         // 암호화된 빌링키
 *      createdAt: Timestamp,
 *      updatedAt: Timestamp
 *    }
 * 
 * 2. 구독자 정보 조회
 *    - users/{userId} 문서에서 추가 정보 조회
 *    - 또는 subscriptions 문서에 비정규화 저장
 * 
 * 3. 결제 내역 조회
 *    - payments 컬렉션에서 subscriptionId로 필터
 *    - 해당 구독의 모든 결제 기록 표시
 * 
 * 4. 통계 집계
 *    - 활성 구독: where("status", "==", "활성") count
 *    - 이번 달 매출: 이번 달 payments 합계 (Cloud Functions 권장)
 *    - 자동결제 비율: autoRenewal true 비율 계산
 * 
 * 5. 구독 관리 (Cloud Functions)
 *    - 요금제 변경: /api/admin/changeSubscriptionPlan
 *    - 구독 해지: /api/admin/cancelSubscription
 *    - 해지 시 PG사 자동결제 해지 API 호출
 * 
 * 6. 엑셀 다운로드 (Cloud Functions)
 *    - 조회된 구독 데이터를 Excel 파일로 변환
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
import BOLayout from "@/components/backoffice/BOLayout";

interface Subscription {
  id: number;
  memberNo: string;
  memberName: string;
  email: string;
  phone: string;
  plan: "Basic" | "Premium" | "Enterprise";
  status: "활성" | "만료" | "취소";
  startDate: string;
  endDate: string;
  amount: number;
  autoRenewal: boolean;
  paymentMethod: string;
  paymentHistory: { date: string; amount: number; status: string }[];
}

const mockSubscriptions: Subscription[] = [
  { 
    id: 1, memberNo: "1037197650", memberName: "이 *우", email: "kim****@naver.com", phone: "010-****-5131",
    plan: "Premium", status: "활성", startDate: "2025-12-01", endDate: "2026-12-01", amount: 99000, autoRenewal: true,
    paymentMethod: "신용카드 (****-1234)",
    paymentHistory: [
      { date: "2025-12-01", amount: 99000, status: "완료" },
      { date: "2024-12-01", amount: 99000, status: "완료" },
    ]
  },
  { 
    id: 2, memberNo: "1057186098", memberName: "백 *훈", email: "baek****@daum.net", phone: "010-****-3456",
    plan: "Basic", status: "활성", startDate: "2025-11-15", endDate: "2026-11-15", amount: 49000, autoRenewal: true,
    paymentMethod: "카카오페이",
    paymentHistory: [
      { date: "2025-11-15", amount: 49000, status: "완료" },
    ]
  },
  { 
    id: 3, memberNo: "1087654321", memberName: "김 *미", email: "kim2****@gmail.com", phone: "010-****-7890",
    plan: "Enterprise", status: "활성", startDate: "2025-10-01", endDate: "2026-10-01", amount: 199000, autoRenewal: false,
    paymentMethod: "계좌이체",
    paymentHistory: [
      { date: "2025-10-01", amount: 199000, status: "완료" },
    ]
  },
  { 
    id: 4, memberNo: "1098765432", memberName: "정 *수", email: "jung****@naver.com", phone: "010-****-8901",
    plan: "Premium", status: "만료", startDate: "2024-12-01", endDate: "2025-12-01", amount: 99000, autoRenewal: false,
    paymentMethod: "신용카드 (****-5678)",
    paymentHistory: [
      { date: "2024-12-01", amount: 99000, status: "완료" },
    ]
  },
  { 
    id: 5, memberNo: "1109876543", memberName: "최 *희", email: "choi****@daum.net", phone: "010-****-9012",
    plan: "Basic", status: "취소", startDate: "2025-06-01", endDate: "2025-09-01", amount: 49000, autoRenewal: false,
    paymentMethod: "네이버페이",
    paymentHistory: [
      { date: "2025-06-01", amount: 49000, status: "완료" },
      { date: "2025-09-01", amount: 49000, status: "환불" },
    ]
  },
];

const BOSubscriptionList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);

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

  const handleViewDetail = (sub: Subscription) => {
    setSelectedSubscription(sub);
    setDetailModalOpen(true);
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
                      <Button variant="ghost" size="sm" onClick={() => handleViewDetail(sub)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Subscription Detail Modal */}
        <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-lg">구독 상세</DialogTitle>
                {selectedSubscription && (
                  <div className="flex items-center gap-2">
                    <Badge className={
                      selectedSubscription.plan === "Enterprise"
                        ? "bg-purple-500"
                        : selectedSubscription.plan === "Premium"
                        ? "bg-primary"
                        : "bg-muted"
                    }>
                      {selectedSubscription.plan}
                    </Badge>
                    <Badge className={
                      selectedSubscription.status === "활성"
                        ? "bg-green-500"
                        : selectedSubscription.status === "만료"
                        ? "bg-orange-500"
                        : "bg-red-500"
                    }>
                      {selectedSubscription.status}
                    </Badge>
                  </div>
                )}
              </div>
            </DialogHeader>

            {selectedSubscription && (
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">회원 정보</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">회원번호</span>
                        <span>{selectedSubscription.memberNo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">회원명</span>
                        <span>{selectedSubscription.memberName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">이메일</span>
                        <span>{selectedSubscription.email}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">연락처</span>
                        <span>{selectedSubscription.phone}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">구독 정보</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">구독 플랜</span>
                        <span className="font-medium">{selectedSubscription.plan}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">월 결제 금액</span>
                        <span className="font-medium">{formatCurrency(selectedSubscription.amount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">결제 수단</span>
                        <span>{selectedSubscription.paymentMethod}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">자동 결제</span>
                        <span>{selectedSubscription.autoRenewal ? "사용" : "미사용"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <h4 className="font-semibold mb-3">구독 기간</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">시작일</span>
                      <span>{selectedSubscription.startDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">만료일</span>
                      <span>{selectedSubscription.endDate}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <h4 className="font-semibold mb-3">결제 내역</h4>
                  <div className="space-y-2">
                    {selectedSubscription.paymentHistory.map((payment, index) => (
                      <div key={index} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded">
                        <span>{payment.date}</span>
                        <span className="font-medium">{formatCurrency(payment.amount)}</span>
                        <Badge className={payment.status === "완료" ? "bg-green-500" : "bg-orange-500"}>
                          {payment.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedSubscription.status === "활성" && (
                  <div className="flex gap-2 pt-4">
                    <Button variant="outline">요금제 변경</Button>
                    <Button variant="outline" className="text-red-600 hover:text-red-700">구독 해지</Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </BOLayout>
  );
};

export default BOSubscriptionList;
