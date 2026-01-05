/**
 * MainPopup.tsx
 * 
 * 메인 페이지 팝업 컴포넌트
 * - 이미지/HTML 콘텐츠 타입 팝업 지원
 * - 자동 슬라이드 및 수동 네비게이션
 * - "오늘 하루 보지 않기" 기능 (localStorage 활용)
 * - 클릭 시 연결된 URL로 이동
 */

import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface PopupItem {
  id: number;
  type: "image" | "content";
  imageUrl?: string;
  content?: string;
  linkUrl?: string;
  title: string;
}

// Mock popup data - in real app, this would come from API/backend
const mockPopups: PopupItem[] = [
  {
    id: 1,
    type: "image",
    imageUrl: "/placeholder.svg",
    linkUrl: "/notice",
    title: "연말 할인 이벤트",
  },
  {
    id: 2,
    type: "content",
    content: `<div style="padding: 40px 20px; text-align: center; min-height: 400px; display: flex; flex-direction: column; justify-content: center;">
      <h2 style="font-size: 20px; font-weight: bold; margin-bottom: 16px; color: #333;">신규 기능 안내</h2>
      <p style="color: #666; line-height: 1.6;">웰컴록에 새로운 기능이 추가되었습니다!</p>
      <p style="margin-top: 12px; color: #666;">지금 바로 확인해보세요.</p>
      <p style="margin-top: 24px; font-weight: 500; color: #333;">더보기+</p>
    </div>`,
    linkUrl: "/about",
    title: "신규 기능 안내",
  },
  {
    id: 3,
    type: "image",
    imageUrl: "/placeholder.svg",
    title: "서비스 점검 안내",
  },
  {
    id: 4,
    type: "content",
    content: `<div style="padding: 40px 20px; text-align: center; min-height: 400px; display: flex; flex-direction: column; justify-content: center;">
      <p style="color: #2d8a6e; font-weight: 600; letter-spacing: 2px; margin-bottom: 16px;">WELCOMELOG UPDATE</p>
      <h2 style="font-size: 18px; font-weight: bold; margin-bottom: 20px; color: #333; line-height: 1.5;">웰컴록 서비스 업데이트 안내</h2>
      <p style="color: #666; line-height: 1.8; font-size: 14px;">회원분들의 뜨거운 성원에 힘입어<br/>더 나은 서비스로 찾아뵙게 되었습니다.</p>
    </div>`,
    title: "서비스 업데이트",
  },
];

const STORAGE_KEY = "popup_hidden_until";

const MainPopup = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hideToday, setHideToday] = useState(false);

  // Check if popup should be shown
  useEffect(() => {
    const hiddenUntil = localStorage.getItem(STORAGE_KEY);
    if (hiddenUntil) {
      const hiddenDate = new Date(hiddenUntil);
      if (hiddenDate > new Date()) {
        return; // Still hidden
      }
    }
    if (mockPopups.length > 0) {
      setIsOpen(true);
    }
  }, []);

  // Auto-slide
  useEffect(() => {
    if (!isPlaying || !isOpen || mockPopups.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % mockPopups.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isPlaying, isOpen]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + mockPopups.length) % mockPopups.length);
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % mockPopups.length);
  }, []);

  const handleClose = () => {
    if (hideToday) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      localStorage.setItem(STORAGE_KEY, tomorrow.toISOString());
    }
    setIsOpen(false);
  };

  const handlePopupClick = () => {
    const currentPopup = mockPopups[currentIndex];
    if (currentPopup.linkUrl) {
      window.location.href = currentPopup.linkUrl;
    }
  };

  if (!isOpen || mockPopups.length === 0) return null;

  const currentPopup = mockPopups[currentIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="relative max-w-[400px] w-full mx-4">
        {/* Main popup content */}
        <div className="relative bg-background rounded-lg shadow-2xl overflow-hidden">
          {/* Counter badge - top right */}
          <div className="absolute top-4 right-4 z-10 bg-black/40 text-white text-sm px-3 py-1 rounded-full">
            {currentIndex + 1} | {mockPopups.length}
          </div>

          {/* Play/Pause button - top left */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="absolute top-4 left-4 z-10 bg-black/40 text-white p-2 rounded-full hover:bg-black/60 transition-colors"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </button>

          {/* Navigation arrows */}
          {mockPopups.length > 1 && (
            <>
              <button
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-colors"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-black/30 text-white p-2 rounded-full hover:bg-black/50 transition-colors"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* Popup content */}
          <div
            className="cursor-pointer min-h-[400px] flex items-center justify-center bg-white"
            onClick={handlePopupClick}
          >
            {currentPopup.type === "image" ? (
              <img
                src={currentPopup.imageUrl}
                alt={currentPopup.title}
                className="w-full h-auto min-h-[400px] object-cover"
              />
            ) : (
              <div
                className="w-full"
                dangerouslySetInnerHTML={{ __html: currentPopup.content || "" }}
              />
            )}
          </div>
        </div>

        {/* Bottom controls - outside the main popup box */}
        <div className="flex items-center justify-between mt-3 px-1">
          {/* Hide today checkbox */}
          <div className="flex items-center gap-2">
            <Checkbox
              id="hide-today"
              checked={hideToday}
              onCheckedChange={(checked) => setHideToday(checked as boolean)}
              className="border-white/70 data-[state=checked]:bg-white data-[state=checked]:text-black"
            />
            <label
              htmlFor="hide-today"
              className="text-sm text-white cursor-pointer"
            >
              오늘 하루 보지 않기
            </label>
          </div>

          {/* Close button */}
          <button
            onClick={handleClose}
            className="text-white hover:text-white/80 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MainPopup;
