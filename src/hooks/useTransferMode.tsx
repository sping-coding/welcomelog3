import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface TransferData {
  welcomeLogId: string;
  welcomeLogName: string;
  fromUserName: string;
  fromUserEmail: string;
  toUserEmail: string;
  isNonMember: boolean;
  tempPassword?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
}

interface TransferModeContextType {
  // 양도 데이터 관리
  pendingTransfers: TransferData[];
  addTransfer: (data: Omit<TransferData, "status" | "createdAt">) => void;
  acceptTransfer: (welcomeLogId: string) => void;
  rejectTransfer: (welcomeLogId: string) => void;
  
  // 양도된 웰컴록 목록 (원래 소유자 기준)
  transferredWelcomeLogs: string[];
  addTransferredWelcomeLog: (welcomeLogId: string) => void;
  
  // 양도받은 웰컴록 목록 (새 소유자 기준)
  receivedWelcomeLogs: string[];
  
  // 현재 사용자에게 대기 중인 양도가 있는지
  getPendingTransferForUser: (email: string) => TransferData | undefined;
  
  // 임시 회원 여부
  isTemporaryMember: boolean;
  setIsTemporaryMember: (value: boolean) => void;
  
  // 비회원 로그인 처리
  checkNonMemberLogin: (email: string, password: string) => TransferData | undefined;
}

const TransferModeContext = createContext<TransferModeContextType | undefined>(undefined);

const TRANSFER_STORAGE_KEY = "welcomelog_transfers";
const TRANSFERRED_LOGS_KEY = "welcomelog_transferred_logs";
const RECEIVED_LOGS_KEY = "welcomelog_received_logs";
const TEMP_MEMBER_KEY = "welcomelog_temp_member";

export const TransferModeProvider = ({ children }: { children: ReactNode }) => {
  const [pendingTransfers, setPendingTransfers] = useState<TransferData[]>([]);
  const [transferredWelcomeLogs, setTransferredWelcomeLogs] = useState<string[]>([]);
  const [receivedWelcomeLogs, setReceivedWelcomeLogs] = useState<string[]>([]);
  const [isTemporaryMember, setIsTemporaryMember] = useState(false);

  // localStorage에서 초기 데이터 로드
  useEffect(() => {
    const storedTransfers = localStorage.getItem(TRANSFER_STORAGE_KEY);
    const storedTransferredLogs = localStorage.getItem(TRANSFERRED_LOGS_KEY);
    const storedReceivedLogs = localStorage.getItem(RECEIVED_LOGS_KEY);
    const storedTempMember = localStorage.getItem(TEMP_MEMBER_KEY);
    
    if (storedTransfers) {
      setPendingTransfers(JSON.parse(storedTransfers));
    }
    if (storedTransferredLogs) {
      setTransferredWelcomeLogs(JSON.parse(storedTransferredLogs));
    }
    if (storedReceivedLogs) {
      setReceivedWelcomeLogs(JSON.parse(storedReceivedLogs));
    }
    if (storedTempMember) {
      setIsTemporaryMember(JSON.parse(storedTempMember));
    }
  }, []);

  // 데이터 변경 시 localStorage에 저장
  useEffect(() => {
    localStorage.setItem(TRANSFER_STORAGE_KEY, JSON.stringify(pendingTransfers));
  }, [pendingTransfers]);

  useEffect(() => {
    localStorage.setItem(TRANSFERRED_LOGS_KEY, JSON.stringify(transferredWelcomeLogs));
  }, [transferredWelcomeLogs]);

  useEffect(() => {
    localStorage.setItem(RECEIVED_LOGS_KEY, JSON.stringify(receivedWelcomeLogs));
  }, [receivedWelcomeLogs]);

  useEffect(() => {
    localStorage.setItem(TEMP_MEMBER_KEY, JSON.stringify(isTemporaryMember));
  }, [isTemporaryMember]);

  const addTransfer = (data: Omit<TransferData, "status" | "createdAt">) => {
    const newTransfer: TransferData = {
      ...data,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    setPendingTransfers((prev) => [...prev, newTransfer]);
  };

  const acceptTransfer = (welcomeLogId: string) => {
    setPendingTransfers((prev) =>
      prev.map((t) =>
        t.welcomeLogId === welcomeLogId ? { ...t, status: "accepted" as const } : t
      )
    );
    
    // 양도받은 웰컴록 목록에 추가
    setReceivedWelcomeLogs((prev) => [...prev, welcomeLogId]);
  };

  const rejectTransfer = (welcomeLogId: string) => {
    setPendingTransfers((prev) =>
      prev.map((t) =>
        t.welcomeLogId === welcomeLogId ? { ...t, status: "rejected" as const } : t
      )
    );
  };

  const addTransferredWelcomeLog = (welcomeLogId: string) => {
    setTransferredWelcomeLogs((prev) => [...prev, welcomeLogId]);
  };

  const getPendingTransferForUser = (email: string) => {
    return pendingTransfers.find(
      (t) => t.toUserEmail === email && t.status === "pending"
    );
  };

  const checkNonMemberLogin = (email: string, password: string) => {
    return pendingTransfers.find(
      (t) => 
        t.toUserEmail === email && 
        t.isNonMember && 
        t.tempPassword === password &&
        t.status === "pending"
    );
  };

  return (
    <TransferModeContext.Provider
      value={{
        pendingTransfers,
        addTransfer,
        acceptTransfer,
        rejectTransfer,
        transferredWelcomeLogs,
        addTransferredWelcomeLog,
        receivedWelcomeLogs,
        getPendingTransferForUser,
        isTemporaryMember,
        setIsTemporaryMember,
        checkNonMemberLogin,
      }}
    >
      {children}
    </TransferModeContext.Provider>
  );
};

export const useTransferMode = () => {
  const context = useContext(TransferModeContext);
  if (context === undefined) {
    throw new Error("useTransferMode must be used within a TransferModeProvider");
  }
  return context;
};
