/**
 * CustomizeModal.tsx
 * 
 * 웰컴록 커스터마이즈 모달
 * - 로딩/엔딩 화면 설정 (텍스트, 색상, 폰트, 이모티콘, 배경)
 * - 방명록 페이지 설정 (헤더, 환영 메시지, 테두리)
 * - 무료 플랜 제한 기능 표시
 * - 실시간 미리보기 제공
 */

import { useState } from "react";
import { Loader2, Sparkles, Heart, Star, ThumbsUp, Smile, PartyPopper, Gift } from "lucide-react";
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

const LOADING_EMOTICONS = [
  { id: "loader", icon: Loader2, label: "로더" },
  { id: "sparkles", icon: Sparkles, label: "반짝임" },
  { id: "heart", icon: Heart, label: "하트" },
  { id: "star", icon: Star, label: "별" },
];

const ENDING_EMOTICONS = [
  { id: "heart", icon: Heart, label: "하트" },
  { id: "star", icon: Star, label: "별" },
  { id: "thumbsup", icon: ThumbsUp, label: "좋아요" },
  { id: "smile", icon: Smile, label: "웃음" },
  { id: "party", icon: PartyPopper, label: "파티" },
  { id: "gift", icon: Gift, label: "선물" },
];

interface TextSettings {
  content: string;
  fontSize: string;
  color: string;
  font: string;
  position: "left" | "center" | "right";
}

interface EmoticonSettings {
  enabled: boolean;
  type: string;
  color: string;
}

interface ScreenSettings {
  text: TextSettings;
  emoticon: EmoticonSettings;
  backgroundColor: string;
  backgroundImage: string | null;
}

interface CustomizeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isFreePlan?: boolean;
}

const CustomizeModal = ({ open, onOpenChange, isFreePlan = false }: CustomizeModalProps) => {
  const [activeTab, setActiveTab] = useState("loading");
  const [activeScreen, setActiveScreen] = useState<"loading" | "ending">("loading");
  
  // 무료 플랜 제한 상태
  const isLimitedFeature = isFreePlan;

  // 로딩 화면 설정
  const [loadingScreen, setLoadingScreen] = useState<ScreenSettings>({
    text: {
      content: "환영합니다",
      fontSize: "1.25rem",
      color: "#1b7f8d",
      font: "Pretendard",
      position: "center",
    },
    emoticon: {
      enabled: true,
      type: "loader",
      color: "#1b7f8d",
    },
    backgroundColor: "#ffffff",
    backgroundImage: null,
  });

  // 엔딩 화면 설정
  const [endingScreen, setEndingScreen] = useState<ScreenSettings>({
    text: {
      content: "감사합니다",
      fontSize: "1.25rem",
      color: "#1b7f8d",
      font: "Pretendard",
      position: "center",
    },
    emoticon: {
      enabled: true,
      type: "heart",
      color: "#e91e63",
    },
    backgroundColor: "#ffffff",
    backgroundImage: null,
  });

  // 방명록 설정
  const [guestbookSettings, setGuestbookSettings] = useState({
    headerEnabled: true,
    headerText: "방명록",
    headerBgColor: "#1b7f8d",
    headerTextColor: "#ffffff",
    headerFontSize: "1.25rem",
    headerFont: "Pretendard",
    headerAlign: "center" as "left" | "center" | "right",
    welcomeEnabled: true,
    welcomeText: "소중한 메시지를 남겨주세요",
    welcomeBgColor: "#f4ebd0",
    welcomeTextColor: "#333333",
    welcomeFontSize: "1rem",
    welcomeFont: "Pretendard",
    welcomeAlign: "center" as "left" | "center" | "right",
    borderEnabled: true,
    borderColor: "#1b7f8d",
    borderWidth: 2,
  });

  const currentScreen = activeScreen === "loading" ? loadingScreen : endingScreen;
  const setCurrentScreen = activeScreen === "loading" ? setLoadingScreen : setEndingScreen;
  const currentEmoticons = activeScreen === "loading" ? LOADING_EMOTICONS : ENDING_EMOTICONS;

  const renderPositionButtons = (
    position: "left" | "center" | "right",
    onChange: (pos: "left" | "center" | "right") => void
  ) => (
    <div className="flex gap-1">
      {["left", "center", "right"].map((pos) => (
        <Button
          key={pos}
          variant={position === pos ? "default" : "outline"}
          size="sm"
          className="flex-1 h-8 text-xs"
          onClick={() => onChange(pos as "left" | "center" | "right")}
        >
          {pos === "left" ? "왼쪽" : pos === "center" ? "가운데" : "오른쪽"}
        </Button>
      ))}
    </div>
  );

  const renderScreenPreview = () => {
    const EmoticonIcon = currentEmoticons.find(e => e.id === currentScreen.emoticon.type)?.icon || Heart;
    
    return (
      <div 
        className="w-full aspect-[9/16] rounded-lg border overflow-hidden flex flex-col items-center justify-center gap-4"
        style={{
          backgroundColor: currentScreen.backgroundImage ? undefined : currentScreen.backgroundColor,
          backgroundImage: currentScreen.backgroundImage ? `url(${currentScreen.backgroundImage})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {currentScreen.emoticon.enabled && (
          <EmoticonIcon 
            className={cn(
              "w-12 h-12",
              activeScreen === "loading" && currentScreen.emoticon.type === "loader" && "animate-spin"
            )}
            style={{ color: currentScreen.emoticon.color }}
          />
        )}
        <div
          style={{
            color: currentScreen.text.color,
            fontSize: currentScreen.text.fontSize,
            fontFamily: currentScreen.text.font,
            textAlign: currentScreen.text.position,
          }}
        >
          {currentScreen.text.content}
        </div>
      </div>
    );
  };

  const renderGuestbookPreview = () => (
    <div 
      className="w-full aspect-[9/16] rounded-lg overflow-hidden flex flex-col"
      style={{
        border: guestbookSettings.borderEnabled 
          ? `${guestbookSettings.borderWidth}px solid ${guestbookSettings.borderColor}` 
          : "1px solid #e2e8f0",
      }}
    >
      {/* 헤더 */}
      {guestbookSettings.headerEnabled && (
        <div
          className="p-3"
          style={{
            backgroundColor: guestbookSettings.headerBgColor,
            color: guestbookSettings.headerTextColor,
            fontSize: guestbookSettings.headerFontSize,
            fontFamily: guestbookSettings.headerFont,
            textAlign: guestbookSettings.headerAlign,
          }}
        >
          {guestbookSettings.headerText}
        </div>
      )}
      
      {/* 환영 메시지 */}
      {guestbookSettings.welcomeEnabled && (
        <div
          className="p-3"
          style={{
            backgroundColor: guestbookSettings.welcomeBgColor,
            color: guestbookSettings.welcomeTextColor,
            fontSize: guestbookSettings.welcomeFontSize,
            fontFamily: guestbookSettings.welcomeFont,
            textAlign: guestbookSettings.welcomeAlign,
          }}
        >
          {guestbookSettings.welcomeText}
        </div>
      )}

      {/* 입력 필드 영역 */}
      <div className="flex-1 p-3 bg-white space-y-2">
        <div className="h-8 bg-gray-100 rounded" />
        <div className="h-8 bg-gray-100 rounded" />
        <div className="h-20 bg-gray-100 rounded" />
        <div className="h-10 bg-primary/20 rounded" />
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>웰컴록 커스텀 수정</DialogTitle>
          {isLimitedFeature && (
            <p className="text-sm text-muted-foreground">
              무료 플랜은 기본 설정만 변경할 수 있습니다. 폰트, 색상, 이모티콘 등 고급 커스텀은 스탠다드 플랜에서 사용 가능합니다.
            </p>
          )}
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="loading">로딩 및 엔딩 화면</TabsTrigger>
            <TabsTrigger value="guestbook">방명록 페이지</TabsTrigger>
          </TabsList>

          {/* 로딩 및 엔딩 화면 탭 */}
          <TabsContent value="loading">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 설정 패널 */}
              <div className="border rounded-lg p-4 max-h-[500px] overflow-y-auto space-y-4">
                {/* 화면 선택 */}
                <div className="flex gap-2 mb-4">
                  <Button
                    variant={activeScreen === "loading" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveScreen("loading")}
                    className="flex-1"
                  >
                    로딩 화면
                  </Button>
                  <Button
                    variant={activeScreen === "ending" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveScreen("ending")}
                    className="flex-1"
                  >
                    엔딩 화면
                  </Button>
                </div>

                {/* 텍스트 설정 */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">텍스트 설정</Label>
                  <Input
                    value={currentScreen.text.content}
                    onChange={(e) => setCurrentScreen(prev => ({
                      ...prev,
                      text: { ...prev.text, content: e.target.value }
                    }))}
                    placeholder="텍스트 입력"
                    className="h-9"
                  />
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={currentScreen.text.color}
                      onChange={(e) => setCurrentScreen(prev => ({
                        ...prev,
                        text: { ...prev.text, color: e.target.value }
                      }))}
                      className="w-8 h-8 rounded border cursor-pointer"
                    />
                    <Select
                      value={currentScreen.text.fontSize}
                      onValueChange={(value) => setCurrentScreen(prev => ({
                        ...prev,
                        text: { ...prev.text, fontSize: value }
                      }))}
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
                  <Select
                    value={currentScreen.text.font}
                    onValueChange={(value) => setCurrentScreen(prev => ({
                      ...prev,
                      text: { ...prev.text, font: value }
                    }))}
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FONT_OPTIONS.map((font) => (
                        <SelectItem key={font.value} value={font.value}>
                          {font.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {renderPositionButtons(
                    currentScreen.text.position,
                    (pos) => setCurrentScreen(prev => ({
                      ...prev,
                      text: { ...prev.text, position: pos }
                    }))
                  )}
                </div>

                {/* 이모티콘 설정 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">이모티콘</Label>
                    <Switch
                      checked={currentScreen.emoticon.enabled}
                      onCheckedChange={(checked) => setCurrentScreen(prev => ({
                        ...prev,
                        emoticon: { ...prev.emoticon, enabled: checked }
                      }))}
                    />
                  </div>
                  {currentScreen.emoticon.enabled && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-4 gap-2">
                        {currentEmoticons.map((emoticon) => {
                          const Icon = emoticon.icon;
                          return (
                            <Button
                              key={emoticon.id}
                              variant={currentScreen.emoticon.type === emoticon.id ? "default" : "outline"}
                              size="sm"
                              className="h-10 p-0"
                              onClick={() => setCurrentScreen(prev => ({
                                ...prev,
                                emoticon: { ...prev.emoticon, type: emoticon.id }
                              }))}
                            >
                              <Icon className="w-5 h-5" />
                            </Button>
                          );
                        })}
                      </div>
                      <div className="flex gap-2 items-center">
                        <Label className="text-xs">색상</Label>
                        <input
                          type="color"
                          value={currentScreen.emoticon.color}
                          onChange={(e) => setCurrentScreen(prev => ({
                            ...prev,
                            emoticon: { ...prev.emoticon, color: e.target.value }
                          }))}
                          className="w-8 h-8 rounded border cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 배경 설정 */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">배경 색상</Label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={currentScreen.backgroundColor}
                      onChange={(e) => setCurrentScreen(prev => ({
                        ...prev,
                        backgroundColor: e.target.value
                      }))}
                      className="w-8 h-8 rounded border cursor-pointer"
                    />
                    <Input
                      value={currentScreen.backgroundColor}
                      onChange={(e) => setCurrentScreen(prev => ({
                        ...prev,
                        backgroundColor: e.target.value
                      }))}
                      className="flex-1 h-8 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 미리보기 */}
              <div className="border rounded-lg p-4">
                <h3 className="text-sm font-medium mb-4">미리보기</h3>
                <div className="max-w-[200px] mx-auto">
                  {renderScreenPreview()}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* 방명록 페이지 탭 */}
          <TabsContent value="guestbook">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 설정 패널 */}
              <div className="border rounded-lg p-4 max-h-[500px] overflow-y-auto space-y-4">
                {/* 헤더 설정 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">상단 문구</Label>
                    <Switch
                      checked={guestbookSettings.headerEnabled}
                      onCheckedChange={(checked) => setGuestbookSettings(prev => ({
                        ...prev,
                        headerEnabled: checked
                      }))}
                    />
                  </div>
                  {guestbookSettings.headerEnabled && (
                    <div className="space-y-2 p-2 bg-muted/30 rounded">
                      <Input
                        value={guestbookSettings.headerText}
                        onChange={(e) => setGuestbookSettings(prev => ({
                          ...prev,
                          headerText: e.target.value
                        }))}
                        placeholder="상단 문구"
                        className="h-8 text-sm"
                      />
                      <div className="flex gap-2 items-center">
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">배경</span>
                          <input
                            type="color"
                            value={guestbookSettings.headerBgColor}
                            onChange={(e) => setGuestbookSettings(prev => ({
                              ...prev,
                              headerBgColor: e.target.value
                            }))}
                            className="w-6 h-6 rounded border cursor-pointer"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">텍스트</span>
                          <input
                            type="color"
                            value={guestbookSettings.headerTextColor}
                            onChange={(e) => setGuestbookSettings(prev => ({
                              ...prev,
                              headerTextColor: e.target.value
                            }))}
                            className="w-6 h-6 rounded border cursor-pointer"
                          />
                        </div>
                      </div>
                      <Select
                        value={guestbookSettings.headerFont}
                        onValueChange={(value) => setGuestbookSettings(prev => ({
                          ...prev,
                          headerFont: value
                        }))}
                      >
                        <SelectTrigger className="h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FONT_OPTIONS.map((font) => (
                            <SelectItem key={font.value} value={font.value}>
                              {font.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {renderPositionButtons(
                        guestbookSettings.headerAlign,
                        (pos) => setGuestbookSettings(prev => ({
                          ...prev,
                          headerAlign: pos
                        }))
                      )}
                    </div>
                  )}
                </div>

                {/* 환영 메시지 설정 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">환영 메시지</Label>
                    <Switch
                      checked={guestbookSettings.welcomeEnabled}
                      onCheckedChange={(checked) => setGuestbookSettings(prev => ({
                        ...prev,
                        welcomeEnabled: checked
                      }))}
                    />
                  </div>
                  {guestbookSettings.welcomeEnabled && (
                    <div className="space-y-2 p-2 bg-muted/30 rounded">
                      <Input
                        value={guestbookSettings.welcomeText}
                        onChange={(e) => setGuestbookSettings(prev => ({
                          ...prev,
                          welcomeText: e.target.value
                        }))}
                        placeholder="환영 메시지"
                        className="h-8 text-sm"
                      />
                      <div className="flex gap-2 items-center">
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">배경</span>
                          <input
                            type="color"
                            value={guestbookSettings.welcomeBgColor}
                            onChange={(e) => setGuestbookSettings(prev => ({
                              ...prev,
                              welcomeBgColor: e.target.value
                            }))}
                            className="w-6 h-6 rounded border cursor-pointer"
                          />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">텍스트</span>
                          <input
                            type="color"
                            value={guestbookSettings.welcomeTextColor}
                            onChange={(e) => setGuestbookSettings(prev => ({
                              ...prev,
                              welcomeTextColor: e.target.value
                            }))}
                            className="w-6 h-6 rounded border cursor-pointer"
                          />
                        </div>
                      </div>
                      <Select
                        value={guestbookSettings.welcomeFont}
                        onValueChange={(value) => setGuestbookSettings(prev => ({
                          ...prev,
                          welcomeFont: value
                        }))}
                      >
                        <SelectTrigger className="h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FONT_OPTIONS.map((font) => (
                            <SelectItem key={font.value} value={font.value}>
                              {font.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {renderPositionButtons(
                        guestbookSettings.welcomeAlign,
                        (pos) => setGuestbookSettings(prev => ({
                          ...prev,
                          welcomeAlign: pos
                        }))
                      )}
                    </div>
                  )}
                </div>

                {/* 테두리 설정 */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">전체 테두리</Label>
                    <Switch
                      checked={guestbookSettings.borderEnabled}
                      onCheckedChange={(checked) => setGuestbookSettings(prev => ({
                        ...prev,
                        borderEnabled: checked
                      }))}
                    />
                  </div>
                  {guestbookSettings.borderEnabled && (
                    <div className="flex gap-2 items-center p-2 bg-muted/30 rounded">
                      <input
                        type="color"
                        value={guestbookSettings.borderColor}
                        onChange={(e) => setGuestbookSettings(prev => ({
                          ...prev,
                          borderColor: e.target.value
                        }))}
                        className="w-6 h-6 rounded border cursor-pointer"
                      />
                      <Slider
                        value={[guestbookSettings.borderWidth]}
                        onValueChange={(value) => setGuestbookSettings(prev => ({
                          ...prev,
                          borderWidth: value[0]
                        }))}
                        min={1}
                        max={10}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-xs">{guestbookSettings.borderWidth}px</span>
                    </div>
                  )}
                </div>
              </div>

              {/* 미리보기 */}
              <div className="border rounded-lg p-4">
                <h3 className="text-sm font-medium mb-4">미리보기</h3>
                <div className="max-w-[200px] mx-auto">
                  {renderGuestbookPreview()}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            취소
          </Button>
          <Button onClick={() => onOpenChange(false)}>
            저장
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CustomizeModal;
