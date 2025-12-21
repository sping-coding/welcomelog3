import { useState, useEffect, useCallback } from "react";
import { X, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    content: `<div style="padding: 20px; text-align: center;">
      <h2 style="font-size: 24px; font-weight: bold; margin-bottom: 16px;">신규 기능 안내</h2>
      <p style="color: #666;">웰컴록에 새로운 기능이 추가되었습니다!</p>
      <p style="margin-top: 12px;">지금 바로 확인해보세요.</p>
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
      <div className="relative bg-background rounded-lg shadow-2xl max-w-md w-full mx-4 overflow-hidden">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 z-10 p-1 rounded-full bg-background/80 hover:bg-background transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Popup content */}
        <div
          className="cursor-pointer min-h-[300px] flex items-center justify-center"
          onClick={handlePopupClick}
        >
          {currentPopup.type === "image" ? (
            <img
              src={currentPopup.imageUrl}
              alt={currentPopup.title}
              className="w-full h-auto max-h-[400px] object-contain"
            />
          ) : (
            <div
              className="w-full p-4"
              dangerouslySetInnerHTML={{ __html: currentPopup.content || "" }}
            />
          )}
        </div>

        {/* Controls */}
        <div className="border-t border-border p-4 space-y-3">
          {/* Navigation controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {/* Play/Pause button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
                className="h-8 w-8 p-0"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>

              {/* Previous button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrev}
                disabled={mockPopups.length <= 1}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {/* Popup counter */}
              <span className="text-sm text-muted-foreground min-w-[60px] text-center">
                {currentIndex + 1} / {mockPopups.length}
              </span>

              {/* Next button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNext}
                disabled={mockPopups.length <= 1}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Bottom controls */}
          <div className="flex items-center justify-between">
            {/* Hide today checkbox */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="hide-today"
                checked={hideToday}
                onCheckedChange={(checked) => setHideToday(checked as boolean)}
              />
              <label
                htmlFor="hide-today"
                className="text-sm text-muted-foreground cursor-pointer"
              >
                오늘 하루 보지 않기
              </label>
            </div>

            {/* Close button */}
            <Button variant="outline" size="sm" onClick={handleClose}>
              닫기
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainPopup;
