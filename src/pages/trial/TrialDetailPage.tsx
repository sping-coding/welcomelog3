import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { 
  Calendar, 
  Users, 
  QrCode, 
  Download, 
  BarChart3,
  Settings,
  UserPlus,
  Search
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTrialMode } from "@/hooks/useTrialMode";

const TrialDetailPage = () => {
  const navigate = useNavigate();
  const { trialData, clearTrialData } = useTrialMode();

  const eventInfo = trialData.eventInfo || {
    eventName: "체험 행사",
    eventDuration: 1,
    eventSchedule: [format(new Date(), "yyyy.MM.dd")],
  };

  // 샘플 방문자 데이터
  const sampleVisitors = [
    { id: "1", name: "홍길동", relationship: "친구", message: "축하해요!", registeredAt: new Date().toISOString() },
    { id: "2", name: "김철수", relationship: "가족", message: "행복하세요~", registeredAt: new Date().toISOString() },
    { id: "3", name: "이영희", relationship: "직장동료", message: "항상 응원합니다", registeredAt: new Date().toISOString() },
  ];

  const handleEndTrial = () => {
    clearTrialData();
    navigate("/");
  };

  const handleSignup = () => {
    clearTrialData();
    navigate("/signup");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TrialBanner />
      <Header />

      <main className="flex-1 container py-8 max-w-6xl mx-auto">
        {/* 이벤트 정보 카드 */}
        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl">{eventInfo.eventName}</CardTitle>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {eventInfo.eventSchedule?.[0] || format(new Date(), "yyyy.MM.dd")}
                  {eventInfo.eventDuration > 1 && ` ~ (${eventInfo.eventDuration}일간)`}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {sampleVisitors.length}명 방문
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <QrCode className="h-4 w-4 mr-2" />
                QR 보기
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                내보내기
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* 탭 컨텐츠 */}
        <Tabs defaultValue="visitors" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="visitors" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              방문자 데이터
            </TabsTrigger>
            <TabsTrigger value="statistics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              통계
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              설정
            </TabsTrigger>
          </TabsList>

          <TabsContent value="visitors">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">방문자 목록</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="검색..." className="pl-9 w-48" />
                  </div>
                  <Button size="sm">
                    <UserPlus className="h-4 w-4 mr-2" />
                    방문자 추가
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium">이름</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">관계</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">메시지</th>
                        <th className="px-4 py-3 text-left text-sm font-medium">등록 시간</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sampleVisitors.map((visitor) => (
                        <tr key={visitor.id} className="border-t">
                          <td className="px-4 py-3 text-sm">{visitor.name}</td>
                          <td className="px-4 py-3 text-sm">{visitor.relationship}</td>
                          <td className="px-4 py-3 text-sm">{visitor.message}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {format(new Date(visitor.registeredAt), "MM/dd HH:mm", { locale: ko })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="statistics">
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>체험 모드에서는 통계 기능을 미리보기로 제공합니다.</p>
                  <p className="text-sm mt-2">실제 서비스에서는 상세한 방문자 통계와 차트를 확인할 수 있습니다.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-muted-foreground">
                  <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>체험 모드에서는 설정 기능을 미리보기로 제공합니다.</p>
                  <p className="text-sm mt-2">실제 서비스에서는 행사 정보 수정, 일정 변경 등을 할 수 있습니다.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 하단 CTA */}
        <div className="mt-12 p-6 border border-primary/30 rounded-lg bg-primary/5 text-center">
          <h3 className="text-lg font-semibold mb-2">체험이 마음에 드셨나요?</h3>
          <p className="text-muted-foreground mb-4">
            지금 회원가입하고 실제 웰컴록을 만들어보세요!
          </p>
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={handleEndTrial}>
              체험 종료
            </Button>
            <Button onClick={handleSignup}>
              회원가입하기
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TrialDetailPage;
