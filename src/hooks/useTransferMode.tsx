/**
 * useTransferMode.tsx
 * 
 * 웰컴록 권한 양도 관리 훅
 * - 양도 요청/수락/거절 처리
 * - 비회원 양도 시 임시 비밀번호 관리
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 현재 localStorage 사용 → Firestore로 마이그레이션 필요
 * 
 * 1. Firestore - transfers 컬렉션
 *    {
 *      id: string,                 // 자동 생성 문서 ID
 *      welcomeLogId: string,       // 양도할 웰컴록 ID
 *      welcomeLogName: string,     // 웰컴록 이름
 *      fromUserId: string,         // 양도자 UID
 *      fromUserName: string,       // 양도자 이름
 *      fromUserEmail: string,      // 양도자 이메일
 *      toUserEmail: string,        // 양수자 이메일
 *      isNonMember: boolean,       // 비회원 여부
 *      tempPassword?: string,      // 비회원용 임시 비밀번호 (암호화)
 *      status: "pending" | "accepted" | "rejected",
 *      createdAt: Timestamp,
 *      acceptedAt?: Timestamp,
 *      rejectedAt?: Timestamp
 *    }
 * 
 * 2. 양도 요청 (addTransfer)
 *    - transfers 컬렉션에 새 문서 생성
 *    - status: "pending"
 *    - 비회원인 경우 isNonMember: true, tempPassword 생성
 * 
 * 3. 양도 수락 (acceptTransfer)
 *    - transfers/{id} 문서 업데이트: status: "accepted"
 *    - welcomeLogs/{welcomeLogId} 문서 업데이트:
 *      - ownerId: 새 소유자 UID
 *      - isTransferred: true (원 소유자 관점)
 *    - 비회원인 경우 users 컬렉션에 임시 회원 생성
 * 
 * 4. 양도 거절 (rejectTransfer)
 *    - transfers/{id} 문서 업데이트: status: "rejected"
 * 
 * 5. 대기 중인 양도 조회 (getPendingTransferForUser)
 *    - 쿼리: where("toUserEmail", "==", email)
 *           .where("status", "==", "pending")
 * 
 * 6. 비회원 로그인 검증 (checkNonMemberLogin)
 *    - 쿼리: where("toUserEmail", "==", email)
 *           .where("isNonMember", "==", true)
 *           .where("status", "==", "pending")
 *    - 임시 비밀번호 검증
 * 
 * 7. 알림 발송 (Cloud Functions)
 *    - 양도 요청 시 양수자에게 이메일 알림
 *    - 비회원인 경우 임시 비밀번호 포함 이메일 발송
 * ========================================
 */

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
  cancelTransfer: (welcomeLogId: string) => void;
  
  // 테스트용: 특정 웰컴록의 양도 상태를 pending으로 리셋
  resetTransferToPending: (welcomeLogId: string) => void;
  
  // 양도된 웰컴록 목록 (원래 소유자 기준)
  transferredWelcomeLogs: string[];
  addTransferredWelcomeLog: (welcomeLogId: string) => void;
  removeTransferredWelcomeLog: (welcomeLogId: string) => void;
  
  // 양도받은 웰컴록 목록 (새 소유자 기준)
  receivedWelcomeLogs: string[];
  
  // 현재 사용자에게 대기 중인 양도가 있는지
  getPendingTransferForUser: (email: string) => TransferData | undefined;
  
  // 특정 웰컴록의 대기 중인 양도 정보 가져오기
  getPendingTransferForWelcomeLog: (welcomeLogId: string) => TransferData | undefined;
  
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

  const cancelTransfer = (welcomeLogId: string) => {
    setPendingTransfers((prev) =>
      prev.map((t) =>
        t.welcomeLogId === welcomeLogId ? { ...t, status: "rejected" as const } : t
      )
    );
    // 양도된 웰컴록 목록에서 제거
    setTransferredWelcomeLogs((prev) => prev.filter((id) => id !== welcomeLogId));
  };

  // 테스트용: 특정 웰컴록의 양도 상태를 pending으로 리셋
  const resetTransferToPending = (welcomeLogId: string) => {
    setPendingTransfers((prev) =>
      prev.map((t) =>
        t.welcomeLogId === welcomeLogId ? { ...t, status: "pending" as const } : t
      )
    );
    // 양도된 목록에 없으면 추가
    setTransferredWelcomeLogs((prev) => 
      prev.includes(welcomeLogId) ? prev : [...prev, welcomeLogId]
    );
  };

  const addTransferredWelcomeLog = (welcomeLogId: string) => {
    setTransferredWelcomeLogs((prev) => [...prev, welcomeLogId]);
  };

  const removeTransferredWelcomeLog = (welcomeLogId: string) => {
    setTransferredWelcomeLogs((prev) => prev.filter((id) => id !== welcomeLogId));
  };

  const getPendingTransferForUser = (email: string) => {
    return pendingTransfers.find(
      (t) => t.toUserEmail === email && t.status === "pending"
    );
  };

  const getPendingTransferForWelcomeLog = (welcomeLogId: string) => {
    return pendingTransfers.find(
      (t) => t.welcomeLogId === welcomeLogId && t.status === "pending"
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
        cancelTransfer,
        resetTransferToPending,
        transferredWelcomeLogs,
        addTransferredWelcomeLog,
        removeTransferredWelcomeLog,
        receivedWelcomeLogs,
        getPendingTransferForUser,
        getPendingTransferForWelcomeLog,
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
