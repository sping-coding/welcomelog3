/**
 * CustomizeGuestbookPage.tsx
 * 
 * 방명록 페이지 커스터마이즈 (웰컴록 생성 3-2단계)
 * - 영역 순서 변경 (상단 문구, 환영 메시지, 이미지, 입력 영역)
 * - 각 영역별 스타일 설정 (색상, 폰트, 크기, 정렬)
 * - 입력 필드 추가/삭제 (단문, 장문, 숫자, 드롭다운)
 * - 전체 테두리 설정
 * - 실시간 미리보기
 * - 무료 플랜 제한 기능 표시
 * - 체험 모드 지원
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 방명록 커스터마이징 데이터 저장 (Firestore)
 *    - 임시 저장: users/{uid}/draftWelcomeLogs/{draftId}/guestbookCustomization
 *    - 또는 Context/State로 다음 단계에 전달
 *    {
 *      sectionOrder: string[],          // 영역 순서
 *      headerText: { text, font, color, size, align },
 *      welcomeMessage: { text, font, color, size, align },
 *      imageArea: { imageUrl, size, align },
 *      inputFields: [
 *        { id, type, label, required, options? }
 *      ],
 *      border: { enabled, color, width, radius },
 *      backgroundColor: string
 *    }
 * 
 * 2. 이미지 업로드 (Firebase Storage)
 *    - ref(storage, `drafts/${draftId}/guestbook/${fileName}`)
 *    - uploadBytes() 후 getDownloadURL()
 * 
 * 3. 입력 필드 설정
 *    - 커스텀 필드는 welcomeLogs 문서에 저장
 *    - 방문자 데이터 수집 시 해당 필드 구조 사용
 * 
 * 4. 체험 모드
 *    - 임시 저장 없이 세션 스토리지 사용
 *    - 체험 종료 시 데이터 삭제
 * ========================================
 */

import { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AuthHeader from "@/components/AuthHeader";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { 
  ChevronUp, 
  ChevronDown, 
  RotateCcw, 
  Save, 
  ArrowLeft, 
  Image as ImageIcon,
  Trash2,
  Plus,
  GripVertical,
  Lock
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const FONT_OPTIONS = [
  { value: "Pretendard", label: "프리텐다드" },
  { value: "'Noto Sans KR', sans-serif", label: "노토 산스" },
  { value: "'Nanum Gothic', sans-serif", label: "나눔고딕" },
  { value: "'Nanum Myeongjo', serif", label: "나눔명조" },
  { value: "'Gothic A1', sans-serif", label: "Gothic A1" },
  { value: "'Spoqa Han Sans Neo', sans-serif", label: "스포카 한 산스" },
];

const COLOR_THEMES = [
  { id: "white", label: "화이트", bgColor: "#ffffff", textColor: "#1e293b" },
  { id: "light", label: "라이트", bgColor: "#f8fafc", textColor: "#475569" },
  { id: "blue", label: "블루", bgColor: "#dbeafe", textColor: "#1e40af" },
  { id: "green", label: "그린", bgColor: "#dcfce7", textColor: "#166534" },
  { id: "yellow", label: "옐로우", bgColor: "#fef9c3", textColor: "#854d0e" },
  { id: "pink", label: "핑크", bgColor: "#fce7f3", textColor: "#9d174d" },
];

const FONT_SIZES = [
  { id: "xs", label: "작게", value: "0.75rem" },
  { id: "sm", label: "보통", value: "0.875rem" },
  { id: "md", label: "크게", value: "1rem" },
  { id: "lg", label: "더 크게", value: "1.125rem" },
  { id: "xl", label: "매우 크게", value: "1.25rem" },
];

const ALIGNMENTS = [
  { id: "left", label: "왼쪽", icon: "≡" },
  { id: "center", label: "가운데", icon: "≡" },
  { id: "right", label: "오른쪽", icon: "≡" },
];

const DEFAULT_IMAGES = [
  { id: "flower", label: "꽃", icon: "🌸" },
  { id: "heart", label: "하트", icon: "❤️" },
  { id: "star", label: "별", icon: "⭐" },
  { id: "ribbon", label: "리본", icon: "🎀" },
];

const INPUT_TYPES = [
  { value: "short", label: "단문 텍스트" },
  { value: "long", label: "장문 텍스트" },
  { value: "number", label: "숫자" },
  { value: "dropdown", label: "드롭다운" },
];

interface SectionSettings {
  enabled: boolean;
  bgColor: string;
  textColor: string;
  fontSize: string;
  alignment: string;
  font: string;
  text?: string;
}

interface ImageSectionSettings {
  enabled: boolean;
  imageType: "default" | "custom";
  defaultImage: string;
  customImage: string | null;
}

interface InputField {
  id: string;
  type: string;
  title: string;
  placeholder: string;
  dropdownOptions: string[];
  required: boolean;
}

interface InputSectionSettings {
  enabled: boolean;
  bgColor: string;
  textColor: string;
  fontSize: string;
  alignment: string;
  font: string;
  fields: InputField[];
}

interface BorderSettings {
  enabled: boolean;
  borderColor: string;
  borderWidth: number;
}

const CustomizeGuestbookPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";
  const isTrialMode = searchParams.get("trial") === "true";
  const customImageRef = useRef<HTMLInputElement>(null);
  const [showPlanAlert, setShowPlanAlert] = useState(false);

  const isFreePlan = plan === "free";

  const handleFreePlanClick = () => {
    setShowPlanAlert(true);
  };

  // 영역 순서
  const [sectionOrder, setSectionOrder] = useState<string[]>([
    "header",
    "welcome",
    "image",
    "input"
  ]);

  // 상단 문구 영역
  const [headerSection, setHeaderSection] = useState<SectionSettings>({
    enabled: true,
    bgColor: "#ffffff",
    textColor: "#1e293b",
    fontSize: "1.25rem",
    alignment: "center",
    font: "Pretendard",
    text: "나의 방명록에 오신 것을 환영합니다!",
  });

  // 환영 메시지 영역
  const [welcomeSection, setWelcomeSection] = useState<SectionSettings>({
    enabled: true,
    bgColor: "#f8fafc",
    textColor: "#475569",
    fontSize: "1rem",
    alignment: "center",
    font: "Pretendard",
    text: "소중한 방문 감사드립니다. 자유롭게 메시지를 남겨주세요.",
  });

  // 이미지 영역
  const [imageSection, setImageSection] = useState<ImageSectionSettings>({
    enabled: true,
    imageType: "default",
    defaultImage: "flower",
    customImage: null,
  });

  // 입력 영역
  const [inputSection, setInputSection] = useState<InputSectionSettings>({
    enabled: true,
    bgColor: "#ffffff",
    textColor: "#1e293b",
    fontSize: "0.875rem",
    alignment: "left",
    font: "Pretendard",
    fields: [
      { id: "1", type: "short", title: "제목을 입력해주세요.", placeholder: "부가 설명을 입력해주세요.", dropdownOptions: [], required: false },
    ],
  });

  // 전체 테두리 커스텀
  const [borderSettings, setBorderSettings] = useState<BorderSettings>({
    enabled: true,
    borderColor: "#e2e8f0",
    borderWidth: 1,
  });

  const steps = [
    { id: 1, label: "플랜 선택", completed: true },
    { id: 2, label: "행사 정보 입력", completed: true },
    { id: 3, label: "웰컴록 커스텀", completed: false, active: true },
    { id: 4, label: "결제", completed: false },
    { id: 5, label: "생성 완료", completed: false },
  ];

  const subSteps = [
    { id: 1, label: "로딩 및 엔딩 화면", active: false },
    { id: 2, label: "방명록 페이지", active: true },
    { id: 3, label: "QR 코드 및 배경", active: false },
  ];

  const moveSection = (sectionId: string, direction: "up" | "down") => {
    const currentIndex = sectionOrder.indexOf(sectionId);
    if (direction === "up" && currentIndex > 0) {
      const newOrder = [...sectionOrder];
      [newOrder[currentIndex - 1], newOrder[currentIndex]] = [newOrder[currentIndex], newOrder[currentIndex - 1]];
      setSectionOrder(newOrder);
    } else if (direction === "down" && currentIndex < sectionOrder.length - 1) {
      const newOrder = [...sectionOrder];
      [newOrder[currentIndex], newOrder[currentIndex + 1]] = [newOrder[currentIndex + 1], newOrder[currentIndex]];
      setSectionOrder(newOrder);
    }
  };

  const handleGoBack = () => {
    const trialParam = isTrialMode ? "&trial=true" : "";
    navigate(`/customize-welcomelog?plan=${plan}${trialParam}`);
  };

  const handleReset = () => {
    setHeaderSection({
      enabled: true,
      bgColor: "#ffffff",
      textColor: "#1e293b",
      fontSize: "1.25rem",
      alignment: "center",
      font: "Pretendard",
      text: "나의 방명록에 오신 것을 환영합니다!",
    });
    setWelcomeSection({
      enabled: true,
      bgColor: "#f8fafc",
      textColor: "#475569",
      fontSize: "1rem",
      alignment: "center",
      font: "Pretendard",
      text: "소중한 방문 감사드립니다. 자유롭게 메시지를 남겨주세요.",
    });
    setImageSection({
      enabled: true,
      imageType: "default",
      defaultImage: "flower",
      customImage: null,
    });
    setInputSection({
      enabled: true,
      bgColor: "#ffffff",
      textColor: "#1e293b",
      fontSize: "0.875rem",
      alignment: "left",
      font: "Pretendard",
      fields: [
        { id: "1", type: "short", title: "제목을 입력해주세요.", placeholder: "부가 설명을 입력해주세요.", dropdownOptions: [], required: false },
      ],
    });
    setBorderSettings({
      enabled: true,
      borderColor: "#e2e8f0",
      borderWidth: 1,
    });
    setSectionOrder(["header", "welcome", "image", "input"]);
  };

  const handleSave = () => {
    // 다음 단계로 이동 (QR 코드 및 배경 커스텀)
    const trialParam = isTrialMode ? "&trial=true" : "";
    navigate(`/customize-qr?plan=${plan}${trialParam}`);
  };

  const handleCustomImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSection(prev => ({
          ...prev,
          customImage: reader.result as string,
          imageType: "custom"
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const addInputField = () => {
    // 무료 플랜은 최대 1개만 허용
    const maxFields = isFreePlan ? 1 : 4;
    if (inputSection.fields.length >= maxFields) {
      if (isFreePlan) {
        handleFreePlanClick();
      }
      return;
    }
    const newField: InputField = {
      id: String(Date.now()),
      type: "short",
      title: "제목을 입력해주세요.",
      placeholder: "부가 설명을 입력해주세요.",
      dropdownOptions: [],
      required: false,
    };
    setInputSection(prev => ({
      ...prev,
      fields: [...prev.fields, newField]
    }));
  };

  const removeInputField = (fieldId: string) => {
    setInputSection(prev => ({
      ...prev,
      fields: prev.fields.filter(f => f.id !== fieldId)
    }));
  };

  const updateInputField = (fieldId: string, updates: Partial<InputField>) => {
    setInputSection(prev => ({
      ...prev,
      fields: prev.fields.map(f => f.id === fieldId ? { ...f, ...updates } : f)
    }));
  };

  const addDropdownOption = (fieldId: string) => {
    const field = inputSection.fields.find(f => f.id === fieldId);
    if (field && field.dropdownOptions.length >= 10) return;
    updateInputField(fieldId, {
      dropdownOptions: [...(field?.dropdownOptions || []), ""]
    });
  };

  const updateDropdownOption = (fieldId: string, optionIndex: number, value: string) => {
    const field = inputSection.fields.find(f => f.id === fieldId);
    if (!field) return;
    const newOptions = [...field.dropdownOptions];
    newOptions[optionIndex] = value;
    updateInputField(fieldId, { dropdownOptions: newOptions });
  };

  const removeDropdownOption = (fieldId: string, optionIndex: number) => {
    const field = inputSection.fields.find(f => f.id === fieldId);
    if (!field) return;
    const newOptions = field.dropdownOptions.filter((_, i) => i !== optionIndex);
    updateInputField(fieldId, { dropdownOptions: newOptions });
  };

  const applyColorTheme = (
    setter: React.Dispatch<React.SetStateAction<SectionSettings>> | React.Dispatch<React.SetStateAction<InputSectionSettings>>,
    theme: typeof COLOR_THEMES[0]
  ) => {
    setter(prev => ({
      ...prev,
      bgColor: theme.bgColor,
      textColor: theme.textColor
    }));
  };

  // 스타일 컨트롤 컴포넌트 (상단 문구, 환영 메시지, 입력 영역 공통)
  const renderStyleControls = (
    section: SectionSettings | InputSectionSettings,
    setter: React.Dispatch<React.SetStateAction<SectionSettings>> | React.Dispatch<React.SetStateAction<InputSectionSettings>>,
    showText?: boolean
  ) => (
    <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
      {/* 텍스트 입력 (상단 문구, 환영 메시지 영역용) */}
      {showText && 'text' in section && (
        <div className="space-y-2">
          <Label className="text-sm flex items-center gap-1">
            <span className="text-primary">✎</span> 문구 입력
          </Label>
          <textarea
            value={(section as SectionSettings).text || ""}
            onChange={(e) => setter(prev => ({ ...prev, text: e.target.value }))}
            placeholder="문구를 입력하세요..."
            className="w-full min-h-[80px] p-3 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />
        </div>
      )}

      {/* 색상 테마 */}
      <div className="space-y-2">
        <Label className="text-sm flex items-center gap-1">
          <span className="text-primary">⚙</span> 색상 테마
        </Label>
        <div className="grid grid-cols-3 gap-2">
          {COLOR_THEMES.map((theme) => (
            <Button
              key={theme.id}
              type="button"
              variant="outline"
              size="sm"
              className="text-xs"
              style={{ 
                backgroundColor: theme.bgColor, 
                color: theme.textColor,
                borderColor: section.bgColor === theme.bgColor ? "#1b7f8d" : "#e2e8f0"
              }}
              onClick={() => applyColorTheme(setter, theme)}
            >
              {theme.label}
            </Button>
          ))}
        </div>
      </div>

      {/* 배경색 / 글자색 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <Label className="text-xs">배경색</Label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={section.bgColor}
              onChange={(e) => setter(prev => ({ ...prev, bgColor: e.target.value }))}
              className="w-8 h-8 rounded border cursor-pointer"
            />
            <Input
              value={section.bgColor}
              onChange={(e) => setter(prev => ({ ...prev, bgColor: e.target.value }))}
              className="flex-1 text-xs h-8"
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">글자색</Label>
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={section.textColor}
              onChange={(e) => setter(prev => ({ ...prev, textColor: e.target.value }))}
              className="w-8 h-8 rounded border cursor-pointer"
            />
            <Input
              value={section.textColor}
              onChange={(e) => setter(prev => ({ ...prev, textColor: e.target.value }))}
              className="flex-1 text-xs h-8"
            />
          </div>
        </div>
      </div>

      {/* 글꼴 선택 */}
      <div className="space-y-2">
        <Label className="text-xs">글꼴</Label>
        <div className="grid grid-cols-2 gap-2">
          {FONT_OPTIONS.map((font) => {
            const isLocked = isFreePlan && font.value !== "Pretendard";
            return (
              <Button
                key={font.value}
                type="button"
                variant={section.font === font.value ? "default" : "outline"}
                size="sm"
                className={`text-xs justify-start ${isLocked ? "opacity-50" : ""}`}
                style={{ fontFamily: font.value }}
                onClick={() => isLocked ? handleFreePlanClick() : setter(prev => ({ ...prev, font: font.value }))}
              >
                {font.label}
                {isLocked && <Lock className="w-3 h-3 ml-auto" />}
              </Button>
            );
          })}
        </div>
      </div>

      {/* 글자 크기 */}
      <div className="space-y-2">
        <Label className="text-xs flex items-center gap-1">
          <span>T</span> 글자 크기
        </Label>
        <div className="flex gap-1">
          {FONT_SIZES.map((size) => (
            <Button
              key={size.id}
              type="button"
              variant={section.fontSize === size.value ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => setter(prev => ({ ...prev, fontSize: size.value }))}
            >
              {size.label}
            </Button>
          ))}
        </div>
      </div>

      {/* 정렬 */}
      <div className="space-y-2">
        <Label className="text-xs">정렬</Label>
        <div className="flex gap-2">
          {ALIGNMENTS.map((align) => (
            <Button
              key={align.id}
              type="button"
              variant={section.alignment === align.id ? "default" : "outline"}
              size="sm"
              className="flex-1 text-xs"
              onClick={() => setter(prev => ({ ...prev, alignment: align.id }))}
            >
              {align.icon} {align.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );

  // 영역 헤더 (이동 버튼, 토글, 스타일 버튼)
  const renderSectionHeader = (
    sectionId: string,
    label: string,
    enabled: boolean,
    onToggle: (enabled: boolean) => void
  ) => {
    const canMoveUp = sectionOrder.indexOf(sectionId) > 0;
    const canMoveDown = sectionOrder.indexOf(sectionId) < sectionOrder.length - 1;

    return (
      <div className="flex items-center justify-between w-full pr-2">
        <div className="flex items-center gap-2">
          <div className="flex flex-col">
            <button
              type="button"
              className={`p-0.5 ${canMoveUp ? 'text-muted-foreground hover:text-foreground' : 'text-muted-foreground/30'}`}
              onClick={(e) => {
                e.stopPropagation();
                if (canMoveUp) moveSection(sectionId, "up");
              }}
              disabled={!canMoveUp}
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              className={`p-0.5 ${canMoveDown ? 'text-muted-foreground hover:text-foreground' : 'text-muted-foreground/30'}`}
              onClick={(e) => {
                e.stopPropagation();
                if (canMoveDown) moveSection(sectionId, "down");
              }}
              disabled={!canMoveDown}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
          <span className="font-medium">{label}</span>
        </div>
        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <Switch
            checked={enabled}
            onCheckedChange={onToggle}
          />
        </div>
      </div>
    );
  };

  // 섹션별 아코디언 아이템 렌더링
  const renderSectionAccordion = (sectionId: string) => {
    switch (sectionId) {
      case "header":
        return (
          <AccordionItem value="header" key="header" className="border rounded-lg mb-2 px-4">
            <AccordionTrigger className="hover:no-underline py-3">
              {renderSectionHeader(
                "header",
                "상단 문구 영역",
                headerSection.enabled,
                (enabled) => setHeaderSection(prev => ({ ...prev, enabled }))
              )}
            </AccordionTrigger>
            <AccordionContent>
              {renderStyleControls(headerSection, setHeaderSection as any, true)}
            </AccordionContent>
          </AccordionItem>
        );
      case "welcome":
        return (
          <AccordionItem value="welcome" key="welcome" className="border rounded-lg mb-2 px-4">
            <AccordionTrigger className="hover:no-underline py-3">
              {renderSectionHeader(
                "welcome",
                "환영 메시지 영역",
                welcomeSection.enabled,
                (enabled) => setWelcomeSection(prev => ({ ...prev, enabled }))
              )}
            </AccordionTrigger>
            <AccordionContent>
              {renderStyleControls(welcomeSection, setWelcomeSection as any, true)}
            </AccordionContent>
          </AccordionItem>
        );
      case "image":
        return (
          <AccordionItem value="image" key="image" className="border rounded-lg mb-2 px-4">
            <AccordionTrigger className="hover:no-underline py-3">
              {renderSectionHeader(
                "image",
                "이미지 영역",
                imageSection.enabled,
                (enabled) => setImageSection(prev => ({ ...prev, enabled }))
              )}
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
                {/* 이미지 선택 방식 */}
                <div className="space-y-2">
                  <Label className="text-sm">이미지 선택 방식</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={imageSection.imageType === "default" ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => setImageSection(prev => ({ ...prev, imageType: "default" }))}
                    >
                      <ImageIcon className="w-4 h-4 mr-1" />
                      기본 이미지
                    </Button>
                    <Button
                      type="button"
                      variant={imageSection.imageType === "custom" ? "default" : "outline"}
                      size="sm"
                      className="flex-1"
                      onClick={() => customImageRef.current?.click()}
                    >
                      직접 선택
                    </Button>
                  </div>
                </div>

                {/* 기본 이미지 선택 */}
                {imageSection.imageType === "default" && (
                  <div className="space-y-2">
                    <Label className="text-xs">기본 이미지 선택</Label>
                    <div className="grid grid-cols-4 gap-2">
                      {DEFAULT_IMAGES.map((img) => (
                        <button
                          key={img.id}
                          type="button"
                          className={`aspect-square rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all ${
                            imageSection.defaultImage === img.id
                              ? "border-primary bg-primary/10"
                              : "border-muted hover:border-primary/50"
                          }`}
                          onClick={() => setImageSection(prev => ({ ...prev, defaultImage: img.id }))}
                        >
                          <span className="text-2xl">{img.icon}</span>
                          <span className="text-xs text-muted-foreground">{img.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 커스텀 이미지 미리보기 */}
                {imageSection.imageType === "custom" && imageSection.customImage && (
                  <div className="space-y-2">
                    <Label className="text-xs">업로드된 이미지</Label>
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border">
                      <img 
                        src={imageSection.customImage} 
                        alt="Custom" 
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full"
                        onClick={() => setImageSection(prev => ({ 
                          ...prev, 
                          customImage: null, 
                          imageType: "default" 
                        }))}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                <input
                  type="file"
                  ref={customImageRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleCustomImageUpload}
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      case "input":
        return (
          <AccordionItem value="input" key="input" className="border rounded-lg mb-2 px-4">
            <AccordionTrigger className="hover:no-underline py-3">
              {renderSectionHeader(
                "input",
                "입력 영역",
                inputSection.enabled,
                (enabled) => setInputSection(prev => ({ ...prev, enabled }))
              )}
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {renderStyleControls(inputSection, setInputSection as any)}
                
                {/* 입력 필드 설정 */}
                <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">입력 필드 설정</Label>
                    <span className="text-xs text-muted-foreground">
                      {inputSection.fields.length}/{isFreePlan ? 1 : 4}
                      {isFreePlan && <Lock className="w-3 h-3 inline ml-1" />}
                    </span>
                  </div>

                  {inputSection.fields.map((field, index) => (
                    <div key={field.id} className="p-3 border rounded-lg bg-background space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <GripVertical className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm font-medium">필드 {index + 1}</span>
                        </div>
                        {inputSection.fields.length > 1 && (
                          <button
                            type="button"
                            className="p-1 text-destructive hover:bg-destructive/10 rounded"
                            onClick={() => removeInputField(field.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">유형</Label>
                          <Select
                            value={field.type}
                            onValueChange={(value) => updateInputField(field.id, { type: value })}
                          >
                            <SelectTrigger className="h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {INPUT_TYPES.map((type) => (
                                <SelectItem key={type.value} value={type.value} className="text-xs">
                                  {type.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">제목</Label>
                          <Input
                            value={field.title}
                            onChange={(e) => updateInputField(field.id, { title: e.target.value })}
                            placeholder="제목을 입력해주세요."
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Placeholder</Label>
                        <Input
                          value={field.placeholder}
                          onChange={(e) => updateInputField(field.id, { placeholder: e.target.value })}
                          placeholder="부가 설명을 입력해주세요."
                          className="h-8 text-xs"
                        />
                      </div>

                      {/* 필수 입력 여부 */}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <Label className="text-xs">필수 입력</Label>
                        <Switch
                          checked={field.required}
                          onCheckedChange={(checked) => updateInputField(field.id, { required: checked })}
                        />
                      </div>

                      {/* 드롭다운 옵션 */}
                      {field.type === "dropdown" && (
                        <div className="space-y-2 pt-2 border-t">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs">선택지</Label>
                            <span className="text-xs text-muted-foreground">{field.dropdownOptions.length}/10</span>
                          </div>
                          {field.dropdownOptions.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex gap-2 items-center">
                              <Input
                                value={option}
                                onChange={(e) => updateDropdownOption(field.id, optionIndex, e.target.value)}
                                placeholder={`옵션 ${optionIndex + 1}`}
                                className="h-7 text-xs"
                              />
                              <button
                                type="button"
                                className="p-1 text-muted-foreground hover:text-destructive"
                                onClick={() => removeDropdownOption(field.id, optionIndex)}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          {field.dropdownOptions.length < 10 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="w-full h-7 text-xs"
                              onClick={() => addDropdownOption(field.id)}
                            >
                              <Plus className="w-3 h-3 mr-1" />
                              선택지 추가
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {inputSection.fields.length < (isFreePlan ? 1 : 4) && (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={addInputField}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      입력 필드 추가
                    </Button>
                  )}
                  {isFreePlan && inputSection.fields.length >= 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full opacity-50"
                      onClick={handleFreePlanClick}
                    >
                      <Lock className="w-4 h-4 mr-1" />
                      입력 필드 추가 (Standard 플랜 전용)
                    </Button>
                  )}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        );
      default:
        return null;
    }
  };

  // 미리보기에서 사용할 정렬 스타일
  const getAlignmentStyle = (alignment: string) => {
    switch (alignment) {
      case "left": return "text-left";
      case "center": return "text-center";
      case "right": return "text-right";
      default: return "text-center";
    }
  };

  // 미리보기 섹션 렌더링
  const renderPreviewSection = (sectionId: string) => {
    switch (sectionId) {
      case "header":
        if (!headerSection.enabled) return null;
        return (
          <div
            key="header"
            className={`p-3 ${getAlignmentStyle(headerSection.alignment)}`}
            style={{
              backgroundColor: headerSection.bgColor,
              color: headerSection.textColor,
              fontSize: headerSection.fontSize,
              fontFamily: headerSection.font,
            }}
          >
            {headerSection.text}
          </div>
        );
      case "welcome":
        if (!welcomeSection.enabled) return null;
        return (
          <div
            key="welcome"
            className={`p-2 ${getAlignmentStyle(welcomeSection.alignment)}`}
            style={{
              backgroundColor: welcomeSection.bgColor,
              color: welcomeSection.textColor,
              fontSize: welcomeSection.fontSize,
              fontFamily: welcomeSection.font,
            }}
          >
            {welcomeSection.text}
          </div>
        );
      case "image":
        if (!imageSection.enabled) return null;
        return (
          <div
            key="image"
            className="flex items-center justify-center w-full"
            style={{ backgroundColor: "#f1f5f9" }}
          >
            {imageSection.imageType === "custom" && imageSection.customImage ? (
              <img 
                src={imageSection.customImage} 
                alt="Custom" 
                className="w-full h-auto object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground py-12 w-full">
                <ImageIcon className="w-16 h-16" />
                <span className="text-sm">기본 이미지</span>
              </div>
            )}
          </div>
        );
      case "input":
        if (!inputSection.enabled) return null;
        return (
          <div
            key="input"
            className="p-3 space-y-3"
            style={{
              backgroundColor: inputSection.bgColor,
              fontFamily: inputSection.font,
            }}
          >
            {inputSection.fields.map((field) => (
              <div key={field.id} className="space-y-1">
                <label
                  className="text-xs block"
                  style={{ 
                    color: inputSection.textColor,
                    fontSize: inputSection.fontSize,
                    textAlign: inputSection.alignment as any,
                  }}
                >
                  {field.required && <span className="text-red-500 mr-1">●</span>}
                  {field.title || "제목을 입력해주세요."}
                </label>
                {field.type === "long" ? (
                  <textarea
                    placeholder={field.placeholder || "부가 설명을 입력해주세요."}
                    className="w-full min-h-[80px] p-2 text-xs border rounded-md resize-none"
                    style={{ backgroundColor: "#f8fafc" }}
                    disabled
                  />
                ) : field.type === "dropdown" ? (
                  <Select disabled>
                    <SelectTrigger className="h-8 text-xs" style={{ backgroundColor: "#f8fafc" }}>
                      <SelectValue placeholder={field.placeholder || "선택하세요"} />
                    </SelectTrigger>
                    <SelectContent>
                      {field.dropdownOptions.map((option, idx) => (
                        <SelectItem key={idx} value={option || `option-${idx}`} className="text-xs">
                          {option || `옵션 ${idx + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    type={field.type === "number" ? "number" : "text"}
                    placeholder={field.placeholder || "부가 설명을 입력해주세요."}
                    className="h-8 text-xs"
                    style={{ backgroundColor: "#f8fafc" }}
                    disabled
                  />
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
    <div className="min-h-screen bg-background flex flex-col">
      {isTrialMode && <TrialBanner />}
      {isTrialMode ? <Header /> : <AuthHeader currentPage="customize-guestbook" />}

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-8">
        {/* 페이지 제목 */}
        <div className="mb-6">
          <h1 className="text-xl font-bold">방명록 페이지 커스텀</h1>
          <p className="text-muted-foreground text-sm">
            방문자가 보는 방명록의 각 영역을 취향에 맞게 커스텀하세요
          </p>
        </div>

        {/* 진행 단계 표시 */}
        <div className="flex items-center justify-center gap-0 mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-4 h-4 rounded-full ${
                    step.completed || step.active
                      ? "bg-primary"
                      : "bg-transparent border-2 border-muted-foreground"
                  }`}
                />
                <span className="text-xs mt-1 text-muted-foreground whitespace-nowrap">
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-12 h-0.5 mx-1 ${
                    step.completed ? "bg-primary" : "bg-muted-foreground/30"
                  }`}
                  style={{ marginBottom: "1rem" }}
                />
              )}
            </div>
          ))}
        </div>

        {/* 하위 단계 표시 */}
        <div className="flex items-center justify-center gap-6 mb-8">
          {subSteps.map((subStep, index) => (
            <div key={subStep.id} className="flex items-center gap-2">
              <span
                className={`text-sm ${
                  subStep.active ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                {index + 1}. {subStep.label}
              </span>
              {index < subSteps.length - 1 && (
                <span className="text-muted-foreground">→</span>
              )}
            </div>
          ))}
        </div>

        {/* 메인 컨텐츠 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 왼쪽: 설정 패널 */}
          <div className="space-y-6 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
            {/* 안내 문구 */}
            <p className="text-sm text-muted-foreground">
              * 웰컴록 생성 이후 수정도 가능합니다.
            </p>
            {/* 영역 커스텀 */}
            <div className="border rounded-lg p-6">
              <h3 className="font-medium mb-4">영역 커스텀</h3>
              <Accordion type="single" collapsible className="space-y-0">
                {sectionOrder.map((sectionId) => renderSectionAccordion(sectionId))}
              </Accordion>
            </div>

            {/* 전체 테두리 커스텀 */}
            <div className="border rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium">전체 테두리 커스텀</h3>
              </div>
              
              <div className="flex items-center gap-2 mb-4">
                <span className="text-primary">⚙</span>
                <span className="text-sm">테두리 활성화</span>
                <Switch
                  checked={borderSettings.enabled}
                  onCheckedChange={(enabled) => setBorderSettings(prev => ({ ...prev, enabled }))}
                  className="ml-auto"
                />
              </div>

              {borderSettings.enabled && (
                <div className="space-y-4">
                  {/* 테두리 색상 */}
                  <div className="space-y-1">
                    <Label className="text-xs">테두리 색상</Label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={borderSettings.borderColor}
                        onChange={(e) => setBorderSettings(prev => ({ ...prev, borderColor: e.target.value }))}
                        className="w-8 h-8 rounded border cursor-pointer"
                      />
                      <Input
                        value={borderSettings.borderColor}
                        onChange={(e) => setBorderSettings(prev => ({ ...prev, borderColor: e.target.value }))}
                        className="flex-1"
                      />
                    </div>
                  </div>

                  {/* 테두리 굵기 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">테두리 굵기</Label>
                      <span className="text-xs text-muted-foreground">{borderSettings.borderWidth}px</span>
                    </div>
                    <Slider
                      value={[borderSettings.borderWidth]}
                      onValueChange={([value]) => setBorderSettings(prev => ({ ...prev, borderWidth: value }))}
                      max={10}
                      min={0}
                      step={1}
                      className="w-full"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 오른쪽: 실시간 미리보기 */}
          <div className="border rounded-lg p-6 sticky top-8 self-start">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-medium">실시간 미리보기</h3>
              <span className="text-xs text-primary font-medium px-2 py-1 bg-primary/10 rounded">LIVE</span>
            </div>
            <div
              className="border rounded-lg overflow-y-auto aspect-[9/16] max-w-[320px] mx-auto"
              style={{
                borderColor: borderSettings.enabled ? borderSettings.borderColor : "#e2e8f0",
                borderWidth: borderSettings.enabled ? `${borderSettings.borderWidth}px` : "1px",
              }}
            >
              {sectionOrder.map((sectionId) => renderPreviewSection(sectionId))}
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex justify-center gap-4 mt-8 pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={handleGoBack}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            뒤로가기
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            새로고침
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            저장하기
          </Button>
        </div>
      </main>

      <Footer />

      {/* Standard 플랜 전용 기능 Alert */}
      <AlertDialog open={showPlanAlert} onOpenChange={setShowPlanAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Standard 플랜 전용 기능</AlertDialogTitle>
            <AlertDialogDescription>
              이 기능은 Standard 플랜에서만 사용할 수 있습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowPlanAlert(false)}>
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default CustomizeGuestbookPage;
