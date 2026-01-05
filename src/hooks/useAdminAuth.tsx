/**
 * useAdminAuth.tsx
 * 
 * 관리자 인증 Context 및 Hook
 * - 관리자 로그인/로그아웃 기능
 * - localStorage를 통한 인증 상태 유지
 * - Mock 관리자 계정으로 인증 처리
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AdminUser {
  email: string;
  name: string;
}

interface AdminAuthContextType {
  isAdmin: boolean;
  adminUser: AdminUser | null;
  login: (email: string, password: string) => boolean;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

// Mock admin accounts
const ADMIN_ACCOUNTS = [
  { email: "seonghwan.kim@welcomelog.com", password: "shadmin123!", name: "김성환" },
  { email: "insu.park@welcomelog.com", password: "isadmin123!", name: "박인수" },
];

export const AdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  useEffect(() => {
    const savedAdmin = localStorage.getItem("welcomelog_admin");
    if (savedAdmin) {
      setAdminUser(JSON.parse(savedAdmin));
    }
  }, []);

  const login = (email: string, password: string): boolean => {
    const admin = ADMIN_ACCOUNTS.find(
      (acc) => acc.email === email && acc.password === password
    );
    
    if (admin) {
      const user = { email: admin.email, name: admin.name };
      setAdminUser(user);
      localStorage.setItem("welcomelog_admin", JSON.stringify(user));
      return true;
    }
    return false;
  };

  const logout = () => {
    setAdminUser(null);
    localStorage.removeItem("welcomelog_admin");
  };

  return (
    <AdminAuthContext.Provider value={{ isAdmin: !!adminUser, adminUser, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
};
