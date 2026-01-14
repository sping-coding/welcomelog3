/**
 * QRStylePreview.tsx
 * 
 * QR 코드 스타일 미리보기 컴포넌트
 * 각 스타일(기본형, 라운드형, 원형, 부드러운형)에 대한 시각적 미리보기를 제공
 * 
 * 실제 QR 코드 패턴을 시뮬레이션하여 스타일 차이를 보여줌
 */

import React from "react";

interface QRStylePreviewProps {
  /** QR 스타일 타입 (default, rounded, dots, smooth, heart) */
  style: "default" | "rounded" | "dots" | "smooth" | "heart";
  /** 선택 여부 */
  isSelected?: boolean;
  /** 미리보기 크기 (기본: 48px) */
  size?: number;
}

/**
 * QR 코드 스타일 미리보기를 위한 도트 패턴
 * 실제 QR 코드처럼 보이는 패턴을 생성
 */
const QR_PATTERN = [
  // 7x7 패턴 (위치 탐지 패턴 + 데이터 영역 시뮬레이션)
  [1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1],
];

/**
 * 스타일에 따른 도트 클래스 반환
 */
const getDotClass = (style: string): string => {
  switch (style) {
    case "rounded":
      return "rounded-sm"; // 약간 둥근 모서리
    case "dots":
      return "rounded-full"; // 완전한 원형
    case "smooth":
      return "rounded-md"; // 부드러운 둥근 모서리
    default:
      return ""; // 네모 (기본)
  }
};

/**
 * QRStylePreview 컴포넌트
 * 
 * QR 코드 스타일 선택 UI에서 각 스타일의 미리보기를 표시
 */
const QRStylePreview: React.FC<QRStylePreviewProps> = ({
  style,
  isSelected = false,
  size = 48,
}) => {
  const dotClass = getDotClass(style);
  const dotSize = size / 8; // 7개 도트 + 여백을 고려한 크기

  // 하트 스타일은 특별한 미리보기 제공
  if (style === "heart") {
    return (
      <div 
        className="flex items-center justify-center bg-white rounded"
        style={{ width: size, height: size }}
      >
        <svg 
          viewBox="0 0 24 24" 
          width={size * 0.7} 
          height={size * 0.7}
          fill={isSelected ? "hsl(var(--primary))" : "#1a1a1a"}
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
    );
  }

  return (
    <div 
      className="flex items-center justify-center bg-white rounded"
      style={{ width: size, height: size, padding: dotSize / 2 }}
    >
      <div 
        className="grid gap-0"
        style={{ 
          gridTemplateColumns: `repeat(7, ${dotSize}px)`,
          gap: dotSize * 0.1,
        }}
      >
        {QR_PATTERN.flat().map((filled, index) => (
          <div
            key={index}
            className={`${dotClass} transition-all`}
            style={{
              width: dotSize,
              height: dotSize,
              backgroundColor: filled ? (isSelected ? "hsl(var(--primary))" : "#1a1a1a") : "transparent",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default QRStylePreview;
