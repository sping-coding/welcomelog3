/**
 * BOPasswordChangeModal.tsx
 * 
 * 비밀번호 수정 모달
 * - 1차 비밀번호와 2차 비밀번호를 각각 수정 가능
 */

import { useState } from "react";
import { Eye, EyeOff, Lock, Key } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { toast } from "@/hooks/use-toast";

interface BOPasswordChangeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BOPasswordChangeModal = ({ open, onOpenChange }: BOPasswordChangeModalProps) => {
  const { updatePassword } = useAdminAuth();
  
  // 1차 비밀번호 상태
  const [currentPrimaryPassword, setCurrentPrimaryPassword] = useState("");
  const [newPrimaryPassword, setNewPrimaryPassword] = useState("");
  const [confirmPrimaryPassword, setConfirmPrimaryPassword] = useState("");
  const [showCurrentPrimary, setShowCurrentPrimary] = useState(false);
  const [showNewPrimary, setShowNewPrimary] = useState(false);
  const [showConfirmPrimary, setShowConfirmPrimary] = useState(false);
  
  // 2차 비밀번호 상태
  const [currentSecondaryPin, setCurrentSecondaryPin] = useState("");
  const [newSecondaryPin, setNewSecondaryPin] = useState("");
  const [confirmSecondaryPin, setConfirmSecondaryPin] = useState("");

  const resetForm = () => {
    setCurrentPrimaryPassword("");
    setNewPrimaryPassword("");
    setConfirmPrimaryPassword("");
    setCurrentSecondaryPin("");
    setNewSecondaryPin("");
    setConfirmSecondaryPin("");
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  const handlePrimaryPasswordChange = () => {
    if (!currentPrimaryPassword || !newPrimaryPassword || !confirmPrimaryPassword) {
      toast({ title: "모든 필드를 입력해주세요.", variant: "destructive" });
      return;
    }
    if (newPrimaryPassword !== confirmPrimaryPassword) {
      toast({ title: "새 비밀번호가 일치하지 않습니다.", variant: "destructive" });
      return;
    }
    if (newPrimaryPassword.length < 8) {
      toast({ title: "비밀번호는 8자 이상이어야 합니다.", variant: "destructive" });
      return;
    }
    
    if (updatePassword("primary", newPrimaryPassword)) {
      toast({ title: "1차 비밀번호가 변경되었습니다." });
      resetForm();
      onOpenChange(false);
    } else {
      toast({ title: "비밀번호 변경에 실패했습니다.", variant: "destructive" });
    }
  };

  const handleSecondaryPinChange = () => {
    if (currentSecondaryPin.length !== 4 || newSecondaryPin.length !== 4 || confirmSecondaryPin.length !== 4) {
      toast({ title: "4자리 숫자를 모두 입력해주세요.", variant: "destructive" });
      return;
    }
    if (newSecondaryPin !== confirmSecondaryPin) {
      toast({ title: "새 2차 비밀번호가 일치하지 않습니다.", variant: "destructive" });
      return;
    }
    
    if (updatePassword("secondary", newSecondaryPin)) {
      toast({ title: "2차 비밀번호가 변경되었습니다." });
      resetForm();
      onOpenChange(false);
    } else {
      toast({ title: "비밀번호 변경에 실패했습니다.", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>비밀번호 수정</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="primary" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="primary" className="gap-2">
              <Lock className="h-4 w-4" />
              1차 비밀번호
            </TabsTrigger>
            <TabsTrigger value="secondary" className="gap-2">
              <Key className="h-4 w-4" />
              2차 비밀번호
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="primary" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>현재 비밀번호</Label>
              <div className="relative">
                <Input
                  type={showCurrentPrimary ? "text" : "password"}
                  value={currentPrimaryPassword}
                  onChange={(e) => setCurrentPrimaryPassword(e.target.value)}
                  placeholder="현재 비밀번호 입력"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowCurrentPrimary(!showCurrentPrimary)}
                >
                  {showCurrentPrimary ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>새 비밀번호</Label>
              <div className="relative">
                <Input
                  type={showNewPrimary ? "text" : "password"}
                  value={newPrimaryPassword}
                  onChange={(e) => setNewPrimaryPassword(e.target.value)}
                  placeholder="새 비밀번호 입력 (8자 이상)"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowNewPrimary(!showNewPrimary)}
                >
                  {showNewPrimary ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>새 비밀번호 확인</Label>
              <div className="relative">
                <Input
                  type={showConfirmPrimary ? "text" : "password"}
                  value={confirmPrimaryPassword}
                  onChange={(e) => setConfirmPrimaryPassword(e.target.value)}
                  placeholder="새 비밀번호 재입력"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowConfirmPrimary(!showConfirmPrimary)}
                >
                  {showConfirmPrimary ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>
            
            <DialogFooter className="pt-4">
              <Button variant="outline" onClick={handleClose}>취소</Button>
              <Button onClick={handlePrimaryPasswordChange}>변경</Button>
            </DialogFooter>
          </TabsContent>
          
          <TabsContent value="secondary" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>현재 2차 비밀번호</Label>
              <div className="flex justify-center">
                <InputOTP
                  maxLength={4}
                  value={currentSecondaryPin}
                  onChange={setCurrentSecondaryPin}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={1} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={2} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={3} className="w-12 h-12 text-lg" />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>새 2차 비밀번호</Label>
              <div className="flex justify-center">
                <InputOTP
                  maxLength={4}
                  value={newSecondaryPin}
                  onChange={setNewSecondaryPin}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={1} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={2} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={3} className="w-12 h-12 text-lg" />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>새 2차 비밀번호 확인</Label>
              <div className="flex justify-center">
                <InputOTP
                  maxLength={4}
                  value={confirmSecondaryPin}
                  onChange={setConfirmSecondaryPin}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={1} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={2} className="w-12 h-12 text-lg" />
                    <InputOTPSlot index={3} className="w-12 h-12 text-lg" />
                  </InputOTPGroup>
                </InputOTP>
              </div>
            </div>
            
            <DialogFooter className="pt-4">
              <Button variant="outline" onClick={handleClose}>취소</Button>
              <Button onClick={handleSecondaryPinChange}>변경</Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default BOPasswordChangeModal;
