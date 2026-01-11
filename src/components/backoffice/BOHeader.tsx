import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, User, Home, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import BOPasswordChangeModal from "./BOPasswordChangeModal";

interface BOHeaderProps {
  breadcrumb?: string[];
}

const BOHeader = ({ breadcrumb = [] }: BOHeaderProps) => {
  const navigate = useNavigate();
  const { adminUser, logout } = useAdminAuth();
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleGoToSite = () => {
    navigate("/");
  };

  return (
    <>
      <header className="h-14 bg-white border-b border-border flex items-center justify-between px-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">BACKOFFICE</span>
          {breadcrumb.map((item, index) => (
            <span key={index} className="flex items-center gap-2">
              <span className="text-muted-foreground">/</span>
              <span className={index === breadcrumb.length - 1 ? "text-foreground font-medium" : "text-muted-foreground"}>
                {item}
              </span>
            </span>
          ))}
        </div>

        {/* User Menu */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={handleGoToSite} className="gap-2">
            <Home className="h-4 w-4" />
            사이트로 이동
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-4 w-4 text-primary" />
                </div>
                <span>{adminUser?.name}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-popover">
              <DropdownMenuItem className="text-muted-foreground text-xs">
                {adminUser?.email}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setIsPasswordModalOpen(true)}>
                <KeyRound className="h-4 w-4 mr-2" />
                비밀번호 수정
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                <LogOut className="h-4 w-4 mr-2" />
                로그아웃
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <BOPasswordChangeModal 
        open={isPasswordModalOpen} 
        onOpenChange={setIsPasswordModalOpen} 
      />
    </>
  );
};

export default BOHeader;
