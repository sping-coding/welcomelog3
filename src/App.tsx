/**
 * App.tsx
 * 
 * 애플리케이션의 메인 진입점 컴포넌트
 * - 전역 Provider 설정 (React Query, Tooltip, 인증, 체험/양도 모드)
 * - 라우팅 설정 (사용자 페이지, 체험 모드, 백오피스)
 * - 토스트 알림 컴포넌트 설정
 */

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { TrialModeProvider } from "@/hooks/useTrialMode";
// [권한 양도 기능 주석 처리]
// import { TransferModeProvider } from "@/hooks/useTransferMode";
import { AdminAuthProvider } from "@/hooks/useAdminAuth";
import { WelcomeLogCreationProvider } from "@/contexts/WelcomeLogCreationContext";
import { FirstFreeStandardProvider } from "@/hooks/useFirstFreeStandard";
import { SurveyFreeStandardProvider } from "@/hooks/useSurveyFreeStandard";
import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SignupPage from "./pages/SignupPage";
import SignupCompletePage from "./pages/SignupCompletePage";
import MyWelcomeLogPage from "./pages/MyWelcomeLogPage";
import CreateWelcomeLogPage from "./pages/CreateWelcomeLogPage";
import EventInfoPage from "./pages/EventInfoPage";
import TemplateSelectPage from "./pages/TemplateSelectPage";
import CustomizeWelcomeLogPage from "./pages/CustomizeWelcomeLogPage";
import CustomizeGuestbookPage from "./pages/CustomizeGuestbookPage";
import CustomizeQRPage from "./pages/CustomizeQRPage";
import PaymentConfirmPage from "./pages/PaymentConfirmPage";
import CreationCompletePage from "./pages/CreationCompletePage";
import WelcomeLogDetailPage from "./pages/WelcomeLogDetailPage";
// [구독 기능 주석 처리] 구독 관련 페이지 import 비활성화
// import SubscriptionPage from "./pages/SubscriptionPage";
// import SubscriptionPaymentPage from "./pages/SubscriptionPaymentPage";
// import SubscriptionCompletePage from "./pages/SubscriptionCompletePage";
import MyPage from "./pages/MyPage";
import FAQPage from "./pages/FAQPage";
import NoticePage from "./pages/NoticePage";
import AboutPage from "./pages/AboutPage";
import NotFound from "./pages/NotFound";
// Trial pages
import TrialEventInfoPage from "./pages/trial/TrialEventInfoPage";
import TrialCustomizeWelcomeLogPage from "./pages/trial/TrialCustomizeWelcomeLogPage";
import TrialCustomizeGuestbookPage from "./pages/trial/TrialCustomizeGuestbookPage";
import TrialCustomizeQRPage from "./pages/trial/TrialCustomizeQRPage";
import TrialDetailPage from "./pages/trial/TrialDetailPage";
// Back Office pages
import BODashboard from "./pages/backoffice/BODashboard";
import BOMemberList from "./pages/backoffice/BOMemberList";
import BOWelcomeLogList from "./pages/backoffice/BOWelcomeLogList";
// [구독 기능 주석 처리] BO 구독 관리 페이지 import 비활성화
// import BOSubscriptionList from "./pages/backoffice/BOSubscriptionList";
import BOPaymentList from "./pages/backoffice/BOPaymentList";
import BONoticeList from "./pages/backoffice/BONoticeList";
import BOPopupList from "./pages/backoffice/BOPopupList";
import BOFAQList from "./pages/backoffice/BOFAQList";
// [쿠폰 기능 주석 처리] BO 쿠폰 관리 페이지 import 비활성화
// import BOCouponList from "./pages/backoffice/BOCouponList";
// import BOCouponDistribution from "./pages/backoffice/BOCouponDistribution";
import BOInquiryList from "./pages/backoffice/BOInquiryList";
import BOSecurityUsers from "./pages/backoffice/BOSecurityUsers";
import BOActivityLogs from "./pages/backoffice/BOActivityLogs";
import BOAuditLogs from "./pages/backoffice/BOAuditLogs";
// 방문자 페이지 (외부 접근용)
import VisitorPage from "./pages/VisitorPage";
// 설문 조사 페이지
import SurveyProgressPage from "./pages/SurveyProgressPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AdminAuthProvider>
        {/* [권한 양도 기능 주석 처리] */}
        {/* <TransferModeProvider> */}
          <TrialModeProvider>
            <FirstFreeStandardProvider>
              <SurveyFreeStandardProvider>
                <WelcomeLogCreationProvider>
                  <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/signup-complete" element={<SignupCompletePage />} />
                  <Route path="/my-welcomelog" element={<MyWelcomeLogPage />} />
                  <Route path="/my-welcomelog/:id" element={<WelcomeLogDetailPage />} />
                  <Route path="/create-welcomelog" element={<CreateWelcomeLogPage />} />
                  <Route path="/event-info" element={<EventInfoPage />} />
                  <Route path="/template-select" element={<TemplateSelectPage />} />
                  <Route path="/customize-welcomelog" element={<CustomizeWelcomeLogPage />} />
                  <Route path="/customize-guestbook" element={<CustomizeGuestbookPage />} />
                  <Route path="/customize-qr" element={<CustomizeQRPage />} />
                  <Route path="/payment-confirm" element={<PaymentConfirmPage />} />
                  <Route path="/creation-complete" element={<CreationCompletePage />} />
                  <Route path="/survey-progress" element={<SurveyProgressPage />} />
                  {/* [구독 기능 주석 처리] 구독 관련 라우트 비활성화 */}
                  {/* <Route path="/subscription" element={<SubscriptionPage />} /> */}
                  {/* <Route path="/subscription/payment" element={<SubscriptionPaymentPage />} /> */}
                  {/* <Route path="/subscription/complete" element={<SubscriptionCompletePage />} /> */}
                  <Route path="/my-page" element={<MyPage />} />
                  <Route path="/faq" element={<FAQPage />} />
                  <Route path="/notice" element={<NoticePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  {/* Trial Mode Routes */}
                  <Route path="/trial/event-info" element={<TrialEventInfoPage />} />
                  <Route path="/trial/customize-welcomelog" element={<TrialCustomizeWelcomeLogPage />} />
                  <Route path="/trial/customize-guestbook" element={<TrialCustomizeGuestbookPage />} />
                  <Route path="/trial/customize-qr" element={<TrialCustomizeQRPage />} />
                  <Route path="/trial/detail" element={<TrialDetailPage />} />
                  {/* Visitor Page - 방문자가 접속하는 페이지 (웰컴록 ID로 식별) */}
                  <Route path="/visitor/:id" element={<VisitorPage />} />
                  {/* Back Office Routes */}
                  <Route path="/backoffice" element={<BODashboard />} />
                  <Route path="/backoffice/members" element={<BOMemberList />} />
                  <Route path="/backoffice/welcomelogs" element={<BOWelcomeLogList />} />
                  {/* [구독 기능 주석 처리] BO 구독 관리 라우트 비활성화 */}
                  {/* <Route path="/backoffice/subscriptions" element={<BOSubscriptionList />} /> */}
                  <Route path="/backoffice/payments" element={<BOPaymentList />} />
                  <Route path="/backoffice/notices" element={<BONoticeList />} />
                  <Route path="/backoffice/popups" element={<BOPopupList />} />
                  <Route path="/backoffice/faqs" element={<BOFAQList />} />
                  {/* [쿠폰 기능 주석 처리] BO 쿠폰 관리 라우트 비활성화 */}
                  {/* <Route path="/backoffice/coupons" element={<BOCouponList />} /> */}
                  {/* <Route path="/backoffice/coupon-distribution" element={<BOCouponDistribution />} /> */}
                  <Route path="/backoffice/inquiries" element={<BOInquiryList />} />
                  <Route path="/backoffice/security/users" element={<BOSecurityUsers />} />
                  <Route path="/backoffice/security/activity-logs" element={<BOActivityLogs />} />
                  <Route path="/backoffice/security/audit-logs" element={<BOAuditLogs />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
                </BrowserRouter>
                </WelcomeLogCreationProvider>
              </SurveyFreeStandardProvider>
            </FirstFreeStandardProvider>
          </TrialModeProvider>
        {/* </TransferModeProvider> */}
      </AdminAuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
