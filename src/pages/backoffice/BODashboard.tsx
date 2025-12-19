import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, CreditCard, MessageSquare, TrendingUp, TrendingDown } from "lucide-react";
import BOLayout from "@/components/backoffice/BOLayout";

const mockStats = [
  {
    title: "전체 회원",
    value: "1,234",
    change: "+12%",
    trend: "up",
    icon: Users,
    description: "지난 달 대비",
  },
  {
    title: "활성 웰컴록",
    value: "567",
    change: "+8%",
    trend: "up",
    icon: FileText,
    description: "지난 달 대비",
  },
  {
    title: "이번 달 매출",
    value: "₩12,450,000",
    change: "+23%",
    trend: "up",
    icon: CreditCard,
    description: "지난 달 대비",
  },
  {
    title: "미처리 문의",
    value: "8",
    change: "-3",
    trend: "down",
    icon: MessageSquare,
    description: "어제 대비",
  },
];

const recentMembers = [
  { id: 1, name: "김*우", email: "kim****@naver.com", type: "일반", date: "2025-12-19 14:30" },
  { id: 2, name: "이*진", email: "lee****@gmail.com", type: "구독", date: "2025-12-19 13:22" },
  { id: 3, name: "박*현", email: "park****@daum.net", type: "일반", date: "2025-12-19 11:45" },
  { id: 4, name: "최*영", email: "choi****@naver.com", type: "체험", date: "2025-12-19 10:15" },
  { id: 5, name: "정*민", email: "jung****@gmail.com", type: "구독", date: "2025-12-19 09:30" },
];

const recentWelcomeLogs = [
  { id: 1, name: "김우진 ♥ 이수아 결혼식", owner: "김*우", visitors: 234, date: "2025-12-28" },
  { id: 2, name: "2025 신년 모임", owner: "이*진", visitors: 45, date: "2025-01-01" },
  { id: 3, name: "박서준 돌잔치", owner: "박*현", visitors: 89, date: "2025-01-15" },
  { id: 4, name: "최영희 칠순잔치", owner: "최*영", visitors: 156, date: "2025-02-10" },
];

const BODashboard = () => {
  return (
    <BOLayout breadcrumb={["대시보드"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">대시보드</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                            member.type === "구독" 
                              ? "bg-primary/10 text-primary" 
                              : member.type === "체험"
                              ? "bg-yellow-100 text-yellow-700"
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
