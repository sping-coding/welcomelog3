/**
 * CustomizeQRPage.tsx
 * 
 * QR 코드 및 배경 커스터마이즈 (웰컴록 생성 3-3단계)
 * - QR 코드 탭: 크기, 색상, 위치, 코너각, 데이터량, 테두리, 로고 삽입
 * - 배경 탭: 색상/이미지, 메인 문구, 환영 문구, 테두리 설정
 * - 실시간 미리보기
 * - 무료 플랜 제한 기능 표시 (폰트 잠금)
 * - 체험 모드 지원
 */

import { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import AuthHeader from "@/components/AuthHeader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  RotateCcw, 
  Save, 
  ArrowLeft, 
  Image as ImageIcon,
  QrCode,
  Wallpaper,
  Lock
} from "lucide-react";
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

const FONT_SIZES = [
  { id: "small", label: "작게", value: "0.875rem" },
  { id: "medium", label: "보통", value: "1rem" },
  { id: "large", label: "크게", value: "1.25rem" },
];

const QR_ERROR_LEVELS = [
  { value: "L", label: "낮음 (L) - 약 7% 복원" },
  { value: "M", label: "중간 (M) - 약 15% 복원" },
  { value: "Q", label: "높음 (Q) - 약 25% 복원" },
  { value: "H", label: "최고 (H) - 약 30% 복원" },
];

const QR_SHAPES = [
  { value: "square", label: "사각형" },
  { value: "circle", label: "동그라미" },
  { value: "heart", label: "하트" },
  { value: "triangle", label: "세모" },
  { value: "ribbon", label: "리본" },
  { value: "hexagon", label: "육각형" },
  { value: "flower", label: "꽃" },
  { value: "cloud", label: "구름" },
];

const HORIZONTAL_POSITIONS = [
  { value: "left", label: "왼쪽", position: 0 },
  { value: "center", label: "가운데", position: 50 },
  { value: "right", label: "오른쪽", position: 100 },
];

const VERTICAL_POSITIONS = [
  { value: "top", label: "상단", position: 0 },
  { value: "center", label: "가운데", position: 50 },
  { value: "bottom", label: "하단", position: 100 },
];

interface TextSettings {
  enabled: boolean;
  content: string;
  fontSize: string;
  color: string;
  font: string;
  bold: boolean;
  horizontalPosition: number;
  verticalPosition: number;
}

const CustomizeQRPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";
  const isTrialMode = searchParams.get("trial") === "true";
  const bgImageRef = useRef<HTMLInputElement>(null);
  const logoImageRef = useRef<HTMLInputElement>(null);
  const [showPlanAlert, setShowPlanAlert] = useState(false);

  const isFreePlan = plan === "free";

  const handleFreePlanClick = () => {
    setShowPlanAlert(true);
  };

  const [activeTab, setActiveTab] = useState("qr");

  // QR 코드 설정
  const [qrSize, setQrSize] = useState(200);
  const [qrColor, setQrColor] = useState("#000000");
  const [qrHorizontalPosition, setQrHorizontalPosition] = useState(50);
  const [qrVerticalPosition, setQrVerticalPosition] = useState(50);
  const [qrCornerRadius, setQrCornerRadius] = useState(0);
  const [qrErrorLevel, setQrErrorLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [qrShape, setQrShape] = useState("square");
  const [qrBorderEnabled, setQrBorderEnabled] = useState(false);
  const [qrBorderWidth, setQrBorderWidth] = useState(2);
  const [qrBorderColor, setQrBorderColor] = useState("#000000");
  const [logoEnabled, setLogoEnabled] = useState(false);
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(50);

  // 배경 설정
  const [bgImageEnabled, setBgImageEnabled] = useState(true);
  const [bgImage, setBgImage] = useState<string | null>(null);
  const [bgColor, setBgColor] = useState("#f8f8f8");
  
  // 메인 문구
  const [mainText, setMainText] = useState<TextSettings>({
    enabled: true,
    content: "메인 문구를 작성해주세요.",
    fontSize: "1.25rem",
    color: "#1b7f8d",
    font: "Pretendard",
    bold: true,
    horizontalPosition: 50,
    verticalPosition: 10,
  });

  // 환영 문구
  const [welcomeText, setWelcomeText] = useState<TextSettings>({
    enabled: true,
    content: "환영 문구를 작성해주세요.",
    fontSize: "0.875rem",
    color: "#666666",
    font: "Pretendard",
    bold: false,
    horizontalPosition: 50,
    verticalPosition: 20,
  });

  // 테두리 설정
  const [borderEnabled, setBorderEnabled] = useState(true);
  const [borderWidth, setBorderWidth] = useState(2);
  const [borderColor, setBorderColor] = useState("#000000");

  const steps = [
    { id: 1, label: "플랜 선택", completed: true },
    { id: 2, label: "행사 정보 입력", completed: true },
    { id: 3, label: "웰컴록 커스텀", completed: false, active: true },
    { id: 4, label: "결제", completed: false },
    { id: 5, label: "생성 완료", completed: false },
  ];

  const subSteps = [
    { id: 1, label: "로딩 및 엔딩 화면", active: false },
    { id: 2, label: "방명록 페이지", active: false },
    { id: 3, label: "QR 코드 및 배경", active: true },
  ];

  const handleGoBack = () => {
    const trialParam = isTrialMode ? "&trial=true" : "";
    navigate(`/customize-guestbook?plan=${plan}${trialParam}`);
  };

  const handleReset = () => {
    if (activeTab === "qr") {
      setQrSize(200);
      setQrColor("#000000");
      setQrHorizontalPosition(50);
      setQrVerticalPosition(50);
      setQrCornerRadius(0);
      setQrErrorLevel("M");
      setQrShape("square");
      setQrBorderEnabled(false);
      setQrBorderWidth(2);
      setQrBorderColor("#000000");
      setLogoEnabled(false);
      setLogoImage(null);
      setLogoSize(50);
    } else {
      setBgImageEnabled(true);
      setBgImage(null);
      setBgColor("#f8f8f8");
      setMainText({
        enabled: true,
        content: "메인 문구를 작성해주세요.",
        fontSize: "1.25rem",
        color: "#1b7f8d",
        font: "Pretendard",
        bold: true,
        horizontalPosition: 50,
        verticalPosition: 10,
      });
      setWelcomeText({
        enabled: true,
        content: "환영 문구를 작성해주세요.",
        fontSize: "0.875rem",
        color: "#666666",
        font: "Pretendard",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 20,
      });
      setBorderEnabled(true);
      setBorderWidth(2);
      setBorderColor("#000000");
    }
  };

  const handleSave = () => {
    if (isTrialMode) {
      navigate("/trial/detail");
    } else {
      navigate(`/payment-confirm?plan=${plan}`);
    }
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBgImage(reader.result as string);
        setBgImageEnabled(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoImage(reader.result as string);
        setLogoEnabled(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const getTextPositionStyle = (hPos: number, vPos: number): React.CSSProperties => {
    return {
      position: "absolute",
      left: `${hPos}%`,
      top: `${vPos}%`,
      transform: "translate(-50%, -50%)",
    };
  };

  const getQRPositionStyle = (): React.CSSProperties => {
    return {
      position: "absolute",
      left: `${qrHorizontalPosition}%`,
      top: `${qrVerticalPosition}%`,
      transform: "translate(-50%, -50%)",
    };
  };

  // 위치 조절 슬라이더 렌더링
  const renderPositionSliders = (
    hPos: number,
    vPos: number,
    onHPosChange: (value: number) => void,
    onVPosChange: (value: number) => void
  ) => (
    <div className="space-y-4">
      <Label className="text-xs">위치</Label>
      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">← → 좌우</span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => onHPosChange(50)}
              >
                가운데
              </Button>
              <span className="text-xs text-primary">{hPos}%</span>
            </div>
          </div>
          <Slider
            value={[hPos]}
            onValueChange={(value) => onHPosChange(value[0])}
            min={0}
            max={100}
            step={1}
            className="w-full"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground">↑ ↓ 상하</span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-6 px-2 text-xs"
                onClick={() => onVPosChange(50)}
              >
                가운데
              </Button>
              <span className="text-xs text-primary">{vPos}%</span>
            </div>
          </div>
          <Slider
            value={[vPos]}
            onValueChange={(value) => onVPosChange(value[0])}
            min={0}
            max={100}
            step={1}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );

  // 문구 설정 컨트롤 렌더링
  const renderTextControls = (
    settings: TextSettings,
    setter: React.Dispatch<React.SetStateAction<TextSettings>>,
    label: string
  ) => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-primary font-medium">{label}</Label>
        <Switch
          checked={settings.enabled}
          onCheckedChange={(checked) => setter(prev => ({ ...prev, enabled: checked }))}
        />
      </div>
      
      {settings.enabled && (
        <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
          {/* 문구 내용 */}
          <div className="space-y-2">
            <Label className="text-xs">{label} 내용</Label>
            <textarea
              value={settings.content}
              onChange={(e) => setter(prev => ({ ...prev, content: e.target.value }))}
              placeholder={`${label}을 입력하세요...`}
              className="w-full min-h-[80px] p-3 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
          </div>

          {/* 글자 크기 */}
          <div className="space-y-2">
            <Label className="text-xs">글자 크기</Label>
            <div className="flex gap-2">
              {FONT_SIZES.map((size) => (
                <Button
                  key={size.id}
                  type="button"
                  variant={settings.fontSize === size.value ? "default" : "outline"}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => setter(prev => ({ ...prev, fontSize: size.value }))}
                >
                  {size.label}
                </Button>
              ))}
            </div>
          </div>

          {/* 볼드 토글 */}
          <div className="flex items-center justify-between">
            <Label className="text-xs">볼드 (굵게)</Label>
            <Switch
              checked={settings.bold}
              onCheckedChange={(checked) => setter(prev => ({ ...prev, bold: checked }))}
            />
          </div>

          {/* 폰트 색상 */}
          <div className="space-y-2">
            <Label className="text-xs">글자 색상</Label>
            <div className="flex gap-2 items-center">
              <input
                type="color"
                value={settings.color}
                onChange={(e) => setter(prev => ({ ...prev, color: e.target.value }))}
                className="w-8 h-8 rounded border cursor-pointer"
              />
              <Input
                value={settings.color}
                onChange={(e) => setter(prev => ({ ...prev, color: e.target.value }))}
                className="flex-1 text-xs h-8"
              />
            </div>
          </div>

          {/* 글꼴 */}
          <div className="space-y-2">
            <Label className="text-xs">글꼴</Label>
            <div className="grid grid-cols-2 gap-2">
              {FONT_OPTIONS.map((font) => {
                const isLocked = isFreePlan && font.value !== "Pretendard";
                return (
                  <Button
                    key={font.value}
                    type="button"
                    variant={settings.font === font.value ? "default" : "outline"}
                    size="sm"
                    className={`text-xs justify-start ${isLocked ? "opacity-50" : ""}`}
                    style={{ fontFamily: font.value }}
                    onClick={() => isLocked ? handleFreePlanClick() : setter(prev => ({ ...prev, font: font.value }))}
                  >
                    {font.label}
                    {isLocked && <Lock className="w-3 h-3 ml-auto" />}
                  </Button>
                );
              })}
            </div>
          </div>

          {/* 위치 */}
          {renderPositionSliders(
            settings.horizontalPosition,
            settings.verticalPosition,
            (value) => setter(prev => ({ ...prev, horizontalPosition: value })),
            (value) => setter(prev => ({ ...prev, verticalPosition: value }))
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {isTrialMode && <TrialBanner />}
      {isTrialMode ? <Header /> : <AuthHeader currentPage="customize-qr" />}

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">QR 코드 및 배경 커스텀</h1>
          <p className="text-muted-foreground text-sm">
            방문 시 보여지는 QR코드와 배경을 커스텀 할 수 있어요.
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
                <TabsTrigger value="qr" className="flex items-center gap-2">
                  <QrCode className="w-4 h-4" />
                  QR 코드
                </TabsTrigger>
                <TabsTrigger value="background" className="flex items-center gap-2">
                  <Wallpaper className="w-4 h-4" />
                  배경 화면
                </TabsTrigger>
              </TabsList>

              <TabsContent value="qr" className="space-y-6">
                {/* QR 코드 사이즈 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-primary font-medium">QR 코드 사이즈</Label>
                    <span className="text-sm text-muted-foreground">{qrSize}px</span>
                  </div>
                  <Slider
                    value={[qrSize]}
                    onValueChange={(value) => setQrSize(value[0])}
                    min={100}
                    max={300}
                    step={10}
                    className="w-full"
                  />
                </div>

                {/* QR 코드 색상 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">QR 코드 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={qrColor}
                      onChange={(e) => setQrColor(e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={qrColor}
                      onChange={(e) => setQrColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                {/* QR 코드 모양 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium flex items-center gap-2">
                    QR 코드 모양
                    {isFreePlan && <Lock className="w-4 h-4 text-muted-foreground" />}
                  </Label>
                  <div className="grid grid-cols-4 gap-2">
                    {QR_SHAPES.map((shape) => {
                      const isLocked = isFreePlan && shape.value !== "square";
                      return (
                        <Button
                          key={shape.value}
                          type="button"
                          variant={qrShape === shape.value ? "default" : "outline"}
                          size="sm"
                          className={`text-xs ${isLocked ? "opacity-50" : ""}`}
                          onClick={() => {
                            if (isLocked) {
                              handleFreePlanClick();
                            } else {
                              setQrShape(shape.value);
                            }
                          }}
                        >
                          {shape.label}
                          {isLocked && <Lock className="w-3 h-3 ml-1" />}
                        </Button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    * 선택한 모양에 따라 QR 코드가 해당 형태로 마스킹됩니다.
                  </p>
                </div>

                {/* QR 코드 위치 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">QR 코드 위치</Label>
                  {renderPositionSliders(
                    qrHorizontalPosition,
                    qrVerticalPosition,
                    setQrHorizontalPosition,
                    setQrVerticalPosition
                  )}
                </div>

                {/* QR 코드 코너각 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-primary font-medium">QR 코드 코너각</Label>
                    <span className="text-sm text-muted-foreground">{qrCornerRadius}px</span>
                  </div>
                  <Slider
                    value={[qrCornerRadius]}
                    onValueChange={(value) => setQrCornerRadius(value[0])}
                    min={0}
                    max={20}
                    step={1}
                    className="w-full"
                  />
                </div>

                {/* QR 코드 데이터량 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">QR 코드 데이터량</Label>
                  <Select value={qrErrorLevel} onValueChange={(value) => setQrErrorLevel(value as "L" | "M" | "Q" | "H")}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {QR_ERROR_LEVELS.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* QR 코드 테두리 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-primary font-medium flex items-center gap-2">
                      QR 코드 테두리
                      {isFreePlan && <Lock className="w-4 h-4 text-muted-foreground" />}
                    </Label>
                    <Switch
                      checked={qrBorderEnabled}
                      onCheckedChange={(checked) => {
                        if (isFreePlan && checked) {
                          handleFreePlanClick();
                        } else {
                          setQrBorderEnabled(checked);
                        }
                      }}
                      className={isFreePlan ? "opacity-50" : ""}
                    />
                  </div>
                  
                  {qrBorderEnabled && !isFreePlan && (
                    <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs">테두리 두께</Label>
                          <span className="text-xs text-muted-foreground">{qrBorderWidth}px</span>
                        </div>
                        <Slider
                          value={[qrBorderWidth]}
                          onValueChange={(value) => setQrBorderWidth(value[0])}
                          min={1}
                          max={10}
                          step={1}
                          className="w-full"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">테두리 색상</Label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            value={qrBorderColor}
                            onChange={(e) => setQrBorderColor(e.target.value)}
                            className="w-8 h-8 rounded border cursor-pointer"
                          />
                          <Input
                            value={qrBorderColor}
                            onChange={(e) => setQrBorderColor(e.target.value)}
                            className="flex-1 text-xs h-8"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 로고 삽입 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-primary font-medium flex items-center gap-2">
                      로고 삽입
                      {isFreePlan && <Lock className="w-4 h-4 text-muted-foreground" />}
                    </Label>
                    <Switch
                      checked={logoEnabled}
                      onCheckedChange={(checked) => {
                        if (isFreePlan && checked) {
                          handleFreePlanClick();
                        } else {
                          setLogoEnabled(checked);
                        }
                      }}
                      className={isFreePlan ? "opacity-50" : ""}
                    />
                  </div>
                  
                  {logoEnabled && !isFreePlan && (
                    <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                      <div className="space-y-2">
                        <Label className="text-xs">로고 이미지</Label>
                        <input
                          type="file"
                          ref={logoImageRef}
                          accept="image/*"
                          className="hidden"
                          onChange={handleLogoUpload}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full flex items-center gap-2"
                          onClick={() => logoImageRef.current?.click()}
                        >
                          <ImageIcon className="w-4 h-4" />
                          이미지 선택
                        </Button>
                        {logoImage && (
                          <div className="flex items-center gap-2 p-2 bg-muted rounded">
                            <img src={logoImage} alt="로고" className="w-8 h-8 object-contain" />
                            <span className="text-xs text-muted-foreground">로고 이미지 업로드됨</span>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs">로고 사이즈</Label>
                          <span className="text-xs text-muted-foreground">{logoSize}px</span>
                        </div>
                        <Slider
                          value={[logoSize]}
                          onValueChange={(value) => setLogoSize(value[0])}
                          min={30}
                          max={200}
                          step={5}
                          className="w-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="background" className="space-y-6">
                {/* 배경 설정 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-primary font-medium">배경 설정</Label>
                    <Switch
                      checked={bgImageEnabled}
                      onCheckedChange={setBgImageEnabled}
                    />
                  </div>
                  
                  {bgImageEnabled && (
                    <div className="p-4 bg-muted/30 rounded-lg space-y-4">
                      {/* 배경 색상 */}
                      <div className="space-y-2">
                        <Label className="text-xs">배경 색상</Label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            className="w-8 h-8 rounded border cursor-pointer"
                          />
                          <Input
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            className="flex-1 text-xs h-8"
                          />
                        </div>
                      </div>

                      {/* 배경 이미지 */}
                      <div className="space-y-2">
                        <Label className="text-xs">배경 이미지</Label>
                        <input
                          type="file"
                          ref={bgImageRef}
                          accept="image/*"
                          className="hidden"
                          onChange={handleBgImageUpload}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full flex items-center gap-2"
                          onClick={() => bgImageRef.current?.click()}
                        >
                          <ImageIcon className="w-4 h-4" />
                          이미지 선택
                        </Button>
                        {bgImage && (
                          <div className="mt-2 flex items-center gap-2 p-2 bg-muted rounded">
                            <img src={bgImage} alt="배경" className="w-12 h-8 object-cover rounded" />
                            <span className="text-xs text-muted-foreground">배경 이미지 업로드됨</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* 메인 문구 */}
                {renderTextControls(mainText, setMainText, "메인 문구")}

                {/* 환영 문구 */}
                {renderTextControls(welcomeText, setWelcomeText, "환영 문구")}

                {/* 테두리 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-primary font-medium flex items-center gap-2">
                      테두리
                      {isFreePlan && <Lock className="w-4 h-4 text-muted-foreground" />}
                    </Label>
                    <Switch
                      checked={borderEnabled}
                      onCheckedChange={(checked) => {
                        if (isFreePlan && checked) {
                          handleFreePlanClick();
                        } else {
                          setBorderEnabled(checked);
                        }
                      }}
                      className={isFreePlan ? "opacity-50" : ""}
                    />
                  </div>
                  
                  {borderEnabled && !isFreePlan && (
                    <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <Label className="text-xs">테두리 두께</Label>
                          <span className="text-xs text-muted-foreground">{borderWidth}px</span>
                        </div>
                        <Slider
                          value={[borderWidth]}
                          onValueChange={(value) => setBorderWidth(value[0])}
                          min={1}
                          max={10}
                          step={1}
                          className="w-full"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs">테두리 색상</Label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            value={borderColor}
                            onChange={(e) => setBorderColor(e.target.value)}
                            className="w-8 h-8 rounded border cursor-pointer"
                          />
                          <Input
                            value={borderColor}
                            onChange={(e) => setBorderColor(e.target.value)}
                            className="flex-1 text-xs h-8"
                          />
                        </div>
                      </div>
                    </div>
                  )}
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
              className="border rounded-lg overflow-hidden aspect-[9/16] max-w-[320px] mx-auto"
              style={{
                borderColor: borderEnabled ? borderColor : "#e2e8f0",
                borderWidth: borderEnabled ? `${borderWidth}px` : "1px",
              }}
            >
              <div 
                className="relative w-full h-full"
                style={{
                  backgroundImage: bgImageEnabled && bgImage ? `url(${bgImage})` : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  backgroundColor: bgImageEnabled ? (bgImage ? undefined : bgColor) : "#f8f8f8",
                }}
              >
                {/* 메인 문구 */}
                {mainText.enabled && (
                  <div
                    style={{
                      ...getTextPositionStyle(mainText.horizontalPosition, mainText.verticalPosition),
                      color: mainText.color,
                      fontSize: mainText.fontSize,
                      fontFamily: mainText.font,
                      fontWeight: mainText.bold ? "bold" : "normal",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {mainText.content}
                  </div>
                )}

                {/* 환영 문구 */}
                {welcomeText.enabled && (
                  <div
                    style={{
                      ...getTextPositionStyle(welcomeText.horizontalPosition, welcomeText.verticalPosition),
                      color: welcomeText.color,
                      fontSize: welcomeText.fontSize,
                      fontFamily: welcomeText.font,
                      fontWeight: welcomeText.bold ? "bold" : "normal",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {welcomeText.content}
                  </div>
                )}

                {/* QR 코드 */}
                <div
                  style={{
                    ...getQRPositionStyle(),
                    padding: qrBorderEnabled ? `${qrBorderWidth}px` : 0,
                    backgroundColor: qrBorderEnabled ? qrBorderColor : "transparent",
                    borderRadius: qrShape === "square" ? `${qrCornerRadius}px` : "0",
                  }}
                >
                  <div 
                    style={{ 
                      backgroundColor: "#ffffff",
                      padding: "8px",
                      borderRadius: qrShape === "square" ? `${Math.max(0, qrCornerRadius - (qrBorderEnabled ? qrBorderWidth : 0))}px` : "0",
                      overflow: "hidden",
                    }}
                  >
                    <svg
                      width={Math.min(qrSize, 200)}
                      height={Math.min(qrSize, 200)}
                      viewBox={`0 0 ${Math.min(qrSize, 200)} ${Math.min(qrSize, 200)}`}
                    >
                      <defs>
                        {/* 하트 모양 */}
                        <clipPath id="heartClip">
                          <path 
                            d={`M ${Math.min(qrSize, 200) / 2} ${Math.min(qrSize, 200) * 0.85}
                               C ${Math.min(qrSize, 200) * 0.1} ${Math.min(qrSize, 200) * 0.55}
                                 ${Math.min(qrSize, 200) * 0.1} ${Math.min(qrSize, 200) * 0.25}
                                 ${Math.min(qrSize, 200) / 2} ${Math.min(qrSize, 200) * 0.25}
                               C ${Math.min(qrSize, 200) * 0.9} ${Math.min(qrSize, 200) * 0.25}
                                 ${Math.min(qrSize, 200) * 0.9} ${Math.min(qrSize, 200) * 0.55}
                                 ${Math.min(qrSize, 200) / 2} ${Math.min(qrSize, 200) * 0.85} Z`}
                          />
                        </clipPath>
                        {/* 동그라미 모양 */}
                        <clipPath id="circleClip">
                          <circle cx={Math.min(qrSize, 200) / 2} cy={Math.min(qrSize, 200) / 2} r={Math.min(qrSize, 200) / 2} />
                        </clipPath>
                        {/* 세모 모양 */}
                        <clipPath id="triangleClip">
                          <polygon points={`${Math.min(qrSize, 200) / 2},${Math.min(qrSize, 200) * 0.05} ${Math.min(qrSize, 200) * 0.95},${Math.min(qrSize, 200) * 0.95} ${Math.min(qrSize, 200) * 0.05},${Math.min(qrSize, 200) * 0.95}`} />
                        </clipPath>
                        {/* 육각형 모양 */}
                        <clipPath id="hexagonClip">
                          <polygon points={`${Math.min(qrSize, 200) / 2},0 ${Math.min(qrSize, 200)},${Math.min(qrSize, 200) * 0.25} ${Math.min(qrSize, 200)},${Math.min(qrSize, 200) * 0.75} ${Math.min(qrSize, 200) / 2},${Math.min(qrSize, 200)} 0,${Math.min(qrSize, 200) * 0.75} 0,${Math.min(qrSize, 200) * 0.25}`} />
                        </clipPath>
                        {/* 리본 모양 */}
                        <clipPath id="ribbonClip">
                          <path 
                            d={`M ${Math.min(qrSize, 200) * 0.5} ${Math.min(qrSize, 200) * 0.15}
                               L ${Math.min(qrSize, 200) * 0.7} ${Math.min(qrSize, 200) * 0.05}
                               L ${Math.min(qrSize, 200) * 0.95} ${Math.min(qrSize, 200) * 0.3}
                               L ${Math.min(qrSize, 200) * 0.75} ${Math.min(qrSize, 200) * 0.5}
                               L ${Math.min(qrSize, 200) * 0.95} ${Math.min(qrSize, 200) * 0.7}
                               L ${Math.min(qrSize, 200) * 0.7} ${Math.min(qrSize, 200) * 0.95}
                               L ${Math.min(qrSize, 200) * 0.5} ${Math.min(qrSize, 200) * 0.85}
                               L ${Math.min(qrSize, 200) * 0.3} ${Math.min(qrSize, 200) * 0.95}
                               L ${Math.min(qrSize, 200) * 0.05} ${Math.min(qrSize, 200) * 0.7}
                               L ${Math.min(qrSize, 200) * 0.25} ${Math.min(qrSize, 200) * 0.5}
                               L ${Math.min(qrSize, 200) * 0.05} ${Math.min(qrSize, 200) * 0.3}
                               L ${Math.min(qrSize, 200) * 0.3} ${Math.min(qrSize, 200) * 0.05}
                               Z`}
                          />
                        </clipPath>
                        {/* 꽃 모양 */}
                        <clipPath id="flowerClip">
                          <path 
                            d={`M ${Math.min(qrSize, 200) * 0.5} ${Math.min(qrSize, 200) * 0.05}
                               Q ${Math.min(qrSize, 200) * 0.65} ${Math.min(qrSize, 200) * 0.2} ${Math.min(qrSize, 200) * 0.75} ${Math.min(qrSize, 200) * 0.1}
                               Q ${Math.min(qrSize, 200) * 0.85} ${Math.min(qrSize, 200) * 0.25} ${Math.min(qrSize, 200) * 0.95} ${Math.min(qrSize, 200) * 0.35}
                               Q ${Math.min(qrSize, 200) * 0.8} ${Math.min(qrSize, 200) * 0.4} ${Math.min(qrSize, 200) * 0.9} ${Math.min(qrSize, 200) * 0.5}
                               Q ${Math.min(qrSize, 200) * 0.8} ${Math.min(qrSize, 200) * 0.6} ${Math.min(qrSize, 200) * 0.95} ${Math.min(qrSize, 200) * 0.65}
                               Q ${Math.min(qrSize, 200) * 0.85} ${Math.min(qrSize, 200) * 0.75} ${Math.min(qrSize, 200) * 0.75} ${Math.min(qrSize, 200) * 0.9}
                               Q ${Math.min(qrSize, 200) * 0.65} ${Math.min(qrSize, 200) * 0.8} ${Math.min(qrSize, 200) * 0.5} ${Math.min(qrSize, 200) * 0.95}
                               Q ${Math.min(qrSize, 200) * 0.35} ${Math.min(qrSize, 200) * 0.8} ${Math.min(qrSize, 200) * 0.25} ${Math.min(qrSize, 200) * 0.9}
                               Q ${Math.min(qrSize, 200) * 0.15} ${Math.min(qrSize, 200) * 0.75} ${Math.min(qrSize, 200) * 0.05} ${Math.min(qrSize, 200) * 0.65}
                               Q ${Math.min(qrSize, 200) * 0.2} ${Math.min(qrSize, 200) * 0.6} ${Math.min(qrSize, 200) * 0.1} ${Math.min(qrSize, 200) * 0.5}
                               Q ${Math.min(qrSize, 200) * 0.2} ${Math.min(qrSize, 200) * 0.4} ${Math.min(qrSize, 200) * 0.05} ${Math.min(qrSize, 200) * 0.35}
                               Q ${Math.min(qrSize, 200) * 0.15} ${Math.min(qrSize, 200) * 0.25} ${Math.min(qrSize, 200) * 0.25} ${Math.min(qrSize, 200) * 0.1}
                               Q ${Math.min(qrSize, 200) * 0.35} ${Math.min(qrSize, 200) * 0.2} ${Math.min(qrSize, 200) * 0.5} ${Math.min(qrSize, 200) * 0.05}
                               Z`}
                          />
                        </clipPath>
                        {/* 구름 모양 */}
                        <clipPath id="cloudClip">
                          <path 
                            d={`M ${Math.min(qrSize, 200) * 0.2} ${Math.min(qrSize, 200) * 0.65}
                               A ${Math.min(qrSize, 200) * 0.15} ${Math.min(qrSize, 200) * 0.15} 0 1 1 ${Math.min(qrSize, 200) * 0.35} ${Math.min(qrSize, 200) * 0.4}
                               A ${Math.min(qrSize, 200) * 0.2} ${Math.min(qrSize, 200) * 0.2} 0 1 1 ${Math.min(qrSize, 200) * 0.65} ${Math.min(qrSize, 200) * 0.3}
                               A ${Math.min(qrSize, 200) * 0.18} ${Math.min(qrSize, 200) * 0.18} 0 1 1 ${Math.min(qrSize, 200) * 0.85} ${Math.min(qrSize, 200) * 0.5}
                               A ${Math.min(qrSize, 200) * 0.12} ${Math.min(qrSize, 200) * 0.12} 0 1 1 ${Math.min(qrSize, 200) * 0.8} ${Math.min(qrSize, 200) * 0.7}
                               L ${Math.min(qrSize, 200) * 0.2} ${Math.min(qrSize, 200) * 0.7}
                               Z`}
                          />
                        </clipPath>
                      </defs>
                      <g clipPath={qrShape !== "square" ? `url(#${qrShape === "circle" ? "circleClip" : qrShape === "heart" ? "heartClip" : qrShape === "triangle" ? "triangleClip" : qrShape === "hexagon" ? "hexagonClip" : qrShape === "ribbon" ? "ribbonClip" : qrShape === "flower" ? "flowerClip" : qrShape === "cloud" ? "cloudClip" : ""}` + ")" : undefined}>
                        <foreignObject width={Math.min(qrSize, 200)} height={Math.min(qrSize, 200)}>
                          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <QRCodeSVG
                              value="https://welcomelog.example.com/guest/123"
                              size={Math.min(qrSize, 200)}
                              level={qrErrorLevel}
                              fgColor={qrColor}
                              bgColor="#ffffff"
                              imageSettings={logoEnabled && logoImage ? {
                                src: logoImage,
                                height: logoSize * 0.5,
                                width: logoSize * 0.5,
                                excavate: true,
                              } : undefined}
                            />
                          </div>
                        </foreignObject>
                      </g>
                    </svg>
                  </div>
                </div>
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

export default CustomizeQRPage;
