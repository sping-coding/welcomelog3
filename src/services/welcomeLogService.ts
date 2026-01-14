/**
 * welcomeLogService.ts
 * 
 * 웰컴록 데이터 관리 서비스
 * 
 * ========================================
 * 🔥 FIREBASE 연동 가이드
 * ========================================
 * 
 * 이 서비스는 현재 localStorage를 사용하여 데이터를 저장합니다.
 * Firebase 연동 시 아래 TODO 주석을 참고하여 Firestore로 변경하세요.
 * 
 * Firebase 패키지 설치 후:
 * 1. import { db } from "@/lib/firebase"; 주석 해제
 * 2. 각 함수의 Firebase 연동 코드 주석 해제
 * 3. localStorage 관련 코드 제거
 * ========================================
 */

import { 
  WelcomeLogData, 
  Visitor, 
  calculateStatus, 
  calculateDaysUntil 
} from "@/types/welcomeLog";

// TODO: Firebase 연동 시 주석 해제
// import { db } from "@/lib/firebase";
// import { 
//   collection, 
//   doc, 
//   addDoc, 
//   updateDoc, 
//   deleteDoc, 
//   getDocs, 
//   getDoc, 
//   query, 
//   where, 
//   orderBy,
//   Timestamp 
// } from "firebase/firestore";

const STORAGE_KEY = "welcomeLogs";
const VISITORS_KEY = "welcomeLogVisitors";

// ========================================
// 웰컴록 CRUD
// ========================================

/**
 * 새 웰컴록 생성
 * 
 * @param data - 웰컴록 데이터 (id, createdAt, updatedAt 제외)
 * @returns 생성된 웰컴록 데이터
 * 
 * ========================================
 * 🔥 FIREBASE 연동 (Firestore)
 * ========================================
 * 
 * const docRef = await addDoc(collection(db, "welcomeLogs"), {
 *   ...data,
 *   createdAt: Timestamp.now(),
 *   updatedAt: Timestamp.now(),
 * });
 * 
 * return { ...data, id: docRef.id, createdAt: new Date(), updatedAt: new Date() };
 * ========================================
 */
export const createWelcomeLog = async (
  data: Omit<WelcomeLogData, "id" | "createdAt" | "updatedAt">
): Promise<WelcomeLogData> => {
  const welcomeLogs = getWelcomeLogsFromStorage();
  
  const newWelcomeLog: WelcomeLogData = {
    ...data,
    id: `wl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  welcomeLogs.push(newWelcomeLog);
  saveWelcomeLogsToStorage(welcomeLogs);
  
  console.log("✅ 웰컴록 생성 완료:", newWelcomeLog.id);
  return newWelcomeLog;
};

/**
 * 웰컴록 목록 조회 (사용자별)
 * 
 * @param ownerId - 사용자 UID
 * @returns 해당 사용자의 웰컴록 목록
 * 
 * ========================================
 * 🔥 FIREBASE 연동 (Firestore)
 * ========================================
 * 
 * const q = query(
 *   collection(db, "welcomeLogs"),
 *   where("ownerId", "==", ownerId),
 *   orderBy("createdAt", "desc")
 * );
 * 
 * const snapshot = await getDocs(q);
 * return snapshot.docs.map(doc => ({
 *   id: doc.id,
 *   ...doc.data(),
 *   createdAt: doc.data().createdAt.toDate(),
 *   updatedAt: doc.data().updatedAt.toDate(),
 * })) as WelcomeLogData[];
 * ========================================
 */
export const getWelcomeLogsByOwner = async (
  ownerId: string
): Promise<WelcomeLogData[]> => {
  const welcomeLogs = getWelcomeLogsFromStorage();
  
  return welcomeLogs
    .filter(log => log.ownerId === ownerId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

/**
 * 단일 웰컴록 조회
 * 
 * @param welcomeLogId - 웰컴록 ID
 * @returns 웰컴록 데이터 또는 null
 * 
 * ========================================
 * 🔥 FIREBASE 연동 (Firestore)
 * ========================================
 * 
 * const docRef = doc(db, "welcomeLogs", welcomeLogId);
 * const docSnap = await getDoc(docRef);
 * 
 * if (!docSnap.exists()) return null;
 * 
 * return {
 *   id: docSnap.id,
 *   ...docSnap.data(),
 *   createdAt: docSnap.data().createdAt.toDate(),
 *   updatedAt: docSnap.data().updatedAt.toDate(),
 * } as WelcomeLogData;
 * ========================================
 */
export const getWelcomeLogById = async (
  welcomeLogId: string
): Promise<WelcomeLogData | null> => {
  const welcomeLogs = getWelcomeLogsFromStorage();
  return welcomeLogs.find(log => log.id === welcomeLogId) || null;
};

/**
 * 웰컴록 업데이트
 * 
 * @param welcomeLogId - 웰컴록 ID
 * @param data - 업데이트할 데이터
 * @returns 업데이트된 웰컴록 데이터
 * 
 * ========================================
 * 🔥 FIREBASE 연동 (Firestore)
 * ========================================
 * 
 * const docRef = doc(db, "welcomeLogs", welcomeLogId);
 * await updateDoc(docRef, {
 *   ...data,
 *   updatedAt: Timestamp.now(),
 * });
 * 
 * return getWelcomeLogById(welcomeLogId);
 * ========================================
 */
export const updateWelcomeLog = async (
  welcomeLogId: string,
  data: Partial<WelcomeLogData>
): Promise<WelcomeLogData | null> => {
  const welcomeLogs = getWelcomeLogsFromStorage();
  const index = welcomeLogs.findIndex(log => log.id === welcomeLogId);
  
  if (index === -1) return null;
  
  welcomeLogs[index] = {
    ...welcomeLogs[index],
    ...data,
    updatedAt: new Date(),
  };
  
  saveWelcomeLogsToStorage(welcomeLogs);
  console.log("✅ 웰컴록 업데이트 완료:", welcomeLogId);
  return welcomeLogs[index];
};

/**
 * 웰컴록 삭제
 * 
 * @param welcomeLogId - 웰컴록 ID
 * @returns 삭제 성공 여부
 * 
 * ========================================
 * 🔥 FIREBASE 연동 (Firestore)
 * ========================================
 * 
 * // 1. 서브컬렉션(visitors) 먼저 삭제
 * const visitorsRef = collection(db, "welcomeLogs", welcomeLogId, "visitors");
 * const visitorsSnapshot = await getDocs(visitorsRef);
 * const deletePromises = visitorsSnapshot.docs.map(doc => deleteDoc(doc.ref));
 * await Promise.all(deletePromises);
 * 
 * // 2. 웰컴록 문서 삭제
 * const docRef = doc(db, "welcomeLogs", welcomeLogId);
 * await deleteDoc(docRef);
 * 
 * return true;
 * ========================================
 */
export const deleteWelcomeLog = async (
  welcomeLogId: string
): Promise<boolean> => {
  const welcomeLogs = getWelcomeLogsFromStorage();
  const filtered = welcomeLogs.filter(log => log.id !== welcomeLogId);
  
  if (filtered.length === welcomeLogs.length) return false;
  
  saveWelcomeLogsToStorage(filtered);
  
  // 관련 방문자 데이터도 삭제
  const visitors = getVisitorsFromStorage();
  const filteredVisitors = visitors.filter(v => v.welcomeLogId !== welcomeLogId);
  saveVisitorsToStorage(filteredVisitors);
  
  console.log("✅ 웰컴록 삭제 완료:", welcomeLogId);
  return true;
};

// ========================================
// 방문자 CRUD
// ========================================

/**
 * 방문자 추가
 * 
 * ========================================
 * 🔥 FIREBASE 연동 (Firestore)
 * ========================================
 * 
 * const visitorsRef = collection(db, "welcomeLogs", welcomeLogId, "visitors");
 * const docRef = await addDoc(visitorsRef, {
 *   ...data,
 *   visitTime: Timestamp.now(),
 * });
 * 
 * // 웰컴록의 visitorCount 증가
 * const welcomeLogRef = doc(db, "welcomeLogs", welcomeLogId);
 * await updateDoc(welcomeLogRef, {
 *   visitorCount: increment(1),
 * });
 * 
 * return { ...data, id: docRef.id, welcomeLogId };
 * ========================================
 */
export const addVisitor = async (
  welcomeLogId: string,
  data: Omit<Visitor, "id" | "welcomeLogId" | "visitTime">
): Promise<Visitor> => {
  const visitors = getVisitorsFromStorage();
  
  const newVisitor: Visitor = {
    ...data,
    id: `v_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    welcomeLogId,
    visitTime: new Date(),
  };
  
  visitors.push(newVisitor);
  saveVisitorsToStorage(visitors);
  
  // 웰컴록의 visitorCount 증가
  const welcomeLogs = getWelcomeLogsFromStorage();
  const logIndex = welcomeLogs.findIndex(log => log.id === welcomeLogId);
  if (logIndex !== -1) {
    welcomeLogs[logIndex].visitorCount++;
    saveWelcomeLogsToStorage(welcomeLogs);
  }
  
  return newVisitor;
};

/**
 * 웰컴록의 모든 방문자 조회
 * 
 * ========================================
 * 🔥 FIREBASE 연동 (Firestore)
 * ========================================
 * 
 * const visitorsRef = collection(db, "welcomeLogs", welcomeLogId, "visitors");
 * const q = query(visitorsRef, orderBy("visitTime", "desc"));
 * const snapshot = await getDocs(q);
 * 
 * return snapshot.docs.map(doc => ({
 *   id: doc.id,
 *   ...doc.data(),
 *   visitTime: doc.data().visitTime.toDate(),
 * })) as Visitor[];
 * ========================================
 */
export const getVisitorsByWelcomeLog = async (
  welcomeLogId: string
): Promise<Visitor[]> => {
  const visitors = getVisitorsFromStorage();
  return visitors
    .filter(v => v.welcomeLogId === welcomeLogId)
    .sort((a, b) => new Date(b.visitTime).getTime() - new Date(a.visitTime).getTime());
};

// ========================================
// 로컬 스토리지 헬퍼 (Firebase 연동 시 제거)
// ========================================

const getWelcomeLogsFromStorage = (): WelcomeLogData[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

const saveWelcomeLogsToStorage = (data: WelcomeLogData[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

const getVisitorsFromStorage = (): Visitor[] => {
  try {
    const stored = localStorage.getItem(VISITORS_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

const saveVisitorsToStorage = (data: Visitor[]): void => {
  localStorage.setItem(VISITORS_KEY, JSON.stringify(data));
};

// ========================================
// 유틸리티 함수
// ========================================

/**
 * 웰컴록 목록에서 사용할 형식으로 변환
 */
export const formatWelcomeLogForList = (log: WelcomeLogData) => {
  const daysUntil = calculateDaysUntil(log.startDate);
  const status = calculateStatus(log.startDate, log.endDate);
  
  return {
    id: log.id,
    eventName: log.eventName,
    startDate: log.startDate,
    endDate: log.endDate,
    status,
    daysUntil,
    visitorCount: log.visitorCount,
    retentionDays: log.retentionDays,
    planType: log.planType,
    hasPassword: log.hasPassword,
    password: log.password || null,
    isTransferred: log.isTransferred,
  };
};

/**
 * 모든 웰컴록 조회 (목록 페이지용)
 */
export const getAllWelcomeLogsForList = async (ownerId: string) => {
  const logs = await getWelcomeLogsByOwner(ownerId);
  return logs.map(formatWelcomeLogForList);
};
