/**
 * VisitorPage.tsx
 * 
 * 방문자 전용 페이지 - 웰컴록에 방문자가 접속하여 방명록을 작성하는 페이지
 * 
 * 주요 기능:
 * - URL 파라미터로 웰컴록 ID를 받아 해당 웰컴록의 커스터마이징 적용
 * - 로딩 화면 → 방명록 입력 → 엔딩 화면 순서로 진행
 * - 개인정보 약관 동의 체크박스
 * - 입력 데이터 실시간 저장 (Firebase Realtime Database 또는 Firestore)
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 웰컴록 데이터 조회 (Firestore)
 *    - 컬렉션: welcomeLogs/{welcomeLogId}
 *    - 조회 데이터:
 *      {
 *        eventName: string,
 *        eventDates: Timestamp[],
 *        status: "진행중" | "진행 준비중" | "진행 완료",
 *        securityEnabled: boolean,
 *        password?: string,
 *        ownerId: string,
 *        customization: {
 *          loadingScreen: { text, textPosition, font, textColor, backgroundColor, backgroundImage, emoticon },
 *          endingScreen: { text, textPosition, font, textColor, backgroundColor, backgroundImage, emoticon, showVisitorNumber },
 *          guestbook: { sectionOrder, headerText, welcomeMessage, imageArea, inputFields, border, backgroundColor }
 *        }
 *      }
 * 
 * 2. 방문자 데이터 저장 (Firestore)
 *    - 컬렉션: welcomeLogs/{welcomeLogId}/visitors
 *    - 저장 데이터:
 *      {
 *        name: string,
 *        message: string,
 *        relationship?: string,
 *        customFields: { [fieldId: string]: string },
 *        visitTime: Timestamp (serverTimestamp()),
 *        privacyAgreed: boolean,
 *        isManuallyAdded: false
 *      }
 * 
 * 3. 실시간 반영을 위한 옵션 (택1)
 *    [옵션 A] Firestore 사용
 *    - addDoc()으로 저장하면 onSnapshot() 리스너가 있는 곳에서 실시간 반영
 *    
 *    [옵션 B] Realtime Database 사용
 *    - ref(rtdb, `welcomeLogs/${id}/visitors`)에 push()
 *    - 관리자 페이지에서 onValue() 리스너로 실시간 수신
 * 
 * 4. 비밀번호 보호 (보안 설정이 활성화된 경우)
 *    - 페이지 진입 시 비밀번호 입력 모달 표시
 *    - 입력된 비밀번호와 저장된 비밀번호 비교
 *    - 비밀번호 일치 시 방명록 작성 가능
 * 
 * 5. 방문자 번호 생성
 *    - Cloud Functions에서 트랜잭션으로 처리 권장
 *    - 또는 Firestore 트랜잭션으로 welcomeLogs/{id}.totalVisitors 증가 후 반환
 * ========================================
 */

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Loader2, 
  Sparkles, 
  Heart, 
  Star, 
  ThumbsUp, 
  Smile, 
  PartyPopper, 
  Gift,
  Eye,
  EyeOff,
  AlertCircle
} from "lucide-react";

/**
 * ================================
 * 타입 정의 (TypeScript Interfaces)
 * ================================
 * 
 * 방문자 페이지에서 사용하는 모든 데이터 구조를 정의
 * Firebase에서 가져오는 데이터 구조와 일치해야 함
 */

/** 입력 필드 타입 - 방명록에서 수집하는 각 필드 정보 */
interface InputField {
  id: string;                    // 필드 고유 ID
  type: "short" | "long" | "number" | "dropdown";  // 입력 타입
  title: string;                 // 필드 제목 (라벨)
  placeholder: string;           // 입력창 플레이스홀더
  dropdownOptions: string[];     // 드롭다운 옵션 (type이 dropdown일 때만 사용)
  required: boolean;             // 필수 입력 여부
}

/** 섹션 스타일 설정 - 상단문구, 환영메시지 등의 스타일 */
interface SectionSettings {
  enabled: boolean;              // 섹션 표시 여부
  bgColor: string;               // 배경색
  textColor: string;             // 글자색
  fontSize: string;              // 글자 크기
  alignment: string;             // 정렬 (left, center, right)
  font: string;                  // 폰트 종류
  text?: string;                 // 표시할 텍스트
}

/** 이미지 섹션 설정 */
interface ImageSectionSettings {
  enabled: boolean;              // 이미지 표시 여부
  imageType: "default" | "custom"; // 기본 이모지 or 커스텀 이미지
  defaultImage: string;          // 기본 이모지 ID
  customImage: string | null;    // 커스텀 이미지 URL
}

/** 입력 영역 설정 */
interface InputSectionSettings {
  enabled: boolean;
  bgColor: string;
  textColor: string;
  fontSize: string;
  alignment: string;
  font: string;
  fields: InputField[];          // 입력 필드 배열
}

/** 테두리 설정 */
interface BorderSettings {
  enabled: boolean;
  borderColor: string;
  borderWidth: number;
}

/** 웰컴록 커스터마이징 전체 설정 */
interface WelcomeLogCustomization {
  // 로딩 화면 설정
  loadingScreen: {
    text: string;
    textPosition: "top" | "center" | "bottom";
    font: string;
    fontBold: boolean;
    textColor: string;
    backgroundColor: string;
    backgroundGradient: string | null;
    backgroundImage: string | null;
    showEmoticon: boolean;
    emoticonColor: string;
    emoticonType: string;
  };
  // 엔딩 화면 설정
  endingScreen: {
    text: string;
    textPosition: "top" | "center" | "bottom";
    font: string;
    fontBold: boolean;
    textColor: string;
    backgroundColor: string;
    backgroundGradient: string | null;
    backgroundImage: string | null;
    showEmoticon: boolean;
    emoticonColor: string;
    emoticonType: string;
    showVisitorNumber: boolean;
  };
  // 방명록 페이지 설정
  guestbook: {
    sectionOrder: string[];
    headerSection: SectionSettings;
    welcomeSection: SectionSettings;
    imageSection: ImageSectionSettings;
    inputSection: InputSectionSettings;
    borderSettings: BorderSettings;
  };
}

/**
 * ================================
 * 상수 정의 (Constants)
 * ================================
 */

/** 이모티콘 아이콘 매핑 - 이모티콘 타입별 아이콘 컴포넌트 */
const EMOTICON_ICONS: { [key: string]: React.FC<{ className?: string }> } = {
  loader: Loader2,
  sparkles: Sparkles,
  heart: Heart,
  star: Star,
  thumbsUp: ThumbsUp,
  smile: Smile,
  party: PartyPopper,
  gift: Gift,
};

/** 기본 이미지(이모지) 매핑 */
const DEFAULT_IMAGES: { [key: string]: string } = {
  flower: "🌸",
  heart: "❤️",
  star: "⭐",
  ribbon: "🎀",
};

/**
 * ================================
 * Mock 데이터 (테스트용)
 * ================================
 * 
 * 🔥 Firebase 연동 시 이 부분을 Firestore에서 가져온 데이터로 교체
 * getDoc(doc(db, "welcomeLogs", welcomeLogId))
 */
const getMockWelcomeLogData = (id: string): WelcomeLogCustomization & { 
  eventName: string; 
  securityEnabled: boolean; 
  password: string | null;
  status: string;
} => {
  // 기본 mock 데이터 반환
  return {
    eventName: "결혼식 방명록",
    securityEnabled: false, // true로 변경하면 비밀번호 입력 모달 표시
    password: null,         // 비밀번호 설정된 경우: "1234" 등
    status: "진행중",
    loadingScreen: {
      text: "잠시만 기다려주세요...",
      textPosition: "center",
      font: "Pretendard",
      fontBold: false,
      textColor: "#1e293b",
      backgroundColor: "#ffffff",
      backgroundGradient: null,
      backgroundImage: null,
      showEmoticon: true,
      emoticonColor: "#1b7f8d",
      emoticonType: "loader",
    },
    endingScreen: {
      text: "방문해주셔서 감사합니다!",
      textPosition: "center",
      font: "Pretendard",
      fontBold: false,
      textColor: "#1e293b",
      backgroundColor: "#ffffff",
      backgroundGradient: null,
      backgroundImage: null,
      showEmoticon: true,
      emoticonColor: "#1b7f8d",
      emoticonType: "sparkles",
      showVisitorNumber: true,
    },
    guestbook: {
      sectionOrder: ["header", "welcome", "image", "input"],
      headerSection: {
        enabled: true,
        bgColor: "#ffffff",
        textColor: "#1e293b",
        fontSize: "1.25rem",
        alignment: "center",
        font: "Pretendard",
        text: "결혼식 방명록에 오신 것을 환영합니다!",
      },
      welcomeSection: {
        enabled: true,
        bgColor: "#f8fafc",
        textColor: "#475569",
        fontSize: "1rem",
        alignment: "center",
        font: "Pretendard",
        text: "소중한 방문 감사드립니다. 축하 메시지를 남겨주세요.",
      },
      imageSection: {
        enabled: true,
        imageType: "default",
        defaultImage: "heart",
        customImage: null,
      },
      inputSection: {
        enabled: true,
        bgColor: "#ffffff",
        textColor: "#1e293b",
        fontSize: "0.875rem",
        alignment: "left",
        font: "Pretendard",
        fields: [
          { id: "name", type: "short", title: "성함", placeholder: "이름을 입력해주세요", dropdownOptions: [], required: true },
          { id: "relationship", type: "dropdown", title: "관계", placeholder: "관계를 선택해주세요", dropdownOptions: ["친구", "가족", "직장동료", "지인", "기타"], required: true },
          { id: "message", type: "long", title: "축하 메시지", placeholder: "축하 메시지를 남겨주세요", dropdownOptions: [], required: true },
        ],
      },
      borderSettings: {
        enabled: true,
        borderColor: "#e2e8f0",
        borderWidth: 1,
      },
    },
  };
};

/**
 * ================================
 * 메인 컴포넌트
 * ================================
 */
const VisitorPage = () => {
  // URL에서 웰컴록 ID 추출 (/visitor/:id)
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  /**
   * ================================
   * 상태 관리 (State Management)
   * ================================
   */

  // 페이지 진행 상태: loading(로딩화면) → form(방명록작성) → ending(엔딩화면)
  const [currentStep, setCurrentStep] = useState<"loading" | "form" | "ending">("loading");
  
  // 웰컴록 커스터마이징 데이터 (Firebase에서 로드)
  const [welcomeLogData, setWelcomeLogData] = useState<ReturnType<typeof getMockWelcomeLogData> | null>(null);
  
  // 로딩 상태 (데이터 fetch 중)
  const [isLoading, setIsLoading] = useState(true);
  
  // 에러 상태 (웰컴록을 찾을 수 없는 경우 등)
  const [error, setError] = useState<string | null>(null);

  // 비밀번호 관련 상태 (보안 설정이 활성화된 경우)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // 폼 입력 데이터 (방문자가 입력하는 데이터)
  const [formData, setFormData] = useState<{ [key: string]: string }>({});
  
  // 개인정보 동의 체크 상태
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  
  // 제출 중 상태 (중복 제출 방지)
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 할당된 방문자 번호 (엔딩 화면에서 표시)
  const [visitorNumber, setVisitorNumber] = useState<number | null>(null);

  /**
   * ================================
   * 데이터 로드 (useEffect)
   * ================================
   * 
   * 🔥 Firebase 연동 시 이 부분에서 Firestore 데이터 조회
   * 
   * 예시 코드:
   * const docRef = doc(db, "welcomeLogs", id);
   * const docSnap = await getDoc(docRef);
   * if (docSnap.exists()) {
   *   setWelcomeLogData(docSnap.data());
   * } else {
   *   setError("웰컴록을 찾을 수 없습니다.");
   * }
   */
  useEffect(() => {
    const loadWelcomeLogData = async () => {
      setIsLoading(true);
      
      try {
        // 🔥 Firebase 연동 시 여기서 Firestore 조회
        // const docRef = doc(db, "welcomeLogs", id);
        // const docSnap = await getDoc(docRef);
        
        // Mock 데이터 로드 (1초 딜레이로 로딩 시뮬레이션)
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (!id) {
          setError("잘못된 접근입니다.");
          return;
        }

        const data = getMockWelcomeLogData(id);
        setWelcomeLogData(data);

        // 보안 설정이 활성화된 경우 비밀번호 모달 표시
        if (data.securityEnabled) {
          setIsPasswordModalOpen(true);
        } else {
          setIsAuthenticated(true);
        }

      } catch (err) {
        console.error("웰컴록 데이터 로드 실패:", err);
        setError("데이터를 불러오는 중 오류가 발생했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    loadWelcomeLogData();
  }, [id]);

  /**
   * 로딩 화면 타이머
   * - 데이터 로드 완료 + 인증 완료 후 2초간 로딩 화면 표시
   * - 2초 후 자동으로 방명록 폼으로 전환
   */
  useEffect(() => {
    if (!isLoading && welcomeLogData && isAuthenticated && currentStep === "loading") {
      const timer = setTimeout(() => {
        setCurrentStep("form");
      }, 2000); // 2초 후 폼으로 전환

      return () => clearTimeout(timer);
    }
  }, [isLoading, welcomeLogData, isAuthenticated, currentStep]);

  /**
   * ================================
   * 이벤트 핸들러 (Event Handlers)
   * ================================
   */

  /**
   * 비밀번호 확인 핸들러
   * 
   * 🔥 Firebase 연동 시:
   * - Cloud Functions에서 비밀번호 검증 API 호출
   * - 또는 Firestore Security Rules로 보호된 데이터 접근 시도
   */
  const handlePasswordSubmit = () => {
    if (!welcomeLogData?.password) return;

    if (passwordInput === welcomeLogData.password) {
      setIsPasswordModalOpen(false);
      setIsAuthenticated(true);
      setPasswordError("");
    } else {
      setPasswordError("비밀번호가 일치하지 않습니다.");
    }
  };

  /**
   * 폼 입력값 변경 핸들러
   * - 각 입력 필드의 ID를 키로 사용하여 값 저장
   */
  const handleInputChange = (fieldId: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  /**
   * 폼 제출 핸들러 (방명록 작성 완료)
   * 
   * 🔥 Firebase 연동 시 이 부분에서 Firestore에 데이터 저장
   * 
   * 예시 코드:
   * const visitorRef = collection(db, "welcomeLogs", id, "visitors");
   * const newDoc = await addDoc(visitorRef, {
   *   ...formData,
   *   visitTime: serverTimestamp(),
   *   privacyAgreed: true,
   *   isManuallyAdded: false
   * });
   * 
   * // 방문자 수 증가 (트랜잭션 권장)
   * const welcomeLogRef = doc(db, "welcomeLogs", id);
   * await runTransaction(db, async (transaction) => {
   *   const welcomeLogDoc = await transaction.get(welcomeLogRef);
   *   const newVisitorCount = (welcomeLogDoc.data()?.totalVisitors || 0) + 1;
   *   transaction.update(welcomeLogRef, { 
   *     totalVisitors: newVisitorCount,
   *     todayVisitors: increment(1) 
   *   });
   *   return newVisitorCount;
   * });
   */
  const handleSubmit = async () => {
    // 유효성 검사
    if (!privacyAgreed) {
      alert("개인정보 수집 및 이용에 동의해주세요.");
      return;
    }

    // 필수 필드 검사
    const requiredFields = welcomeLogData?.guestbook.inputSection.fields.filter(f => f.required) || [];
    for (const field of requiredFields) {
      if (!formData[field.id] || formData[field.id].trim() === "") {
        alert(`${field.title}을(를) 입력해주세요.`);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      // 🔥 Firebase 연동 시 여기서 Firestore에 저장
      // const visitorRef = collection(db, "welcomeLogs", id, "visitors");
      // await addDoc(visitorRef, {
      //   ...formData,
      //   visitTime: serverTimestamp(),
      //   privacyAgreed: true,
      //   isManuallyAdded: false
      // });

      // Mock 저장 (1초 딜레이)
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log("방문자 데이터 저장:", formData);
      
      // 방문자 번호 할당 (실제로는 서버에서 받아옴)
      setVisitorNumber(Math.floor(Math.random() * 100) + 1);
      
      // 엔딩 화면으로 전환
      setCurrentStep("ending");
      
    } catch (err) {
      console.error("데이터 저장 실패:", err);
      alert("저장 중 오류가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * ================================
   * 렌더링 헬퍼 함수
   * ================================
   */

  /** 텍스트 위치에 따른 스타일 반환 */
  const getPositionStyle = (position: "top" | "center" | "bottom") => {
    switch (position) {
      case "top":
        return { justifyContent: "flex-start", paddingTop: "3rem" };
      case "center":
        return { justifyContent: "center" };
      case "bottom":
        return { justifyContent: "flex-end", paddingBottom: "3rem" };
    }
  };

  /** 배경 스타일 반환 (이미지 > 그라데이션 > 단색 우선순위) */
  const getBackgroundStyle = (screen: "loading" | "ending") => {
    if (!welcomeLogData) return {};
    
    const screenData = screen === "loading" 
      ? welcomeLogData.loadingScreen 
      : welcomeLogData.endingScreen;

    if (screenData.backgroundImage) {
      return { 
        backgroundImage: `url(${screenData.backgroundImage})`, 
        backgroundSize: "cover", 
        backgroundPosition: "center" 
      };
    }
    if (screenData.backgroundGradient) {
      return { background: screenData.backgroundGradient };
    }
    return { backgroundColor: screenData.backgroundColor };
  };

  /** 이모티콘 아이콘 렌더링 */
  const renderEmoticon = (type: string, color: string, isAnimated: boolean = false) => {
    const IconComponent = EMOTICON_ICONS[type];
    if (!IconComponent) return null;
    
    return (
      <div style={{ color }}>
        <IconComponent 
          className={`w-12 h-12 ${isAnimated ? "animate-spin" : ""}`} 
        />
      </div>
    );
  };

  /**
   * ================================
   * 에러 화면 렌더링
   * ================================
   */
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <AlertCircle className="w-16 h-16 text-destructive mx-auto" />
          <h1 className="text-xl font-bold text-foreground">{error}</h1>
          <p className="text-muted-foreground">올바른 링크인지 확인해주세요.</p>
          <Button onClick={() => navigate("/")}>홈으로 돌아가기</Button>
        </div>
      </div>
    );
  }

  /**
   * ================================
   * 초기 로딩 화면 (데이터 fetch 중)
   * ================================
   */
  if (isLoading || !welcomeLogData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 text-primary mx-auto animate-spin" />
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  /**
   * ================================
   * 로딩 화면 렌더링 (커스터마이징 적용)
   * ================================
   * 
   * 사용자가 설정한 로딩 화면 커스터마이징이 적용됨
   * - 배경 색상/이미지/그라데이션
   * - 문구 및 위치
   * - 폰트 및 색상
   * - 이모티콘
   */
  if (currentStep === "loading" && isAuthenticated) {
    const { loadingScreen } = welcomeLogData;
    
    return (
      <div 
        className="min-h-screen flex flex-col items-center"
        style={{
          ...getBackgroundStyle("loading"),
          ...getPositionStyle(loadingScreen.textPosition),
        }}
      >
        <div className="text-center space-y-6 p-8">
          {/* 이모티콘 (로딩 애니메이션) */}
          {loadingScreen.showEmoticon && (
            <div className="flex justify-center">
              {renderEmoticon(
                loadingScreen.emoticonType, 
                loadingScreen.emoticonColor, 
                loadingScreen.emoticonType === "loader"
              )}
            </div>
          )}
          
          {/* 로딩 문구 */}
          <p
            style={{
              fontFamily: loadingScreen.font,
              fontWeight: loadingScreen.fontBold ? "bold" : "normal",
              color: loadingScreen.textColor,
              fontSize: "1.25rem",
              whiteSpace: "pre-line",
            }}
          >
            {loadingScreen.text}
          </p>
        </div>
      </div>
    );
  }

  /**
   * ================================
   * 엔딩 화면 렌더링 (커스터마이징 적용)
   * ================================
   * 
   * 방명록 작성 완료 후 표시되는 화면
   * - 감사 메시지
   * - 방문자 번호 (옵션)
   */
  if (currentStep === "ending") {
    const { endingScreen } = welcomeLogData;
    
    return (
      <div 
        className="min-h-screen flex flex-col items-center"
        style={{
          ...getBackgroundStyle("ending"),
          ...getPositionStyle(endingScreen.textPosition),
        }}
      >
        <div className="text-center space-y-6 p-8">
          {/* 이모티콘 */}
          {endingScreen.showEmoticon && (
            <div className="flex justify-center">
              {renderEmoticon(endingScreen.emoticonType, endingScreen.emoticonColor)}
            </div>
          )}
          
          {/* 엔딩 문구 */}
          <p
            style={{
              fontFamily: endingScreen.font,
              fontWeight: endingScreen.fontBold ? "bold" : "normal",
              color: endingScreen.textColor,
              fontSize: "1.5rem",
              whiteSpace: "pre-line",
            }}
          >
            {endingScreen.text}
          </p>

          {/* 방문자 번호 표시 (옵션) */}
          {endingScreen.showVisitorNumber && visitorNumber && (
            <div className="mt-4 px-6 py-3 rounded-full bg-primary/10">
              <span className="text-lg" style={{ color: endingScreen.textColor }}>
                당신은 <strong className="text-primary">{visitorNumber}</strong>번째 방문자입니다
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  /**
   * ================================
   * 방명록 폼 렌더링 (메인 화면)
   * ================================
   * 
   * 방문자가 정보를 입력하는 메인 폼
   * - 섹션 순서대로 렌더링
   * - 각 섹션의 커스터마이징 스타일 적용
   * - 개인정보 동의 체크박스 포함
   */
  const { guestbook } = welcomeLogData;

  /**
   * 섹션 렌더링 함수
   * - sectionOrder 배열 순서대로 각 섹션을 렌더링
   */
  const renderSection = (sectionId: string) => {
    switch (sectionId) {
      // 상단 문구 섹션
      case "header":
        if (!guestbook.headerSection.enabled) return null;
        return (
          <div
            key="header"
            className="p-4 rounded-lg"
            style={{
              backgroundColor: guestbook.headerSection.bgColor,
              textAlign: guestbook.headerSection.alignment as "left" | "center" | "right",
            }}
          >
            <p
              style={{
                fontFamily: guestbook.headerSection.font,
                fontSize: guestbook.headerSection.fontSize,
                color: guestbook.headerSection.textColor,
              }}
            >
              {guestbook.headerSection.text}
            </p>
          </div>
        );

      // 환영 메시지 섹션
      case "welcome":
        if (!guestbook.welcomeSection.enabled) return null;
        return (
          <div
            key="welcome"
            className="p-4 rounded-lg"
            style={{
              backgroundColor: guestbook.welcomeSection.bgColor,
              textAlign: guestbook.welcomeSection.alignment as "left" | "center" | "right",
            }}
          >
            <p
              style={{
                fontFamily: guestbook.welcomeSection.font,
                fontSize: guestbook.welcomeSection.fontSize,
                color: guestbook.welcomeSection.textColor,
              }}
            >
              {guestbook.welcomeSection.text}
            </p>
          </div>
        );

      // 이미지 섹션
      case "image":
        if (!guestbook.imageSection.enabled) return null;
        return (
          <div key="image" className="flex justify-center py-4">
            {guestbook.imageSection.imageType === "custom" && guestbook.imageSection.customImage ? (
              <img
                src={guestbook.imageSection.customImage}
                alt="Welcome"
                className="max-w-full h-auto max-h-48 rounded-lg"
              />
            ) : (
              <span className="text-6xl">
                {DEFAULT_IMAGES[guestbook.imageSection.defaultImage] || "🌸"}
              </span>
            )}
          </div>
        );

      // 입력 필드 섹션
      case "input":
        if (!guestbook.inputSection.enabled) return null;
        return (
          <div
            key="input"
            className="space-y-4 p-4 rounded-lg"
            style={{
              backgroundColor: guestbook.inputSection.bgColor,
            }}
          >
            {guestbook.inputSection.fields.map((field) => (
              <div key={field.id} className="space-y-2">
                {/* 필드 라벨 */}
                <Label
                  style={{
                    fontFamily: guestbook.inputSection.font,
                    fontSize: guestbook.inputSection.fontSize,
                    color: guestbook.inputSection.textColor,
                  }}
                >
                  {field.title}
                  {field.required && <span className="text-destructive ml-1">*</span>}
                </Label>

                {/* 필드 타입에 따른 입력 컴포넌트 렌더링 */}
                {field.type === "short" && (
                  <Input
                    placeholder={field.placeholder}
                    value={formData[field.id] || ""}
                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                    style={{ fontFamily: guestbook.inputSection.font }}
                  />
                )}

                {field.type === "long" && (
                  <Textarea
                    placeholder={field.placeholder}
                    value={formData[field.id] || ""}
                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                    rows={4}
                    style={{ fontFamily: guestbook.inputSection.font }}
                  />
                )}

                {field.type === "number" && (
                  <Input
                    type="number"
                    placeholder={field.placeholder}
                    value={formData[field.id] || ""}
                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                    style={{ fontFamily: guestbook.inputSection.font }}
                  />
                )}

                {field.type === "dropdown" && (
                  <Select
                    value={formData[field.id] || ""}
                    onValueChange={(value) => handleInputChange(field.id, value)}
                  >
                    <SelectTrigger style={{ fontFamily: guestbook.inputSection.font }}>
                      <SelectValue placeholder={field.placeholder} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.dropdownOptions.map((option, idx) => (
                        <SelectItem key={idx} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* 비밀번호 입력 모달 (보안 설정 활성화 시) */}
      <Dialog open={isPasswordModalOpen} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md [&>button]:hidden">
          <DialogHeader>
            <DialogTitle className="text-center">비밀번호 입력</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              이 방명록은 비밀번호로 보호되어 있습니다.
            </p>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="비밀번호를 입력하세요"
                value={passwordInput}
                onChange={(e) => {
                  setPasswordInput(e.target.value);
                  setPasswordError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handlePasswordSubmit()}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {passwordError && (
              <p className="text-sm text-destructive text-center">{passwordError}</p>
            )}
          </div>
          <DialogFooter>
            <Button onClick={handlePasswordSubmit} className="w-full">
              확인
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 메인 방명록 폼 */}
      <div className="min-h-screen bg-background">
        <div className="max-w-lg mx-auto px-4 py-8">
          {/* 컨테이너 (테두리 설정 적용) */}
          <div
            className="rounded-xl overflow-hidden"
            style={{
              border: guestbook.borderSettings.enabled
                ? `${guestbook.borderSettings.borderWidth}px solid ${guestbook.borderSettings.borderColor}`
                : "none",
            }}
          >
            {/* 섹션 순서대로 렌더링 */}
            <div className="space-y-0">
              {guestbook.sectionOrder.map((sectionId) => renderSection(sectionId))}
            </div>

            {/* 개인정보 동의 영역 */}
            <div className="p-4 bg-muted/30 border-t">
              <div className="space-y-3">
                {/* 개인정보 수집 안내 */}
                <div className="text-xs text-muted-foreground bg-background p-3 rounded-lg border">
                  <p className="font-medium mb-2">개인정보 수집 및 이용 동의</p>
                  <ul className="space-y-1 list-disc pl-4">
                    <li>수집 항목: 성함, 관계, 메시지 등 입력 정보</li>
                    <li>수집 목적: 방명록 서비스 제공 및 방문 기록 관리</li>
                    <li>보유 기간: 웰컴록 삭제 시까지</li>
                  </ul>
                </div>

                {/* 동의 체크박스 */}
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="privacy-agree"
                    checked={privacyAgreed}
                    onCheckedChange={(checked) => setPrivacyAgreed(checked === true)}
                  />
                  <Label
                    htmlFor="privacy-agree"
                    className="text-sm font-medium cursor-pointer"
                  >
                    개인정보 수집 및 이용에 동의합니다 <span className="text-destructive">*</span>
                  </Label>
                </div>
              </div>
            </div>

            {/* 제출 버튼 */}
            <div className="p-4 bg-background border-t">
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting || !privacyAgreed}
                className="w-full"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    저장 중...
                  </>
                ) : (
                  "방명록 작성 완료"
                )}
              </Button>
            </div>
          </div>

          {/* 푸터 (웰컴록 로고/링크) */}
          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              Powered by <span className="font-medium text-primary">WelcomeLog</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default VisitorPage;
