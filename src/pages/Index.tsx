/**
 * Index.tsx
 * 
 * 메인 랜딩 페이지
 * - 헤더, 히어로 섹션, 푸터, 메인 팝업으로 구성
 * - 비로그인 사용자를 위한 서비스 소개 및 회원가입 유도
 */

import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import Footer from "@/components/Footer";
import MainPopup from "@/components/MainPopup";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <HeroSection />
      <Footer />
      <MainPopup />
    </div>
  );
};

export default Index;
