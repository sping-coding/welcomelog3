import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, LogIn, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/welcomelog-logo.png";

interface NavItem {
  label: string;
  href: string;
  isLink?: boolean;
}

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems: NavItem[] = [
    { label: "웰컴록을 소개합니다", href: "/about", isLink: true },
    { label: "FAQ", href: "/faq", isLink: true },
    { label: "공지 및 이벤트", href: "/notice", isLink: true },
    { label: "웰컴록 구독하기", href: "/subscription", isLink: true },
  ];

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

        {/* Login Button */}
        <div className="hidden md:flex items-center gap-4">
          <Button variant="ghost" size="sm" className="gap-2 text-foreground" asChild>
            <Link to="/login">
              <LogIn className="h-4 w-4" />
              로그인
            </Link>
          </Button>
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
            <Button variant="ghost" size="sm" className="gap-2 justify-start" asChild>
              <Link to="/login" onClick={() => setIsMenuOpen(false)}>
                <LogIn className="h-4 w-4" />
                로그인
              </Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
