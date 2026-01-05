/**
 * BOLayout.tsx
 * 
 * 백오피스 공통 레이아웃 컴포넌트
 * - 사이드바 + 헤더 + 콘텐츠 영역 구조
 * - 관리자 인증 확인 (미인증 시 로그인 페이지로 리다이렉트)
 * - 브레드크럼 네비게이션 지원
 */

import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import BOSidebar from "./BOSidebar";
import BOHeader from "./BOHeader";
import { useAdminAuth } from "@/hooks/useAdminAuth";

interface BOLayoutProps {
  children: ReactNode;
  breadcrumb?: string[];
}

const BOLayout = ({ children, breadcrumb }: BOLayoutProps) => {
  const { isAdmin } = useAdminAuth();

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-muted/30">
      <BOSidebar />
      <div className="flex-1 flex flex-col">
        <BOHeader breadcrumb={breadcrumb} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default BOLayout;
