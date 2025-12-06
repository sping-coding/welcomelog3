import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Minus, Plus, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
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
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const EventInfoPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const plan = searchParams.get("plan") || "standard";
  const isStandard = plan === "standard";

  const [eventName, setEventName] = useState("");
  const [eventDays, setEventDays] = useState(1);
  const [eventDates, setEventDates] = useState<(Date | undefined)[]>([undefined]);

  const steps = [
    { label: "플랜 선택", active: true },
    { label: "행사 정보 입력", active: true },
    { label: "웰컴록 커스텀", active: false },
    { label: "결제", active: false },
    { label: "생성 완료", active: false },
  ];

  const basePrice = 5900;
  const additionalDayPrice = 1900;
  const totalPrice = isStandard 
    ? basePrice + (eventDays - 1) * additionalDayPrice 
    : 0;

  const handleIncreaseDays = () => {
    setEventDays((prev) => prev + 1);
    setEventDates((prev) => [...prev, undefined]);
  };

  const handleDecreaseDays = () => {
    if (eventDays > 1) {
      setEventDays((prev) => prev - 1);
      setEventDates((prev) => prev.slice(0, -1));
    }
  };

  const handleDateSelect = (index: number, date: Date | undefined) => {
    setEventDates((prev) => {
      const newDates = [...prev];
      newDates[index] = date;
      return newDates;
    });
  };

  const handleNext = () => {
    // TODO: 다음 단계로 이동
    console.log("Event info:", { eventName, eventDays, eventDates, plan });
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
                  {isStandard ? "Standard" : "Free"}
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
              {/* 행사 기간 - Standard만 조절 가능 */}
              {isStandard && (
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
              {isStandard && (
                <p className="text-xs text-muted-foreground text-right">
                  ( 추가 행사 기간 1일 당 +1,900원)
                </p>
              )}

              {/* 행사 일정 */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">• 행사 일정</span>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <CalendarIcon className="h-4 w-4" />
                    <span>일정 선택</span>
                  </div>
                </div>

                {/* 일정 입력 리스트 */}
                {Array.from({ length: isStandard ? eventDays : 1 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between border border-border rounded-lg p-3"
                  >
                    <span className="text-sm text-foreground">{index + 1}일차 웰컴록</span>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="ghost"
                          className={cn(
                            "text-sm font-normal",
                            !eventDates[index] && "text-muted-foreground"
                          )}
                        >
                          {eventDates[index]
                            ? format(eventDates[index]!, "yyyy.MM.dd (EEE)", { locale: ko })
                            : "일정을 선택해주세요."}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="end">
                        <Calendar
                          mode="single"
                          selected={eventDates[index]}
                          onSelect={(date) => handleDateSelect(index, date)}
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                ))}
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
        <div className="flex justify-center gap-4 mt-8">
          <Button
            variant="outline"
            className="w-40 h-12 rounded-full border-muted-foreground text-muted-foreground hover:bg-muted"
            onClick={() => navigate("/create-welcomelog")}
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

export default EventInfoPage;
