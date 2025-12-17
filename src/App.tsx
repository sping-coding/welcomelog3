import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import LoginPage from "./pages/LoginPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SignupPage from "./pages/SignupPage";
import MyWelcomeLogPage from "./pages/MyWelcomeLogPage";
import CreateWelcomeLogPage from "./pages/CreateWelcomeLogPage";
import EventInfoPage from "./pages/EventInfoPage";
import CustomizeWelcomeLogPage from "./pages/CustomizeWelcomeLogPage";
import CustomizeGuestbookPage from "./pages/CustomizeGuestbookPage";
import CustomizeQRPage from "./pages/CustomizeQRPage";
import PaymentConfirmPage from "./pages/PaymentConfirmPage";
import CreationCompletePage from "./pages/CreationCompletePage";
import WelcomeLogDetailPage from "./pages/WelcomeLogDetailPage";
import SubscriptionPage from "./pages/SubscriptionPage";
import MyPage from "./pages/MyPage";
import FAQPage from "./pages/FAQPage";
import NoticePage from "./pages/NoticePage";
import AboutPage from "./pages/AboutPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/my-welcomelog" element={<MyWelcomeLogPage />} />
          <Route path="/my-welcomelog/:id" element={<WelcomeLogDetailPage />} />
          <Route path="/create-welcomelog" element={<CreateWelcomeLogPage />} />
          <Route path="/event-info" element={<EventInfoPage />} />
          <Route path="/customize-welcomelog" element={<CustomizeWelcomeLogPage />} />
          <Route path="/customize-guestbook" element={<CustomizeGuestbookPage />} />
          <Route path="/customize-qr" element={<CustomizeQRPage />} />
          <Route path="/payment-confirm" element={<PaymentConfirmPage />} />
          <Route path="/creation-complete" element={<CreationCompletePage />} />
          <Route path="/subscription" element={<SubscriptionPage />} />
          <Route path="/my-page" element={<MyPage />} />
          <Route path="/faq" element={<FAQPage />} />
          <Route path="/notice" element={<NoticePage />} />
          <Route path="/about" element={<AboutPage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
