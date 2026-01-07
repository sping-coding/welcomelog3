/**
 * StyledQRCode.tsx
 * 
 * 다양한 스타일을 지원하는 QR 코드 컴포넌트
 * - qr-code-styling 라이브러리를 사용하여 스타일 적용
 * - 지원 스타일: 기본형(square), 라운드형(rounded), 원형(dots), 부드러운형(extra-rounded)
 * 
 * @example
 * <StyledQRCode 
 *   value="https://example.com"
 *   size={200}
 *   qrStyle="rounded"
 *   color="#000000"
 * />
 */

import { useEffect, useRef, useState } from "react";
import QRCodeStyling, { 
  DotType, 
  CornerDotType, 
  CornerSquareType,
  Options 
} from "qr-code-styling";

/**
 * StyledQRCode 컴포넌트의 Props 타입 정의
 */
interface StyledQRCodeProps {
  /** QR 코드에 인코딩할 URL 또는 텍스트 */
  value: string;
  /** QR 코드 크기 (px 단위) */
  size?: number;
  /** QR 코드 스타일 (default: 기본형, rounded: 라운드형, dots: 원형, smooth: 부드러운형) */
  qrStyle?: "default" | "rounded" | "dots" | "smooth";
  /** QR 코드 색상 (HEX 코드) */
  color?: string;
  /** 배경 색상 (HEX 코드) */
  bgColor?: string;
  /** 에러 보정 레벨 (L, M, Q, H) */
  errorLevel?: "L" | "M" | "Q" | "H";
  /** 로고 이미지 URL */
  logoImage?: string | null;
  /** 로고 크기 (px 단위) */
  logoSize?: number;
  /** 추가 className */
  className?: string;
}

/**
 * QR 스타일에 따른 도트 타입 매핑
 * - default: 네모 모양 (square)
 * - rounded: 모서리가 둥근 네모 (rounded)
 * - dots: 원형 도트 (dots)
 * - smooth: 부드러운 곡선 (extra-rounded)
 */
const getDotsType = (style: string): DotType => {
  switch (style) {
    case "rounded":
      return "rounded";
    case "dots":
      return "dots";
    case "smooth":
      return "extra-rounded";
    default:
      return "square";
  }
};

/**
 * QR 스타일에 따른 코너 도트 타입 매핑
 */
const getCornerDotType = (style: string): CornerDotType => {
  switch (style) {
    case "rounded":
      return "dot";
    case "dots":
      return "dot";
    case "smooth":
      return "dot";
    default:
      return "square";
  }
};

/**
 * QR 스타일에 따른 코너 스퀘어 타입 매핑
 */
const getCornerSquareType = (style: string): CornerSquareType => {
  switch (style) {
    case "rounded":
      return "extra-rounded";
    case "dots":
      return "dot";
    case "smooth":
      return "extra-rounded";
    default:
      return "square";
  }
};

/**
 * StyledQRCode 컴포넌트
 * 
 * 다양한 스타일의 QR 코드를 렌더링합니다.
 * qr-code-styling 라이브러리를 사용하여 스타일을 적용합니다.
 */
const StyledQRCode = ({
  value,
  size = 200,
  qrStyle = "default",
  color = "#000000",
  bgColor = "#ffffff",
  errorLevel = "M",
  logoImage = null,
  logoSize = 50,
  className = "",
}: StyledQRCodeProps) => {
  // QR 코드가 렌더링될 DOM 요소 참조
  const qrRef = useRef<HTMLDivElement>(null);
  // QRCodeStyling 인스턴스 저장
  const [qrCode, setQrCode] = useState<QRCodeStyling | null>(null);

  /**
   * 컴포넌트 마운트 시 QRCodeStyling 인스턴스 생성
   */
  useEffect(() => {
    // QRCodeStyling 옵션 설정
    const options: Options = {
      width: size,
      height: size,
      type: "svg", // SVG 형식으로 렌더링 (고품질)
      data: value,
      dotsOptions: {
        color: color,
        type: getDotsType(qrStyle),
      },
      cornersSquareOptions: {
        color: color,
        type: getCornerSquareType(qrStyle),
      },
      cornersDotOptions: {
        color: color,
        type: getCornerDotType(qrStyle),
      },
      backgroundOptions: {
        color: bgColor,
      },
      qrOptions: {
        errorCorrectionLevel: errorLevel,
      },
    };

    // 로고 이미지가 있으면 옵션에 추가
    if (logoImage) {
      options.image = logoImage;
      options.imageOptions = {
        crossOrigin: "anonymous",
        margin: 4,
        imageSize: logoSize / size, // 비율로 변환
        hideBackgroundDots: true,
      };
    }

    // QRCodeStyling 인스턴스 생성
    const qrCodeInstance = new QRCodeStyling(options);
    setQrCode(qrCodeInstance);

    return () => {
      // 정리: 이전 QR 코드 제거
      if (qrRef.current) {
        qrRef.current.innerHTML = "";
      }
    };
  }, []);

  /**
   * 옵션 변경 시 QR 코드 업데이트
   */
  useEffect(() => {
    if (qrCode) {
      qrCode.update({
        width: size,
        height: size,
        data: value,
        dotsOptions: {
          color: color,
          type: getDotsType(qrStyle),
        },
        cornersSquareOptions: {
          color: color,
          type: getCornerSquareType(qrStyle),
        },
        cornersDotOptions: {
          color: color,
          type: getCornerDotType(qrStyle),
        },
        backgroundOptions: {
          color: bgColor,
        },
        qrOptions: {
          errorCorrectionLevel: errorLevel,
        },
        image: logoImage || undefined,
        imageOptions: logoImage ? {
          crossOrigin: "anonymous",
          margin: 4,
          imageSize: logoSize / size,
          hideBackgroundDots: true,
        } : undefined,
      });
    }
  }, [qrCode, value, size, qrStyle, color, bgColor, errorLevel, logoImage, logoSize]);

  /**
   * QR 코드를 DOM에 추가
   */
  useEffect(() => {
    if (qrCode && qrRef.current) {
      // 기존 내용 제거 후 새로운 QR 코드 추가
      qrRef.current.innerHTML = "";
      qrCode.append(qrRef.current);
    }
  }, [qrCode]);

  return <div ref={qrRef} className={className} />;
};

export default StyledQRCode;
