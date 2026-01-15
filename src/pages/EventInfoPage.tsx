/**
 * EventInfoPage.tsx
 * 
 * 행사 정보 입력 페이지 (웰컴록 생성 2단계)
 * - 플랜 표시 (Standard/Free/First-Free-Standard/Survey-Free-Standard)
 * - 행사 이름 입력
 * - 행사 기간 설정 (Standard: 1~30일, Free/First-Free-Standard/Survey-Free-Standard: 1일 고정)
 * - 캘린더로 행사 일정 선택 (오늘~90일 이내)
 * - 총 결제 금액 계산 (기본료 + 추가일 비용)
 * 
 * ========================================
 * 🎁 첫 1회 무료 스탠다드 정책 적용
 * ========================================
 * 
 * 1. plan="first-free-standard"인 경우:
 *    - 행사 일정 1일만 선택 가능 (canSelectMultipleDays = false)
 *    - 결제 금액 0원
 *    - 나머지 커스텀 기능은 스탠다드와 동일
 * 
 * 2. 내부 저장 시:
 *    - planType은 "standard"로 저장 (기능 동일)
 *    - 첫 무료 혜택 사용 여부는 PaymentConfirmPage에서 처리
 * 
 * ========================================
 * 📋 설문 조사 이벤트 정책 적용
 * ========================================
 * 
 * 1. plan="survey-free-standard"인 경우:
 *    - 행사 일정 1일만 선택 가능 (canSelectMultipleDays = false)
 *    - 결제 금액 0원
 *    - 나머지 커스텀 기능은 스탠다드와 동일
 * 
 * 2. 내부 저장 시:
 *    - planType은 "standard"로 저장 (기능 동일)
 *    - 설문 무료 혜택 사용 여부는 PaymentConfirmPage에서 처리
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 임시 저장 (선택사항 - Firestore)
 *    - users/{uid}/draftWelcomeLogs/{draftId} 서브컬렉션
 *    - 입력 중 데이터 임시 저장 (페이지 이탈 대비)
 * 
 * 2. 가격 정보 (선택사항 - Firestore)
 *    - settings/pricing 문서에서 동적으로 가격 로드 가능
 * ========================================
 */

import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Minus, Plus, Calendar as CalendarIcon } from "lucide-react";
import { format, addDays, isBefore, isAfter, startOfDay } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useWelcomeLogCreation } from "@/contexts/WelcomeLogCreationContext";
import { useFirstFreeStandard } from "@/hooks/useFirstFreeStandard";
import { useSurveyFreeStandard } from "@/hooks/useSurveyFreeStandard";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const EventInfoPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  
  const { markFirstFreeStandardUsed } = useFirstFreeStandard();
  const { markSurveyFreeStandardUsed } = useSurveyFreeStandard();
  
  const plan = searchParams.get("plan") || "standard";
  // first-free-standard, survey-free-standard는 standard와 동일한 기능, 단 1일만 선택 가능
  const isFirstFreeStandard = plan === "first-free-standard";
  const isSurveyFreeStandard = plan === "survey-free-standard";
  const isStandard = plan === "standard";
  // 다일 선택이 가능한지 (standard만 다일 가능, 나머지는 1일만)
  const canSelectMultipleDays = isStandard;

  const { setEventInfo, setPlanType, creationData } = useWelcomeLogCreation();
  
  /**
   * ========================================
   * 💾 행사 정보 저장/복원 로직
   * ========================================
   * 
   * 현재 구현:
   * - Context (WelcomeLogCreationContext)에 저장된 데이터를 초기값으로 사용
   * - Context는 sessionStorage에 자동 저장되므로 페이지 이동 후에도 유지됨
   * 
   * 🔥 FIREBASE 연동 시:
   * - users/{uid}/draftWelcomeLogs/{draftId} 에 임시 저장
   * - 페이지 진입 시 해당 문서에서 로드
   * - 입력 중 자동 저장 (debounce 적용 권장)
   * ========================================
   */
  
  // Context에서 저장된 행사 정보 복원
  const savedEventInfo = creationData.eventInfo;
  
  const [eventName, setEventName] = useState(savedEventInfo?.eventName || "");
  const [eventDays, setEventDays] = useState(savedEventInfo?.eventDays || 1);
  const [selectedDates, setSelectedDates] = useState<Date[]>(
    savedEventInfo?.eventDates || []
  );
  const [freeDate, setFreeDate] = useState<Date | undefined>(
    savedEventInfo?.eventDates?.[0] || undefined
  );
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isSingleCalendarOpen, setIsSingleCalendarOpen] = useState(false);

  const MAX_EVENT_DAYS = 30;

  const steps = [
    { label: "플랜 선택", active: true },
    { label: "행사 정보 입력", active: true },
    { label: "웰컴록 커스텀", active: false },
    { label: (isFirstFreeStandard || isSurveyFreeStandard) ? "최종 확인" : "결제", active: false },
    { label: "생성 완료", active: false },
  ];

  const basePrice = 5900;
  const additionalDayPrice = 1900;
  // first-free-standard는 무료, free도 무료, standard만 유료
  const totalPrice = isStandard 
    ? basePrice + (eventDays - 1) * additionalDayPrice 
    : 0;

  // 오늘부터 90일 이내만 선택 가능
  const today = startOfDay(new Date());
  const maxDate = addDays(today, 90);

  const disabledDays = (date: Date) => {
    const d = startOfDay(date);
    return isBefore(d, today) || isAfter(d, maxDate);
  };

  // 선택된 날짜들을 정렬해서 1일차, 2일차... 순서로 반환
  const sortedDates = useMemo(() => {
    return [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
  }, [selectedDates]);

  const handleIncreaseDays = () => {
    if (eventDays >= MAX_EVENT_DAYS) {
      toast({
        title: "행사 기간 제한",
        description: `행사 기간은 최대 ${MAX_EVENT_DAYS}일까지 설정할 수 있습니다.`,
        variant: "destructive",
      });
      return;
    }
    setEventDays((prev) => prev + 1);
  };

  const handleDecreaseDays = () => {
    if (eventDays > 1) {
      setEventDays((prev) => prev - 1);
      // 날짜 수가 줄어들면 마지막 선택된 날짜 제거
      if (selectedDates.length > eventDays - 1) {
        const sorted = [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
        setSelectedDates(sorted.slice(0, eventDays - 1));
      }
    }
  };

  // Standard: 복수 날짜 선택 핸들러
  const handleMultiDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    const dateTime = startOfDay(date).getTime();
    const isAlreadySelected = selectedDates.some(
      (d) => startOfDay(d).getTime() === dateTime
    );

    if (isAlreadySelected) {
      // 이미 선택된 날짜면 제거
      setSelectedDates((prev) =>
        prev.filter((d) => startOfDay(d).getTime() !== dateTime)
      );
    } else {
      // 선택되지 않은 날짜면 추가 (최대 eventDays개까지)
      if (selectedDates.length < eventDays) {
        setSelectedDates((prev) => [...prev, date]);
      }
    }
  };

  // 날짜가 선택되었는지 확인
  const isDateSelected = (date: Date) => {
    return selectedDates.some(
      (d) => startOfDay(d).getTime() === startOfDay(date).getTime()
    );
  };

  // 유효성 검사 함수
  const validateEventInfo = (): boolean => {
    if (!eventName.trim()) {
      toast({
        title: "입력 오류",
        description: "행사 이름을 입력해주세요.",
        variant: "destructive",
      });
      return false;
    }

    // standard만 다일 선택 가능, first-free-standard와 free는 1일만
    if (canSelectMultipleDays && selectedDates.length === 0) {
      toast({
        title: "입력 오류",
        description: "행사 일정을 선택해주세요.",
        variant: "destructive",
      });
      return false;
    }

    if (canSelectMultipleDays && selectedDates.length < eventDays) {
      toast({
        title: "입력 오류",
        description: `${eventDays}일간의 행사 일정을 모두 선택해주세요. (${selectedDates.length}/${eventDays}일 선택됨)`,
        variant: "destructive",
      });
      return false;
    }

    // first-free-standard와 free는 freeDate 사용
    if (!canSelectMultipleDays && !freeDate) {
      toast({
        title: "입력 오류",
        description: "행사 일정을 선택해주세요.",
        variant: "destructive",
      });
      return false;
    }

    return true;
  };

  // Context에 행사 정보 저장
  const saveEventInfoToContext = () => {
    const eventDates = canSelectMultipleDays ? selectedDates : (freeDate ? [freeDate] : []);
    
    // first-free-standard는 내부적으로 standard로 저장 (기능은 동일)
    // 단, 첫 무료 혜택 사용 처리는 결제 완료 시 진행
    if (isFirstFreeStandard) {
      setPlanType("standard");
    } else {
      setPlanType(isStandard ? "standard" : "free");
    }
    
    setEventInfo({
      eventName: eventName.trim(),
      eventDays: canSelectMultipleDays ? eventDays : 1,
      eventDates,
    });
  };

  const handleNext = () => {
    if (!validateEventInfo()) return;
    
    // Context에 저장
    saveEventInfoToContext();

    // 다음 단계 (커스텀 페이지)로 이동
    navigate(`/customize-welcomelog?plan=${plan}`);
  };

  const handleUseTemplate = () => {
    if (!validateEventInfo()) return;
    
    // Context에 저장
    saveEventInfoToContext();

    // 템플릿 선택 페이지로 이동
    navigate(`/template-select?plan=${plan}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />

      <main className="flex-1 container py-8 max-w-4xl mx-auto">
        {/* 페이지 타이틀 */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">행사 정보 입력</h1>
          <p className="text-muted-foreground">행사 기본 정보를 입력해주세요.</p>
        </div>

        {/* 진행 단계 표시 */}
        <div className="flex items-center justify-center mb-12">
          {steps.map((step, index) => (
            <div key={step.label} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-4 h-4 rounded-full border-2 ${
                    step.active
                      ? "bg-primary border-primary"
                      : "bg-background border-muted-foreground"
                  }`}
                />
                <span
                  className={`text-xs mt-2 whitespace-nowrap ${
                    step.active ? "text-foreground font-medium" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="w-12 h-px bg-muted-foreground mx-2 mb-5" />
              )}
            </div>
          ))}
        </div>

        {/* 폼 영역 */}
        <div className="border border-border rounded-lg p-6 space-y-8">
          {/* 1. 행사 기본 정보 */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-2">
              1. 행사 기본 정보
            </h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <span className="text-sm text-muted-foreground w-32">• 선택하신 플랜</span>
                <span className="text-sm font-semibold text-foreground">
                  {isFirstFreeStandard 
                    ? "Standard (첫 1회 무료)" 
                    : isSurveyFreeStandard 
                    ? "Standard (설문 참여 무료)" 
                    : isStandard 
                    ? "Standard" 
                    : "Free"}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center">
                  <span className="text-sm text-muted-foreground w-32">
                    • 행사 이름 <span className="text-red-500">*</span>
                  </span>
                </div>
                <div className="relative">
                  <Input
                    type="text"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value.slice(0, 50))}
                    placeholder="행사 이름을 입력해주세요."
                    className="h-10 pr-16"
                    maxLength={50}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {eventName.length} / 50
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. 행사 일정 입력 */}
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-2">
              2. 행사 일정 입력
            </h2>
            <div className="space-y-4">
              {/* 행사 기간 - Standard만 조절 가능 (first-free-standard는 1일 고정) */}
              {canSelectMultipleDays && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">• 행사 기간 :</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleDecreaseDays}
                      disabled={eventDays <= 1}
                      className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-medium w-12 text-center">{eventDays} 일</span>
                    <button
                      onClick={handleIncreaseDays}
                      className="w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-muted"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              {canSelectMultipleDays && (
                <p className="text-xs text-muted-foreground text-right">
                  ( 추가 행사 기간 1일 당 +1,900원)
                </p>
              )}
              {/* 첫 무료 스탠다드 안내 메시지 */}
              {isFirstFreeStandard && (
                <p className="text-xs text-amber-600 text-center py-2 bg-amber-50 rounded-lg border border-amber-200">
                  🎁 첫 무료 혜택으로 1일 행사만 선택 가능합니다.
                </p>
              )}
              {/* 설문 참여 무료 스탠다드 안내 메시지 */}
              {isSurveyFreeStandard && (
                <p className="text-xs text-blue-600 text-center py-2 bg-blue-50 rounded-lg border border-blue-200">
                  📋 설문 참여 혜택으로 1일 행사만 선택 가능합니다.
                </p>
              )}

              {/* 행사 일정 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">• 행사 일정</span>
                  {canSelectMultipleDays ? (
                    <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                      <PopoverTrigger asChild>
                        <button className="flex items-center gap-1 text-sm text-primary hover:underline">
                          <CalendarIcon className="h-4 w-4" />
                          <span>일정 선택</span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
                        <div className="p-3">
                          <p className="text-sm text-muted-foreground mb-1 text-center">
                            {eventDays}일 중 {selectedDates.length}일 선택됨
                          </p>
                          <p className="text-xs text-red-500 mb-2 text-center">
                            오늘로부터 90일 이내 일자만 지정 가능
                          </p>
                          <Calendar
                            mode="single"
                            selected={undefined}
                            onDayClick={(date) => handleMultiDateSelect(date)}
                            disabled={disabledDays}
                            modifiers={{
                              selected: (date) => isDateSelected(date),
                            }}
                            modifiersStyles={{
                              selected: {
                                backgroundColor: "hsl(var(--primary))",
                                color: "hsl(var(--primary-foreground))",
                              },
                            }}
                            className={cn("pointer-events-auto")}
                            components={{
                              DayContent: ({ date }) => {
                                const sortedTemp = [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
                                const dayIndex = sortedTemp.findIndex(
                                  (d) => startOfDay(d).getTime() === startOfDay(date).getTime()
                                );
                                const isSelected = dayIndex !== -1;
                                return (
                                  <div className="relative flex items-center justify-center w-full h-full">
                                    <span>{date.getDate()}</span>
                                    {isSelected && (
                                      <span className="absolute -bottom-1 text-[9px] font-medium">
                                        {dayIndex + 1}일
                                      </span>
                                    )}
                                  </div>
                                );
                              },
                            }}
                          />
                          <div className="flex justify-end mt-2">
                            <Button
                              size="sm"
                              onClick={() => setIsCalendarOpen(false)}
                              disabled={selectedDates.length !== eventDays}
                            >
                              확인 ({selectedDates.length}/{eventDays})
                            </Button>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  ) : (
                    <Popover open={isSingleCalendarOpen} onOpenChange={setIsSingleCalendarOpen}>
                      <PopoverTrigger asChild>
                        <button className="flex items-center gap-1 text-sm text-primary hover:underline">
                          <CalendarIcon className="h-4 w-4" />
                          <span>일정 선택</span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
                        <div className="p-3">
                          <p className="text-xs text-muted-foreground mb-2 text-center">
                            오늘로부터 90일 이내 일자만 지정 가능
                          </p>
                          <Calendar
                            mode="single"
                            selected={freeDate}
                            onSelect={setFreeDate}
                            disabled={disabledDays}
                            initialFocus
                            className={cn("pointer-events-auto")}
                          />
                          <div className="flex justify-end mt-2 pt-2 border-t">
                            <Button 
                              size="sm" 
                              disabled={!freeDate}
                              onClick={() => setIsSingleCalendarOpen(false)}
                            >
                              확인
                            </Button>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>

                {/* 일정 입력 리스트 */}
                {canSelectMultipleDays ? (
                  // Standard: 정렬된 날짜 기준으로 표시
                  Array.from({ length: eventDays }).map((_, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between border border-border rounded-lg p-3"
                    >
                      <span className="text-sm text-foreground">{index + 1}일차 웰컴록</span>
                      <span className="text-sm text-muted-foreground">
                        {sortedDates[index]
                          ? format(sortedDates[index], "yyyy.MM.dd (EEE)", { locale: ko })
                          : "일정을 선택해주세요."}
                      </span>
                    </div>
                  ))
                ) : (
                  // Free / First Free Standard: 1일만
                  <div className="flex items-center justify-between border border-border rounded-lg p-3">
                    <span className="text-sm text-foreground">1일차 웰컴록</span>
                    <span className="text-sm text-muted-foreground">
                      {freeDate
                        ? format(freeDate, "yyyy.MM.dd (EEE)", { locale: ko })
                        : "일정을 선택해주세요."}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 총 결제 금액 */}
        <div className="flex items-center justify-between border-t border-border mt-8 pt-6">
          <span className="text-lg font-semibold text-foreground">총 결제 금액 :</span>
          <span className="text-lg font-bold text-foreground">
            {totalPrice.toLocaleString()} 원
          </span>
        </div>

        {/* 하단 버튼 영역 */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
          <Button
            variant="outline"
            className="w-full sm:w-40 h-12 rounded-full border-muted-foreground text-muted-foreground hover:bg-muted"
            onClick={() => navigate("/create-welcomelog")}
          >
            뒤로가기
          </Button>
          <Button
            variant="outline"
            className="w-full sm:w-40 h-12 rounded-full border-primary text-primary hover:bg-primary/10"
            onClick={handleUseTemplate}
          >
            템플릿 사용
          </Button>
          <Button
            className="w-full sm:w-40 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleNext}
          >
            다음 단계
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default EventInfoPage;
