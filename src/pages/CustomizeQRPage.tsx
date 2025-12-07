import { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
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
  Wallpaper
} from "lucide-react";

const FONT_OPTIONS = [
  { value: "Pretendard", label: "프리텐다드" },
  { value: "'Noto Sans KR', sans-serif", label: "노토 산스" },
  { value: "'Nanum Gothic', sans-serif", label: "나눔고딕" },
  { value: "'Nanum Myeongjo', serif", label: "나눔명조" },
  { value: "'Gothic A1', sans-serif", label: "Gothic A1" },
  { value: "'Spoqa Han Sans Neo', sans-serif", label: "스포카 한 산스" },
];

const FONT_SIZES = [
  { id: "xs", label: "작게", value: 12 },
  { id: "sm", label: "보통", value: 14 },
  { id: "md", label: "크게", value: 18 },
  { id: "lg", label: "더 크게", value: 24 },
  { id: "xl", label: "매우 크게", value: 32 },
];

const QR_ERROR_LEVELS = [
  { value: "L", label: "낮음 (L) - 약 7% 복원" },
  { value: "M", label: "중간 (M) - 약 15% 복원" },
  { value: "Q", label: "높음 (Q) - 약 25% 복원" },
  { value: "H", label: "최고 (H) - 약 30% 복원" },
];

interface TextSettings {
  enabled: boolean;
  content: string;
  fontSize: number;
  color: string;
  font: string;
  horizontalAlign: "left" | "center" | "right";
  verticalAlign: "top" | "center" | "bottom";
}

const CustomizeQRPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";
  const bgImageRef = useRef<HTMLInputElement>(null);
  const logoImageRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState("qr");

  // QR 코드 설정
  const [qrSize, setQrSize] = useState(200);
  const [qrColor, setQrColor] = useState("#000000");
  const [qrHorizontalAlign, setQrHorizontalAlign] = useState<"left" | "center" | "right">("center");
  const [qrVerticalAlign, setQrVerticalAlign] = useState<"top" | "center" | "bottom">("center");
  const [qrCornerRadius, setQrCornerRadius] = useState(0);
  const [qrErrorLevel, setQrErrorLevel] = useState<"L" | "M" | "Q" | "H">("M");
  const [qrBorderEnabled, setQrBorderEnabled] = useState(false);
  const [qrBorderWidth, setQrBorderWidth] = useState(2);
  const [qrBorderColor, setQrBorderColor] = useState("#000000");
  const [logoEnabled, setLogoEnabled] = useState(false);
  const [logoImage, setLogoImage] = useState<string | null>(null);
  const [logoSize, setLogoSize] = useState(50);

  // 배경 설정
  const [bgColor, setBgColor] = useState("#ffffff");
  const [bgImageEnabled, setBgImageEnabled] = useState(false);
  const [bgImage, setBgImage] = useState<string | null>(null);
  
  // 메인 문구
  const [mainText, setMainText] = useState<TextSettings>({
    enabled: false,
    content: "메인 문구를 작성해주세요.",
    fontSize: 24,
    color: "#000000",
    font: "Pretendard",
    horizontalAlign: "center",
    verticalAlign: "top",
  });

  // 환영 문구
  const [welcomeText, setWelcomeText] = useState<TextSettings>({
    enabled: false,
    content: "환영 문구를 작성해주세요.",
    fontSize: 14,
    color: "#666666",
    font: "Pretendard",
    horizontalAlign: "center",
    verticalAlign: "top",
  });

  // 테두리 설정
  const [borderEnabled, setBorderEnabled] = useState(false);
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
    navigate(`/customize-guestbook?plan=${plan}`);
  };

  const handleReset = () => {
    if (activeTab === "qr") {
      setQrSize(200);
      setQrColor("#000000");
      setQrHorizontalAlign("center");
      setQrVerticalAlign("center");
      setQrCornerRadius(0);
      setQrErrorLevel("M");
      setQrBorderEnabled(false);
      setQrBorderWidth(2);
      setQrBorderColor("#000000");
      setLogoEnabled(false);
      setLogoImage(null);
      setLogoSize(50);
    } else {
      setBgColor("#ffffff");
      setBgImageEnabled(false);
      setBgImage(null);
      setMainText({
        enabled: false,
        content: "메인 문구를 작성해주세요.",
        fontSize: 24,
        color: "#000000",
        font: "Pretendard",
        horizontalAlign: "center",
        verticalAlign: "top",
      });
      setWelcomeText({
        enabled: false,
        content: "환영 문구를 작성해주세요.",
        fontSize: 14,
        color: "#666666",
        font: "Pretendard",
        horizontalAlign: "center",
        verticalAlign: "top",
      });
      setBorderEnabled(false);
      setBorderWidth(2);
      setBorderColor("#000000");
    }
  };

  const handleSave = () => {
    // TODO: 다음 단계로 이동 (결제)
    console.log("저장 - 결제 페이지로 이동");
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

  const getPositionStyle = (hAlign: "left" | "center" | "right", vAlign: "top" | "center" | "bottom") => {
    const style: React.CSSProperties = {
      position: "absolute",
    };
    
    switch (hAlign) {
      case "left": style.left = "16px"; break;
      case "center": style.left = "50%"; style.transform = "translateX(-50%)"; break;
      case "right": style.right = "16px"; break;
    }
    
    switch (vAlign) {
      case "top": style.top = "16px"; break;
      case "center": style.top = "50%"; style.transform = hAlign === "center" ? "translate(-50%, -50%)" : "translateY(-50%)"; break;
      case "bottom": style.bottom = "16px"; break;
    }
    
    return style;
  };

  const getQRPositionStyle = () => {
    const baseStyle: React.CSSProperties = {
      position: "absolute",
    };

    switch (qrHorizontalAlign) {
      case "left": baseStyle.left = "16px"; break;
      case "center": baseStyle.left = "50%"; break;
      case "right": baseStyle.right = "16px"; break;
    }

    switch (qrVerticalAlign) {
      case "top": baseStyle.top = "16px"; break;
      case "center": baseStyle.top = "50%"; break;
      case "bottom": baseStyle.bottom = "16px"; break;
    }

    if (qrHorizontalAlign === "center" && qrVerticalAlign === "center") {
      baseStyle.transform = "translate(-50%, -50%)";
    } else if (qrHorizontalAlign === "center") {
      baseStyle.transform = "translateX(-50%)";
    } else if (qrVerticalAlign === "center") {
      baseStyle.transform = "translateY(-50%)";
    }

    return baseStyle;
  };

  // 위치 조절 컨트롤 렌더링
  const renderPositionControls = (
    hAlign: "left" | "center" | "right",
    vAlign: "top" | "center" | "bottom",
    onHAlignChange: (value: "left" | "center" | "right") => void,
    onVAlignChange: (value: "top" | "center" | "bottom") => void
  ) => (
    <div className="space-y-2">
      <Label className="text-xs">위치</Label>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground">← → 좌우</span>
          <div className="flex gap-1">
            <Button
              type="button"
              variant={hAlign === "left" ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => onHAlignChange("left")}
            >
              ←
            </Button>
            <Button
              type="button"
              variant={hAlign === "center" ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => onHAlignChange("center")}
            >
              중
            </Button>
            <Button
              type="button"
              variant={hAlign === "right" ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => onHAlignChange("right")}
            >
              →
            </Button>
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-xs text-muted-foreground">↑ ↓ 상하</span>
          <div className="flex gap-1">
            <Button
              type="button"
              variant={vAlign === "top" ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => onVAlignChange("top")}
            >
              ↑
            </Button>
            <Button
              type="button"
              variant={vAlign === "center" ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => onVAlignChange("center")}
            >
              중
            </Button>
            <Button
              type="button"
              variant={vAlign === "bottom" ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => onVAlignChange("bottom")}
            >
              ↓
            </Button>
          </div>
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

          {/* 폰트 사이즈 */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs">폰트 사이즈</Label>
              <span className="text-xs text-muted-foreground">{settings.fontSize}px</span>
            </div>
            <Slider
              value={[settings.fontSize]}
              onValueChange={(value) => setter(prev => ({ ...prev, fontSize: value[0] }))}
              min={10}
              max={48}
              step={1}
              className="w-full"
            />
          </div>

          {/* 폰트 색상 */}
          <div className="space-y-2">
            <Label className="text-xs">폰트 색상</Label>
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
              {FONT_OPTIONS.map((font) => (
                <Button
                  key={font.value}
                  type="button"
                  variant={settings.font === font.value ? "default" : "outline"}
                  size="sm"
                  className="text-xs justify-start"
                  style={{ fontFamily: font.value }}
                  onClick={() => setter(prev => ({ ...prev, font: font.value }))}
                >
                  {font.label}
                </Button>
              ))}
            </div>
          </div>

          {/* 위치 */}
          {renderPositionControls(
            settings.horizontalAlign,
            settings.verticalAlign,
            (value) => setter(prev => ({ ...prev, horizontalAlign: value })),
            (value) => setter(prev => ({ ...prev, verticalAlign: value }))
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AuthHeader currentPage="customize-qr" />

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

                {/* QR 코드 위치 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">QR 코드 위치</Label>
                  {renderPositionControls(
                    qrHorizontalAlign,
                    qrVerticalAlign,
                    setQrHorizontalAlign,
                    setQrVerticalAlign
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
                    <Label className="text-primary font-medium">QR 코드 테두리</Label>
                    <Switch
                      checked={qrBorderEnabled}
                      onCheckedChange={setQrBorderEnabled}
                    />
                  </div>
                  
                  {qrBorderEnabled && (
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
                    <Label className="text-primary font-medium">로고 삽입</Label>
                    <Switch
                      checked={logoEnabled}
                      onCheckedChange={setLogoEnabled}
                    />
                  </div>
                  
                  {logoEnabled && (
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
                          min={20}
                          max={100}
                          step={5}
                          className="w-full"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="background" className="space-y-6">
                {/* 배경 색상 */}
                <div className="space-y-2">
                  <Label className="text-primary font-medium">배경 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-10 h-10 rounded border cursor-pointer"
                    />
                    <Input
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                </div>

                {/* 배경 이미지 삽입 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-primary font-medium">배경 이미지 삽입</Label>
                    <Switch
                      checked={bgImageEnabled}
                      onCheckedChange={setBgImageEnabled}
                    />
                  </div>
                  
                  {bgImageEnabled && (
                    <div className="p-4 bg-muted/30 rounded-lg">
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
                  )}
                </div>

                {/* 메인 문구 */}
                {renderTextControls(mainText, setMainText, "메인 문구")}

                {/* 환영 문구 */}
                {renderTextControls(welcomeText, setWelcomeText, "환영 문구")}

                {/* 테두리 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-primary font-medium">테두리</Label>
                    <Switch
                      checked={borderEnabled}
                      onCheckedChange={setBorderEnabled}
                    />
                  </div>
                  
                  {borderEnabled && (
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

          {/* 오른쪽: 미리보기 */}
          <div className="space-y-4">
            <h3 className="text-primary font-medium underline">실시간 미리보기</h3>
            <div 
              className="border rounded-lg overflow-hidden max-w-[320px] sticky top-8"
              style={{
                backgroundColor: bgColor,
                borderColor: borderEnabled ? borderColor : "#e2e8f0",
                borderWidth: borderEnabled ? `${borderWidth}px` : "1px",
              }}
            >
              <div 
                className="relative w-full aspect-[3/4]"
                style={{
                  backgroundImage: bgImageEnabled && bgImage ? `url(${bgImage})` : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                {/* 메인 문구 */}
                {mainText.enabled && (
                  <div
                    style={{
                      ...getPositionStyle(mainText.horizontalAlign, mainText.verticalAlign),
                      color: mainText.color,
                      fontSize: `${mainText.fontSize}px`,
                      fontFamily: mainText.font,
                      textAlign: mainText.horizontalAlign,
                      maxWidth: "90%",
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {mainText.content}
                  </div>
                )}

                {/* 환영 문구 */}
                {welcomeText.enabled && (
                  <div
                    style={{
                      ...getPositionStyle(welcomeText.horizontalAlign, welcomeText.verticalAlign),
                      color: welcomeText.color,
                      fontSize: `${welcomeText.fontSize}px`,
                      fontFamily: welcomeText.font,
                      textAlign: welcomeText.horizontalAlign,
                      maxWidth: "90%",
                      whiteSpace: "pre-wrap",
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
                    borderRadius: `${qrCornerRadius}px`,
                  }}
                >
                  <div 
                    style={{ 
                      backgroundColor: "#ffffff",
                      padding: "8px",
                      borderRadius: `${Math.max(0, qrCornerRadius - qrBorderWidth)}px`,
                    }}
                  >
                    <QRCodeSVG
                      value="https://welcomelog.example.com/guest/123"
                      size={Math.min(qrSize, 200)}
                      level={qrErrorLevel}
                      fgColor={qrColor}
                      bgColor="#ffffff"
                      imageSettings={logoEnabled && logoImage ? {
                        src: logoImage,
                        height: logoSize * 0.3,
                        width: logoSize * 0.3,
                        excavate: true,
                      } : undefined}
                    />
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
    </div>
  );
};

export default CustomizeQRPage;
