/**
 * TrialDetailPage.tsx
 * 
 * 체험 모드 - 웰컴록 상세 페이지
 * - 체험용 방문자 데이터 표시
 * - 통계 탭 (미리보기)
 * - 설정 탭 (미리보기)
 * - QR 상세보기 및 커스텀 수정 모달
 * - 회원가입 유도 CTA
 * 
 * ========================================
 * 📝 체험 모드 안내
 * ========================================
 * 
 * 이 페이지는 비로그인 사용자를 위한 체험 페이지입니다.
 * 실제 Firebase 연동 없이 목데이터로 동작합니다.
 * 
 * 체험 모드에서 제한되는 기능:
 * - 엑셀 다운로드 (회원 전용)
 * - 실제 데이터 저장 (localStorage 임시 저장만)
 * - 권한 양도 기능
 * 
 * 실제 서비스 전환 시:
 * - 회원가입 후 실제 웰컴록 생성 페이지로 이동
 * - 체험 데이터는 clearTrialData()로 초기화
 * ========================================
 */

import { useState } from "react";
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
  Search,
  ArrowLeft,
  Edit,
  Trash2,
  Clock,
  TrendingUp,
  MessageSquare,
  Lock
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import QRDetailModal from "@/components/QRDetailModal";
import CustomizeModal from "@/components/CustomizeModal";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useTrialMode } from "@/hooks/useTrialMode";
import { useToast } from "@/hooks/use-toast";

const TrialDetailPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { trialData, clearTrialData } = useTrialMode();
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isCustomizeModalOpen, setIsCustomizeModalOpen] = useState(false);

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

  const handleExcelDownload = () => {
    toast({
      title: "체험 모드",
      description: "체험 모드에서는 엑셀 다운로드가 제한됩니다.",
      variant: "destructive",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TrialBanner />
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        {/* Header Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <Button
            variant="ghost"
            onClick={handleEndTrial}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            체험 종료
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExcelDownload}>
              <Download className="w-4 h-4 mr-2" />
              엑셀 다운로드
              <Lock className="w-3 h-3 ml-1" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsCustomizeModalOpen(true)}>
              <Edit className="w-4 h-4 mr-2" />
              커스텀 수정
            </Button>
            <Button variant="outline" size="sm" onClick={() => setIsQRModalOpen(true)}>
              <QrCode className="w-4 h-4 mr-2" />
              QR 상세보기
            </Button>
          </div>
        </div>

        {/* Event Info Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <QrCode className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-bold">{eventInfo.eventName}</h1>
                    <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">체험 모드</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      행사일: {eventInfo.eventSchedule?.[0] || format(new Date(), "yyyy.MM.dd")}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {eventInfo.eventDuration}일간
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold">{sampleVisitors.length}</div>
                  <div className="text-xs text-muted-foreground">총 방문자</div>
                </div>
              </div>
            </div>
          </CardContent>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{sampleVisitors.length}</div>
                    <div className="text-xs text-muted-foreground">총 방문자</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{sampleVisitors.length}</div>
                    <div className="text-xs text-muted-foreground">오늘 방문자</div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{sampleVisitors.length}</div>
                    <div className="text-xs text-muted-foreground">메시지 수</div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardContent className="py-12">
                <div className="text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>체험 모드에서는 통계 차트를 미리보기로 제공합니다.</p>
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

      {/* QR 상세보기 모달 - 체험 모드 + 무료 플랜으로 설정 */}
      <QRDetailModal
        open={isQRModalOpen}
        onOpenChange={setIsQRModalOpen}
        isTrialMode={true}
        isFreePlan={true}
      />

      {/* 커스텀 수정 모달 */}
      <CustomizeModal
        open={isCustomizeModalOpen}
        onOpenChange={setIsCustomizeModalOpen}
      />

      <Footer />
    </div>
  );
};

export default TrialDetailPage;
