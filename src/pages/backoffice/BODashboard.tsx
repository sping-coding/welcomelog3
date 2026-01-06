/**
 * BODashboard.tsx
 * 
 * 백오피스 - 대시보드 페이지
 * - 주요 지표 카드 (회원 수, 구독자 수, 매출 등)
 * - 최근 가입 회원 목록
 * - 최근 생성 웰컴록 목록
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - 통계 데이터 조회 (Cloud Functions로 집계 권장)
 *    - 전체/이번 달 회원 수: users 컬렉션 count
 *    - 구독자 수: subscriptions 컬렉션 (status: "활성")
 *    - 활성 웰컴록 수: welcomeLogs 컬렉션 (status: "진행중")
 *    - 이번 달 매출: payments 컬렉션 합계
 *    - 미처리 문의: inquiries 컬렉션 (status: "대기")
 * 
 * 2. 실시간 통계 (선택사항)
 *    - Cloud Functions로 일/주/월별 통계 문서 생성
 *    - stats/dashboard 문서에 집계 데이터 저장
 *    {
 *      totalMembers: number,
 *      thisMonthMembers: number,
 *      activeSubscribers: number,
 *      lightSubscribers: number,
 *      premiumSubscribers: number,
 *      activeWelcomeLogs: number,
 *      thisMonthRevenue: number,
 *      pendingInquiries: number,
 *      updatedAt: Timestamp
 *    }
 * 
 * 3. 최근 가입 회원 조회
 *    - users 컬렉션
 *    - orderBy("createdAt", "desc")
 *    - limit(5)
 * 
 * 4. 최근 웰컴록 조회
 *    - welcomeLogs 컬렉션
 *    - orderBy("createdAt", "desc")
 *    - limit(5)
 * 
 * 5. 트렌드 계산
 *    - 지난 달 대비 증감률 계산
 *    - Cloud Functions에서 주기적으로 갱신
 * ========================================
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, CreditCard, MessageSquare, TrendingUp, TrendingDown, Crown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import BOLayout from "@/components/backoffice/BOLayout";

const BODashboard = () => {
  const [memberStatType, setMemberStatType] = useState<"total" | "thisMonth">("total");
  const [subscriberStatType, setSubscriberStatType] = useState<"all" | "light" | "premium">("all");

  const memberStats = {
    total: { value: "1,234", change: "+12%", trend: "up" as const },
    thisMonth: { value: "89", change: "+15%", trend: "up" as const },
  };

  const subscriberStats = {
    all: { value: "456", change: "+18%", trend: "up" as const },
    light: { value: "312", change: "+10%", trend: "up" as const },
    premium: { value: "144", change: "+25%", trend: "up" as const },
  };

  const mockStats = [
    {
      title: "활성 웰컴록",
      value: "567",
      change: "+8%",
      trend: "up" as const,
      icon: FileText,
      description: "지난 달 대비",
    },
    {
      title: "이번 달 매출",
      value: "₩12,450,000",
      change: "+23%",
      trend: "up" as const,
      icon: CreditCard,
      description: "지난 달 대비",
    },
    {
      title: "미처리 문의",
      value: "8",
      change: "-3",
      trend: "down" as const,
      icon: MessageSquare,
      description: "어제 대비",
    },
  ];

  const recentMembers = [
    { id: 1, name: "김우진", email: "kimwj@naver.com", type: "개인", date: "2025-12-19 14:30" },
    { id: 2, name: "(주)이벤트플래닝", email: "contact@eventplanning.co.kr", type: "기업", date: "2025-12-19 13:22" },
    { id: 3, name: "박서현", email: "parksh@daum.net", type: "개인", date: "2025-12-19 11:45" },
    { id: 4, name: "웨딩홀마스터", email: "info@weddinghall.kr", type: "기업", date: "2025-12-19 10:15" },
    { id: 5, name: "정민수", email: "jungms@gmail.com", type: "개인", date: "2025-12-19 09:30" },
  ];

  const recentWelcomeLogs = [
    { id: 1, name: "김우진 ♥ 이수아 결혼식", owner: "김우진", visitors: 234, date: "2025-12-28" },
    { id: 2, name: "2025 신년 모임", owner: "이진수", visitors: 45, date: "2025-01-01" },
    { id: 3, name: "박서준 돌잔치", owner: "박서현", visitors: 89, date: "2025-01-15" },
    { id: 4, name: "최영희 칠순잔치", owner: "최영수", visitors: 156, date: "2025-02-10" },
  ];

  const currentMemberStat = memberStats[memberStatType];
  const currentSubscriberStat = subscriberStats[subscriberStatType];

  return (
    <BOLayout breadcrumb={["대시보드"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">대시보드</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* 회원 현황 Card */}
          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  회원 현황
                </CardTitle>
                <Select value={memberStatType} onValueChange={(v) => setMemberStatType(v as "total" | "thisMonth")}>
                  <SelectTrigger className="h-6 w-auto px-2 text-xs border-none bg-muted/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="total">전체</SelectItem>
                    <SelectItem value="thisMonth">이번 달</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentMemberStat.value}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                {currentMemberStat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span className={currentMemberStat.trend === "up" ? "text-green-500" : "text-red-500"}>
                  {currentMemberStat.change}
                </span>
                <span>지난 달 대비</span>
              </div>
            </CardContent>
          </Card>

          {/* 구독자 수 Card */}
          <Card className="bg-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  구독자 수
                </CardTitle>
                <Select value={subscriberStatType} onValueChange={(v) => setSubscriberStatType(v as "all" | "light" | "premium")}>
                  <SelectTrigger className="h-6 w-auto px-2 text-xs border-none bg-muted/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="all">전체</SelectItem>
                    <SelectItem value="light">라이트</SelectItem>
                    <SelectItem value="premium">프리미엄</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Crown className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentSubscriberStat.value}</div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                {currentSubscriberStat.trend === "up" ? (
                  <TrendingUp className="h-3 w-3 text-green-500" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-500" />
                )}
                <span className={currentSubscriberStat.trend === "up" ? "text-green-500" : "text-red-500"}>
                  {currentSubscriberStat.change}
                </span>
                <span>지난 달 대비</span>
              </div>
            </CardContent>
          </Card>

          {/* Other Stats */}
          {mockStats.map((stat, index) => (
            <Card key={index} className="bg-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                  {stat.trend === "up" ? (
                    <TrendingUp className="h-3 w-3 text-green-500" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-500" />
                  )}
                  <span className={stat.trend === "up" ? "text-green-500" : "text-red-500"}>
                    {stat.change}
                  </span>
                  <span>{stat.description}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Members */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-lg">최근 가입 회원</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 font-medium text-muted-foreground">이름</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">이메일</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">유형</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">가입일</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentMembers.map((member) => (
                      <tr key={member.id} className="border-b border-border/50 hover:bg-muted/50">
                        <td className="py-2">{member.name}</td>
                        <td className="py-2 text-muted-foreground">{member.email}</td>
                        <td className="py-2">
                          <span className={`px-2 py-0.5 rounded text-xs ${
                            member.type === "기업" 
                              ? "bg-blue-100 text-blue-700" 
                              : "bg-muted text-muted-foreground"
                          }`}>
                            {member.type}
                          </span>
                        </td>
                        <td className="py-2 text-muted-foreground">{member.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Recent WelcomeLogs */}
          <Card className="bg-card">
            <CardHeader>
              <CardTitle className="text-lg">최근 생성 웰컴록</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 font-medium text-muted-foreground">행사명</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">생성자</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">방문자</th>
                      <th className="text-left py-2 font-medium text-muted-foreground">행사일</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentWelcomeLogs.map((log) => (
                      <tr key={log.id} className="border-b border-border/50 hover:bg-muted/50">
                        <td className="py-2 max-w-[150px] truncate">{log.name}</td>
                        <td className="py-2">{log.owner}</td>
                        <td className="py-2 text-muted-foreground">{log.visitors}명</td>
                        <td className="py-2 text-muted-foreground">{log.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </BOLayout>
  );
};

export default BODashboard;
