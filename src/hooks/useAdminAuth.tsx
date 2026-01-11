/**
 * useAdminAuth.tsx
 * 
 * 관리자 인증 Context 및 Hook
 * - 관리자 로그인/로그아웃 기능
 * - localStorage를 통한 인증 상태 유지
 * - Mock 관리자 계정으로 인증 처리
 * - 2차 비밀번호(PIN) 인증 시스템
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface AdminUser {
  email: string;
  name: string;
  secondaryPin?: string; // 2차 비밀번호
}

interface AdminAuthContextType {
  isAdmin: boolean;
  isSecondaryVerified: boolean;
  adminUser: AdminUser | null;
  login: (email: string, password: string) => boolean;
  verifySecondaryPin: (pin: string) => boolean;
  logout: () => void;
  updatePassword: (type: "primary" | "secondary", newPassword: string) => boolean;
  getAdminByEmail: (email: string) => AdminUser | undefined;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

// Mock admin accounts with secondary PIN
const ADMIN_ACCOUNTS = [
  { email: "seonghwan.kim@welcomelog.com", password: "shadmin123!", name: "김성환", secondaryPin: "0000" },
  { email: "insu.park@welcomelog.com", password: "isadmin123!", name: "박인수", secondaryPin: "0000" },
];

export const AdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isSecondaryVerified, setIsSecondaryVerified] = useState(false);

  useEffect(() => {
    const savedAdmin = localStorage.getItem("welcomelog_admin");
    const savedSecondaryVerified = sessionStorage.getItem("welcomelog_secondary_verified");
    if (savedAdmin) {
      setAdminUser(JSON.parse(savedAdmin));
    }
    if (savedSecondaryVerified === "true") {
      setIsSecondaryVerified(true);
    }
  }, []);

  const login = (email: string, password: string): boolean => {
    const admin = ADMIN_ACCOUNTS.find(
      (acc) => acc.email === email && acc.password === password
    );
    
    if (admin) {
      const user = { email: admin.email, name: admin.name, secondaryPin: admin.secondaryPin };
      setAdminUser(user);
      localStorage.setItem("welcomelog_admin", JSON.stringify(user));
      setIsSecondaryVerified(false);
      sessionStorage.removeItem("welcomelog_secondary_verified");
      return true;
    }
    return false;
  };

  const verifySecondaryPin = (pin: string): boolean => {
    if (!adminUser) return false;
    
    const admin = ADMIN_ACCOUNTS.find((acc) => acc.email === adminUser.email);
    if (admin && admin.secondaryPin === pin) {
      setIsSecondaryVerified(true);
      sessionStorage.setItem("welcomelog_secondary_verified", "true");
      return true;
    }
    return false;
  };

  const updatePassword = (type: "primary" | "secondary", newPassword: string): boolean => {
    if (!adminUser) return false;
    
    const adminIndex = ADMIN_ACCOUNTS.findIndex((acc) => acc.email === adminUser.email);
    if (adminIndex === -1) return false;
    
    if (type === "primary") {
      ADMIN_ACCOUNTS[adminIndex].password = newPassword;
    } else {
      ADMIN_ACCOUNTS[adminIndex].secondaryPin = newPassword;
      const updatedUser = { ...adminUser, secondaryPin: newPassword };
      setAdminUser(updatedUser);
      localStorage.setItem("welcomelog_admin", JSON.stringify(updatedUser));
    }
    return true;
  };

  const getAdminByEmail = (email: string): AdminUser | undefined => {
    const admin = ADMIN_ACCOUNTS.find((acc) => acc.email === email);
    if (admin) {
      return { email: admin.email, name: admin.name, secondaryPin: admin.secondaryPin };
    }
    return undefined;
  };

  const logout = () => {
    setAdminUser(null);
    setIsSecondaryVerified(false);
    localStorage.removeItem("welcomelog_admin");
    sessionStorage.removeItem("welcomelog_secondary_verified");
  };

  return (
    <AdminAuthContext.Provider value={{ 
      isAdmin: !!adminUser, 
      isSecondaryVerified,
      adminUser, 
      login, 
      verifySecondaryPin,
      logout,
      updatePassword,
      getAdminByEmail
    }}>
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
