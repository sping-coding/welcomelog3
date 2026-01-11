/**
 * BOLayout.tsx
 * 
 * 백오피스 공통 레이아웃 컴포넌트
 * - 사이드바 + 헤더 + 콘텐츠 영역 구조
 * - 관리자 인증 확인 (미인증 시 로그인 페이지로 리다이렉트)
 * - 2차 비밀번호 인증 확인
 * - 브레드크럼 네비게이션 지원
 */

import { ReactNode, useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import BOSidebar from "./BOSidebar";
import BOHeader from "./BOHeader";
import BOSecondaryPinModal from "./BOSecondaryPinModal";
import { useAdminAuth } from "@/hooks/useAdminAuth";

interface BOLayoutProps {
  children: ReactNode;
  breadcrumb?: string[];
}

const BOLayout = ({ children, breadcrumb }: BOLayoutProps) => {
  const { isAdmin, isSecondaryVerified } = useAdminAuth();
  const [showPinModal, setShowPinModal] = useState(false);

  useEffect(() => {
    if (isAdmin && !isSecondaryVerified) {
      setShowPinModal(true);
    }
  }, [isAdmin, isSecondaryVerified]);

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  const handlePinSuccess = () => {
    setShowPinModal(false);
  };

  return (
    <>
      <BOSecondaryPinModal open={showPinModal} onSuccess={handlePinSuccess} />
      
      <div className="min-h-screen flex bg-muted/30">
        <BOSidebar />
        <div className="flex-1 flex flex-col">
          <BOHeader breadcrumb={breadcrumb} />
          <main className="flex-1 p-6 overflow-auto">
            {isSecondaryVerified ? children : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground">2차 비밀번호 인증이 필요합니다.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </>
  );
};

export default BOLayout;
