/**
 * templateConfigs.ts
 * 
 * 각 템플릿별 상세 설정 정의
 * - 로딩/엔딩 화면 설정 (CustomizeWelcomeLogPage 구조)
 * - 방명록 페이지 설정 (CustomizeGuestbookPage 구조)
 * - QR 코드 설정 (CustomizeQRPage 구조)
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * Firebase 연동 시 이 데이터를 Firestore templates 컬렉션에서
 * 동적으로 로드할 수 있습니다.
 * ========================================
 */

// ========================================
// 로딩/엔딩 화면 설정 (CustomizeWelcomeLogPage 구조와 일치)
// ========================================
export interface LoadingScreenSettings {
  text: string;
  textPosition: "top" | "center" | "bottom";
  font: string;
  fontBold: boolean;
  textColor: string;
  bgColor: string;
  bgGradient: string | null;
  bgImage: string | null;
  showEmoticon: boolean;
  emoticonColor: string;
  emoticonType: string; // "loader" | "sparkles" | "heart" | "star"
}

export interface EndingScreenSettings {
  text: string;
  textPosition: "top" | "center" | "bottom";
  font: string;
  fontBold: boolean;
  textColor: string;
  bgColor: string;
  bgGradient: string | null;
  bgImage: string | null;
  showEmoticon: boolean;
  emoticonColor: string;
  emoticonType: string; // "sparkles" | "heart" | "star" | "thumbsUp" | "smile" | "party" | "gift"
  showVisitorNumber: boolean;
}

export interface WelcomeLogCustomizationSettings {
  loading: LoadingScreenSettings;
  ending: EndingScreenSettings;
}

// ========================================
// 방명록 페이지 설정 (CustomizeGuestbookPage 구조와 일치)
// ========================================
export interface SectionSettings {
  enabled: boolean;
  bgColor: string;
  textColor: string;
  fontSize: string;
  alignment: string;
  font: string;
  text?: string;
}

export interface ImageSectionSettings {
  enabled: boolean;
  imageType: "default" | "custom";
  defaultImage: string; // "flower" | "heart" | "star" | "ribbon"
  customImage: string | null;
}

export interface InputField {
  id: string;
  type: string; // "short" | "long" | "number" | "dropdown"
  title: string;
  placeholder: string;
  dropdownOptions: string[];
  required: boolean;
}

export interface InputSectionSettings {
  enabled: boolean;
  bgColor: string;
  textColor: string;
  fontSize: string;
  alignment: string;
  font: string;
  fields: InputField[];
}

export interface BorderSettings {
  enabled: boolean;
  borderColor: string;
  borderWidth: number;
}

export interface GuestbookPageSettings {
  sectionOrder: string[]; // ["header", "welcome", "image", "input"]
  headerSection: SectionSettings;
  welcomeSection: SectionSettings;
  imageSection: ImageSectionSettings;
  inputSection: InputSectionSettings;
  borderSettings: BorderSettings;
}

// ========================================
// QR 코드 및 배경 설정 (CustomizeQRPage 구조와 일치)
// ========================================
export interface TextSettings {
  enabled: boolean;
  content: string;
  fontSize: string;
  color: string;
  font: string;
  bold: boolean;
  horizontalPosition: number;
  verticalPosition: number;
}

export interface QRCodeSettings {
  size: number;
  color: string;
  horizontalPosition: number;
  verticalPosition: number;
  cornerRadius: number;
  errorLevel: "L" | "M" | "Q" | "H";
  borderEnabled: boolean;
  borderWidth: number;
  borderColor: string;
  style: string; // "default" | "rounded" | "dots"
  logoEnabled: boolean;
  logoImage: string | null;
  logoSize: number;
}

export interface QRPageSettings {
  qrCode: QRCodeSettings;
  bgImageEnabled: boolean;
  bgImage: string | null;
  bgColor: string;
  mainText: TextSettings;
  welcomeText: TextSettings;
  borderEnabled: boolean;
  borderWidth: number;
  borderColor: string;
}

// ========================================
// 템플릿 전체 설정
// ========================================
export interface TemplateConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  welcomeLogSettings: WelcomeLogCustomizationSettings;
  guestbookSettings: GuestbookPageSettings;
  qrSettings: QRPageSettings;
  
  // 이전 호환성을 위한 필드 (deprecated)
  customization?: any;
  sampleGuestbookEntries?: { name: string; message: string }[];
  qrDescription?: string;
}

// ========================================
// 템플릿 설정 배열
// ========================================
export const templateConfigs: TemplateConfig[] = [
  // 1. 기본 템플릿
  {
    id: "default",
    name: "기본 템플릿",
    description: "모든 행사에 어울리는 깔끔한 기본 디자인",
    icon: "📋",
    welcomeLogSettings: {
      loading: {
        text: "환영합니다\n잠시만 기다려주세요...",
        textPosition: "center",
        font: "Pretendard",
        fontBold: false,
        textColor: "#6366F1",
        bgColor: "#FFFFFF",
        bgGradient: null,
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#6366F1",
        emoticonType: "loader",
      },
      ending: {
        text: "감사합니다\n좋은 하루 되세요",
        textPosition: "center",
        font: "Pretendard",
        fontBold: false,
        textColor: "#6366F1",
        bgColor: "#FFFFFF",
        bgGradient: null,
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#6366F1",
        emoticonType: "sparkles",
        showVisitorNumber: false,
      },
    },
    guestbookSettings: {
      sectionOrder: ["header", "welcome", "image", "input"],
      headerSection: {
        enabled: true,
        bgColor: "#FFFFFF",
        textColor: "#6366F1",
        fontSize: "1.25rem",
        alignment: "center",
        font: "Pretendard",
        text: "방명록",
      },
      welcomeSection: {
        enabled: true,
        bgColor: "#F5F5F5",
        textColor: "#475569",
        fontSize: "1rem",
        alignment: "center",
        font: "Pretendard",
        text: "방문 소감을 남겨주세요.",
      },
      imageSection: {
        enabled: true,
        imageType: "default",
        defaultImage: "star",
        customImage: null,
      },
      inputSection: {
        enabled: true,
        bgColor: "#FFFFFF",
        textColor: "#1e293b",
        fontSize: "0.875rem",
        alignment: "left",
        font: "Pretendard",
        fields: [
          { id: "1", type: "short", title: "이름", placeholder: "이름을 입력해주세요.", dropdownOptions: [], required: true },
          { id: "2", type: "long", title: "메시지", placeholder: "방문 소감을 남겨주세요.", dropdownOptions: [], required: false },
        ],
      },
      borderSettings: {
        enabled: true,
        borderColor: "#e2e8f0",
        borderWidth: 1,
      },
    },
    qrSettings: {
      qrCode: {
        size: 200,
        color: "#4F46E5",
        horizontalPosition: 50,
        verticalPosition: 50,
        cornerRadius: 0,
        errorLevel: "M",
        borderEnabled: false,
        borderWidth: 2,
        borderColor: "#000000",
        style: "rounded",
        logoEnabled: false,
        logoImage: null,
        logoSize: 50,
      },
      bgImageEnabled: false,
      bgImage: null,
      bgColor: "#F5F5F5",
      mainText: {
        enabled: true,
        content: "웰컴록에 입장해주세요",
        fontSize: "1.25rem",
        color: "#4F46E5",
        font: "Pretendard",
        bold: true,
        horizontalPosition: 50,
        verticalPosition: 15,
      },
      welcomeText: {
        enabled: true,
        content: "QR 코드를 스캔해주세요",
        fontSize: "0.875rem",
        color: "#666666",
        font: "Pretendard",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 85,
      },
      borderEnabled: true,
      borderWidth: 2,
      borderColor: "#4F46E5",
    },
    qrDescription: "웰컴록에 입장해주세요",
  },

  // 2. 결혼식 템플릿
  {
    id: "wedding",
    name: "결혼식 템플릿",
    description: "아름다운 결혼식을 위한 로맨틱한 디자인",
    icon: "💒",
    welcomeLogSettings: {
      loading: {
        text: "저희 결혼합니다\n소중한 분들을 초대합니다",
        textPosition: "center",
        font: "'Nanum Myeongjo', serif",
        fontBold: false,
        textColor: "#BE185D",
        bgColor: "#FFFFFF",
        bgGradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#DB2777",
        emoticonType: "heart",
      },
      ending: {
        text: "감사합니다\n저희의 새 출발을 축복해주셔서 감사합니다",
        textPosition: "center",
        font: "'Nanum Myeongjo', serif",
        fontBold: false,
        textColor: "#BE185D",
        bgColor: "#FFFFFF",
        bgGradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#DB2777",
        emoticonType: "heart",
        showVisitorNumber: true,
      },
    },
    guestbookSettings: {
      sectionOrder: ["header", "welcome", "image", "input"],
      headerSection: {
        enabled: true,
        bgColor: "#FDF2F8",
        textColor: "#BE185D",
        fontSize: "1.25rem",
        alignment: "center",
        font: "'Nanum Myeongjo', serif",
        text: "축하 메시지",
      },
      welcomeSection: {
        enabled: true,
        bgColor: "#FDF2F8",
        textColor: "#9d174d",
        fontSize: "1rem",
        alignment: "center",
        font: "'Nanum Myeongjo', serif",
        text: "신랑 신부에게 따뜻한 축하 메시지를 남겨주세요 💕",
      },
      imageSection: {
        enabled: true,
        imageType: "default",
        defaultImage: "heart",
        customImage: null,
      },
      inputSection: {
        enabled: true,
        bgColor: "#FFFFFF",
        textColor: "#1e293b",
        fontSize: "0.875rem",
        alignment: "left",
        font: "'Nanum Myeongjo', serif",
        fields: [
          { id: "1", type: "short", title: "성함", placeholder: "성함을 입력해주세요.", dropdownOptions: [], required: true },
          { id: "2", type: "dropdown", title: "관계", placeholder: "신랑/신부측을 선택해주세요.", dropdownOptions: ["신랑측 친구", "신랑측 가족", "신랑측 직장", "신부측 친구", "신부측 가족", "신부측 직장"], required: true },
          { id: "3", type: "long", title: "축하 메시지", placeholder: "축하 메시지를 남겨주세요.", dropdownOptions: [], required: false },
        ],
      },
      borderSettings: {
        enabled: true,
        borderColor: "#fecdd3",
        borderWidth: 2,
      },
    },
    qrSettings: {
      qrCode: {
        size: 200,
        color: "#DB2777",
        horizontalPosition: 50,
        verticalPosition: 50,
        cornerRadius: 8,
        errorLevel: "M",
        borderEnabled: true,
        borderWidth: 3,
        borderColor: "#fecdd3",
        style: "dots",
        logoEnabled: false,
        logoImage: null,
        logoSize: 50,
      },
      bgImageEnabled: false,
      bgImage: null,
      bgColor: "#FDF2F8",
      mainText: {
        enabled: true,
        content: "결혼식 방명록에 참여해주세요",
        fontSize: "1.25rem",
        color: "#BE185D",
        font: "'Nanum Myeongjo', serif",
        bold: true,
        horizontalPosition: 50,
        verticalPosition: 12,
      },
      welcomeText: {
        enabled: true,
        content: "QR 코드를 스캔하여 축하 메시지를 남겨주세요 💕",
        fontSize: "0.875rem",
        color: "#9d174d",
        font: "'Nanum Myeongjo', serif",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 88,
      },
      borderEnabled: true,
      borderWidth: 3,
      borderColor: "#DB2777",
    },
    qrDescription: "결혼식 방명록에 참여해주세요",
  },

  // 3. 장례식 템플릿
  {
    id: "funeral",
    name: "장례식 템플릿",
    description: "엄숙하고 정중한 추모를 위한 디자인",
    icon: "🕯️",
    welcomeLogSettings: {
      loading: {
        text: "삼가 조의를 표합니다\n고인의 명복을 빕니다",
        textPosition: "center",
        font: "'Nanum Myeongjo', serif",
        fontBold: false,
        textColor: "#D1D5DB",
        bgColor: "#1F2937",
        bgGradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        bgImage: null,
        showEmoticon: false,
        emoticonColor: "#9CA3AF",
        emoticonType: "loader",
      },
      ending: {
        text: "감사합니다\n조문해주셔서 감사합니다",
        textPosition: "center",
        font: "'Nanum Myeongjo', serif",
        fontBold: false,
        textColor: "#D1D5DB",
        bgColor: "#1F2937",
        bgGradient: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        bgImage: null,
        showEmoticon: false,
        emoticonColor: "#9CA3AF",
        emoticonType: "sparkles",
        showVisitorNumber: false,
      },
    },
    guestbookSettings: {
      sectionOrder: ["header", "welcome", "input"],
      headerSection: {
        enabled: true,
        bgColor: "#1F2937",
        textColor: "#D1D5DB",
        fontSize: "1.25rem",
        alignment: "center",
        font: "'Nanum Myeongjo', serif",
        text: "조문록",
      },
      welcomeSection: {
        enabled: true,
        bgColor: "#111827",
        textColor: "#9CA3AF",
        fontSize: "1rem",
        alignment: "center",
        font: "'Nanum Myeongjo', serif",
        text: "고인에 대한 추모의 글을 남겨주세요.",
      },
      imageSection: {
        enabled: false,
        imageType: "default",
        defaultImage: "flower",
        customImage: null,
      },
      inputSection: {
        enabled: true,
        bgColor: "#374151",
        textColor: "#F3F4F6",
        fontSize: "0.875rem",
        alignment: "left",
        font: "'Nanum Myeongjo', serif",
        fields: [
          { id: "1", type: "short", title: "성함", placeholder: "성함을 입력해주세요.", dropdownOptions: [], required: true },
          { id: "2", type: "short", title: "관계", placeholder: "고인과의 관계를 입력해주세요.", dropdownOptions: [], required: false },
          { id: "3", type: "long", title: "조문 메시지", placeholder: "추모의 글을 남겨주세요.", dropdownOptions: [], required: false },
        ],
      },
      borderSettings: {
        enabled: true,
        borderColor: "#374151",
        borderWidth: 1,
      },
    },
    qrSettings: {
      qrCode: {
        size: 200,
        color: "#374151",
        horizontalPosition: 50,
        verticalPosition: 50,
        cornerRadius: 0,
        errorLevel: "M",
        borderEnabled: false,
        borderWidth: 2,
        borderColor: "#374151",
        style: "default",
        logoEnabled: false,
        logoImage: null,
        logoSize: 50,
      },
      bgImageEnabled: false,
      bgImage: null,
      bgColor: "#111827",
      mainText: {
        enabled: true,
        content: "조문록을 작성해주세요",
        fontSize: "1.25rem",
        color: "#D1D5DB",
        font: "'Nanum Myeongjo', serif",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 15,
      },
      welcomeText: {
        enabled: true,
        content: "QR 코드를 스캔해주세요",
        fontSize: "0.875rem",
        color: "#9CA3AF",
        font: "'Nanum Myeongjo', serif",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 85,
      },
      borderEnabled: true,
      borderWidth: 1,
      borderColor: "#374151",
    },
    qrDescription: "조문록을 작성해주세요",
  },

  // 4. 기업 세미나 템플릿
  {
    id: "seminar",
    name: "기업 세미나 템플릿",
    description: "전문적인 비즈니스 행사를 위한 디자인",
    icon: "🏢",
    welcomeLogSettings: {
      loading: {
        text: "환영합니다\n세미나에 참석해주셔서 감사합니다",
        textPosition: "center",
        font: "Pretendard",
        fontBold: true,
        textColor: "#38BDF8",
        bgColor: "#0F172A",
        bgGradient: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#38BDF8",
        emoticonType: "loader",
      },
      ending: {
        text: "감사합니다\n참석해주셔서 감사합니다. 좋은 인사이트 얻어가세요!",
        textPosition: "center",
        font: "Pretendard",
        fontBold: true,
        textColor: "#38BDF8",
        bgColor: "#0F172A",
        bgGradient: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#38BDF8",
        emoticonType: "thumbsUp",
        showVisitorNumber: true,
      },
    },
    guestbookSettings: {
      sectionOrder: ["header", "welcome", "input"],
      headerSection: {
        enabled: true,
        bgColor: "#1E293B",
        textColor: "#38BDF8",
        fontSize: "1.25rem",
        alignment: "center",
        font: "Pretendard",
        text: "참석자 의견",
      },
      welcomeSection: {
        enabled: true,
        bgColor: "#0F172A",
        textColor: "#94A3B8",
        fontSize: "1rem",
        alignment: "center",
        font: "Pretendard",
        text: "세미나에 대한 의견이나 질문을 남겨주세요.",
      },
      imageSection: {
        enabled: false,
        imageType: "default",
        defaultImage: "star",
        customImage: null,
      },
      inputSection: {
        enabled: true,
        bgColor: "#1E293B",
        textColor: "#F1F5F9",
        fontSize: "0.875rem",
        alignment: "left",
        font: "Pretendard",
        fields: [
          { id: "1", type: "short", title: "성함", placeholder: "성함을 입력해주세요.", dropdownOptions: [], required: true },
          { id: "2", type: "short", title: "소속", placeholder: "소속을 입력해주세요.", dropdownOptions: [], required: false },
          { id: "3", type: "long", title: "의견/질문", placeholder: "세미나에 대한 의견이나 질문을 남겨주세요.", dropdownOptions: [], required: false },
        ],
      },
      borderSettings: {
        enabled: true,
        borderColor: "#334155",
        borderWidth: 1,
      },
    },
    qrSettings: {
      qrCode: {
        size: 220,
        color: "#0284C7",
        horizontalPosition: 50,
        verticalPosition: 50,
        cornerRadius: 4,
        errorLevel: "M",
        borderEnabled: true,
        borderWidth: 2,
        borderColor: "#38BDF8",
        style: "rounded",
        logoEnabled: false,
        logoImage: null,
        logoSize: 50,
      },
      bgImageEnabled: false,
      bgImage: null,
      bgColor: "#1E293B",
      mainText: {
        enabled: true,
        content: "세미나 참석을 등록해주세요",
        fontSize: "1.25rem",
        color: "#38BDF8",
        font: "Pretendard",
        bold: true,
        horizontalPosition: 50,
        verticalPosition: 12,
      },
      welcomeText: {
        enabled: true,
        content: "QR 코드를 스캔하여 참석을 등록하세요",
        fontSize: "0.875rem",
        color: "#94A3B8",
        font: "Pretendard",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 88,
      },
      borderEnabled: true,
      borderWidth: 2,
      borderColor: "#0284C7",
    },
    qrDescription: "세미나 참석을 등록해주세요",
  },

  // 5. 돌잔치 템플릿
  {
    id: "birthday",
    name: "돌잔치 템플릿",
    description: "아기의 첫 생일을 축하하는 귀여운 디자인",
    icon: "🎂",
    welcomeLogSettings: {
      loading: {
        text: "첫 번째 생일을 축하해요! 🎂\n우리 아기의 돌잔치에 오신 것을 환영합니다",
        textPosition: "center",
        font: "'Noto Sans KR', sans-serif",
        fontBold: true,
        textColor: "#F59E0B",
        bgColor: "#FFFBEB",
        bgGradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#F59E0B",
        emoticonType: "star",
      },
      ending: {
        text: "감사합니다 🎉\n축하해주셔서 감사합니다!",
        textPosition: "center",
        font: "'Noto Sans KR', sans-serif",
        fontBold: true,
        textColor: "#F59E0B",
        bgColor: "#FFFBEB",
        bgGradient: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#F59E0B",
        emoticonType: "party",
        showVisitorNumber: true,
      },
    },
    guestbookSettings: {
      sectionOrder: ["header", "welcome", "image", "input"],
      headerSection: {
        enabled: true,
        bgColor: "#FFFBEB",
        textColor: "#D97706",
        fontSize: "1.25rem",
        alignment: "center",
        font: "'Noto Sans KR', sans-serif",
        text: "축하 메시지 🎈",
      },
      welcomeSection: {
        enabled: true,
        bgColor: "#FEF3C7",
        textColor: "#92400E",
        fontSize: "1rem",
        alignment: "center",
        font: "'Noto Sans KR', sans-serif",
        text: "아기에게 축하와 사랑의 메시지를 남겨주세요!",
      },
      imageSection: {
        enabled: true,
        imageType: "default",
        defaultImage: "star",
        customImage: null,
      },
      inputSection: {
        enabled: true,
        bgColor: "#FFFFFF",
        textColor: "#1e293b",
        fontSize: "0.875rem",
        alignment: "left",
        font: "'Noto Sans KR', sans-serif",
        fields: [
          { id: "1", type: "short", title: "성함", placeholder: "성함을 입력해주세요.", dropdownOptions: [], required: true },
          { id: "2", type: "dropdown", title: "관계", placeholder: "관계를 선택해주세요.", dropdownOptions: ["가족", "친척", "친구", "직장 동료", "기타"], required: false },
          { id: "3", type: "long", title: "축하 메시지", placeholder: "축하 메시지를 남겨주세요.", dropdownOptions: [], required: false },
        ],
      },
      borderSettings: {
        enabled: true,
        borderColor: "#FCD34D",
        borderWidth: 2,
      },
    },
    qrSettings: {
      qrCode: {
        size: 200,
        color: "#D97706",
        horizontalPosition: 50,
        verticalPosition: 50,
        cornerRadius: 8,
        errorLevel: "M",
        borderEnabled: true,
        borderWidth: 3,
        borderColor: "#FCD34D",
        style: "dots",
        logoEnabled: false,
        logoImage: null,
        logoSize: 50,
      },
      bgImageEnabled: false,
      bgImage: null,
      bgColor: "#FFFBEB",
      mainText: {
        enabled: true,
        content: "돌잔치 방명록에 참여해주세요 🎉",
        fontSize: "1.25rem",
        color: "#D97706",
        font: "'Noto Sans KR', sans-serif",
        bold: true,
        horizontalPosition: 50,
        verticalPosition: 12,
      },
      welcomeText: {
        enabled: true,
        content: "QR 코드를 스캔하여 축하 메시지를 남겨주세요 🎈",
        fontSize: "0.875rem",
        color: "#92400E",
        font: "'Noto Sans KR', sans-serif",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 88,
      },
      borderEnabled: true,
      borderWidth: 3,
      borderColor: "#F59E0B",
    },
    qrDescription: "돌잔치 방명록에 참여해주세요 🎉",
  },

  // 6. 효도 잔치 템플릿
  {
    id: "filial",
    name: "효도 잔치 템플릿",
    description: "부모님의 장수를 축하하는 따뜻한 디자인",
    icon: "🎉",
    welcomeLogSettings: {
      loading: {
        text: "장수를 축하드립니다\n효도 잔치에 오신 것을 환영합니다",
        textPosition: "center",
        font: "'Nanum Myeongjo', serif",
        fontBold: false,
        textColor: "#DC2626",
        bgColor: "#FEF2F2",
        bgGradient: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#DC2626",
        emoticonType: "heart",
      },
      ending: {
        text: "감사합니다\n귀한 걸음 해주셔서 감사합니다",
        textPosition: "center",
        font: "'Nanum Myeongjo', serif",
        fontBold: false,
        textColor: "#DC2626",
        bgColor: "#FEF2F2",
        bgGradient: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
        bgImage: null,
        showEmoticon: true,
        emoticonColor: "#DC2626",
        emoticonType: "heart",
        showVisitorNumber: true,
      },
    },
    guestbookSettings: {
      sectionOrder: ["header", "welcome", "image", "input"],
      headerSection: {
        enabled: true,
        bgColor: "#FEF2F2",
        textColor: "#DC2626",
        fontSize: "1.25rem",
        alignment: "center",
        font: "'Nanum Myeongjo', serif",
        text: "축하 인사",
      },
      welcomeSection: {
        enabled: true,
        bgColor: "#FEE2E2",
        textColor: "#991B1B",
        fontSize: "1rem",
        alignment: "center",
        font: "'Nanum Myeongjo', serif",
        text: "건강과 장수를 기원하는 메시지를 남겨주세요.",
      },
      imageSection: {
        enabled: true,
        imageType: "default",
        defaultImage: "ribbon",
        customImage: null,
      },
      inputSection: {
        enabled: true,
        bgColor: "#FFFFFF",
        textColor: "#1e293b",
        fontSize: "0.875rem",
        alignment: "left",
        font: "'Nanum Myeongjo', serif",
        fields: [
          { id: "1", type: "short", title: "성함", placeholder: "성함을 입력해주세요.", dropdownOptions: [], required: true },
          { id: "2", type: "short", title: "관계", placeholder: "관계를 입력해주세요.", dropdownOptions: [], required: false },
          { id: "3", type: "long", title: "축하 인사", placeholder: "축하 인사를 남겨주세요.", dropdownOptions: [], required: false },
        ],
      },
      borderSettings: {
        enabled: true,
        borderColor: "#FECACA",
        borderWidth: 2,
      },
    },
    qrSettings: {
      qrCode: {
        size: 200,
        color: "#B91C1C",
        horizontalPosition: 50,
        verticalPosition: 50,
        cornerRadius: 8,
        errorLevel: "M",
        borderEnabled: true,
        borderWidth: 2,
        borderColor: "#FECACA",
        style: "rounded",
        logoEnabled: false,
        logoImage: null,
        logoSize: 50,
      },
      bgImageEnabled: false,
      bgImage: null,
      bgColor: "#FEF2F2",
      mainText: {
        enabled: true,
        content: "축하 방명록에 참여해주세요",
        fontSize: "1.25rem",
        color: "#DC2626",
        font: "'Nanum Myeongjo', serif",
        bold: true,
        horizontalPosition: 50,
        verticalPosition: 12,
      },
      welcomeText: {
        enabled: true,
        content: "QR 코드를 스캔하여 축하 인사를 남겨주세요",
        fontSize: "0.875rem",
        color: "#991B1B",
        font: "'Nanum Myeongjo', serif",
        bold: false,
        horizontalPosition: 50,
        verticalPosition: 88,
      },
      borderEnabled: true,
      borderWidth: 2,
      borderColor: "#DC2626",
    },
    qrDescription: "축하 방명록에 참여해주세요",
  },
];

/**
 * ID로 템플릿 설정 가져오기
 */
export const getTemplateConfigById = (id: string): TemplateConfig | undefined => {
  return templateConfigs.find(t => t.id === id);
};

/**
 * 템플릿 설정을 Context에 저장할 형태로 변환
 */
export const getTemplateSettingsForContext = (templateId: string) => {
  const template = getTemplateConfigById(templateId);
  if (!template) return null;

  return {
    welcomeLogSettings: template.welcomeLogSettings,
    guestbookSettings: template.guestbookSettings,
    qrSettings: template.qrSettings,
  };
};
