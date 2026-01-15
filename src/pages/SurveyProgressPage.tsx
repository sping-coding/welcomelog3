/**
 * SurveyProgressPage.tsx
 * 
 * 설문 조사 진행 페이지
 * 
 * ========================================
 * 📋 페이지 흐름
 * ========================================
 * 
 * 1. 진입 시 Google Forms 설문조사 새 탭에서 열림
 * 2. "설문 조사 진행중" 안내 화면 15초간 표시
 * 3. 15초 후 "설문조사 완료" 화면으로 전환
 * 4. "웰컴록 작성하기" 버튼 클릭 시 행사 정보 입력 페이지로 이동
 * 
 * ========================================
 * 🔥 FIREBASE 연동 시 변경사항
 * ========================================
 * 
 * 1. 설문 완료 시 Firestore 업데이트:
 *    users/{uid}.surveyCompletedAt = serverTimestamp()
 * 
 * 2. 실제 설문 완료 여부 확인 (선택사항):
 *    - Google Forms API 연동하여 실제 제출 여부 확인
 *    - 또는 Webhook 활용
 * ========================================
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, CheckCircle2, Clock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";
import { useSurveyFreeStandard } from "@/hooks/useSurveyFreeStandard";

const SURVEY_URL = "https://docs.google.com/forms/d/e/1FAIpQLSes7Ht5LrWfajENgALldFwiqAryq5T1eGuJImcNGHiFgBim-g/viewform?usp=dialog";
const WAIT_SECONDS = 15;

const SurveyProgressPage = () => {
  const navigate = useNavigate();
  const { markSurveyCompleted } = useSurveyFreeStandard();
  
  const [isCompleted, setIsCompleted] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(WAIT_SECONDS);
  const [progress, setProgress] = useState(0);

  // 페이지 진입 시 설문조사 새 탭에서 열기
  useEffect(() => {
    window.open(SURVEY_URL, "_blank");
  }, []);

  // 15초 카운트다운
  useEffect(() => {
    if (isCompleted) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsCompleted(true);
          markSurveyCompleted();
          return 0;
        }
        return prev - 1;
      });

      setProgress((prev) => {
        const newProgress = ((WAIT_SECONDS - remainingSeconds + 1) / WAIT_SECONDS) * 100;
        return Math.min(newProgress, 100);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isCompleted, remainingSeconds, markSurveyCompleted]);

  const handleGoToEventInfo = () => {
    navigate("/event-info?plan=survey-free-standard");
  };

  const handleOpenSurvey = () => {
    window.open(SURVEY_URL, "_blank");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />
      
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full text-center">
          {!isCompleted ? (
            // 설문 조사 진행중 화면
            <div className="space-y-8">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <ClipboardList className="w-12 h-12 text-blue-600" />
              </div>
              
              <div className="space-y-4">
                <h1 className="text-2xl font-bold text-foreground">
                  설문 조사 진행중
                </h1>
                <p className="text-muted-foreground">
                  새 탭에서 설문 조사를 진행해주세요.<br />
                  설문 완료 후 이 페이지로 돌아와주세요.
                </p>
              </div>

              <div className="space-y-3">
                <Progress value={progress} className="h-2" />
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">
                    {remainingSeconds}초 후 완료 화면으로 전환됩니다
                  </span>
                </div>
              </div>

              <Button
                variant="outline"
                onClick={handleOpenSurvey}
                className="gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                설문조사 다시 열기
              </Button>
            </div>
          ) : (
            // 설문조사 완료 화면
            <div className="space-y-8">
              <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </div>
              
              <div className="space-y-4">
                <h1 className="text-2xl font-bold text-foreground">
                  설문조사 완료! 🎉
                </h1>
                <p className="text-muted-foreground">
                  설문 조사에 참여해주셔서 감사합니다!<br />
                  스탠다드 플랜 1회 무료 혜택이 적용되었습니다.
                </p>
              </div>

              <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  🎁 <strong>스탠다드 플랜</strong> 1일 행사 무료 이용권이 지급되었습니다!
                </p>
              </div>

              <Button
                onClick={handleGoToEventInfo}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground py-6 text-lg"
              >
                웰컴록 작성하기
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SurveyProgressPage;
