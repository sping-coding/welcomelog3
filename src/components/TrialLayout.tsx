/**
 * TrialLayout.tsx
 * 
 * 체험 모드 레이아웃 컴포넌트
 * - 체험 모드 배너와 함께 하위 컴포넌트 렌더링
 * - /trial 경로 진입 시 체험 모드 자동 활성화
 */

import { ReactNode, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import TrialBanner from "./TrialBanner";
import { useTrialMode } from "@/hooks/useTrialMode";

interface TrialLayoutProps {
  children: ReactNode;
}

const TrialLayout = ({ children }: TrialLayoutProps) => {
  const { setTrialMode } = useTrialMode();
  const location = useLocation();

  useEffect(() => {
    // 체험 모드 경로에 있으면 체험 모드 활성화
    if (location.pathname.startsWith("/trial")) {
      setTrialMode(true);
    }
  }, [location.pathname, setTrialMode]);

  return (
    <div className="min-h-screen flex flex-col">
      <TrialBanner />
      {children}
    </div>
  );
};

export default TrialLayout;
