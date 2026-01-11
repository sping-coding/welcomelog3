/**
 * BODashboard.tsx
 * 
 * 백오피스 - 대시보드 페이지
 * - 5개 아코디언 섹션으로 구성된 통계 대시보드
 * - 회원 통계, 구독 통계, 매출 통계, 환불 통계, 1:1 문의 통계
 * 
 * ========================================
 * 🔥 FIREBASE 연동 가이드
 * ========================================
 * 
 * 📌 1. Firestore 컬렉션 구조
 * 
 * [users 컬렉션] - 회원 정보
 * /users/{userId}
 * {
 *   name: string,              // 회원명
 *   email: string,             // 이메일
 *   type: "개인" | "기업",      // 회원 유형
 *   createdAt: Timestamp,      // 가입일
 *   updatedAt: Timestamp       // 수정일
 * }
 * 
 * [subscriptions 컬렉션] - 구독 정보
 * /subscriptions/{subscriptionId}
 * {
 *   userId: string,            // 회원 ID (users 컬렉션 참조)
 *   plan: "light" | "premium", // 요금제 유형
 *   status: "활성" | "해지예정" | "해지",  // 구독 상태
 *   startDate: Timestamp,      // 구독 시작일
 *   endDate: Timestamp,        // 구독 종료일
 *   createdAt: Timestamp       // 생성일
 * }
 * 
 * [payments 컬렉션] - 결제 정보
 * /payments/{paymentId}
 * {
 *   userId: string,            // 회원 ID
 *   subscriptionId: string,    // 구독 ID (선택)
 *   welcomeLogId: string,      // 웰컴록 ID (선택)
 *   amount: number,            // 결제 금액
 *   status: "완료" | "취소" | "환불",  // 결제 상태
 *   paymentMethod: string,     // 결제 수단
 *   createdAt: Timestamp       // 결제일
 * }
 * 
 * [refunds 컬렉션] - 환불 정보
 * /refunds/{refundId}
 * {
 *   paymentId: string,         // 원결제 ID
 *   userId: string,            // 회원 ID
 *   amount: number,            // 환불 금액
 *   reason: string,            // 환불 사유
 *   status: "처리중" | "완료", // 환불 상태
 *   createdAt: Timestamp       // 환불 요청일
 * }
 * 
 * [inquiries 컬렉션] - 1:1 문의
 * /inquiries/{inquiryId}
 * {
 *   userId: string,            // 회원 ID
 *   title: string,             // 문의 제목
 *   content: string,           // 문의 내용
 *   status: "대기" | "처리중" | "완료",  // 처리 상태
 *   createdAt: Timestamp,      // 문의 등록일
 *   answeredAt: Timestamp      // 답변일 (선택)
 * }
 * 
 * 📌 2. 통계 데이터 집계 (Cloud Functions 권장)
 * 
 * [stats/dashboard 문서] - 대시보드 실시간 통계
 * /stats/dashboard
 * {
 *   // 회원 통계
 *   totalMembers: number,           // 전체 회원 수
 *   thisMonthMembers: number,       // 이번 달 가입 회원 수
 *   memberGrowthRate: number,       // 회원 증가율 (%)
 *   
 *   // 구독 통계
 *   totalSubscribers: number,       // 전체 구독자 수
 *   thisMonthSubscribers: number,   // 이번 달 신규 구독자 수
 *   lightSubscribers: number,       // 라이트 요금제 구독자 수
 *   premiumSubscribers: number,     // 프리미엄 요금제 구독자 수
 *   
 *   // 문의 통계
 *   pendingInquiries: number,       // 미처리 문의 건수
 *   
 *   updatedAt: Timestamp            // 마지막 업데이트 시간
 * }
 * 
 * [stats/monthly/{year}/{month}] - 월별 집계 데이터
 * /stats/monthly/2025/01
 * {
 *   members: number,          // 해당 월 신규 회원 수
 *   subscribers: {
 *     light: number,          // 라이트 신규 구독
 *     premium: number         // 프리미엄 신규 구독
 *   },
 *   revenue: number,          // 해당 월 매출액
 *   refunds: {
 *     count: number,          // 환불 건수
 *     amount: number          // 환불 금액
 *   },
 *   inquiries: number         // 문의 건수
 * }
 * 
 * [stats/yearly/{year}] - 연도별 집계 데이터
 * /stats/yearly/2025
 * {
 *   members: number,          // 해당 연도 총 회원 수
 *   subscribers: {
 *     light: number,
 *     premium: number
 *   },
 *   revenue: number,
 *   refunds: {
 *     count: number,
 *     amount: number
 *   },
 *   inquiries: number
 * }
 * 
 * 📌 3. 데이터 조회 예시 코드
 * 
 * // 대시보드 통계 조회
 * const dashboardRef = doc(db, "stats", "dashboard");
 * const dashboardSnap = await getDoc(dashboardRef);
 * const stats = dashboardSnap.data();
 * 
 * // 월별 데이터 조회 (2025년)
 * const monthlyRef = collection(db, "stats", "monthly", "2025");
 * const monthlySnap = await getDocs(monthlyRef);
 * const monthlyData = monthlySnap.docs.map(doc => ({
 *   month: doc.id,
 *   ...doc.data()
 * }));
 * 
 * // 이번 달 가입 회원 수 직접 조회
 * const startOfMonth = new Date(2025, 0, 1); // 1월 1일
 * const endOfMonth = new Date(2025, 1, 0);   // 1월 마지막 날
 * const usersRef = collection(db, "users");
 * const q = query(usersRef, 
 *   where("createdAt", ">=", startOfMonth),
 *   where("createdAt", "<=", endOfMonth)
 * );
 * const usersSnap = await getDocs(q);
 * const thisMonthMembers = usersSnap.size;
 * 
 * // 구독자 수 조회 (요금제별)
 * const subsRef = collection(db, "subscriptions");
 * const activeQuery = query(subsRef, where("status", "==", "활성"));
 * const lightQuery = query(subsRef, 
 *   where("status", "==", "활성"),
 *   where("plan", "==", "light")
 * );
 * 
 * // 미처리 문의 건수 조회
 * const inquiriesRef = collection(db, "inquiries");
 * const pendingQuery = query(inquiriesRef, where("status", "==", "대기"));
 * 
 * ========================================
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Crown, CreditCard, RefreshCcw, MessageSquare, TrendingUp, TrendingDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import BOLayout from "@/components/backoffice/BOLayout";

// 현재 연도
const CURRENT_YEAR = 2025;

// Mock data for charts
const monthlyMemberData = [
  { name: "1월", value: 120 },
  { name: "2월", value: 150 },
  { name: "3월", value: 180 },
  { name: "4월", value: 220 },
  { name: "5월", value: 260 },
  { name: "6월", value: 310 },
  { name: "7월", value: 350 },
  { name: "8월", value: 390 },
  { name: "9월", value: 450 },
  { name: "10월", value: 520 },
  { name: "11월", value: 580 },
  { name: "12월", value: 650 },
];

const yearlyMemberData = [
  { name: "2020", value: 450 },
  { name: "2021", value: 820 },
  { name: "2022", value: 1150 },
  { name: "2023", value: 1580 },
  { name: "2024", value: 2100 },
  { name: "2025", value: 2850 },
];

const monthlySubscriberData = [
  { name: "1월", light: 80, premium: 40 },
  { name: "2월", light: 95, premium: 48 },
  { name: "3월", light: 110, premium: 55 },
  { name: "4월", light: 130, premium: 65 },
  { name: "5월", light: 150, premium: 75 },
  { name: "6월", light: 175, premium: 88 },
  { name: "7월", light: 200, premium: 100 },
  { name: "8월", light: 220, premium: 110 },
  { name: "9월", light: 250, premium: 125 },
  { name: "10월", light: 280, premium: 140 },
  { name: "11월", light: 300, premium: 150 },
  { name: "12월", light: 312, premium: 144 },
];

const yearlySubscriberData = [
  { name: "2020", light: 120, premium: 60 },
  { name: "2021", light: 220, premium: 110 },
  { name: "2022", light: 350, premium: 175 },
  { name: "2023", light: 520, premium: 260 },
  { name: "2024", light: 750, premium: 375 },
  { name: "2025", light: 980, premium: 490 },
];

const monthlyRevenueData = [
  { name: "1월", value: 8500000 },
  { name: "2월", value: 9200000 },
  { name: "3월", value: 10500000 },
  { name: "4월", value: 11800000 },
  { name: "5월", value: 12200000 },
  { name: "6월", value: 13500000 },
  { name: "7월", value: 14200000 },
  { name: "8월", value: 15800000 },
  { name: "9월", value: 16500000 },
  { name: "10월", value: 17200000 },
  { name: "11월", value: 18500000 },
  { name: "12월", value: 19800000 },
];

const yearlyRevenueData = [
  { name: "2020", value: 45000000 },
  { name: "2021", value: 78000000 },
  { name: "2022", value: 125000000 },
  { name: "2023", value: 185000000 },
  { name: "2024", value: 265000000 },
  { name: "2025", value: 350000000 },
];

const monthlyRefundData = [
  { name: "1월", count: 5, amount: 450000 },
  { name: "2월", count: 3, amount: 280000 },
  { name: "3월", count: 7, amount: 620000 },
  { name: "4월", count: 4, amount: 380000 },
  { name: "5월", count: 6, amount: 550000 },
  { name: "6월", count: 8, amount: 720000 },
  { name: "7월", count: 5, amount: 480000 },
  { name: "8월", count: 9, amount: 850000 },
  { name: "9월", count: 6, amount: 580000 },
  { name: "10월", count: 7, amount: 650000 },
  { name: "11월", count: 4, amount: 380000 },
  { name: "12월", count: 5, amount: 450000 },
];

const yearlyRefundData = [
  { name: "2020", count: 25, amount: 2200000 },
  { name: "2021", count: 38, amount: 3500000 },
  { name: "2022", count: 52, amount: 4800000 },
  { name: "2023", count: 68, amount: 6200000 },
  { name: "2024", count: 75, amount: 7100000 },
  { name: "2025", count: 69, amount: 6390000 },
];

const monthlyInquiryData = [
  { name: "1월", value: 45 },
  { name: "2월", value: 52 },
  { name: "3월", value: 68 },
  { name: "4월", value: 58 },
  { name: "5월", value: 72 },
  { name: "6월", value: 85 },
  { name: "7월", value: 78 },
  { name: "8월", value: 92 },
  { name: "9월", value: 88 },
  { name: "10월", value: 95 },
  { name: "11월", value: 82 },
  { name: "12월", value: 75 },
];

const yearlyInquiryData = [
  { name: "2020", value: 320 },
  { name: "2021", value: 480 },
  { name: "2022", value: 650 },
  { name: "2023", value: 820 },
  { name: "2024", value: 950 },
  { name: "2025", value: 890 },
];

type PeriodType = "thisMonth" | "3months" | "6months" | "thisYear";

const BODashboard = () => {
  // State for period selections
  const [revenuePeriod, setRevenuePeriod] = useState<PeriodType>("thisMonth");
  const [refundCountPeriod, setRefundCountPeriod] = useState<PeriodType>("thisMonth");
  const [refundAmountPeriod, setRefundAmountPeriod] = useState<PeriodType>("thisMonth");
  const [inquiryPeriod, setInquiryPeriod] = useState<PeriodType>("thisMonth");

  // State for chart view type
  const [memberChartView, setMemberChartView] = useState<"monthly" | "yearly">("monthly");
  const [subscriberChartView, setSubscriberChartView] = useState<"monthly" | "yearly">("monthly");
  const [revenueChartView, setRevenueChartView] = useState<"monthly" | "yearly">("monthly");
  const [refundChartView, setRefundChartView] = useState<"monthly" | "yearly">("monthly");
  const [inquiryChartView, setInquiryChartView] = useState<"monthly" | "yearly">("monthly");

  // Mock statistics by period
  const revenueByPeriod: Record<PeriodType, string> = {
    thisMonth: "₩19,800,000",
    "3months": "₩54,500,000",
    "6months": "₩102,000,000",
    thisYear: "₩157,700,000",
  };

  const refundCountByPeriod: Record<PeriodType, number> = {
    thisMonth: 5,
    "3months": 16,
    "6months": 35,
    thisYear: 69,
  };

  const refundAmountByPeriod: Record<PeriodType, string> = {
    thisMonth: "₩450,000",
    "3months": "₩1,480,000",
    "6months": "₩3,110,000",
    thisYear: "₩6,390,000",
  };

  const inquiryCountByPeriod: Record<PeriodType, number> = {
    thisMonth: 75,
    "3months": 265,
    "6months": 520,
    thisYear: 890,
  };

  const formatCurrency = (value: number) => {
    return `₩${value.toLocaleString()}`;
  };

  // 차트 제목에 표시할 연도/기간 텍스트
  const getChartTitle = (baseTitle: string, chartView: "monthly" | "yearly") => {
    if (chartView === "monthly") {
      return `${baseTitle} (${CURRENT_YEAR}년 월별)`;
    }
    return `${baseTitle} (2020~${CURRENT_YEAR}년)`;
  };

  return (
    <BOLayout breadcrumb={["대시보드"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">대시보드</h1>

        <Accordion type="multiple" defaultValue={["members", "subscribers", "revenue", "refunds", "inquiries"]} className="space-y-4">
          {/* 1. 회원 통계 */}
          <AccordionItem value="members" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-primary" />
                <span className="text-lg font-semibold">회원 통계</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">전체 회원 수</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">2,850</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+12%</span>
                        <span>지난 달 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">이번 달 등록 회원 수</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">89</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+15%</span>
                        <span>지난 달 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">이번 달 전환 회원 수</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">12</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+8%</span>
                        <span>지난 달 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Chart */}
                <Card className="bg-muted/30">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">
                      {getChartTitle("회원 현황 그래프", memberChartView)}
                    </CardTitle>
                    <Select value={memberChartView} onValueChange={(v) => setMemberChartView(v as "monthly" | "yearly")}>
                      <SelectTrigger className="h-8 w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">월별</SelectItem>
                        <SelectItem value="yearly">년도별</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={memberChartView === "monthly" ? monthlyMemberData : yearlyMemberData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="name" className="text-xs" />
                          <YAxis className="text-xs" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--popover))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value: number) => [`${value}명`, '회원 수']}
                          />
                          <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: 'hsl(var(--primary))' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 2. 구독 통계 */}
          <AccordionItem value="subscribers" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <Crown className="h-5 w-5 text-primary" />
                <span className="text-lg font-semibold">구독 통계</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">전체 구독자 수</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">456</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+18%</span>
                        <span>지난 달 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">이번 달 구독자 수</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">32</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+25%</span>
                        <span>지난 달 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">라이트 요금제</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-blue-600">312</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+10%</span>
                        <span>지난 달 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">프리미엄 요금제</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-amber-600">144</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+25%</span>
                        <span>지난 달 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Chart */}
                <Card className="bg-muted/30">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">
                      {getChartTitle("구독자 현황 그래프", subscriberChartView)}
                    </CardTitle>
                    <Select value={subscriberChartView} onValueChange={(v) => setSubscriberChartView(v as "monthly" | "yearly")}>
                      <SelectTrigger className="h-8 w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">월별</SelectItem>
                        <SelectItem value="yearly">년도별</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={subscriberChartView === "monthly" ? monthlySubscriberData : yearlySubscriberData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="name" className="text-xs" />
                          <YAxis className="text-xs" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--popover))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value: number, name: string) => [`${value}명`, name === 'light' ? '라이트' : '프리미엄']}
                          />
                          <Bar dataKey="light" fill="#3B82F6" name="라이트" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="premium" fill="#F59E0B" name="프리미엄" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex items-center justify-center gap-6 mt-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-blue-500"></div>
                        <span className="text-sm text-muted-foreground">라이트</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-amber-500"></div>
                        <span className="text-sm text-muted-foreground">프리미엄</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 3. 매출 통계 */}
          <AccordionItem value="revenue" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-primary" />
                <span className="text-lg font-semibold">매출 통계</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="space-y-6">
                {/* Stats Card with Period Selector */}
                <Card className="bg-muted/30">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">매출액 현황</CardTitle>
                    <Select value={revenuePeriod} onValueChange={(v) => setRevenuePeriod(v as PeriodType)}>
                      <SelectTrigger className="h-8 w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="thisMonth">이번달</SelectItem>
                        <SelectItem value="3months">최근 3개월</SelectItem>
                        <SelectItem value="6months">최근 6개월</SelectItem>
                        <SelectItem value="thisYear">올해</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-green-600">{revenueByPeriod[revenuePeriod]}</div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <TrendingUp className="h-3 w-3 text-green-500" />
                      <span className="text-green-500">+23%</span>
                      <span>전기 대비</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Chart */}
                <Card className="bg-muted/30">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">
                      {getChartTitle("매출 현황 그래프", revenueChartView)}
                    </CardTitle>
                    <Select value={revenueChartView} onValueChange={(v) => setRevenueChartView(v as "monthly" | "yearly")}>
                      <SelectTrigger className="h-8 w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">월별</SelectItem>
                        <SelectItem value="yearly">년도별</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={revenueChartView === "monthly" ? monthlyRevenueData : yearlyRevenueData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="name" className="text-xs" />
                          <YAxis className="text-xs" tickFormatter={(value) => `₩${(value / 1000000).toFixed(0)}M`} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--popover))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value: number) => [formatCurrency(value), '매출']}
                          />
                          <Bar dataKey="value" fill="#22C55E" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 4. 환불 통계 */}
          <AccordionItem value="refunds" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <RefreshCcw className="h-5 w-5 text-primary" />
                <span className="text-lg font-semibold">환불 통계</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-muted/30">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">환불 건수 현황</CardTitle>
                      <Select value={refundCountPeriod} onValueChange={(v) => setRefundCountPeriod(v as PeriodType)}>
                        <SelectTrigger className="h-8 w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="thisMonth">이번달</SelectItem>
                          <SelectItem value="3months">최근 3개월</SelectItem>
                          <SelectItem value="6months">최근 6개월</SelectItem>
                          <SelectItem value="thisYear">올해</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-red-600">{refundCountByPeriod[refundCountPeriod]}건</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingDown className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">-8%</span>
                        <span>전기 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">환불액 현황</CardTitle>
                      <Select value={refundAmountPeriod} onValueChange={(v) => setRefundAmountPeriod(v as PeriodType)}>
                        <SelectTrigger className="h-8 w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="thisMonth">이번달</SelectItem>
                          <SelectItem value="3months">최근 3개월</SelectItem>
                          <SelectItem value="6months">최근 6개월</SelectItem>
                          <SelectItem value="thisYear">올해</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-red-600">{refundAmountByPeriod[refundAmountPeriod]}</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingDown className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">-5%</span>
                        <span>전기 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Chart */}
                <Card className="bg-muted/30">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">
                      {getChartTitle("환불 현황 그래프", refundChartView)}
                    </CardTitle>
                    <Select value={refundChartView} onValueChange={(v) => setRefundChartView(v as "monthly" | "yearly")}>
                      <SelectTrigger className="h-8 w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">월별</SelectItem>
                        <SelectItem value="yearly">년도별</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={refundChartView === "monthly" ? monthlyRefundData : yearlyRefundData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="name" className="text-xs" />
                          <YAxis yAxisId="left" className="text-xs" />
                          <YAxis yAxisId="right" orientation="right" className="text-xs" tickFormatter={(value) => `₩${(value / 10000).toFixed(0)}만`} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--popover))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value: number, name: string) => {
                              if (name === 'count') return [`${value}건`, '환불 건수'];
                              return [formatCurrency(value), '환불액'];
                            }}
                          />
                          <Line yAxisId="left" type="monotone" dataKey="count" stroke="#EF4444" strokeWidth={2} dot={{ fill: '#EF4444' }} name="count" />
                          <Line yAxisId="right" type="monotone" dataKey="amount" stroke="#F97316" strokeWidth={2} dot={{ fill: '#F97316' }} name="amount" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex items-center justify-center gap-6 mt-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-red-500"></div>
                        <span className="text-sm text-muted-foreground">환불 건수</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded bg-orange-500"></div>
                        <span className="text-sm text-muted-foreground">환불액</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* 5. 1:1 문의 통계 */}
          <AccordionItem value="inquiries" className="border rounded-lg bg-card px-4">
            <AccordionTrigger className="hover:no-underline py-4">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-primary" />
                <span className="text-lg font-semibold">1:1 문의 통계</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="pb-6">
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">미처리 문의 건 현황</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-amber-600">8건</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingDown className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">-3건</span>
                        <span>어제 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted/30">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">1:1 문의 건수</CardTitle>
                      <Select value={inquiryPeriod} onValueChange={(v) => setInquiryPeriod(v as PeriodType)}>
                        <SelectTrigger className="h-8 w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="thisMonth">이번달</SelectItem>
                          <SelectItem value="3months">최근 3개월</SelectItem>
                          <SelectItem value="6months">최근 6개월</SelectItem>
                          <SelectItem value="thisYear">올해</SelectItem>
                        </SelectContent>
                      </Select>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">{inquiryCountByPeriod[inquiryPeriod]}건</div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-green-500">+12%</span>
                        <span>전기 대비</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Chart */}
                <Card className="bg-muted/30">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">
                      {getChartTitle("1:1 문의 현황 그래프", inquiryChartView)}
                    </CardTitle>
                    <Select value={inquiryChartView} onValueChange={(v) => setInquiryChartView(v as "monthly" | "yearly")}>
                      <SelectTrigger className="h-8 w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">월별</SelectItem>
                        <SelectItem value="yearly">년도별</SelectItem>
                      </SelectContent>
                    </Select>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={inquiryChartView === "monthly" ? monthlyInquiryData : yearlyInquiryData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="name" className="text-xs" />
                          <YAxis className="text-xs" />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--popover))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                            formatter={(value: number) => [`${value}건`, '문의 건수']}
                          />
                          <Bar dataKey="value" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </BOLayout>
  );
};

export default BODashboard;
