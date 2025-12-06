import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, ThumbsUp } from "lucide-react";

const CustomizeWelcomeLogPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";

  // 로딩 화면 상태
  const [loadingText, setLoadingText] = useState("방문해주셔서 감사합니다.");
  const [loadingPosition, setLoadingPosition] = useState<"top" | "center" | "bottom">("center");
  const [loadingFont, setLoadingFont] = useState("맑은 고딕");
  const [loadingTextColor, setLoadingTextColor] = useState("#1e293b");
  const [loadingBgColor, setLoadingBgColor] = useState("#FFFFFF");

  // 엔딩 화면 상태
  const [endingText, setEndingText] = useState("방문해주셔서 감사합니다.");
  const [endingPosition, setEndingPosition] = useState<"top" | "center" | "bottom">("center");
  const [endingFont, setEndingFont] = useState("맑은 고딕");
  const [endingTextColor, setEndingTextColor] = useState("#1e293b");
  const [endingBgColor, setEndingBgColor] = useState("#FFFFFF");
  const [showVisitorNumber, setShowVisitorNumber] = useState(true);

  const [activeTab, setActiveTab] = useState("loading");

  const steps = [
    { id: 1, label: "플랜 선택", completed: true },
    { id: 2, label: "행사 정보 입력", completed: true },
    { id: 3, label: "웰컴록 커스텀", completed: false, active: true },
    { id: 4, label: "결제", completed: false },
    { id: 5, label: "생성 완료", completed: false },
  ];

  const subSteps = [
    { id: 1, label: "로딩 및 엔딩 화면", active: true },
    { id: 2, label: "방명록 페이지", active: false },
    { id: 3, label: "QR 코드 및 배경", active: false },
  ];

  const getPositionClass = (position: "top" | "center" | "bottom") => {
    switch (position) {
      case "top":
        return "items-start pt-16";
      case "center":
        return "items-center";
      case "bottom":
        return "items-end pb-16";
    }
  };

  const handleGoBack = () => {
    navigate(`/event-info?plan=${plan}`);
  };

  const handleReset = () => {
    if (activeTab === "loading") {
      setLoadingText("방문해주셔서 감사합니다.");
      setLoadingPosition("center");
      setLoadingFont("맑은 고딕");
      setLoadingTextColor("#1e293b");
      setLoadingBgColor("#FFFFFF");
    } else {
      setEndingText("방문해주셔서 감사합니다.");
      setEndingPosition("center");
      setEndingFont("맑은 고딕");
      setEndingTextColor("#1e293b");
      setEndingBgColor("#FFFFFF");
      setShowVisitorNumber(true);
    }
  };

  const handleSave = () => {
    // TODO: 다음 단계로 이동 (방명록 페이지 커스텀)
    console.log("저장");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AuthHeader currentPage="customize-welcomelog" />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-primary mb-2">웰컴록 커스텀</h1>
          <p className="text-muted-foreground text-sm">
            방문자들에게 보여질 나의 웰컴록을 커스텀 해주세요.
            <br />
            생성 이후에도 수정이 가능합니다.
          </p>
        </div>

        {/* 진행 단계 표시 */}
        <div className="flex items-center justify-center gap-0 mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-4 h-4 rounded-full ${
                    step.completed || step.active
                      ? "bg-primary"
                      : "bg-transparent border-2 border-muted-foreground"
                  }`}
                />
                <span className="text-xs mt-1 text-muted-foreground whitespace-nowrap">
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 h-0.5 mx-1 ${
                    step.completed ? "bg-primary" : "bg-muted-foreground/30"
                  }`}
                  style={{ marginBottom: "1rem" }}
                />
              )}
            </div>
          ))}
        </div>

        {/* 하위 단계 표시 */}
        <div className="flex items-center justify-center gap-6 mb-8">
          {subSteps.map((subStep, index) => (
            <div key={subStep.id} className="flex items-center gap-2">
              <span
                className={`text-sm ${
                  subStep.active ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                {index + 1}. {subStep.label}
              </span>
              {index < subSteps.length - 1 && (
                <span className="text-muted-foreground">→</span>
              )}
            </div>
          ))}
        </div>

        {/* 섹션 제목 */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold">1. 로딩 및 엔딩 화면 커스텀</h2>
          <p className="text-sm text-muted-foreground">
            방문자가 보는 로딩 화면과 엔딩 화면을 취향에 맞게 설정하세요.
          </p>
        </div>

        {/* 메인 컨텐츠 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 왼쪽: 설정 패널 */}
          <div className="border rounded-lg p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="loading">로딩 화면</TabsTrigger>
                <TabsTrigger value="ending">엔딩 화면</TabsTrigger>
              </TabsList>

              <TabsContent value="loading" className="space-y-6">
                {/* 문구 입력 */}
                <div className="space-y-2">
                  <Label>문구 입력</Label>
                  <Input
                    value={loadingText}
                    onChange={(e) => setLoadingText(e.target.value)}
                    placeholder="방문해주셔서 감사합니다."
                  />
                </div>

                {/* 문구 위치 */}
                <div className="space-y-2">
                  <Label>문구 위치</Label>
                  <div className="flex gap-2">
                    {(["top", "center", "bottom"] as const).map((pos) => (
                      <Button
                        key={pos}
                        type="button"
                        variant={loadingPosition === pos ? "default" : "outline"}
                        className="flex-1"
                        onClick={() => setLoadingPosition(pos)}
                      >
                        {pos === "top" ? "상단" : pos === "center" ? "중앙" : "하단"}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* 글꼴 선택 */}
                <div className="space-y-2">
                  <Label>글꼴 선택</Label>
                  <Select value={loadingFont} onValueChange={setLoadingFont}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="맑은 고딕">맑은 고딕</SelectItem>
                      <SelectItem value="나눔고딕">나눔고딕</SelectItem>
                      <SelectItem value="나눔명조">나눔명조</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 글자 색상 */}
                <div className="space-y-2">
                  <Label>글자 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={loadingTextColor}
                      onChange={(e) => setLoadingTextColor(e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={loadingTextColor}
                      onChange={(e) => setLoadingTextColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                {/* 배경 색상 */}
                <div className="space-y-2">
                  <Label>배경 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={loadingBgColor}
                      onChange={(e) => setLoadingBgColor(e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={loadingBgColor}
                      onChange={(e) => setLoadingBgColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                {/* 배경 이미지 */}
                <div className="space-y-2">
                  <Label>배경 이미지</Label>
                  <div className="flex gap-2 items-center">
                    <Input value="없음" readOnly className="flex-1" />
                    <Button type="button" variant="outline" size="sm">
                      기본 이미지 선택
                    </Button>
                    <Button type="button" variant="outline" size="sm">
                      직접 선택
                    </Button>
                  </div>
                </div>

                {/* 로딩 이모티콘 */}
                <div className="space-y-2">
                  <Label>로딩 이모티콘</Label>
                  <div className="flex gap-2 items-center">
                    <Input value="기본 로딩 이모티콘" readOnly className="flex-1" />
                    <Button type="button" variant="outline" size="sm">
                      로딩 이모티콘 선택
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ending" className="space-y-6">
                {/* 문구 입력 */}
                <div className="space-y-2">
                  <Label>문구 입력</Label>
                  <Input
                    value={endingText}
                    onChange={(e) => setEndingText(e.target.value)}
                    placeholder="방문해주셔서 감사합니다."
                  />
                </div>

                {/* 문구 위치 */}
                <div className="space-y-2">
                  <Label>문구 위치</Label>
                  <div className="flex gap-2">
                    {(["top", "center", "bottom"] as const).map((pos) => (
                      <Button
                        key={pos}
                        type="button"
                        variant={endingPosition === pos ? "default" : "outline"}
                        className="flex-1"
                        onClick={() => setEndingPosition(pos)}
                      >
                        {pos === "top" ? "상단" : pos === "center" ? "중앙" : "하단"}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* 글꼴 선택 */}
                <div className="space-y-2">
                  <Label>글꼴 선택</Label>
                  <Select value={endingFont} onValueChange={setEndingFont}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="맑은 고딕">맑은 고딕</SelectItem>
                      <SelectItem value="나눔고딕">나눔고딕</SelectItem>
                      <SelectItem value="나눔명조">나눔명조</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* 글자 색상 */}
                <div className="space-y-2">
                  <Label>글자 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={endingTextColor}
                      onChange={(e) => setEndingTextColor(e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={endingTextColor}
                      onChange={(e) => setEndingTextColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                {/* 배경 색상 */}
                <div className="space-y-2">
                  <Label>배경 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={endingBgColor}
                      onChange={(e) => setEndingBgColor(e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={endingBgColor}
                      onChange={(e) => setEndingBgColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                {/* 배경 이미지 */}
                <div className="space-y-2">
                  <Label>배경 이미지</Label>
                  <div className="flex gap-2 items-center">
                    <Input value="없음" readOnly className="flex-1" />
                    <Button type="button" variant="outline" size="sm">
                      기본 이미지 선택
                    </Button>
                    <Button type="button" variant="outline" size="sm">
                      직접 선택
                    </Button>
                  </div>
                </div>

                {/* 엔딩 이모티콘 */}
                <div className="space-y-2">
                  <Label>엔딩 이모티콘</Label>
                  <div className="flex gap-2 items-center">
                    <Input value="기본 엔딩 이모티콘" readOnly className="flex-1" />
                    <Button type="button" variant="outline" size="sm">
                      엔딩 이모티콘 선택
                    </Button>
                    <Button type="button" variant="outline" size="sm">
                      엔딩 이모티콘 제거
                    </Button>
                  </div>
                </div>

                {/* 번호표 기능 */}
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base font-semibold">번호표 기능</Label>
                      <p className="text-sm text-muted-foreground">
                        몇 번째 방문자인지 표시합니다.
                      </p>
                    </div>
                    <Switch
                      checked={showVisitorNumber}
                      onCheckedChange={setShowVisitorNumber}
                    />
                  </div>
                  <ul className="text-sm text-muted-foreground list-disc list-inside">
                    <li>
                      <span className="underline cursor-pointer">번호표 기능 이렇게 사용해보세요.</span>
                    </li>
                  </ul>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* 오른쪽: 실시간 미리보기 */}
          <div className="border rounded-lg p-6">
            <h3 className="text-sm font-medium mb-4">실시간 미리보기</h3>
            <div
              className={`border rounded-lg aspect-[9/16] max-w-[280px] mx-auto flex flex-col justify-center ${getPositionClass(
                activeTab === "loading" ? loadingPosition : endingPosition
              )}`}
              style={{
                backgroundColor: activeTab === "loading" ? loadingBgColor : endingBgColor,
              }}
            >
              <div className="flex flex-col items-center gap-4 px-4">
                {/* 이모티콘 */}
                {activeTab === "loading" ? (
                  <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                ) : (
                  <ThumbsUp className="w-8 h-8 text-muted-foreground" />
                )}

                {/* 텍스트 */}
                <p
                  className="text-center text-sm"
                  style={{
                    color: activeTab === "loading" ? loadingTextColor : endingTextColor,
                    fontFamily: activeTab === "loading" ? loadingFont : endingFont,
                  }}
                >
                  {activeTab === "loading" ? loadingText : endingText}
                </p>

                {/* 번호표 (엔딩 화면에서만) */}
                {activeTab === "ending" && showVisitorNumber && (
                  <div className="border-2 border-dashed rounded-lg px-6 py-3 mt-4">
                    <p className="text-xs text-muted-foreground text-center">방문 번호</p>
                    <p className="text-lg font-bold text-center">#127번</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex justify-center gap-4 mt-8">
          <Button
            type="button"
            variant="secondary"
            className="px-8"
            onClick={handleGoBack}
          >
            뒤로가기
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="px-8"
            onClick={handleReset}
          >
            새로고침
          </Button>
          <Button
            type="button"
            className="px-8"
            onClick={handleSave}
          >
            저장하기
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CustomizeWelcomeLogPage;
