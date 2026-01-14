/**
 * TemplatePreviewModal.tsx
 * 
 * 템플릿 미리보기 모달 컴포넌트
 * - 로딩/엔딩 화면 미리보기
 * - 방명록 페이지 미리보기
 * - QR 코드 미리보기
 */

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemplateConfig } from "@/data/templateConfigs";

interface TemplatePreviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: TemplateConfig | null;
}

const TemplatePreviewModal = ({ open, onOpenChange, template }: TemplatePreviewModalProps) => {
  if (!template) return null;

  const { customization, qrSettings, guestbookSettings } = template;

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
                  className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col items-center justify-center p-6 text-center shadow-lg"
                  style={{ 
                    backgroundColor: customization.backgroundColor,
                    fontFamily: customization.fontFamily === "serif" ? "Georgia, serif" : "system-ui, sans-serif"
                  }}
                >
                  {customization.loadingImageUrl && (
                    <div className="text-6xl mb-4">{template.icon}</div>
                  )}
                  <h2 
                    className="text-xl font-bold mb-2"
                    style={{ color: customization.primaryColor }}
                  >
                    {customization.titleText}
                  </h2>
                  <p 
                    className="text-sm opacity-80"
                    style={{ color: customization.primaryColor }}
                  >
                    {customization.subTitleText}
                  </p>
                  <div className="mt-6 flex gap-2">
                    <div 
                      className="w-2 h-2 rounded-full animate-bounce"
                      style={{ backgroundColor: customization.primaryColor, animationDelay: "0ms" }}
                    />
                    <div 
                      className="w-2 h-2 rounded-full animate-bounce"
                      style={{ backgroundColor: customization.primaryColor, animationDelay: "150ms" }}
                    />
                    <div 
                      className="w-2 h-2 rounded-full animate-bounce"
                      style={{ backgroundColor: customization.primaryColor, animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>

              {/* 엔딩 화면 */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-center">엔딩 화면</h4>
                <div 
                  className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col items-center justify-center p-6 text-center shadow-lg"
                  style={{ 
                    backgroundColor: customization.backgroundColor,
                    fontFamily: customization.fontFamily === "serif" ? "Georgia, serif" : "system-ui, sans-serif"
                  }}
                >
                  <div className="text-6xl mb-4">{template.icon}</div>
                  <h2 
                    className="text-xl font-bold mb-2"
                    style={{ color: customization.primaryColor }}
                  >
                    {customization.endingTitleText || "감사합니다"}
                  </h2>
                  <p 
                    className="text-sm opacity-80"
                    style={{ color: customization.primaryColor }}
                  >
                    {customization.endingSubTitleText || "방문해주셔서 감사합니다"}
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* 방명록 미리보기 */}
          <TabsContent value="guestbook" className="mt-4">
            <div className="max-w-md mx-auto">
              <div 
                className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col p-6 shadow-lg"
                style={{ 
                  backgroundColor: customization.backgroundColor,
                  fontFamily: customization.fontFamily === "serif" ? "Georgia, serif" : "system-ui, sans-serif"
                }}
              >
                <h2 
                  className="text-lg font-bold mb-4 text-center"
                  style={{ color: customization.primaryColor }}
                >
                  {guestbookSettings.title}
                </h2>
                
                {/* 샘플 방명록 항목 */}
                <div className="flex-1 space-y-3 overflow-y-auto">
                  {template.sampleGuestbookEntries?.map((entry, index) => (
                    <div 
                      key={index}
                      className="p-3 rounded-lg"
                      style={{ 
                        backgroundColor: `${customization.primaryColor}15`,
                        borderLeft: `3px solid ${customization.primaryColor}`
                      }}
                    >
                      <p className="text-sm" style={{ color: customization.primaryColor }}>
                        {entry.message}
                      </p>
                      <p className="text-xs mt-1 opacity-60" style={{ color: customization.primaryColor }}>
                        - {entry.name}
                      </p>
                    </div>
                  ))}
                </div>

                {/* 입력 영역 */}
                <div className="mt-4 space-y-2">
                  <textarea
                    placeholder={guestbookSettings.placeholder}
                    className="w-full p-3 rounded-lg text-sm resize-none"
                    style={{ 
                      backgroundColor: `${customization.primaryColor}10`,
                      border: `1px solid ${customization.primaryColor}30`,
                      color: customization.primaryColor
                    }}
                    rows={2}
                    readOnly
                  />
                  <button
                    className="w-full py-2 rounded-lg text-sm font-medium text-white"
                    style={{ backgroundColor: customization.primaryColor }}
                  >
                    {guestbookSettings.buttonText || "메시지 남기기"}
                  </button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* QR 코드 미리보기 */}
          <TabsContent value="qr" className="mt-4">
            <div className="max-w-md mx-auto">
              <div 
                className="aspect-[9/16] rounded-lg overflow-hidden flex flex-col items-center justify-center p-6 shadow-lg"
                style={{ backgroundColor: qrSettings.pageBackgroundColor || customization.backgroundColor }}
              >
                <h3 
                  className="text-lg font-bold mb-6"
                  style={{ color: customization.primaryColor }}
                >
                  QR 코드를 스캔해주세요
                </h3>
                
                {/* QR 코드 시뮬레이션 */}
                <div 
                  className="p-4 rounded-xl shadow-lg"
                  style={{ backgroundColor: qrSettings.backgroundColor }}
                >
                  <div className="relative">
                    {/* QR 코드 패턴 시뮬레이션 */}
                    <div 
                      className="w-40 h-40 grid grid-cols-7 gap-0.5 p-2"
                      style={{ backgroundColor: qrSettings.backgroundColor }}
                    >
                      {/* 좌상단 인식점 */}
                      <div className="col-span-2 row-span-2 flex items-center justify-center">
                        <div 
                          className="w-full h-full border-4 flex items-center justify-center"
                          style={{ 
                            borderColor: qrSettings.dotColor,
                            borderRadius: qrSettings.cornerStyle === "dot" ? "50%" : "4px"
                          }}
                        >
                          <div 
                            className="w-1/2 h-1/2"
                            style={{ 
                              backgroundColor: qrSettings.dotColor,
                              borderRadius: qrSettings.cornerDotStyle === "dot" ? "50%" : "2px"
                            }}
                          />
                        </div>
                      </div>
                      
                      {/* 중앙 데이터 영역 */}
                      <div className="col-span-3 row-span-2 grid grid-cols-6 gap-0.5 p-1">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <div 
                            key={i}
                            className="aspect-square"
                            style={{ 
                              backgroundColor: Math.random() > 0.5 ? qrSettings.dotColor : "transparent",
                              borderRadius: qrSettings.dotStyle === "dots" ? "50%" : 
                                           qrSettings.dotStyle === "rounded" ? "2px" : "0"
                            }}
                          />
                        ))}
                      </div>
                      
                      {/* 우상단 인식점 */}
                      <div className="col-span-2 row-span-2 flex items-center justify-center">
                        <div 
                          className="w-full h-full border-4 flex items-center justify-center"
                          style={{ 
                            borderColor: qrSettings.dotColor,
                            borderRadius: qrSettings.cornerStyle === "dot" ? "50%" : "4px"
                          }}
                        >
                          <div 
                            className="w-1/2 h-1/2"
                            style={{ 
                              backgroundColor: qrSettings.dotColor,
                              borderRadius: qrSettings.cornerDotStyle === "dot" ? "50%" : "2px"
                            }}
                          />
                        </div>
                      </div>
                      
                      {/* 중간 데이터 영역 */}
                      <div className="col-span-7 row-span-3 grid grid-cols-14 gap-0.5 p-1">
                        {Array.from({ length: 42 }).map((_, i) => (
                          <div 
                            key={i}
                            className="aspect-square"
                            style={{ 
                              backgroundColor: Math.random() > 0.4 ? qrSettings.dotColor : "transparent",
                              borderRadius: qrSettings.dotStyle === "dots" ? "50%" : 
                                           qrSettings.dotStyle === "rounded" ? "1px" : "0"
                            }}
                          />
                        ))}
                      </div>
                      
                      {/* 좌하단 인식점 */}
                      <div className="col-span-2 row-span-2 flex items-center justify-center">
                        <div 
                          className="w-full h-full border-4 flex items-center justify-center"
                          style={{ 
                            borderColor: qrSettings.dotColor,
                            borderRadius: qrSettings.cornerStyle === "dot" ? "50%" : "4px"
                          }}
                        >
                          <div 
                            className="w-1/2 h-1/2"
                            style={{ 
                              backgroundColor: qrSettings.dotColor,
                              borderRadius: qrSettings.cornerDotStyle === "dot" ? "50%" : "2px"
                            }}
                          />
                        </div>
                      </div>
                      
                      {/* 하단 데이터 영역 */}
                      <div className="col-span-5 row-span-2 grid grid-cols-10 gap-0.5 p-1">
                        {Array.from({ length: 20 }).map((_, i) => (
                          <div 
                            key={i}
                            className="aspect-square"
                            style={{ 
                              backgroundColor: Math.random() > 0.5 ? qrSettings.dotColor : "transparent",
                              borderRadius: qrSettings.dotStyle === "dots" ? "50%" : 
                                           qrSettings.dotStyle === "rounded" ? "1px" : "0"
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <p 
                  className="text-sm mt-6 opacity-70"
                  style={{ color: customization.primaryColor }}
                >
                  {template.qrDescription || "웰컴록에 입장해주세요"}
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default TemplatePreviewModal;
