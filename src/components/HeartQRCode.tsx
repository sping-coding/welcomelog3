/**
 * HeartQRCode.tsx
 * 
 * 하트 모양 QR 코드 컴포넌트
 * - qrcode.react 라이브러리 사용
 * - 데이터 영역에만 하트 클립 마스크 적용
 * - 인식점(세 모서리 사각형)은 건드리지 않고 유지
 */

import { QRCodeSVG } from "qrcode.react";

interface HeartQRCodeProps {
  /** QR 코드에 인코딩할 URL 또는 텍스트 */
  value: string;
  /** QR 코드 크기 (px 단위) */
  size?: number;
  /** QR 코드 색상 (HEX 코드) */
  fgColor?: string;
  /** 배경 색상 (HEX 코드) */
  bgColor?: string;
  /** 에러 보정 레벨 */
  level?: "L" | "M" | "Q" | "H";
  /** 로고 이미지 URL */
  logoImage?: string | null;
  /** 로고 크기 (px 단위) */
  logoSize?: number;
  /** 추가 className */
  className?: string;
}

const HeartQRCode = ({
  value,
  size = 200,
  fgColor = "#000000",
  bgColor = "#ffffff",
  level = "H", // 하트 마스크로 인해 일부 가려지므로 높은 에러 보정 사용
  logoImage = null,
  logoSize = 50,
  className = "",
}: HeartQRCodeProps) => {
  // QR 코드의 모듈(셀) 크기 계산 (대략적인 값)
  // QR 버전에 따라 다르지만 보통 21~177 모듈
  const moduleCount = 29; // 일반적인 URL의 경우 버전 3 (29x29)
  const moduleSize = size / moduleCount;
  
  // 인식점 영역 크기 (7x7 모듈)
  const finderSize = 7 * moduleSize;
  // 인식점 + 여백 (1 모듈 여백)
  const finderAreaSize = 8 * moduleSize;

  // 고유 ID 생성 (여러 QR 코드가 있을 경우 충돌 방지)
  const uniqueId = `heart-qr-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div 
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      {/* 배경 */}
      <div 
        className="absolute inset-0 rounded-lg"
        style={{ backgroundColor: bgColor }}
      />
      
      {/* 하트 모양 배경 (시각적 효과) */}
      <svg
        className="absolute inset-0"
        width={size}
        height={size}
        viewBox="0 0 100 100"
      >
        <defs>
          {/* 하트 클립 패스 - 중앙에 위치하도록 조정 */}
          <clipPath id={`${uniqueId}-heart-clip`}>
            <path
              d="M50 88 C20 60, 5 40, 15 25 C25 10, 40 10, 50 25 C60 10, 75 10, 85 25 C95 40, 80 60, 50 88 Z"
              fill="black"
            />
          </clipPath>
          
          {/* 인식점 영역을 제외한 마스크 */}
          <mask id={`${uniqueId}-finder-mask`}>
            {/* 전체 흰색 (보임) */}
            <rect width="100" height="100" fill="white" />
            {/* 인식점 영역 검정 (가림) - 좌상, 우상, 좌하 */}
            <rect x="0" y="0" width="28" height="28" fill="black" />
            <rect x="72" y="0" width="28" height="28" fill="black" />
            <rect x="0" y="72" width="28" height="28" fill="black" />
          </mask>
        </defs>

        {/* 하트 모양 테두리 (장식용) */}
        <path
          d="M50 88 C20 60, 5 40, 15 25 C25 10, 40 10, 50 25 C60 10, 75 10, 85 25 C95 40, 80 60, 50 88 Z"
          fill="none"
          stroke={fgColor}
          strokeWidth="1.5"
          opacity="0.3"
        />
      </svg>

      {/* QR 코드 - SVG 기반 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative" style={{ width: size, height: size }}>
          {/* 기본 QR 코드 */}
          <QRCodeSVG
            value={value}
            size={size}
            fgColor={fgColor}
            bgColor="transparent"
            level={level}
            style={{
              width: size,
              height: size,
            }}
            imageSettings={logoImage ? {
              src: logoImage,
              width: logoSize,
              height: logoSize,
              excavate: true,
            } : undefined}
          />
          
          {/* 하트 모양 오버레이 마스크 (데이터 영역만 하트 느낌) */}
          <svg
            className="absolute inset-0 pointer-events-none"
            width={size}
            height={size}
            viewBox="0 0 100 100"
          >
            {/* 하트 영역 외부를 반투명하게 가림 */}
            <defs>
              <mask id={`${uniqueId}-heart-fade`}>
                {/* 전체 반투명 */}
                <rect width="100" height="100" fill="gray" />
                {/* 하트 영역 완전 불투명 */}
                <path
                  d="M50 85 C22 58, 8 40, 17 26 C26 12, 40 12, 50 26 C60 12, 74 12, 83 26 C92 40, 78 58, 50 85 Z"
                  fill="white"
                />
                {/* 인식점 영역도 완전 불투명 */}
                <rect x="2" y="2" width="26" height="26" fill="white" />
                <rect x="72" y="2" width="26" height="26" fill="white" />
                <rect x="2" y="72" width="26" height="26" fill="white" />
              </mask>
            </defs>
            
            {/* 배경색으로 하트 외부 영역 덮기 */}
            <rect 
              width="100" 
              height="100" 
              fill={bgColor}
              mask={`url(#${uniqueId}-heart-fade)`}
              opacity="0.85"
            />
          </svg>
        </div>
      </div>

      {/* 하트 테두리 강조 */}
      <svg
        className="absolute inset-0 pointer-events-none"
        width={size}
        height={size}
        viewBox="0 0 100 100"
      >
        <path
          d="M50 85 C22 58, 8 40, 17 26 C26 12, 40 12, 50 26 C60 12, 74 12, 83 26 C92 40, 78 58, 50 85 Z"
          fill="none"
          stroke={fgColor}
          strokeWidth="1"
          opacity="0.5"
        />
      </svg>
    </div>
  );
};

export default HeartQRCode;
