/**
 * QRDetailModal.tsx
 * 
 * QR 코드 상세보기/수정 모달
 * - QR 코드 설정 (크기, 색상, 위치, 코너각, 데이터량, 테두리)
 * - 배경 설정 (색상, 이미지, 메인/환영 문구, 테두리)
 * - 체험 모드에서 다운로드 제한
 * - 커스텀 수정 모드 토글
 */

import { useState, useRef } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Download, Lock, Edit, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
  { value: "L", label: "낮음 (L)" },
  { value: "M", label: "중간 (M)" },
  { value: "Q", label: "높음 (Q)" },
  { value: "H", label: "최고 (H)" },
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

interface QRDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isTrialMode?: boolean;
}

const QRDetailModal = ({ open, onOpenChange, isTrialMode = false }: QRDetailModalProps) => {
  const { toast } = useToast();
  const previewRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState("qr");
  const [isEditMode, setIsEditMode] = useState(false);

  // QR 코드 설정
  const [qrSize, setQrSize] = useState(200);
  const [qrColor, setQrColor] = useState("#000000");
  const [qrHorizontalPosition, setQrHorizontalPosition] = useState(50);
  const [qrVerticalPosition, setQrVerticalPosition] = useState(50);
  const [qrCornerRadius, setQrCornerRadius] = useState(0);
  const [qrErrorLevel, setQrErrorLevel] = useState<"L" | "M" | "Q" | "H">("M");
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

  const handleDownload = () => {
    if (isTrialMode) {
      toast({
        title: "체험 모드",
        description: "체험 모드에서는 QR 코드 다운로드가 제한됩니다.",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "다운로드",
      description: "QR 코드 이미지가 다운로드됩니다.",
    });
  };

  const renderPositionSliders = (
    hPos: number,
    vPos: number,
    onHPosChange: (value: number) => void,
    onVPosChange: (value: number) => void
  ) => (
    <div className="space-y-3">
      <Label className="text-xs">위치</Label>
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">좌우</span>
          <span className="text-xs text-primary">{hPos}%</span>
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
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">상하</span>
          <span className="text-xs text-primary">{vPos}%</span>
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
  );

  return (
    <Dialog open={open} onOpenChange={(open) => {
      if (!open) setIsEditMode(false);
      onOpenChange(open);
    }}>
      <DialogContent className={cn("max-h-[90vh] overflow-y-auto", isEditMode ? "max-w-4xl" : "max-w-md")}>
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>QR 코드 상세보기</span>
            <div className="flex items-center gap-2">
              <Button 
                variant={isEditMode ? "default" : "outline"}
                size="sm"
                onClick={() => setIsEditMode(!isEditMode)}
                className="flex items-center gap-2"
              >
                {isEditMode ? (
                  <>
                    <Check className="w-4 h-4" />
                    수정 완료
                  </>
                ) : (
                  <>
                    <Edit className="w-4 h-4" />
                    커스텀 수정
                  </>
                )}
              </Button>
              <Button 
                onClick={handleDownload} 
                disabled={isTrialMode}
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                QR 다운로드
                {isTrialMode && <Lock className="w-3 h-3" />}
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className={cn("gap-6 mt-4", isEditMode ? "grid grid-cols-1 lg:grid-cols-2" : "")}>
          {/* 왼쪽: 설정 패널 - 수정 모드에서만 표시 */}
          {isEditMode && (
          <div className="border rounded-lg p-4 max-h-[500px] overflow-y-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="qr">QR 코드</TabsTrigger>
                <TabsTrigger value="background">배경 화면</TabsTrigger>
              </TabsList>

              <TabsContent value="qr" className="space-y-4">
                {/* QR 코드 사이즈 */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-sm">QR 코드 사이즈</Label>
                    <span className="text-xs text-muted-foreground">{qrSize}px</span>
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
                  <Label className="text-sm">QR 코드 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={qrColor}
                      onChange={(e) => setQrColor(e.target.value)}
                      className="w-8 h-8 rounded border cursor-pointer"
                    />
                    <Input
                      value={qrColor}
                      onChange={(e) => setQrColor(e.target.value)}
                      className="flex-1 h-8 text-xs"
                    />
                  </div>
                </div>

                {/* QR 코드 위치 */}
                <div className="space-y-2">
                  <Label className="text-sm">QR 코드 위치</Label>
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
                    <Label className="text-sm">코너각</Label>
                    <span className="text-xs text-muted-foreground">{qrCornerRadius}px</span>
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
                  <Label className="text-sm">데이터량</Label>
                  <Select value={qrErrorLevel} onValueChange={(value) => setQrErrorLevel(value as "L" | "M" | "Q" | "H")}>
                    <SelectTrigger className="h-8">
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

                {/* QR 테두리 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">QR 테두리</Label>
                    <Switch
                      checked={qrBorderEnabled}
                      onCheckedChange={setQrBorderEnabled}
                    />
                  </div>
                  {qrBorderEnabled && (
                    <div className="space-y-2 p-2 bg-muted/30 rounded">
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={qrBorderColor}
                          onChange={(e) => setQrBorderColor(e.target.value)}
                          className="w-6 h-6 rounded border cursor-pointer"
                        />
                        <Slider
                          value={[qrBorderWidth]}
                          onValueChange={(value) => setQrBorderWidth(value[0])}
                          min={1}
                          max={10}
                          step={1}
                          className="flex-1"
                        />
                        <span className="text-xs">{qrBorderWidth}px</span>
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="background" className="space-y-4">
                {/* 배경 색상 */}
                <div className="space-y-2">
                  <Label className="text-sm">배경 색상</Label>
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
                      className="flex-1 h-8 text-xs"
                    />
                  </div>
                </div>

                {/* 메인 문구 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">메인 문구</Label>
                    <Switch
                      checked={mainText.enabled}
                      onCheckedChange={(checked) => setMainText(prev => ({ ...prev, enabled: checked }))}
                    />
                  </div>
                  {mainText.enabled && (
                    <div className="space-y-2 p-2 bg-muted/30 rounded">
                      <textarea
                        value={mainText.content}
                        onChange={(e) => setMainText(prev => ({ ...prev, content: e.target.value }))}
                        className="w-full p-2 border rounded text-sm resize-none h-16"
                      />
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={mainText.color}
                          onChange={(e) => setMainText(prev => ({ ...prev, color: e.target.value }))}
                          className="w-6 h-6 rounded border cursor-pointer"
                        />
                        <Select
                          value={mainText.fontSize}
                          onValueChange={(value) => setMainText(prev => ({ ...prev, fontSize: value }))}
                        >
                          <SelectTrigger className="h-8 flex-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FONT_SIZES.map((size) => (
                              <SelectItem key={size.id} value={size.value}>
                                {size.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {renderPositionSliders(
                        mainText.horizontalPosition,
                        mainText.verticalPosition,
                        (value) => setMainText(prev => ({ ...prev, horizontalPosition: value })),
                        (value) => setMainText(prev => ({ ...prev, verticalPosition: value }))
                      )}
                    </div>
                  )}
                </div>

                {/* 환영 문구 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">환영 문구</Label>
                    <Switch
                      checked={welcomeText.enabled}
                      onCheckedChange={(checked) => setWelcomeText(prev => ({ ...prev, enabled: checked }))}
                    />
                  </div>
                  {welcomeText.enabled && (
                    <div className="space-y-2 p-2 bg-muted/30 rounded">
                      <textarea
                        value={welcomeText.content}
                        onChange={(e) => setWelcomeText(prev => ({ ...prev, content: e.target.value }))}
                        className="w-full p-2 border rounded text-sm resize-none h-16"
                      />
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={welcomeText.color}
                          onChange={(e) => setWelcomeText(prev => ({ ...prev, color: e.target.value }))}
                          className="w-6 h-6 rounded border cursor-pointer"
                        />
                        <Select
                          value={welcomeText.fontSize}
                          onValueChange={(value) => setWelcomeText(prev => ({ ...prev, fontSize: value }))}
                        >
                          <SelectTrigger className="h-8 flex-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FONT_SIZES.map((size) => (
                              <SelectItem key={size.id} value={size.value}>
                                {size.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      {renderPositionSliders(
                        welcomeText.horizontalPosition,
                        welcomeText.verticalPosition,
                        (value) => setWelcomeText(prev => ({ ...prev, horizontalPosition: value })),
                        (value) => setWelcomeText(prev => ({ ...prev, verticalPosition: value }))
                      )}
                    </div>
                  )}
                </div>

                {/* 테두리 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">테두리</Label>
                    <Switch
                      checked={borderEnabled}
                      onCheckedChange={setBorderEnabled}
                    />
                  </div>
                  {borderEnabled && (
                    <div className="flex gap-2 items-center p-2 bg-muted/30 rounded">
                      <input
                        type="color"
                        value={borderColor}
                        onChange={(e) => setBorderColor(e.target.value)}
                        className="w-6 h-6 rounded border cursor-pointer"
                      />
                      <Slider
                        value={[borderWidth]}
                        onValueChange={(value) => setBorderWidth(value[0])}
                        min={1}
                        max={10}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-xs">{borderWidth}px</span>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
          )}

          {/* 오른쪽: 미리보기 */}
          <div className="border rounded-lg p-4">
            <h3 className="text-sm font-medium mb-4">미리보기</h3>
            <div 
              ref={previewRef}
              className="border rounded-lg overflow-hidden aspect-[9/16] max-w-[280px] mx-auto"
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
                      value="https://welcomelog.com/sample"
                      size={qrSize * 0.4}
                      fgColor={qrColor}
                      level={qrErrorLevel}
                      style={{ borderRadius: `${qrCornerRadius}px` }}
                      imageSettings={
                        logoEnabled && logoImage
                          ? {
                              src: logoImage,
                              height: logoSize * 0.4,
                              width: logoSize * 0.4,
                              excavate: true,
                            }
                          : undefined
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QRDetailModal;
