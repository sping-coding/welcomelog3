/**
 * TemplatePreviewModal.tsx
 * 
 * 템플릿 미리보기 모달 컴포넌트
 * - 로딩/엔딩 화면 미리보기 (CustomizeWelcomeLogPage 구조와 일치)
 * - 방명록 페이지 미리보기 (CustomizeGuestbookPage 구조와 일치)
 * - QR 코드 미리보기 (CustomizeQRPage 구조와 일치)
 */

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemplateConfig } from "@/data/templateConfigs";
import { Loader2, Sparkles, Heart, Star, ThumbsUp, Smile, PartyPopper, Gift } from "lucide-react";

interface TemplatePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: TemplateConfig | null;
}

// 이모티콘 아이콘 매핑
const EMOTICON_ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  loader: Loader2,
  sparkles: Sparkles,
  heart: Heart,
  star: Star,
  thumbsUp: ThumbsUp,
  smile: Smile,
  party: PartyPopper,
  gift: Gift,
};

// 기본 이미지 이모지 매핑
const DEFAULT_IMAGES: Record<string, string> = {
  flower: "🌸",
  heart: "❤️",
  star: "⭐",
  ribbon: "🎀",
};

const TemplatePreviewModal = ({ open, onOpenChange, template }: TemplatePreviewModalProps) => {
  if (!template) return null;

  const { welcomeLogSettings, guestbookSettings, qrSettings } = template;

  // 텍스트 위치 스타일 계산
  const getPositionStyle = (position: "top" | "center" | "bottom") => {
    switch (position) {
      case "top":
        return { justifyContent: "flex-start", paddingTop: "2rem" };
      case "center":
        return { justifyContent: "center" };
      case "bottom":
        return { justifyContent: "flex-end", paddingBottom: "2rem" };
    }
  };

  // 배경 스타일 계산
  const getBackgroundStyle = (bgColor: string, bgGradient: string | null, bgImage: string | null) => {
    if (bgImage) {
      return { backgroundImage: `url(${bgImage})`, backgroundSize: "cover", backgroundPosition: "center" };
    }
    if (bgGradient) {
      return { background: bgGradient };
    }
    return { backgroundColor: bgColor };
  };

  // 이모티콘 렌더링
  const renderEmoticon = (type: string, color: string, isLoading: boolean = false) => {
    const IconComponent = EMOTICON_ICONS[type] || Sparkles;
    return (
      <IconComponent 
        className={`w-8 h-8 ${isLoading && type === 'loader' ? 'animate-spin' : ''}`}
        style={{ color }}
      />
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{template.icon}</span>
            {template.name} 미리보기
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="welcome" className="w-full mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="welcome">로딩/엔딩 화면</TabsTrigger>
            <TabsTrigger value="guestbook">방명록</TabsTrigger>
            <TabsTrigger value="qr">QR 코드</TabsTrigger>
          </TabsList>

          {/* 로딩/엔딩 화면 미리보기 */}
          <TabsContent value="welcome" className="mt-4">
            <div className="grid grid-cols-2 gap-4">
              {/* 로딩 화면 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-center">로딩 화면</h4>
                <div 
                  className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col items-center p-4 text-center shadow-lg"
                  style={{ 
                    ...getBackgroundStyle(
                      welcomeLogSettings.loading.bgColor,
                      welcomeLogSettings.loading.bgGradient,
                      welcomeLogSettings.loading.bgImage
                    ),
                    ...getPositionStyle(welcomeLogSettings.loading.textPosition),
                    fontFamily: welcomeLogSettings.loading.font,
                  }}
                >
                  <div className="flex flex-col items-center gap-4">
                    {welcomeLogSettings.loading.showEmoticon && (
                      <div className="mb-2">
                        {renderEmoticon(
                          welcomeLogSettings.loading.emoticonType,
                          welcomeLogSettings.loading.emoticonColor,
                          true
                        )}
                      </div>
                    )}
                    <p 
                      className="text-sm whitespace-pre-line"
                      style={{ 
                        color: welcomeLogSettings.loading.textColor,
                        fontWeight: welcomeLogSettings.loading.fontBold ? "bold" : "normal",
                      }}
                    >
                      {welcomeLogSettings.loading.text}
                    </p>
                  </div>
                </div>
              </div>

              {/* 엔딩 화면 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-center">엔딩 화면</h4>
                <div 
                  className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col items-center p-4 text-center shadow-lg"
                  style={{ 
                    ...getBackgroundStyle(
                      welcomeLogSettings.ending.bgColor,
                      welcomeLogSettings.ending.bgGradient,
                      welcomeLogSettings.ending.bgImage
                    ),
                    ...getPositionStyle(welcomeLogSettings.ending.textPosition),
                    fontFamily: welcomeLogSettings.ending.font,
                  }}
                >
                  <div className="flex flex-col items-center gap-4">
                    {welcomeLogSettings.ending.showEmoticon && (
                      <div className="mb-2">
                        {renderEmoticon(
                          welcomeLogSettings.ending.emoticonType,
                          welcomeLogSettings.ending.emoticonColor
                        )}
                      </div>
                    )}
                    <p 
                      className="text-sm whitespace-pre-line"
                      style={{ 
                        color: welcomeLogSettings.ending.textColor,
                        fontWeight: welcomeLogSettings.ending.fontBold ? "bold" : "normal",
                      }}
                    >
                      {welcomeLogSettings.ending.text}
                    </p>
                    {welcomeLogSettings.ending.showVisitorNumber && (
                      <p 
                        className="text-xs opacity-70 mt-2"
                        style={{ color: welcomeLogSettings.ending.textColor }}
                      >
                        오늘의 123번째 방문자입니다
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* 방명록 미리보기 */}
          <TabsContent value="guestbook" className="mt-4">
            <div className="max-w-md mx-auto">
              <div 
                className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col shadow-lg"
                style={{ 
                  border: guestbookSettings.borderSettings.enabled 
                    ? `${guestbookSettings.borderSettings.borderWidth}px solid ${guestbookSettings.borderSettings.borderColor}`
                    : "none"
                }}
              >
                {guestbookSettings.sectionOrder.map((sectionId) => {
                  switch (sectionId) {
                    case "header":
                      if (!guestbookSettings.headerSection.enabled) return null;
                      return (
                        <div 
                          key={sectionId}
                          className="p-4 text-center"
                          style={{ 
                            backgroundColor: guestbookSettings.headerSection.bgColor,
                            color: guestbookSettings.headerSection.textColor,
                            fontSize: guestbookSettings.headerSection.fontSize,
                            fontFamily: guestbookSettings.headerSection.font,
                            textAlign: guestbookSettings.headerSection.alignment as any,
                          }}
                        >
                          {guestbookSettings.headerSection.text}
                        </div>
                      );
                    
                    case "welcome":
                      if (!guestbookSettings.welcomeSection.enabled) return null;
                      return (
                        <div 
                          key={sectionId}
                          className="p-4"
                          style={{ 
                            backgroundColor: guestbookSettings.welcomeSection.bgColor,
                            color: guestbookSettings.welcomeSection.textColor,
                            fontSize: guestbookSettings.welcomeSection.fontSize,
                            fontFamily: guestbookSettings.welcomeSection.font,
                            textAlign: guestbookSettings.welcomeSection.alignment as any,
                          }}
                        >
                          {guestbookSettings.welcomeSection.text}
                        </div>
                      );
                    
                    case "image":
                      if (!guestbookSettings.imageSection.enabled) return null;
                      return (
                        <div 
                          key={sectionId}
                          className="flex justify-center p-4"
                          style={{ backgroundColor: guestbookSettings.headerSection.bgColor }}
                        >
                          {guestbookSettings.imageSection.imageType === "default" ? (
                            <span className="text-4xl">
                              {DEFAULT_IMAGES[guestbookSettings.imageSection.defaultImage] || "🌸"}
                            </span>
                          ) : guestbookSettings.imageSection.customImage ? (
                            <img 
                              src={guestbookSettings.imageSection.customImage} 
                              alt="Custom" 
                              className="w-16 h-16 object-cover rounded"
                            />
                          ) : null}
                        </div>
                      );
                    
                    case "input":
                      if (!guestbookSettings.inputSection.enabled) return null;
                      return (
                        <div 
                          key={sectionId}
                          className="flex-1 p-4 space-y-3"
                          style={{ 
                            backgroundColor: guestbookSettings.inputSection.bgColor,
                            color: guestbookSettings.inputSection.textColor,
                            fontSize: guestbookSettings.inputSection.fontSize,
                            fontFamily: guestbookSettings.inputSection.font,
                          }}
                        >
                          {guestbookSettings.inputSection.fields.map((field) => (
                            <div key={field.id} className="space-y-1">
                              <label className="text-xs font-medium flex items-center gap-1">
                                {field.title}
                                {field.required && <span className="text-red-500">*</span>}
                              </label>
                              {field.type === "long" ? (
                                <textarea 
                                  placeholder={field.placeholder}
                                  className="w-full p-2 border rounded text-xs resize-none"
                                  rows={2}
                                  style={{ 
                                    backgroundColor: `${guestbookSettings.inputSection.bgColor}`,
                                    borderColor: guestbookSettings.borderSettings.borderColor,
                                  }}
                                  readOnly
                                />
                              ) : field.type === "dropdown" ? (
                                <select 
                                  className="w-full p-2 border rounded text-xs"
                                  style={{ 
                                    backgroundColor: `${guestbookSettings.inputSection.bgColor}`,
                                    borderColor: guestbookSettings.borderSettings.borderColor,
                                  }}
                                >
                                  <option>{field.placeholder}</option>
                                  {field.dropdownOptions.map((opt, i) => (
                                    <option key={i}>{opt}</option>
                                  ))}
                                </select>
                              ) : (
                                <input 
                                  type={field.type === "number" ? "number" : "text"}
                                  placeholder={field.placeholder}
                                  className="w-full p-2 border rounded text-xs"
                                  style={{ 
                                    backgroundColor: `${guestbookSettings.inputSection.bgColor}`,
                                    borderColor: guestbookSettings.borderSettings.borderColor,
                                  }}
                                  readOnly
                                />
                              )}
                            </div>
                          ))}
                          <button
                            className="w-full py-2 rounded text-xs font-medium text-white mt-4"
                            style={{ backgroundColor: guestbookSettings.headerSection.textColor }}
                          >
                            메시지 남기기
                          </button>
                        </div>
                      );
                    
                    default:
                      return null;
                  }
                })}
              </div>
            </div>
          </TabsContent>

          {/* QR 코드 미리보기 */}
          <TabsContent value="qr" className="mt-4">
            <div className="max-w-md mx-auto">
              <div 
                className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col items-center justify-center p-6 shadow-lg relative"
                style={{ 
                  backgroundColor: qrSettings.bgColor,
                  border: qrSettings.borderEnabled 
                    ? `${qrSettings.borderWidth}px solid ${qrSettings.borderColor}`
                    : "none"
                }}
              >
                {/* 메인 문구 */}
                {qrSettings.mainText.enabled && (
                  <div 
                    className="absolute text-center px-4"
                    style={{ 
                      top: `${qrSettings.mainText.verticalPosition}%`,
                      left: `${qrSettings.mainText.horizontalPosition}%`,
                      transform: "translate(-50%, -50%)",
                      color: qrSettings.mainText.color,
                      fontSize: qrSettings.mainText.fontSize,
                      fontFamily: qrSettings.mainText.font,
                      fontWeight: qrSettings.mainText.bold ? "bold" : "normal",
                    }}
                  >
                    {qrSettings.mainText.content}
                  </div>
                )}
                
                {/* QR 코드 시뮬레이션 */}
                <div 
                  className="absolute p-3 rounded-lg"
                  style={{ 
                    top: `${qrSettings.qrCode.verticalPosition}%`,
                    left: `${qrSettings.qrCode.horizontalPosition}%`,
                    transform: "translate(-50%, -50%)",
                    backgroundColor: "#FFFFFF",
                    border: qrSettings.qrCode.borderEnabled 
                      ? `${qrSettings.qrCode.borderWidth}px solid ${qrSettings.qrCode.borderColor}`
                      : "none",
                    borderRadius: `${qrSettings.qrCode.cornerRadius}px`,
                  }}
                >
                  {/* QR 코드 패턴 시뮬레이션 */}
                  <div 
                    className="grid gap-0.5"
                    style={{ 
                      width: `${Math.min(qrSettings.qrCode.size * 0.6, 120)}px`,
                      height: `${Math.min(qrSettings.qrCode.size * 0.6, 120)}px`,
                      gridTemplateColumns: "repeat(7, 1fr)",
                    }}
                  >
                    {Array.from({ length: 49 }).map((_, i) => {
                      // QR 코드 패턴 시뮬레이션 (모서리와 랜덤 패턴)
                      const row = Math.floor(i / 7);
                      const col = i % 7;
                      const isCorner = (row < 2 && col < 2) || 
                                       (row < 2 && col > 4) || 
                                       (row > 4 && col < 2);
                      const isFilled = isCorner || Math.random() > 0.4;
                      
                      return (
                        <div 
                          key={i}
                          style={{ 
                            backgroundColor: isFilled ? qrSettings.qrCode.color : "transparent",
                            borderRadius: qrSettings.qrCode.style === "dots" ? "50%" : 
                                         qrSettings.qrCode.style === "rounded" ? "2px" : "0",
                            aspectRatio: "1",
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* 환영 문구 */}
                {qrSettings.welcomeText.enabled && (
                  <div 
                    className="absolute text-center px-4"
                    style={{ 
                      top: `${qrSettings.welcomeText.verticalPosition}%`,
                      left: `${qrSettings.welcomeText.horizontalPosition}%`,
                      transform: "translate(-50%, -50%)",
                      color: qrSettings.welcomeText.color,
                      fontSize: qrSettings.welcomeText.fontSize,
                      fontFamily: qrSettings.welcomeText.font,
                      fontWeight: qrSettings.welcomeText.bold ? "bold" : "normal",
                    }}
                  >
                    {qrSettings.welcomeText.content}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default TemplatePreviewModal;
