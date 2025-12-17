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
