/**
 * BOSecondaryPinModal.tsx
 * 
 * 2차 비밀번호 입력 모달
 * - BO 접근 전 4자리 PIN 입력 필요
 */

import { useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { toast } from "@/hooks/use-toast";

interface BOSecondaryPinModalProps {
  open: boolean;
  onSuccess: () => void;
}

const BOSecondaryPinModal = ({ open, onSuccess }: BOSecondaryPinModalProps) => {
  const [pin, setPin] = useState("");
  const { verifySecondaryPin, adminUser } = useAdminAuth();

  const handleVerify = () => {
    if (pin.length !== 4) {
      toast({ title: "4자리 비밀번호를 입력해주세요.", variant: "destructive" });
      return;
    }

    if (verifySecondaryPin(pin)) {
      toast({ title: "인증되었습니다." });
      onSuccess();
    } else {
      toast({ title: "비밀번호가 일치하지 않습니다.", variant: "destructive" });
      setPin("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && pin.length === 4) {
      handleVerify();
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="max-w-sm" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-center">2차 비밀번호 입력</DialogTitle>
          <DialogDescription className="text-center">
            백오피스 접근을 위해 4자리 비밀번호를 입력해주세요.
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col items-center gap-4 py-4">
          <p className="text-sm text-muted-foreground">{adminUser?.name}님</p>
          
          <div onKeyDown={handleKeyDown}>
            <InputOTP
              maxLength={4}
              value={pin}
              onChange={setPin}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} className="w-12 h-12 text-lg" />
                <InputOTPSlot index={1} className="w-12 h-12 text-lg" />
                <InputOTPSlot index={2} className="w-12 h-12 text-lg" />
                <InputOTPSlot index={3} className="w-12 h-12 text-lg" />
              </InputOTPGroup>
            </InputOTP>
          </div>
          
          <Button onClick={handleVerify} className="w-full mt-2">
            확인
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BOSecondaryPinModal;
