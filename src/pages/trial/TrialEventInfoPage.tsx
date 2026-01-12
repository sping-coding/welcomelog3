/**
 * TrialEventInfoPage.tsx
 * 
 * 체험 모드 - 행사 정보 입력 페이지
 * - 행사 이름 입력
 * - 행사 기간 설정 (1~30일)
 * - 캘린더로 행사 일정 선택
 * - 가격 표시 (체험 모드이므로 0원)
 * 
 * ========================================
 * 📝 체험 모드 안내
 * ========================================
 * 
 * 이 페이지는 비로그인 사용자를 위한 체험 페이지입니다.
 * 입력된 데이터는 useTrialMode 훅을 통해 localStorage에 임시 저장됩니다.
 * 
 * 실제 서비스와의 차이:
 * - 결제 없이 무료 체험
 * - 데이터는 브라우저 세션 동안만 유지
 * - 회원가입 시 체험 데이터 초기화
 * ========================================
 */

import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrialBanner from "@/components/TrialBanner";
import { useTrialMode } from "@/hooks/useTrialMode";

const TrialEventInfoPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { updateTrialData } = useTrialMode();

  const [eventName, setEventName] = useState("");
  const [eventDays, setEventDays] = useState(1);
  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  const MAX_EVENT_DAYS = 30;

  const steps = [
    { label: "플랜 선택", active: true },
    { label: "행사 정보 입력", active: true },
    { label: "웰컴록 커스텀", active: false },
    { label: "생성 완료", active: false },
  ];

  const basePrice = 5900;
  const additionalDayPrice = 1900;
  const totalPrice = basePrice + (eventDays - 1) * additionalDayPrice;

  const today = startOfDay(new Date());
  const maxDate = addDays(today, 90);

  const disabledDays = (date: Date) => {
    const d = startOfDay(date);
    return isBefore(d, today) || isAfter(d, maxDate);
  };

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
      if (selectedDates.length > eventDays - 1) {
        const sorted = [...selectedDates].sort((a, b) => a.getTime() - b.getTime());
        setSelectedDates(sorted.slice(0, eventDays - 1));
      }
    }
  };

  const handleMultiDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    const dateTime = startOfDay(date).getTime();
    const isAlreadySelected = selectedDates.some(
      (d) => startOfDay(d).getTime() === dateTime
    );

    if (isAlreadySelected) {
      setSelectedDates((prev) =>
        prev.filter((d) => startOfDay(d).getTime() !== dateTime)
      );
    } else {
      if (selectedDates.length < eventDays) {
        setSelectedDates((prev) => [...prev, date]);
      }
    }
  };

  const isDateSelected = (date: Date) => {
    return selectedDates.some(
      (d) => startOfDay(d).getTime() === startOfDay(date).getTime()
    );
  };

  const handleNext = () => {
    // 체험 모드 데이터 저장
    updateTrialData("eventInfo", {
      eventName: eventName || "체험 행사",
      eventDuration: eventDays,
      eventSchedule: sortedDates.map((d) => format(d, "yyyy.MM.dd")),
    });
    navigate("/customize-welcomelog?plan=standard&trial=true");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <TrialBanner />
      <Header />

      <main className="flex-1 container py-8 max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">행사 정보 입력</h1>
          <p className="text-muted-foreground">행사 기본 정보를 입력해주세요.</p>
        </div>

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

        <div className="border border-border rounded-lg p-6 space-y-8">
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-2">
              1. 행사 기본 정보
            </h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <span className="text-sm text-muted-foreground w-32">• 선택하신 플랜</span>
                <span className="text-sm font-semibold text-foreground">
                  Standard (체험 모드)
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

          <div>
            <h2 className="text-lg font-semibold text-foreground mb-4 border-b border-border pb-2">
              2. 행사 일정 입력
            </h2>
            <div className="space-y-4">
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
              <p className="text-xs text-muted-foreground text-right">
                ( 추가 행사 기간 1일 당 +1,900원)
              </p>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">• 행사 일정</span>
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
                </div>

                {Array.from({ length: eventDays }).map((_, index) => (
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
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border mt-8 pt-6">
          <span className="text-lg font-semibold text-foreground">총 결제 금액 :</span>
          <span className="text-lg font-bold text-foreground">
            0원 <span className="text-muted-foreground font-normal">( 무료 체험 )</span>
          </span>
        </div>

        <div className="flex justify-center gap-4 mt-8">
          <Button
            variant="outline"
            className="w-40 h-12 rounded-full border-muted-foreground text-muted-foreground hover:bg-muted"
            onClick={() => navigate("/")}
          >
            뒤로가기
          </Button>
          <Button
            className="w-40 h-12 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground"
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

export default TrialEventInfoPage;
