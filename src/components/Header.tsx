/**
 * Header.tsx
 * 
 * 공통 헤더 컴포넌트 (비로그인/로그인 공용)
 * - 로고, 네비게이션 메뉴, 로그인/사용자 드롭다운
 * - 모바일 반응형 햄버거 메뉴 지원
 * - 관리자 로그인 시 백오피스 접근 메뉴 표시
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, LogIn, Crown, User, LogOut, Settings, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import logo from "@/assets/welcomelog-logo.png";

interface NavItem {
  label: string;
  href: string;
  isLink?: boolean;
}

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { isAdmin, adminUser, logout } = useAdminAuth();

  const navItems: NavItem[] = [
    { label: "웰컴록을 소개합니다", href: "/about", isLink: true },
    { label: "FAQ", href: "/faq", isLink: true },
    { label: "공지 및 이벤트", href: "/notice", isLink: true },
    { label: "웰컴록 구독하기", href: "/subscription", isLink: true },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="웰컴록 로고" className="h-16 w-auto" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            item.isLink ? (
              item.href === "/subscription" ? (
                <Link
                  key={item.label}
                  to={item.href}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
                >
                  <Crown className="h-4 w-4" />
                  {item.label}
                </Link>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              )
            ) : (
              <a
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                {item.label}
              </a>
            )
          ))}
        </nav>

        {/* Login/User Button */}
        <div className="hidden md:flex items-center gap-4">
          {isAdmin ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-medium">{adminUser?.name}</span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-popover">
                <DropdownMenuItem className="text-muted-foreground text-xs cursor-default">
                  {adminUser?.email}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/backoffice")} className="cursor-pointer">
                  <Settings className="h-4 w-4 mr-2" />
                  Back Office 접근하기
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/my-page")} className="cursor-pointer">
                  <User className="h-4 w-4 mr-2" />
                  마이페이지
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                  <LogOut className="h-4 w-4 mr-2" />
                  로그아웃
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="ghost" size="sm" className="gap-2 text-foreground" asChild>
              <Link to="/login">
                <LogIn className="h-4 w-4" />
                로그인
              </Link>
            </Button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="메뉴 열기"
        >
          {isMenuOpen ? (
            <X className="h-6 w-6 text-foreground" />
          ) : (
            <Menu className="h-6 w-6 text-foreground" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-border bg-card">
          <nav className="container py-4 flex flex-col gap-4">
            {navItems.map((item) => (
              item.isLink ? (
                item.href === "/subscription" ? (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80 py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Crown className="h-4 w-4" />
                    {item.label}
                  </Link>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                )
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </a>
              )
            ))}
            
            {isAdmin ? (
              <>
                <div className="border-t border-border pt-4 mt-2">
                  <div className="flex items-center gap-2 py-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <span className="font-medium">{adminUser?.name}</span>
                  </div>
                  <Link
                    to="/backoffice"
                    className="flex items-center gap-2 text-sm font-medium text-foreground py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Settings className="h-4 w-4" />
                    Back Office 접근하기
                  </Link>
                  <Link
                    to="/my-page"
                    className="flex items-center gap-2 text-sm font-medium text-muted-foreground py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    마이페이지
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="flex items-center gap-2 text-sm font-medium text-destructive py-2 w-full"
                  >
                    <LogOut className="h-4 w-4" />
                    로그아웃
                  </button>
                </div>
              </>
            ) : (
              <Button variant="ghost" size="sm" className="gap-2 justify-start" asChild>
                <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                  <LogIn className="h-4 w-4" />
                  로그인
                </Link>
              </Button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
