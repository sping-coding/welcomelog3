/**
 * templateConfigs.ts
 * 
 * 각 템플릿별 상세 설정 정의
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * Firebase 연동 시 이 데이터를 Firestore templates 컬렉션에서
 * 동적으로 로드할 수 있습니다.
 * ========================================
 */

export interface TemplateCustomization {
  backgroundColor: string;
  primaryColor: string;
  titleText: string;
  subTitleText: string;
  fontFamily: "serif" | "sans-serif";
  loadingImageUrl?: string;
  endingTitleText?: string;
  endingSubTitleText?: string;
}

export interface TemplateQRSettings {
  dotColor: string;
  backgroundColor: string;
  dotStyle: "square" | "dots" | "rounded" | "extra-rounded" | "classy" | "classy-rounded";
  cornerStyle: "square" | "dot" | "extra-rounded";
  cornerDotStyle: "square" | "dot";
  pageBackgroundColor?: string;
}

export interface TemplateGuestbookSettings {
  isEnabled: boolean;
  title: string;
  placeholder: string;
  buttonText?: string;
}

export interface SampleGuestbookEntry {
  name: string;
  message: string;
}

export interface TemplateConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  customization: TemplateCustomization;
  qrSettings: TemplateQRSettings;
  guestbookSettings: TemplateGuestbookSettings;
  sampleGuestbookEntries?: SampleGuestbookEntry[];
  qrDescription?: string;
}

export const templateConfigs: TemplateConfig[] = [
  // 1. 기본 템플릿
  {
    id: "default",
    name: "기본 템플릿",
    description: "모든 행사에 어울리는 깔끔한 기본 디자인",
    icon: "📋",
    customization: {
      backgroundColor: "#FFFFFF",
      primaryColor: "#6366F1",
      titleText: "환영합니다",
      subTitleText: "방문해주셔서 감사합니다",
      fontFamily: "sans-serif",
      endingTitleText: "감사합니다",
      endingSubTitleText: "좋은 하루 되세요",
    },
    qrSettings: {
      dotColor: "#4F46E5",
      backgroundColor: "#FFFFFF",
      dotStyle: "rounded",
      cornerStyle: "square",
      cornerDotStyle: "dot",
      pageBackgroundColor: "#F5F5F5",
    },
    guestbookSettings: {
      isEnabled: true,
      title: "방명록",
      placeholder: "방문 소감을 남겨주세요.",
      buttonText: "메시지 남기기",
    },
    sampleGuestbookEntries: [
      { name: "김철수", message: "좋은 행사였습니다. 감사합니다!" },
      { name: "이영희", message: "다음에 또 참석하고 싶어요." },
      { name: "박지민", message: "유익한 시간이었습니다." },
    ],
    qrDescription: "웰컴록에 입장해주세요",
  },

  // 2. 결혼식 템플릿
  {
    id: "wedding",
    name: "결혼식 템플릿",
    description: "아름다운 결혼식을 위한 로맨틱한 디자인",
    icon: "💒",
    customization: {
      backgroundColor: "#FDF2F8",
      primaryColor: "#BE185D",
      titleText: "저희 결혼합니다",
      subTitleText: "소중한 분들을 초대합니다",
      fontFamily: "serif",
      endingTitleText: "감사합니다",
      endingSubTitleText: "저희의 새 출발을 축복해주셔서 감사합니다",
    },
    qrSettings: {
      dotColor: "#DB2777",
      backgroundColor: "#FFFFFF",
      dotStyle: "dots",
      cornerStyle: "dot",
      cornerDotStyle: "dot",
      pageBackgroundColor: "#FDF2F8",
    },
    guestbookSettings: {
      isEnabled: true,
      title: "축하 메시지",
      placeholder: "신랑 신부에게 따뜻한 축하 메시지를 남겨주세요 💕",
      buttonText: "축하 전하기",
    },
    sampleGuestbookEntries: [
      { name: "김민수", message: "결혼 축하해요! 행복하게 살아~ 💕" },
      { name: "이수진", message: "너무 예쁜 신부, 멋진 신랑! 축하합니다!" },
      { name: "박준형", message: "두 분의 앞날에 행복만 가득하길 바랍니다." },
    ],
    qrDescription: "결혼식 방명록에 참여해주세요",
  },

  // 3. 장례식 템플릿
  {
    id: "funeral",
    name: "장례식 템플릿",
    description: "엄숙하고 정중한 추모를 위한 디자인",
    icon: "🕯️",
    customization: {
      backgroundColor: "#1F2937",
      primaryColor: "#D1D5DB",
      titleText: "삼가 조의를 표합니다",
      subTitleText: "고인의 명복을 빕니다",
      fontFamily: "serif",
      endingTitleText: "감사합니다",
      endingSubTitleText: "조문해주셔서 감사합니다",
    },
    qrSettings: {
      dotColor: "#374151",
      backgroundColor: "#FFFFFF",
      dotStyle: "square",
      cornerStyle: "square",
      cornerDotStyle: "square",
      pageBackgroundColor: "#111827",
    },
    guestbookSettings: {
      isEnabled: true,
      title: "조문록",
      placeholder: "고인에 대한 추모의 글을 남겨주세요.",
      buttonText: "조문 남기기",
    },
    sampleGuestbookEntries: [
      { name: "김영수", message: "삼가 고인의 명복을 빕니다." },
      { name: "이정희", message: "좋은 곳에서 편히 쉬시길 바랍니다." },
      { name: "박상철", message: "유가족분들께 깊은 위로를 전합니다." },
    ],
    qrDescription: "조문록을 작성해주세요",
  },

  // 4. 기업 세미나 템플릿
  {
    id: "seminar",
    name: "기업 세미나 템플릿",
    description: "전문적인 비즈니스 행사를 위한 디자인",
    icon: "🏢",
    customization: {
      backgroundColor: "#0F172A",
      primaryColor: "#38BDF8",
      titleText: "환영합니다",
      subTitleText: "세미나에 참석해주셔서 감사합니다",
      fontFamily: "sans-serif",
      endingTitleText: "감사합니다",
      endingSubTitleText: "참석해주셔서 감사합니다. 좋은 인사이트 얻어가세요!",
    },
    qrSettings: {
      dotColor: "#0284C7",
      backgroundColor: "#FFFFFF",
      dotStyle: "classy",
      cornerStyle: "square",
      cornerDotStyle: "square",
      pageBackgroundColor: "#1E293B",
    },
    guestbookSettings: {
      isEnabled: true,
      title: "참석자 의견",
      placeholder: "세미나에 대한 의견이나 질문을 남겨주세요.",
      buttonText: "의견 등록",
    },
    sampleGuestbookEntries: [
      { name: "김대표", message: "유익한 세미나였습니다. 다음에도 참석하겠습니다." },
      { name: "이팀장", message: "실무에 도움이 되는 내용이었습니다." },
      { name: "박사원", message: "좋은 네트워킹 기회였습니다. 감사합니다!" },
    ],
    qrDescription: "세미나 참석을 등록해주세요",
  },

  // 5. 돌잔치 템플릿
  {
    id: "birthday",
    name: "돌잔치 템플릿",
    description: "아기의 첫 생일을 축하하는 귀여운 디자인",
    icon: "🎂",
    customization: {
      backgroundColor: "#FFFBEB",
      primaryColor: "#F59E0B",
      titleText: "첫 번째 생일을 축하해요!",
      subTitleText: "우리 아기의 돌잔치에 오신 것을 환영합니다",
      fontFamily: "sans-serif",
      endingTitleText: "감사합니다 🎉",
      endingSubTitleText: "축하해주셔서 감사합니다!",
    },
    qrSettings: {
      dotColor: "#D97706",
      backgroundColor: "#FFFBEB",
      dotStyle: "dots",
      cornerStyle: "dot",
      cornerDotStyle: "dot",
      pageBackgroundColor: "#FEF3C7",
    },
    guestbookSettings: {
      isEnabled: true,
      title: "축하 메시지 🎈",
      placeholder: "아기에게 축하와 사랑의 메시지를 남겨주세요!",
      buttonText: "축하 보내기",
    },
    sampleGuestbookEntries: [
      { name: "이모", message: "우리 조카 첫돌 축하해~ 사랑해! 🎂" },
      { name: "삼촌", message: "건강하고 예쁘게 자라렴! 🎈" },
      { name: "할머니", message: "우리 손주 사랑해~ 오래오래 건강하자!" },
    ],
    qrDescription: "돌잔치 방명록에 참여해주세요 🎉",
  },

  // 6. 효도 잔치 템플릿
  {
    id: "filial",
    name: "효도 잔치 템플릿",
    description: "부모님의 장수를 축하하는 따뜻한 디자인",
    icon: "🎉",
    customization: {
      backgroundColor: "#FEF2F2",
      primaryColor: "#DC2626",
      titleText: "장수를 축하드립니다",
      subTitleText: "효도 잔치에 오신 것을 환영합니다",
      fontFamily: "serif",
      endingTitleText: "감사합니다",
      endingSubTitleText: "귀한 걸음 해주셔서 감사합니다",
    },
    qrSettings: {
      dotColor: "#B91C1C",
      backgroundColor: "#FFFBEB",
      dotStyle: "rounded",
      cornerStyle: "extra-rounded",
      cornerDotStyle: "dot",
      pageBackgroundColor: "#FEF2F2",
    },
    guestbookSettings: {
      isEnabled: true,
      title: "축하 인사",
      placeholder: "건강과 장수를 기원하는 메시지를 남겨주세요.",
      buttonText: "축하 인사 남기기",
    },
    sampleGuestbookEntries: [
      { name: "큰아들", message: "아버지, 어머니 항상 건강하세요. 사랑합니다." },
      { name: "손녀", message: "할머니 할아버지 오래오래 건강하세요! ❤️" },
      { name: "친척", message: "두 분의 건강과 행복을 기원합니다." },
    ],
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
    customization: template.customization,
    qrSettings: template.qrSettings,
    guestbookSettings: template.guestbookSettings,
  };
};
