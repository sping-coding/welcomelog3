/**
 * AuthHeader.tsx
 * 
 * 인증된 사용자용 헤더 컴포넌트
 * - 나의 웰컴록, FAQ, 공지사항, 구독 네비게이션
 * - 웰컴록 생성하기 버튼
 * - 현재 페이지 하이라이트 표시
 * - 모바일 반응형 지원
 */

import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, PlusCircle, ChevronDown, Crown, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/welcomelog-logo.png";

interface AuthHeaderProps {
  currentPage?: "my-welcomelog" | "faq" | "notice" | "customize-welcomelog" | "customize-guestbook" | "customize-qr" | "payment-confirm" | "creation-complete" | "subscription-payment" | "subscription-complete";
}

const AuthHeader = ({ currentPage }: AuthHeaderProps) => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userName = "User_Name"; // TODO: 실제 사용자 이름으로 대체

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    // TODO: 실제 로그아웃 로직 구현
    setIsUserMenuOpen(false);
    navigate("/");
  };

  const navItems = [
    { label: "나의 웰컴록", href: "/my-welcomelog", key: "my-welcomelog" },
    { label: "FAQ", href: "/faq", key: "faq" },
    { label: "공지 및 이벤트", href: "/notice", key: "notice" },
    { label: "웰컴록 구독하기", href: "/subscription", key: "subscription", isSubscription: true },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-secondary">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="웰컴록 로고" className="h-12 w-auto" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            item.isSubscription ? (
              <Link
                key={item.key}
                to={item.href}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
              >
                <Crown className="h-4 w-4" />
                {item.label}
              </Link>
            ) : (
              <Link
                key={item.key}
                to={item.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  currentPage === item.key 
                    ? "text-primary border-b-2 border-primary pb-1" 
                    : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            )
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link to="/create-welcomelog">
            <Button variant="ghost" size="sm" className="gap-2 text-foreground">
              <PlusCircle className="h-4 w-4" />
              웰컴록 생성하기
            </Button>
          </Link>
          {/* 사용자 메뉴 드롭다운 */}
          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="text-sm hover:text-primary transition-colors text-foreground flex items-center gap-1"
            >
              {userName}님, 환영합니다.
              <ChevronDown className={`h-4 w-4 transition-transform ${isUserMenuOpen ? "rotate-180" : ""}`} />
            </button>
            
            {isUserMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-card border border-border rounded-lg shadow-lg py-2 z-50">
                <Link
                  to="/my-page"
                  onClick={() => setIsUserMenuOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  <User className="h-4 w-4" />
                  마이페이지
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors w-full text-left"
                >
                  <LogOut className="h-4 w-4" />
                  로그아웃
                </button>
              </div>
            )}
          </div>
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
              item.isSubscription ? (
                <Link
                  key={item.key}
                  to={item.href}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80 py-2"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Crown className="h-4 w-4" />
                  {item.label}
                </Link>
              ) : (
                <Link
                  key={item.key}
                  to={item.href}
                  className={`text-sm font-medium transition-colors hover:text-primary py-2 ${
                    currentPage === item.key ? "text-primary" : "text-muted-foreground"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              )
            ))}
            <div className="pt-2 border-t border-border">
              <Link to="/create-welcomelog" onClick={() => setIsMenuOpen(false)}>
                <Button variant="ghost" size="sm" className="gap-2 justify-start w-full">
                  <PlusCircle className="h-4 w-4" />
                  웰컴록 생성하기
                </Button>
              </Link>
            </div>
            <div className="flex flex-col gap-2 pt-2 border-t border-border">
              <Link 
                to="/my-page" 
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-2 text-sm text-foreground hover:text-primary py-2"
              >
                <User className="h-4 w-4" />
                마이페이지
              </Link>
              <button 
                onClick={() => {
                  setIsMenuOpen(false);
                  handleLogout();
                }}
                className="flex items-center gap-2 text-sm text-foreground hover:text-primary py-2"
              >
                <LogOut className="h-4 w-4" />
                로그아웃
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default AuthHeader;
