/**
 * useWelcomeLog.tsx
 * 
 * 웰컴록 데이터 관리 커스텀 훅
 * 
 * ========================================
 * 🔥 FIREBASE 연동 시 변경사항
 * ========================================
 * 
 * 현재 localStorage를 사용하지만, Firebase 연동 시:
 * 1. welcomeLogService의 함수들이 Firestore를 사용하도록 변경
 * 2. 실시간 업데이트가 필요하면 onSnapshot() 사용
 * 3. 인증된 사용자의 UID를 ownerId로 사용
 * 
 * 실시간 업데이트 예시:
 * useEffect(() => {
 *   const q = query(
 *     collection(db, "welcomeLogs"),
 *     where("ownerId", "==", currentUser.uid)
 *   );
 *   
 *   const unsubscribe = onSnapshot(q, (snapshot) => {
 *     const logs = snapshot.docs.map(doc => ({
 *       id: doc.id,
 *       ...doc.data()
 *     }));
 *     setWelcomeLogs(logs);
 *   });
 *   
 *   return () => unsubscribe();
 * }, [currentUser]);
 * ========================================
 */

import { useState, useEffect, useCallback } from "react";
import { WelcomeLogData } from "@/types/welcomeLog";
import {
  createWelcomeLog,
  getWelcomeLogsByOwner,
  getWelcomeLogById,
  updateWelcomeLog,
  deleteWelcomeLog,
  getAllWelcomeLogsForList,
} from "@/services/welcomeLogService";

// TODO: Firebase 연동 시 실제 인증된 사용자 UID 사용
// import { auth } from "@/lib/firebase";
// const currentUserId = auth.currentUser?.uid;

// 임시 사용자 ID (Firebase 연동 전)
const TEMP_USER_ID = "user_temp_001";

export const useWelcomeLog = () => {
  const [welcomeLogs, setWelcomeLogs] = useState<WelcomeLogData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 웰컴록 목록 불러오기
  const fetchWelcomeLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const logs = await getWelcomeLogsByOwner(TEMP_USER_ID);
      setWelcomeLogs(logs);
    } catch (err) {
      console.error("웰컴록 목록 조회 실패:", err);
      setError("웰컴록 목록을 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 초기 로드
  useEffect(() => {
    fetchWelcomeLogs();
  }, [fetchWelcomeLogs]);

  // 새 웰컴록 생성
  const createNewWelcomeLog = useCallback(
    async (data: Omit<WelcomeLogData, "id" | "createdAt" | "updatedAt" | "ownerId">) => {
      try {
        const newLog = await createWelcomeLog({
          ...data,
          ownerId: TEMP_USER_ID,
        });
        
        setWelcomeLogs(prev => [newLog, ...prev]);
        return newLog;
      } catch (err) {
        console.error("웰컴록 생성 실패:", err);
        throw err;
      }
    },
    []
  );

  // 웰컴록 업데이트
  const updateExistingWelcomeLog = useCallback(
    async (id: string, data: Partial<WelcomeLogData>) => {
      try {
        const updated = await updateWelcomeLog(id, data);
        if (updated) {
          setWelcomeLogs(prev =>
            prev.map(log => (log.id === id ? updated : log))
          );
        }
        return updated;
      } catch (err) {
        console.error("웰컴록 업데이트 실패:", err);
        throw err;
      }
    },
    []
  );

  // 웰컴록 삭제
  const deleteExistingWelcomeLog = useCallback(async (id: string) => {
    try {
      const success = await deleteWelcomeLog(id);
      if (success) {
        setWelcomeLogs(prev => prev.filter(log => log.id !== id));
      }
      return success;
    } catch (err) {
      console.error("웰컴록 삭제 실패:", err);
      throw err;
    }
  }, []);

  // 단일 웰컴록 조회
  const getWelcomeLog = useCallback(async (id: string) => {
    try {
      return await getWelcomeLogById(id);
    } catch (err) {
      console.error("웰컴록 조회 실패:", err);
      throw err;
    }
  }, []);

  // 목록용 포맷된 데이터 조회
  const getFormattedList = useCallback(async () => {
    try {
      return await getAllWelcomeLogsForList(TEMP_USER_ID);
    } catch (err) {
      console.error("웰컴록 목록 조회 실패:", err);
      throw err;
    }
  }, []);

  return {
    welcomeLogs,
    isLoading,
    error,
    fetchWelcomeLogs,
    createWelcomeLog: createNewWelcomeLog,
    updateWelcomeLog: updateExistingWelcomeLog,
    deleteWelcomeLog: deleteExistingWelcomeLog,
    getWelcomeLog,
    getFormattedList,
  };
};

export default useWelcomeLog;
