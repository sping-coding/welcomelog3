/**
 * QRDetailModal.tsx
 * 
 * QR 코드 상세보기/수정 모달
 * - QR 코드 설정 (크기, 색상, 위치, 코너각, 데이터량, 테두리)
 * - 배경 설정 (색상, 이미지, 메인/환영 문구, 테두리)
 * - 체험 모드에서 다운로드 제한
 * - 커스텀 수정 모드 토글
 * 
 * ========================================
 * ⭐ QR 코드 URL 구조
 * ========================================
 * 
 * QR 코드 스캔 시 방문자 페이지로 이동:
 * - URL 형식: /visitor/{welcomeLogId}
 * - 예시: https://yourdomain.com/visitor/abc123xyz
 * 
 * 🔥 Firebase 연동 시:
 * - welcomeLogId는 Firestore에서 자동 생성된 문서 ID
 * - QR 코드 생성/수정 시 이 URL이 인코딩됨
 * - 방문자가 스캔 → VisitorPage.tsx에서 해당 웰컴록 데이터 로드
 * ========================================
 */

import { useState, useRef } from "react";
import html2canvas from "html2canvas";
import StyledQRCode from "@/components/StyledQRCode";
import QRStylePreview from "@/components/QRStylePreview";
import { Download, Lock, Edit, Check, Image as ImageIcon, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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

/**
 * QR 코드 에러 보정 레벨 옵션
 * 에러 보정 레벨이 높을수록 QR 코드가 손상되어도 읽을 수 있는 확률이 높아짐
 */
const QR_ERROR_LEVELS = [
  { value: "L", label: "낮음 (L)" },
  { value: "M", label: "중간 (M)" },
  { value: "Q", label: "높음 (Q)" },
  { value: "H", label: "최고 (H)" },
];

/**
 * QR 코드 스타일 옵션
 * - 기본형: 네모난 기본 QR 코드 스타일
 * - 라운드형: 모서리가 둥근 스타일
 * - 원형: 도트가 원형인 스타일  
 * - 부드러운형: 전체적으로 부드러운 스타일
 */
const QR_STYLE_OPTIONS = [
  { id: "default", label: "기본형" },
  { id: "rounded", label: "라운드형" },
  { id: "dots", label: "원형" },
  { id: "smooth", label: "부드러운형" },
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

/**
 * QRDetailModal 컴포넌트의 Props 타입 정의
 * @property open - 모달 열림/닫힘 상태
 * @property onOpenChange - 모달 상태 변경 핸들러
 * @property isTrialMode - 체험 모드 여부 (기본값: false)
 * @property isFreePlan - 무료 플랜 여부 (기본값: false)
 * @property welcomeLogId - 웰컴록 ID (QR 코드 URL 생성용)
 */
interface QRDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isTrialMode?: boolean;
  isFreePlan?: boolean;
  welcomeLogId?: string;
}

const QRDetailModal = ({ 
  open, 
  onOpenChange, 
  isTrialMode = false, 
  isFreePlan = false,
  welcomeLogId = "sample-id"
}: QRDetailModalProps) => {
  const { toast } = useToast();
  const previewRef = useRef<HTMLDivElement>(null);
  const logoImageRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState("qr"); // 현재 활성 탭 (qr 또는 background)
  const [isEditMode, setIsEditMode] = useState(false); // 커스텀 수정 모드 여부
  const [showPlanAlert, setShowPlanAlert] = useState(false); // 플랜 제한 알림 표시 여부

  /**
   * ⭐ QR 코드에 인코딩될 방문자 페이지 URL
   * 
   * 방문자가 QR 코드를 스캔하면 이 URL로 이동:
   * - 형식: /visitor/{welcomeLogId}
   * - VisitorPage.tsx에서 해당 웰컴록의 커스터마이징을 로드하여 표시
   */
  const getVisitorPageUrl = () => {
    return `${window.location.origin}/visitor/${welcomeLogId}`;
  };

  /**
   * handleFreePlanClick - 무료 플랜 제한 기능 클릭 시 알림 표시
   * 무료 플랜 사용자가 유료 기능을 클릭했을 때 호출됨
   */
  const handleFreePlanClick = () => {
    setShowPlanAlert(true);
  };

  // QR 코드 설정 상태값들
  const [qrSize, setQrSize] = useState(200); // QR 코드 크기 (px)
  const [qrColor, setQrColor] = useState("#000000"); // QR 코드 색상
  const [qrHorizontalPosition, setQrHorizontalPosition] = useState(50); // 가로 위치 (%)
  const [qrVerticalPosition, setQrVerticalPosition] = useState(50); // 세로 위치 (%)
  const [qrCornerRadius, setQrCornerRadius] = useState(0); // 모서리 둥글기
  const [qrErrorLevel, setQrErrorLevel] = useState<"L" | "M" | "Q" | "H">("M"); // 에러 보정 레벨
  const [qrBorderEnabled, setQrBorderEnabled] = useState(false); // 테두리 사용 여부
  const [qrBorderWidth, setQrBorderWidth] = useState(2); // 테두리 두께
  const [qrBorderColor, setQrBorderColor] = useState("#000000"); // 테두리 색상
  const [qrStyle, setQrStyle] = useState("default"); // QR 코드 스타일 (default, rounded, dots, smooth)
  const [logoEnabled, setLogoEnabled] = useState(false); // 로고 삽입 여부
  const [logoImage, setLogoImage] = useState<string | null>(null); // 로고 이미지 URL
  const [logoSize, setLogoSize] = useState(50); // 로고 크기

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

  // 다운로드 중 상태
  const [isDownloading, setIsDownloading] = useState(false);

  /**
   * handleDownload - QR 코드 및 배경 이미지 JPG 다운로드
   * 
   * html2canvas 라이브러리를 사용하여 미리보기 영역을 캡처하고
   * JPG 이미지로 변환하여 다운로드합니다.
   * 
   * 동작 순서:
   * 1. previewRef가 가리키는 DOM 요소를 html2canvas로 캡처
   * 2. 캔버스를 JPG 형식의 데이터 URL로 변환
   * 3. 가상의 <a> 태그를 생성하여 다운로드 트리거
   * 
   * 🔥 Firebase 연동 시:
   * - 다운로드 로그를 Firestore에 기록할 수 있음
   * - welcomeLogs/{id}/downloadLogs 서브컬렉션
   */
  const handleDownload = async () => {
    // 체험 모드에서는 다운로드 제한
    if (isTrialMode) {
      toast({
        title: "체험 모드",
        description: "체험 모드에서는 QR 코드 다운로드가 제한됩니다.",
        variant: "destructive",
      });
      return;
    }

    // previewRef가 없으면 다운로드 불가
    if (!previewRef.current) {
      toast({
        title: "오류",
        description: "미리보기 영역을 찾을 수 없습니다.",
        variant: "destructive",
      });
      return;
    }

    setIsDownloading(true);

    try {
      // html2canvas로 미리보기 영역을 캡처
      const canvas = await html2canvas(previewRef.current, {
        scale: 2, // 고해상도를 위해 2배 스케일
        useCORS: true, // 외부 이미지 허용
        allowTaint: true,
        backgroundColor: null, // 투명 배경 유지
        logging: false, // 콘솔 로그 비활성화
      });

      // 캔버스를 JPG 데이터 URL로 변환 (품질 0.95)
      const dataUrl = canvas.toDataURL("image/jpeg", 0.95);

      // 가상의 <a> 태그를 생성하여 다운로드 트리거
      const link = document.createElement("a");
      link.download = `welcomelog-qr-${Date.now()}.jpg`; // 파일명
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "다운로드 완료",
        description: "QR 코드 이미지가 다운로드되었습니다.",
      });
    } catch (error) {
      console.error("다운로드 실패:", error);
      toast({
        title: "다운로드 실패",
        description: "이미지 생성 중 오류가 발생했습니다. 다시 시도해주세요.",
        variant: "destructive",
      });
    } finally {
      setIsDownloading(false);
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
                disabled={isTrialMode || isDownloading}
                size="sm"
                className="flex items-center gap-2"
              >
                {isDownloading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {isDownloading ? "다운로드 중..." : "QR 다운로드"}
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
                {/* QR 코드 스타일 선택 - OPTION 1 */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded">OPTION 1</span>
                    <Label className="text-sm flex items-center gap-2">
                      코드 스타일 선택
                      {isFreePlan && <Lock className="w-3 h-3 text-muted-foreground" />}
                    </Label>
                  </div>
                  
                  {/* 4가지 스타일 선택 버튼 */}
                  <div className="grid grid-cols-4 gap-2">
                    {QR_STYLE_OPTIONS.map((style) => {
                      const isLocked = isFreePlan && style.id !== "default";
                      const isSelected = qrStyle === style.id;
                      
                      return (
                        <div
                          key={style.id}
                          onClick={() => {
                            if (isLocked) {
                              handleFreePlanClick();
                            } else {
                              setQrStyle(style.id);
                            }
                          }}
                          className={`
                            relative cursor-pointer rounded-lg border p-2 transition-all
                            ${isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}
                            ${isLocked ? "opacity-60" : ""}
                          `}
                        >
                          {/* QR 스타일 미리보기 - 실제 QR 패턴 */}
                          <div className="aspect-square flex items-center justify-center mb-1 relative">
                            <QRStylePreview 
                              style={style.id as "default" | "rounded" | "dots" | "smooth"} 
                              isSelected={isSelected}
                              size={32}
                            />
                            {isLocked && (
                              <div className="absolute inset-0 flex items-center justify-center bg-background/50 rounded">
                                <Lock className="w-3 h-3 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                          <p className={`text-[10px] text-center font-medium ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                            {style.label}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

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
                    <Label className="text-sm flex items-center gap-2">
                      QR 테두리
                      {isFreePlan && <Lock className="w-3 h-3 text-muted-foreground" />}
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

                {/* 로고 삽입 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm flex items-center gap-2">
                      로고 삽입
                      {isFreePlan && <Lock className="w-3 h-3 text-muted-foreground" />}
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
                    <div className="space-y-3 p-2 bg-muted/30 rounded">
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
                          size="sm"
                          className="w-full flex items-center gap-2"
                          onClick={() => logoImageRef.current?.click()}
                        >
                          <ImageIcon className="w-4 h-4" />
                          이미지 선택
                        </Button>
                        {logoImage && (
                          <div className="flex items-center gap-2 p-2 bg-muted rounded">
                            <img src={logoImage} alt="로고" className="w-8 h-8 object-contain" />
                            <span className="text-xs text-muted-foreground">로고 업로드됨</span>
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
                          max={300}
                          step={5}
                          className="w-full"
                        />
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
                    {/* ⭐ QR 코드에 방문자 페이지 URL 인코딩 */}
                    <StyledQRCode
                      value={getVisitorPageUrl()}
                      size={qrSize * 0.4}
                      qrStyle={qrStyle as "default" | "rounded" | "dots" | "smooth"}
                      color={qrColor}
                      bgColor="#ffffff"
                      errorLevel={qrErrorLevel}
                      logoImage={logoEnabled ? logoImage : null}
                      logoSize={logoSize * 0.4}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>

      {/* 무료 플랜 제한 알림 다이얼로그 */}
      <AlertDialog open={showPlanAlert} onOpenChange={setShowPlanAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>플랜 업그레이드 필요</AlertDialogTitle>
            <AlertDialogDescription>
              Standard 플랜만 가능한 기능입니다.
              <br />
              플랜을 업그레이드하면 모든 QR 코드 스타일을 사용할 수 있습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowPlanAlert(false)}>
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default QRDetailModal;
