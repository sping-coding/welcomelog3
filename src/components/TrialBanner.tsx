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
