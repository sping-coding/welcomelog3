/**
 * BOPaymentList.tsx
 * 
 * 백오피스 - 결제 내역 조회 페이지
 * - 결제 목록 조회 (검색, 필터링, 날짜 범위)
 * - 결제 상세 정보 모달
 * - 매출/환불 통계
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - payments 컬렉션 조회
 *    - 관리자 권한으로 전체 결제 내역 조회
 *    - 필터 조건에 따른 쿼리:
 *      where("type", "==", filter)        // 웰컴록, 구독, 연장
 *      where("status", "==", filter)      // 완료, 취소, 환불, 실패
 *      where("paidAt", ">=", startDate)
 *      where("paidAt", "<=", endDate)
 *    
 *    payments 컬렉션 구조:
 *    {
 *      id: string,
 *      paymentNo: string,          // 결제번호 (자동 생성)
 *      userId: string,             // 결제자 UID
 *      memberName: string,         // 결제자 이름
 *      email: string,              // 결제자 이메일
 *      type: "웰컴록" | "구독" | "연장",
 *      productName: string,        // 상품명
 *      amount: number,             // 결제 금액
 *      paymentMethod: string,      // 결제 수단
 *      status: "완료" | "취소" | "환불" | "실패",
 *      paidAt: Timestamp,          // 결제 일시
 *      canceledAt?: Timestamp,     // 취소/환불 일시
 *      refundAmount?: number,      // 환불 금액
 *      welcomeLogId?: string,      // 관련 웰컴록 ID
 *      subscriptionId?: string,    // 관련 구독 ID
 *      pgTransactionId: string     // PG사 거래 ID
 *    }
 * 
 * 2. 통계 집계
 *    - Cloud Functions로 일/주/월별 매출 통계 생성
 *    - 또는 클라이언트에서 실시간 집계 (소규모 데이터)
 * 
 * 3. 엑셀 다운로드 (Cloud Functions)
 *    - 조회된 결제 데이터를 Excel 파일로 변환
 *    - Firebase Storage에 임시 저장 후 다운로드 URL 반환
 * 
 * 4. 환불 처리 (결제 상세 모달에서)
 *    - Cloud Functions: /api/admin/refund
 *    - PG사 환불 API 호출
 *    - payments 문서 업데이트: status, canceledAt, refundAmount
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Calendar } from "lucide-react";
import { format } from "date-fns";
import BOLayout from "@/components/backoffice/BOLayout";

interface Payment {
  id: number;
  paymentNo: string;
  memberNo: string;
  memberName: string;
  email: string;
  type: "웰컴록" | "구독" | "연장";
  productName: string;
  amount: number;
  paymentMethod: string;
  status: "완료" | "취소" | "환불" | "실패";
  paidAt: string;
  canceledAt?: string;
  refundAmount?: number;
}

const mockPayments: Payment[] = [
  {
    id: 1,
    paymentNo: "PAY20251221001",
    memberNo: "1037197650",
    memberName: "이성우",
    email: "leesung@naver.com",
    type: "웰컴록",
    productName: "프리미엄 웰컴록",
    amount: 29000,
    paymentMethod: "신용카드 (****-1234)",
    status: "완료",
    paidAt: "2025-12-21 14:30:22",
  },
  {
    id: 2,
    paymentNo: "PAY20251220002",
    memberNo: "1047191874",
    memberName: "(주)이벤트플래닝",
    email: "contact@eventplanning.co.kr",
    type: "구독",
    productName: "프리미엄 구독 (연간)",
    amount: 290000,
    paymentMethod: "카카오페이",
    status: "완료",
    paidAt: "2025-12-20 10:15:33",
  },
  {
    id: 3,
    paymentNo: "PAY20251219003",
    memberNo: "1057186098",
    memberName: "백승훈",
    email: "baeksh@daum.net",
    type: "웰컴록",
    productName: "스탠다드 웰컴록",
    amount: 19000,
    paymentMethod: "네이버페이",
    status: "환불",
    paidAt: "2025-12-19 16:45:00",
    canceledAt: "2025-12-20 09:00:00",
    refundAmount: 19000,
  },
  {
    id: 4,
    paymentNo: "PAY20251218004",
    memberNo: "1067180322",
    memberName: "웨딩마스터",
    email: "info@weddingmaster.kr",
    type: "연장",
    productName: "웰컴록 연장 (30일)",
    amount: 9900,
    paymentMethod: "신용카드 (****-5678)",
    status: "완료",
    paidAt: "2025-12-18 11:20:00",
  },
  {
    id: 5,
    paymentNo: "PAY20251217005",
    memberNo: "1077174546",
    memberName: "백민지",
    email: "baekmj@gmail.com",
    type: "웰컴록",
    productName: "베이직 웰컴록",
    amount: 9900,
    paymentMethod: "토스페이",
    status: "실패",
    paidAt: "2025-12-17 09:30:00",
  },
];

const BOPaymentList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const filteredPayments = mockPayments.filter((payment) => {
    const matchesSearch =
      searchQuery === "" ||
      payment.memberName.includes(searchQuery) ||
      payment.email.includes(searchQuery) ||
      payment.paymentNo.includes(searchQuery);

    const matchesType = typeFilter === "all" || payment.type === typeFilter;
    const matchesStatus = statusFilter === "all" || payment.status === statusFilter;

    const paymentDate = payment.paidAt.split(" ")[0];
    const matchesStartDate = !startDate || paymentDate >= format(startDate, "yyyy-MM-dd");
    const matchesEndDate = !endDate || paymentDate <= format(endDate, "yyyy-MM-dd");

    return matchesSearch && matchesType && matchesStatus && matchesStartDate && matchesEndDate;
  });

  const handleViewDetail = (payment: Payment) => {
    setSelectedPayment(payment);
    setDetailModalOpen(true);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ko-KR", { style: "currency", currency: "KRW" }).format(amount);
  };

  const totalRevenue = mockPayments
    .filter((p) => p.status === "완료")
    .reduce((sum, p) => sum + p.amount, 0);

  const totalRefund = mockPayments
    .filter((p) => p.status === "환불")
    .reduce((sum, p) => sum + (p.refundAmount || 0), 0);

  return (
    <BOLayout breadcrumb={["구독/결제 관리", "결제 내역"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">결제 내역</h1>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="w-32">
              <label className="text-xs text-muted-foreground mb-1 block">유형</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="유형" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="웰컴록">웰컴록</SelectItem>
                  <SelectItem value="구독">구독</SelectItem>
                  <SelectItem value="연장">연장</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-32">
              <label className="text-xs text-muted-foreground mb-1 block">상태</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="완료">완료</SelectItem>
                  <SelectItem value="취소">취소</SelectItem>
                  <SelectItem value="환불">환불</SelectItem>
                  <SelectItem value="실패">실패</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">결제일</label>
              <div className="flex gap-2 items-center">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[130px] justify-start text-left font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "yyyy-MM-dd") : "시작일"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
                <span className="text-muted-foreground">~</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[130px] justify-start text-left font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "yyyy-MM-dd") : "종료일"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="회원명, 이메일, 결제번호 검색"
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
            <p className="text-sm text-muted-foreground">전체 결제</p>
            <p className="text-2xl font-bold">{mockPayments.length}건</p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">결제 완료</p>
            <p className="text-2xl font-bold text-green-600">
              {mockPayments.filter((p) => p.status === "완료").length}건
            </p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">총 매출</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(totalRevenue)}</p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">환불 금액</p>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totalRefund)}</p>
          </Card>
        </div>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredPayments.length}</strong> 건
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">결제번호</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원정보</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">유형</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">상품명</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">금액</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">결제수단</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상태</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">결제일시</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상세</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4 font-mono text-xs">{payment.paymentNo}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium">{payment.memberName}</p>
                        <p className="text-xs text-muted-foreground">{payment.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline">{payment.type}</Badge>
                    </td>
                    <td className="py-3 px-4 max-w-[150px] truncate">{payment.productName}</td>
                    <td className="py-3 px-4 text-right font-medium">{formatCurrency(payment.amount)}</td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">{payment.paymentMethod}</td>
                    <td className="py-3 px-4 text-center">
                      <Badge
                        className={
                          payment.status === "완료"
                            ? "bg-green-500"
                            : payment.status === "환불"
                            ? "bg-orange-500"
                            : payment.status === "실패"
                            ? "bg-red-500"
                            : "bg-gray-500"
                        }
                      >
                        {payment.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">{payment.paidAt}</td>
                    <td className="py-3 px-4 text-center">
                      <Button variant="ghost" size="sm" onClick={() => handleViewDetail(payment)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Payment Detail Modal */}
        <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>결제 상세</DialogTitle>
            </DialogHeader>
            {selectedPayment && (
              <div className="space-y-6 py-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm">{selectedPayment.paymentNo}</span>
                  <Badge
                    className={
                      selectedPayment.status === "완료"
                        ? "bg-green-500"
                        : selectedPayment.status === "환불"
                        ? "bg-orange-500"
                        : selectedPayment.status === "실패"
                        ? "bg-red-500"
                        : "bg-gray-500"
                    }
                  >
                    {selectedPayment.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">회원 정보</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">회원번호</span>
                        <span>{selectedPayment.memberNo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">회원명</span>
                        <span>{selectedPayment.memberName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">이메일</span>
                        <span>{selectedPayment.email}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">결제 정보</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">결제 유형</span>
                        <span>{selectedPayment.type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">상품명</span>
                        <span>{selectedPayment.productName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">결제 수단</span>
                        <span>{selectedPayment.paymentMethod}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <h4 className="font-semibold mb-3">금액 정보</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">결제 금액</span>
                      <span className="font-bold text-lg">{formatCurrency(selectedPayment.amount)}</span>
                    </div>
                    {selectedPayment.refundAmount && (
                      <div className="flex justify-between text-red-600">
                        <span>환불 금액</span>
                        <span className="font-bold">-{formatCurrency(selectedPayment.refundAmount)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <h4 className="font-semibold mb-3">일시 정보</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">결제 일시</span>
                      <span>{selectedPayment.paidAt}</span>
                    </div>
                    {selectedPayment.canceledAt && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">취소/환불 일시</span>
                        <span>{selectedPayment.canceledAt}</span>
                      </div>
                    )}
                  </div>
                </div>

                {selectedPayment.status === "완료" && (
                  <div className="flex gap-2 pt-4">
                    <Button variant="outline" className="text-red-600 hover:text-red-700">
                      환불 처리
                    </Button>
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

export default BOPaymentList;
