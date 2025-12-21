import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Megaphone,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Shield,
  UserCog,
  Activity,
  ClipboardList,
  Ticket,
} from "lucide-react";
import { cn } from "@/lib/utils";
import logo from "@/assets/welcomelog-logo.png";

interface MenuItem {
  label: string;
  icon: React.ElementType;
  href?: string;
  children?: { label: string; href: string }[];
}

const menuItems: MenuItem[] = [
  {
    label: "대시보드",
    icon: LayoutDashboard,
    href: "/backoffice",
  },
  {
    label: "회원관리",
    icon: Users,
    children: [
      { label: "회원 통합 조회", href: "/backoffice/members" },
    ],
  },
  {
    label: "웰컴록 관리",
    icon: FileText,
    children: [
      { label: "웰컴록 현황", href: "/backoffice/welcomelogs" },
    ],
  },
  {
    label: "구독/결제 관리",
    icon: CreditCard,
    children: [
      { label: "구독 현황", href: "/backoffice/subscriptions" },
      { label: "결제 내역", href: "/backoffice/payments" },
    ],
  },
  {
    label: "쿠폰 관리",
    icon: Ticket,
    children: [
      { label: "쿠폰 목록", href: "/backoffice/coupons" },
      { label: "쿠폰 배부", href: "/backoffice/coupon-distribution" },
    ],
  },
  {
    label: "콘텐츠 관리",
    icon: Megaphone,
    children: [
      { label: "공지사항 관리", href: "/backoffice/notices" },
      { label: "팝업 관리", href: "/backoffice/popups" },
      { label: "FAQ 관리", href: "/backoffice/faqs" },
    ],
  },
  {
    label: "고객지원",
    icon: MessageSquare,
    children: [
      { label: "1:1 문의", href: "/backoffice/inquiries" },
    ],
  },
  {
    label: "보안 관리",
    icon: Shield,
    children: [
      { label: "BO 사용자 관리", href: "/backoffice/security/users" },
      { label: "행위로그", href: "/backoffice/security/activity-logs" },
      { label: "감사로그", href: "/backoffice/security/audit-logs" },
    ],
  },
];

const BOSidebar = () => {
  const location = useLocation();
  const [openMenus, setOpenMenus] = useState<string[]>(["회원관리"]);

  const toggleMenu = (label: string) => {
    setOpenMenus((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label]
    );
  };

  const isActive = (href: string) => location.pathname === href;
  const isParentActive = (children?: { href: string }[]) =>
    children?.some((child) => location.pathname === child.href);

  return (
    <aside className="w-60 min-h-screen bg-[hsl(210,20%,20%)] text-white flex flex-col">
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-white/10">
        <Link to="/backoffice" className="flex items-center gap-2">
          <span className="text-lg font-bold text-white">WELCOMELOG</span>
        </Link>
      </div>
      <div className="px-4 py-2 text-xs text-white/60 uppercase tracking-wider">
        BACKOFFICE
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2">
        {menuItems.map((item) => (
          <div key={item.label}>
            {item.children ? (
              <>
                <button
                  onClick={() => toggleMenu(item.label)}
                  className={cn(
                    "w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors",
                    isParentActive(item.children)
                      ? "text-white bg-white/10"
                      : "text-white/70 hover:text-white hover:bg-white/5"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </div>
                  {openMenus.includes(item.label) ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>
                {openMenus.includes(item.label) && (
                  <div className="bg-black/20">
                    {item.children.map((child) => (
                      <Link
                        key={child.href}
                        to={child.href}
                        className={cn(
                          "flex items-center gap-2 pl-11 pr-4 py-2 text-sm transition-colors",
                          isActive(child.href)
                            ? "text-primary bg-primary/20 border-l-2 border-primary"
                            : "text-white/60 hover:text-white hover:bg-white/5"
                        )}
                      >
                        <span className={cn(
                          "w-1.5 h-1.5 rounded-full",
                          isActive(child.href) ? "bg-primary" : "bg-white/40"
                        )} />
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <Link
                to={item.href!}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 text-sm transition-colors",
                  isActive(item.href!)
                    ? "text-white bg-white/10"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            )}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default BOSidebar;
