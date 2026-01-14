/**
 * welcomeLog.ts
 * 
 * 웰컴록 관련 타입 정의
 */

export interface WelcomeLogData {
  id: string;
  ownerId: string;              // Firebase Auth UID
  eventName: string;
  eventDates: Date[];           // 행사 일정 배열
  startDate: string;            // YYYY-MM-DD 형식
  endDate: string;              // YYYY-MM-DD 형식
  status: "upcoming" | "ongoing" | "completed";
  visitorCount: number;
  planType: "free" | "standard" | "subscription";
  retentionDays: number | null; // null = 무제한
  hasPassword: boolean;
  password?: string;            // 암호화된 비밀번호
  isTransferred: boolean;
  transferredTo?: string;       // 양도받은 사람 UID
  
  // 커스터마이징 데이터
  customization?: WelcomeLogCustomization;
  
  // QR 코드 설정
  qrSettings?: QRSettings;
  
  // 방명록 설정
  guestbookSettings?: GuestbookSettings;
  
  createdAt: Date;
  updatedAt: Date;
}

export interface WelcomeLogCustomization {
  // 로딩 화면 설정
  loading: {
    backgroundType: "color" | "image";
    backgroundColor?: string;
    backgroundImage?: string;
    logoImage?: string;
    welcomeText: string;
    textColor: string;
    animation: "fade" | "slide" | "bounce";
  };
  
  // 엔딩 화면 설정
  ending: {
    backgroundType: "color" | "image";
    backgroundColor?: string;
    backgroundImage?: string;
    thankYouText: string;
    textColor: string;
  };
}

export interface QRSettings {
  size: number;
  color: string;
  backgroundColor: string;
  style: "square" | "dots" | "rounded";
  logoImage?: string;
  logoSize?: number;
  
  // 배경 설정
  background: {
    type: "color" | "image";
    color?: string;
    image?: string;
    text?: string;
    textColor?: string;
    textPosition?: "top" | "bottom";
  };
}

export interface GuestbookSettings {
  // 필수 입력 필드
  requiredFields: {
    name: boolean;
    relationship: boolean;
    message: boolean;
  };
  
  // 관계 선택 옵션
  relationshipOptions: string[];
  
  // 커스텀 필드 (최대 2개)
  customFields: {
    id: string;
    label: string;
    type: "text" | "select";
    options?: string[];
    required: boolean;
  }[];
  
  // 스타일 설정
  style: {
    backgroundColor: string;
    textColor: string;
    buttonColor: string;
    buttonTextColor: string;
  };
}

export interface Visitor {
  id: string;
  welcomeLogId: string;
  name: string;
  message: string;
  relationship: string;
  visitTime: Date;
  isEdited: boolean;
  isManuallyAdded: boolean;
  customFields?: Record<string, string>;
}

export interface WelcomeLogStats {
  dailyVisitors: { date: string; count: number }[];
  hourlyVisitors: { hour: string; count: number }[];
  relationshipDistribution: { name: string; count: number }[];
  totalVisitors: number;
  todayVisitors: number;
}

// D-Day 계산 헬퍼
export const calculateDaysUntil = (startDate: string): number => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eventDate = new Date(startDate);
  eventDate.setHours(0, 0, 0, 0);
  const diffTime = eventDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// 상태 계산 헬퍼
export const calculateStatus = (
  startDate: string,
  endDate: string
): "upcoming" | "ongoing" | "completed" => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);
  
  if (today < start) return "upcoming";
  if (today > end) return "completed";
  return "ongoing";
};
