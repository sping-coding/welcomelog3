import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import BOSidebar from "./BOSidebar";
import BOHeader from "./BOHeader";
import { useAdminAuth } from "@/hooks/useAdminAuth";

interface BOLayoutProps {
  children: ReactNode;
  breadcrumb?: string[];
}

const BOLayout = ({ children, breadcrumb }: BOLayoutProps) => {
  const { isAdmin } = useAdminAuth();

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen flex bg-muted/30">
      <BOSidebar />
      <div className="flex-1 flex flex-col">
        <BOHeader breadcrumb={breadcrumb} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default BOLayout;
