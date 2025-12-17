import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, PlusCircle, ChevronDown, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/welcomelog-logo.png";

interface AuthHeaderProps {
  currentPage?: "my-welcomelog" | "faq" | "notice" | "customize-welcomelog" | "customize-guestbook" | "customize-qr" | "payment-confirm" | "creation-complete";
}

const AuthHeader = ({ currentPage }: AuthHeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const userName = "User_Name"; // TODO: 실제 사용자 이름으로 대체

  const navItems = [
    { label: "나의 웰컴록", href: "/my-welcomelog", key: "my-welcomelog" },
    { label: "FAQ", href: "#faq", key: "faq" },
    { label: "공지 및 이벤트", href: "#notice", key: "notice" },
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
            ) : item.href.startsWith("#") ? (
              <a
                key={item.key}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  currentPage === item.key 
                    ? "text-primary border-b-2 border-primary pb-1" 
                    : "text-muted-foreground"
                }`}
              >
                {item.label}
              </a>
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
          <Link 
            to="/my-page" 
            className="flex items-center gap-1 text-sm hover:text-primary transition-colors"
          >
            <span className="text-muted-foreground">{userName}님, 환영합니다.</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </Link>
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
              ) : item.href.startsWith("#") ? (
                <a
                  key={item.key}
                  href={item.href}
                  className={`text-sm font-medium transition-colors hover:text-primary py-2 ${
                    currentPage === item.key ? "text-primary" : "text-muted-foreground"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </a>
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
            <div className="text-sm text-muted-foreground">
              {userName}님, 환영합니다.
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default AuthHeader;
