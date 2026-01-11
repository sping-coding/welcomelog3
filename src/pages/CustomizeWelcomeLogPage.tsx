/**
 * CustomizeWelcomeLogPage.tsx
 * 
 * 로딩/엔딩 화면 커스터마이즈 페이지 (웰컴록 생성 3-1단계)
 * - 로딩 화면: 문구, 위치, 폰트, 색상, 배경, 이모티콘 설정
 * - 엔딩 화면: 문구, 위치, 폰트, 색상, 배경, 이모티콘, 방문자 번호 표시
 * - 실시간 미리보기
 * - 무료 플랜 제한 기능 표시 (폰트 잠금)
 * - 체험 모드 지원
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 커스터마이징 데이터 저장 (Firestore)
 *    - 임시 저장: users/{uid}/draftWelcomeLogs/{draftId}/customization
 *    - 또는 Context/State로 다음 단계에 전달
 *    {
 *      loadingScreen: {
 *        text: string,
 *        textPosition: "top" | "center" | "bottom",
 *        font: string,
 *        textColor: string,
 *        backgroundColor: string,
 *        backgroundImage?: string,
 *        emoticon: string
 *      },
 *      endingScreen: {
 *        text: string,
 *        textPosition: "top" | "center" | "bottom",
 *        font: string,
 *        textColor: string,
 *        backgroundColor: string,
 *        backgroundImage?: string,
 *        emoticon: string,
 *        showVisitorNumber: boolean
 *      }
 *    }
 * 
 * 2. 배경 이미지 업로드 (Firebase Storage)
 *    - ref(storage, `drafts/${draftId}/backgrounds/${fileName}`)
 *    - uploadBytes() 후 getDownloadURL()
 * 
 * 3. 체험 모드
 *    - 임시 저장 없이 세션 스토리지 사용
 *    - 체험 종료 시 데이터 삭제
 * ========================================
 */

import { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "@/components/AuthHeader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Loader2, Sparkles, RotateCcw, Save, Image as ImageIcon, ArrowLeft, Heart, Star, ThumbsUp, Smile, PartyPopper, Gift, Lock } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const FONT_OPTIONS = [
  { value: "Pretendard", label: "프리텐다드" },
  { value: "'Noto Sans KR', sans-serif", label: "노토 산스" },
  { value: "'Nanum Gothic', sans-serif", label: "나눔고딕" },
  { value: "'Nanum Myeongjo', serif", label: "나눔명조" },
  { value: "'Gothic A1', sans-serif", label: "Gothic A1" },
  { value: "'Spoqa Han Sans Neo', sans-serif", label: "스포카 한 산스" },
];

const BACKGROUND_PRESETS = [
  { id: 1, gradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)" },
  { id: 2, gradient: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)" },
  { id: 3, gradient: "linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)" },
  { id: 4, gradient: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)" },
  { id: 5, gradient: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)" },
  { id: 6, gradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)" },
];

const LOADING_EMOTICON_OPTIONS = [
  { id: "loader", label: "로딩", Icon: Loader2 },
  { id: "sparkles", label: "반짝이", Icon: Sparkles },
  { id: "heart", label: "하트", Icon: Heart },
  { id: "star", label: "별", Icon: Star },
];

const ENDING_EMOTICON_OPTIONS = [
  { id: "sparkles", label: "반짝이", Icon: Sparkles },
  { id: "heart", label: "하트", Icon: Heart },
  { id: "star", label: "별", Icon: Star },
  { id: "thumbsUp", label: "좋아요", Icon: ThumbsUp },
  { id: "smile", label: "스마일", Icon: Smile },
  { id: "party", label: "파티", Icon: PartyPopper },
  { id: "gift", label: "선물", Icon: Gift },
];

const CustomizeWelcomeLogPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";
  const isTrialMode = searchParams.get("trial") === "true";
  const loadingImageInputRef = useRef<HTMLInputElement>(null);
  const endingImageInputRef = useRef<HTMLInputElement>(null);

  // 로딩 화면 상태
  const [loadingText, setLoadingText] = useState("잠시만 기다려주세요...");
  const [loadingPosition, setLoadingPosition] = useState<"top" | "center" | "bottom">("center");
  const [loadingFont, setLoadingFont] = useState("Pretendard");
  const [loadingFontBold, setLoadingFontBold] = useState(false);
  const [loadingTextColor, setLoadingTextColor] = useState("#1e293b");
  const [loadingBgColor, setLoadingBgColor] = useState("#ffffff");
  const [loadingBgGradient, setLoadingBgGradient] = useState<string | null>(null);
  const [loadingBgImage, setLoadingBgImage] = useState<string | null>(null);
  const [showLoadingEmoticon, setShowLoadingEmoticon] = useState(true);
  const [loadingEmoticonColor, setLoadingEmoticonColor] = useState("#1b7f8d");
  const [loadingEmoticonType, setLoadingEmoticonType] = useState("loader");

  // 엔딩 화면 상태
  const [endingText, setEndingText] = useState("감사합니다!");
  const [endingPosition, setEndingPosition] = useState<"top" | "center" | "bottom">("center");
  const [endingFont, setEndingFont] = useState("Pretendard");
  const [endingFontBold, setEndingFontBold] = useState(false);
  const [endingTextColor, setEndingTextColor] = useState("#1e293b");
  const [endingBgColor, setEndingBgColor] = useState("#ffffff");
  const [endingBgGradient, setEndingBgGradient] = useState<string | null>(null);
  const [endingBgImage, setEndingBgImage] = useState<string | null>(null);
  const [showEndingEmoticon, setShowEndingEmoticon] = useState(true);
  const [endingEmoticonColor, setEndingEmoticonColor] = useState("#1b7f8d");
  const [endingEmoticonType, setEndingEmoticonType] = useState("sparkles");
  const [showVisitorNumber, setShowVisitorNumber] = useState(false);

  const [activeTab, setActiveTab] = useState("loading");
  const [showPlanAlert, setShowPlanAlert] = useState(false);

  const isFreePlan = plan === "free";

  const handleFreePlanClick = () => {
    setShowPlanAlert(true);
  };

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

  const getPositionStyle = (position: "top" | "center" | "bottom") => {
    switch (position) {
      case "top":
        return { justifyContent: "flex-start", paddingTop: "3rem" };
      case "center":
        return { justifyContent: "center" };
      case "bottom":
        return { justifyContent: "flex-end", paddingBottom: "3rem" };
    }
  };

  const getBackgroundStyle = (isLoading: boolean) => {
    const bgImage = isLoading ? loadingBgImage : endingBgImage;
    const bgGradient = isLoading ? loadingBgGradient : endingBgGradient;
    const bgColor = isLoading ? loadingBgColor : endingBgColor;

    if (bgImage) {
      return { backgroundImage: `url(${bgImage})`, backgroundSize: "cover", backgroundPosition: "center" };
    }
    if (bgGradient) {
      return { background: bgGradient };
    }
    return { backgroundColor: bgColor };
  };

  const handleGoBack = () => {
    if (isTrialMode) {
      navigate("/trial/event-info");
    } else {
      navigate(`/event-info?plan=${plan}`);
    }
  };

  const handleReset = () => {
    if (activeTab === "loading") {
      setLoadingText("잠시만 기다려주세요...");
      setLoadingPosition("center");
      setLoadingFont("Pretendard");
      setLoadingFontBold(false);
      setLoadingTextColor("#1e293b");
      setLoadingBgColor("#ffffff");
      setLoadingBgGradient(null);
      setLoadingBgImage(null);
      setShowLoadingEmoticon(true);
      setLoadingEmoticonColor("#1b7f8d");
      setLoadingEmoticonType("loader");
    } else {
      setEndingText("감사합니다!");
      setEndingPosition("center");
      setEndingFont("Pretendard");
      setEndingFontBold(false);
      setEndingTextColor("#1e293b");
      setEndingBgColor("#ffffff");
      setEndingBgGradient(null);
      setEndingBgImage(null);
      setShowEndingEmoticon(true);
      setEndingEmoticonColor("#1b7f8d");
      setEndingEmoticonType("sparkles");
      setShowVisitorNumber(false);
    }
  };

  const handleSave = () => {
    // 다음 단계로 이동 (방명록 페이지 커스텀)
    const trialParam = isTrialMode ? "&trial=true" : "";
    navigate(`/customize-guestbook?plan=${plan}${trialParam}`);
  };

  const handleLoadingImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLoadingBgImage(reader.result as string);
        setLoadingBgGradient(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEndingImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEndingBgImage(reader.result as string);
        setEndingBgGradient(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectLoadingPreset = (gradient: string) => {
    setLoadingBgGradient(gradient);
    setLoadingBgImage(null);
  };

  const handleSelectEndingPreset = (gradient: string) => {
    setEndingBgGradient(gradient);
    setEndingBgImage(null);
  };

  const handleRemoveEndingEmoticon = () => {
    setShowEndingEmoticon(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {isTrialMode && <TrialBanner />}
      {isTrialMode ? <Header /> : <AuthHeader currentPage="customize-welcomelog" />}

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">로딩/엔딩 화면 커스텀</h1>
          <p className="text-muted-foreground text-sm">
            방문자가 보는 로딩 화면과 엔딩 화면을 취향에 맞게 설정하세요.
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

        {/* 메인 컨텐츠 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 왼쪽: 설정 패널 */}
          <div className="border rounded-lg p-6 max-h-[calc(100vh-280px)] overflow-y-auto">
            {/* 안내 문구 */}
            <p className="text-sm text-muted-foreground mb-4">
              * 웰컴록 생성 이후 수정도 가능합니다.
            </p>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="loading" className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4" />
                  로딩 화면
                </TabsTrigger>
                <TabsTrigger value="ending" className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  엔딩 화면
                </TabsTrigger>
              </TabsList>

              <TabsContent value="loading" className="space-y-6">
                {/* 문구 입력 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">문구 입력</Label>
                  <textarea
                    value={loadingText}
                    onChange={(e) => setLoadingText(e.target.value)}
                    placeholder="잠시만 기다려주세요..."
                    className="w-full min-h-[80px] p-3 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* 문구 위치 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">문구 위치</Label>
                  <div className="flex gap-2">
                    {(["top", "center", "bottom"] as const).map((pos) => (
                      <Button
                        key={pos}
                        type="button"
                        variant={loadingPosition === pos ? "default" : "outline"}
                        className="flex-1"
                        onClick={() => setLoadingPosition(pos)}
                      >
                        {pos === "top" ? "⬆ 상단" : pos === "center" ? "◉ 중앙" : "⬇ 하단"}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* 글꼴 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">글꼴</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {FONT_OPTIONS.map((font) => {
                      const isLocked = isFreePlan && font.value !== "Pretendard";
                      return (
                        <Button
                          key={font.value}
                          type="button"
                          variant={loadingFont === font.value ? "default" : "outline"}
                          className={`justify-start ${isLocked ? "opacity-50" : ""}`}
                          style={{ fontFamily: font.value }}
                          onClick={() => isLocked ? handleFreePlanClick() : setLoadingFont(font.value)}
                        >
                          {font.label}
                          {isLocked && <Lock className="w-3 h-3 ml-auto" />}
                        </Button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Switch
                      checked={loadingFontBold}
                      onCheckedChange={setLoadingFontBold}
                    />
                    <span className="text-sm text-muted-foreground">볼드체</span>
                  </div>
                </div>

                {/* 글자 색상 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">글자 색상</Label>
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

                {/* 배경 선택 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">배경 선택</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {BACKGROUND_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={`h-16 rounded-lg border-2 transition-all ${
                          loadingBgGradient === preset.gradient
                            ? "border-primary ring-2 ring-primary/30"
                            : "border-transparent"
                        }`}
                        style={{ background: preset.gradient }}
                        onClick={() => handleSelectLoadingPreset(preset.gradient)}
                      >
                        {loadingBgGradient === preset.gradient && (
                          <span className="text-white text-lg">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 items-center mt-2">
                    <span className="text-sm text-muted-foreground">직접 선택:</span>
                    <input
                      type="color"
                      value={loadingBgColor}
                      onChange={(e) => {
                        setLoadingBgColor(e.target.value);
                        setLoadingBgGradient(null);
                        setLoadingBgImage(null);
                      }}
                      className="w-8 h-8 rounded border cursor-pointer"
                    />
                    <Input
                      value={loadingBgColor}
                      onChange={(e) => {
                        setLoadingBgColor(e.target.value);
                        setLoadingBgGradient(null);
                        setLoadingBgImage(null);
                      }}
                      className="flex-1"
                    />
                  </div>
                  <input
                    type="file"
                    ref={loadingImageInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleLoadingImageUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full mt-2 flex items-center gap-2"
                    onClick={() => loadingImageInputRef.current?.click()}
                  >
                    <ImageIcon className="w-4 h-4" />
                    이미지 업로드
                  </Button>
                </div>

                {/* 로딩 이모티콘 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">로딩 이모티콘</Label>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={showLoadingEmoticon}
                        onCheckedChange={setShowLoadingEmoticon}
                      />
                      <span className="text-sm text-muted-foreground">표시</span>
                    </div>
                    {showLoadingEmoticon && (
                      <>
                        {/* 이모티콘 선택 */}
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className={`gap-2 ${isFreePlan ? "opacity-50" : ""}`}
                              onClick={(e) => {
                                if (isFreePlan) {
                                  e.preventDefault();
                                  handleFreePlanClick();
                                }
                              }}
                            >
                              {(() => {
                                const selected = LOADING_EMOTICON_OPTIONS.find(e => e.id === loadingEmoticonType);
                                const IconComponent = selected?.Icon || Loader2;
                                return (
                                  <>
                                    <IconComponent className="w-4 h-4" />
                                    {selected?.label || "선택"}
                                    {isFreePlan && <Lock className="w-3 h-3 ml-1" />}
                                  </>
                                );
                              })()}
                            </Button>
                          </PopoverTrigger>
                          {!isFreePlan && (
                            <PopoverContent className="w-48 p-2">
                              <div className="grid grid-cols-2 gap-2">
                                {LOADING_EMOTICON_OPTIONS.map((emoticon) => (
                                  <Button
                                    key={emoticon.id}
                                    variant={loadingEmoticonType === emoticon.id ? "default" : "ghost"}
                                    size="sm"
                                    className="flex flex-col items-center gap-1 h-auto py-2"
                                    onClick={() => setLoadingEmoticonType(emoticon.id)}
                                  >
                                    <emoticon.Icon className="w-5 h-5" />
                                    <span className="text-xs">{emoticon.label}</span>
                                  </Button>
                                ))}
                              </div>
                            </PopoverContent>
                          )}
                        </Popover>
                        {/* 색상 선택 */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">색상:</span>
                          <input
                            type="color"
                            value={loadingEmoticonColor}
                            onChange={(e) => setLoadingEmoticonColor(e.target.value)}
                            className="w-8 h-8 rounded border cursor-pointer"
                          />
                          <Input
                            value={loadingEmoticonColor}
                            onChange={(e) => setLoadingEmoticonColor(e.target.value)}
                            className="w-24"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="ending" className="space-y-6">
                {/* 문구 입력 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">문구 입력</Label>
                  <textarea
                    value={endingText}
                    onChange={(e) => setEndingText(e.target.value)}
                    placeholder="감사합니다!"
                    className="w-full min-h-[80px] p-3 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* 문구 위치 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">문구 위치</Label>
                  <div className="flex gap-2">
                    {(["top", "center", "bottom"] as const).map((pos) => (
                      <Button
                        key={pos}
                        type="button"
                        variant={endingPosition === pos ? "default" : "outline"}
                        className="flex-1"
                        onClick={() => setEndingPosition(pos)}
                      >
                        {pos === "top" ? "⬆ 상단" : pos === "center" ? "◉ 중앙" : "⬇ 하단"}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* 글꼴 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">글꼴</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {FONT_OPTIONS.map((font) => {
                      const isLocked = isFreePlan && font.value !== "Pretendard";
                      return (
                        <Button
                          key={font.value}
                          type="button"
                          variant={endingFont === font.value ? "default" : "outline"}
                          className={`justify-start ${isLocked ? "opacity-50" : ""}`}
                          style={{ fontFamily: font.value }}
                          onClick={() => isLocked ? handleFreePlanClick() : setEndingFont(font.value)}
                        >
                          {font.label}
                          {isLocked && <Lock className="w-3 h-3 ml-auto" />}
                        </Button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Switch
                      checked={endingFontBold}
                      onCheckedChange={setEndingFontBold}
                    />
                    <span className="text-sm text-muted-foreground">볼드체</span>
                  </div>
                </div>

                {/* 글자 색상 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">글자 색상</Label>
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

                {/* 배경 선택 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">배경 선택</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {BACKGROUND_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        className={`h-16 rounded-lg border-2 transition-all ${
                          endingBgGradient === preset.gradient
                            ? "border-primary ring-2 ring-primary/30"
                            : "border-transparent"
                        }`}
                        style={{ background: preset.gradient }}
                        onClick={() => handleSelectEndingPreset(preset.gradient)}
                      >
                        {endingBgGradient === preset.gradient && (
                          <span className="text-white text-lg">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 items-center mt-2">
                    <span className="text-sm text-muted-foreground">직접 선택:</span>
                    <input
                      type="color"
                      value={endingBgColor}
                      onChange={(e) => {
                        setEndingBgColor(e.target.value);
                        setEndingBgGradient(null);
                        setEndingBgImage(null);
                      }}
                      className="w-8 h-8 rounded border cursor-pointer"
                    />
                    <Input
                      value={endingBgColor}
                      onChange={(e) => {
                        setEndingBgColor(e.target.value);
                        setEndingBgGradient(null);
                        setEndingBgImage(null);
                      }}
                      className="flex-1"
                    />
                  </div>
                  <input
                    type="file"
                    ref={endingImageInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleEndingImageUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full mt-2 flex items-center gap-2"
                    onClick={() => endingImageInputRef.current?.click()}
                  >
                    <ImageIcon className="w-4 h-4" />
                    이미지 업로드
                  </Button>
                </div>

                {/* 엔딩 이모티콘 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">엔딩 이모티콘</Label>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={showEndingEmoticon}
                        onCheckedChange={setShowEndingEmoticon}
                      />
                      <span className="text-sm text-muted-foreground">표시</span>
                    </div>
                    {showEndingEmoticon && (
                      <>
                        {/* 이모티콘 선택 */}
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className={`gap-2 ${isFreePlan ? "opacity-50" : ""}`}
                              onClick={(e) => {
                                if (isFreePlan) {
                                  e.preventDefault();
                                  handleFreePlanClick();
                                }
                              }}
                            >
                              {(() => {
                                const selected = ENDING_EMOTICON_OPTIONS.find(e => e.id === endingEmoticonType);
                                const IconComponent = selected?.Icon || Sparkles;
                                return (
                                  <>
                                    <IconComponent className="w-4 h-4" />
                                    {selected?.label || "선택"}
                                    {isFreePlan && <Lock className="w-3 h-3 ml-1" />}
                                  </>
                                );
                              })()}
                            </Button>
                          </PopoverTrigger>
                          {!isFreePlan && (
                            <PopoverContent className="w-56 p-2">
                              <div className="grid grid-cols-3 gap-2">
                                {ENDING_EMOTICON_OPTIONS.map((emoticon) => (
                                  <Button
                                    key={emoticon.id}
                                    variant={endingEmoticonType === emoticon.id ? "default" : "ghost"}
                                    size="sm"
                                    className="flex flex-col items-center gap-1 h-auto py-2"
                                    onClick={() => setEndingEmoticonType(emoticon.id)}
                                  >
                                    <emoticon.Icon className="w-5 h-5" />
                                    <span className="text-xs">{emoticon.label}</span>
                                  </Button>
                                ))}
                              </div>
                            </PopoverContent>
                          )}
                        </Popover>
                        {/* 색상 선택 */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">색상:</span>
                          <input
                            type="color"
                            value={endingEmoticonColor}
                            onChange={(e) => setEndingEmoticonColor(e.target.value)}
                            className="w-8 h-8 rounded border cursor-pointer"
                          />
                          <Input
                            value={endingEmoticonColor}
                            onChange={(e) => setEndingEmoticonColor(e.target.value)}
                            className="w-24"
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* 번호표 기능 */}
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-base font-semibold flex items-center gap-2">
                        번호표 기능
                        {isFreePlan && <Lock className="w-4 h-4 text-muted-foreground" />}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        방명록 작성 후 대기 번호를 표시합니다.
                      </p>
                    </div>
                    <Switch
                      checked={showVisitorNumber}
                      onCheckedChange={(checked) => {
                        if (isFreePlan && checked) {
                          handleFreePlanClick();
                        } else {
                          setShowVisitorNumber(checked);
                        }
                      }}
                      className={isFreePlan ? "opacity-50" : ""}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* 오른쪽: 실시간 미리보기 */}
          <div className="border rounded-lg p-6 sticky top-8 self-start">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-medium">실시간 미리보기</h3>
              <span className="text-xs text-primary font-medium px-2 py-1 bg-primary/10 rounded">LIVE</span>
            </div>
            <div
              className="border rounded-lg aspect-[9/16] max-w-[320px] mx-auto flex flex-col items-center"
              style={{
                ...getBackgroundStyle(activeTab === "loading"),
                ...getPositionStyle(activeTab === "loading" ? loadingPosition : endingPosition),
              }}
            >
              <div className="flex flex-col items-center gap-4 px-4">
                {/* 이모티콘 */}
                {activeTab === "loading" ? (
                  showLoadingEmoticon && (() => {
                    const selected = LOADING_EMOTICON_OPTIONS.find(e => e.id === loadingEmoticonType);
                    const IconComponent = selected?.Icon || Loader2;
                    return (
                      <IconComponent 
                        className={`w-8 h-8 ${loadingEmoticonType === 'loader' ? 'animate-spin' : ''}`}
                        style={{ color: loadingEmoticonColor }}
                      />
                    );
                  })()
                ) : (
                  showEndingEmoticon && (() => {
                    const selected = ENDING_EMOTICON_OPTIONS.find(e => e.id === endingEmoticonType);
                    const IconComponent = selected?.Icon || Sparkles;
                    return (
                      <IconComponent 
                        className="w-8 h-8" 
                        style={{ color: endingEmoticonColor }}
                      />
                    );
                  })()
                )}

                {/* 텍스트 */}
                <p
                  className="text-center text-sm whitespace-pre-wrap"
                  style={{
                    color: activeTab === "loading" ? loadingTextColor : endingTextColor,
                    fontFamily: activeTab === "loading" ? loadingFont : endingFont,
                    fontWeight: activeTab === "loading" ? (loadingFontBold ? "bold" : "normal") : (endingFontBold ? "bold" : "normal"),
                  }}
                >
                  {activeTab === "loading" ? loadingText : endingText}
                </p>

                {/* 번호표 (엔딩 화면에서만) */}
                {activeTab === "ending" && showVisitorNumber && (
                  <div className="border-2 border-dashed rounded-lg px-6 py-3 mt-4 bg-white/80">
                    <p className="text-xs text-muted-foreground text-center">방문 번호</p>
                    <p className="text-lg font-bold text-center">#127번</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex justify-center gap-4 mt-8 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={handleGoBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            뒤로가기
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            새로고침
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            저장하기
          </Button>
        </div>
      </main>

      <Footer />

      {/* Standard 플랜 전용 기능 Alert */}
      <AlertDialog open={showPlanAlert} onOpenChange={setShowPlanAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Standard 플랜 전용 기능</AlertDialogTitle>
            <AlertDialogDescription>
              이 기능은 Standard 플랜에서만 사용할 수 있습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowPlanAlert(false)}>
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CustomizeWelcomeLogPage;
