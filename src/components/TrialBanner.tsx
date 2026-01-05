/**
 * TrialBanner.tsx
 * 
 * 체험 모드 안내 배너
 * - 페이지 상단에 고정되어 체험 모드임을 안내
 * - 데이터가 저장되지 않음을 경고
 */

import { AlertTriangle } from "lucide-react";

const TrialBanner = () => {
  return (
    <div className="bg-amber-500 text-amber-950 py-2 px-4 text-center text-sm font-medium flex items-center justify-center gap-2">
      <AlertTriangle className="h-4 w-4" />
      <span>
        현재 체험 모드입니다. 작성하신 데이터는 저장되지 않으며 페이지를 벗어나면 삭제됩니다.
      </span>
    </div>
  );
};

export default TrialBanner;
