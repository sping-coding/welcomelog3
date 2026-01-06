/**
 * firebase.ts
 * 
 * Firebase 초기화 및 설정 파일
 * 
 * ========================================
 * 🔥 FIREBASE 설정 가이드
 * ========================================
 * 
 * 1. Firebase 프로젝트 생성
 *    - https://console.firebase.google.com 에서 새 프로젝트 생성
 *    - 웹 앱 추가 후 설정 정보 복사
 * 
 * 2. 필요한 패키지 설치
 *    npm install firebase
 * 
 * 3. 아래 firebaseConfig에 실제 값 입력
 * 
 * 4. 사용할 Firebase 서비스 활성화
 *    - Authentication: 이메일/비밀번호 로그인 활성화
 *    - Firestore Database: 프로덕션 모드로 생성
 *    - Storage: 필요시 활성화 (이미지 업로드 등)
 * 
 * 5. Firestore 보안 규칙 설정 (firestore.rules)
 *    - 인증된 사용자만 자신의 데이터 접근 허용
 *    - 관리자 역할 기반 접근 제어
 * ========================================
 */

// TODO: Firebase 패키지 설치 후 주석 해제
// import { initializeApp } from "firebase/app";
// import { getAuth } from "firebase/auth";
// import { getFirestore } from "firebase/firestore";
// import { getStorage } from "firebase/storage";

/**
 * Firebase 설정 객체
 * Firebase Console > 프로젝트 설정 > 일반 > 내 앱 > SDK 설정 및 구성
 */
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",                          // API 키
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",   // 인증 도메인
  projectId: "YOUR_PROJECT_ID",                    // 프로젝트 ID
  storageBucket: "YOUR_PROJECT_ID.appspot.com",    // 스토리지 버킷
  messagingSenderId: "YOUR_SENDER_ID",             // 메시지 발신자 ID
  appId: "YOUR_APP_ID",                            // 앱 ID
  measurementId: "YOUR_MEASUREMENT_ID"             // 측정 ID (선택사항)
};

// TODO: Firebase 초기화 (패키지 설치 후 주석 해제)
// const app = initializeApp(firebaseConfig);

// Firebase 서비스 인스턴스
// export const auth = getAuth(app);           // Authentication
// export const db = getFirestore(app);        // Firestore Database
// export const storage = getStorage(app);     // Cloud Storage

// export default app;

/**
 * ========================================
 * 📁 FIRESTORE 컬렉션 구조
 * ========================================
 * 
 * users/                           # 사용자 정보
 *   {uid}/
 *     email: string
 *     name: string
 *     memberType: "개인" | "기업"
 *     managerName?: string         # 기업 담당자명
 *     phone: string
 *     securityQuestion: string
 *     securityAnswer: string       # 암호화 저장
 *     status: "활성" | "휴면" | "탈퇴"
 *     subscriptionStatus: "일반" | "구독"
 *     subscriptionPlan: "없음" | "라이트" | "프리미엄"
 *     welcomeLogCount: number
 *     isAdmin: boolean
 *     createdAt: Timestamp
 *     lastLoginAt: Timestamp
 * 
 * welcomeLogs/                     # 웰컴록
 *   {welcomeLogId}/
 *     ownerId: string              # 소유자 UID
 *     eventName: string
 *     eventDates: Timestamp[]
 *     status: "진행 준비중" | "진행중" | "진행 완료"
 *     planType: "free" | "standard" | "subscription"
 *     visitorCount: number
 *     retentionDays: number | null
 *     hasPassword: boolean
 *     password?: string            # 암호화 저장
 *     isTransferred: boolean
 *     createdAt: Timestamp
 *     
 *     visitors/                    # 방문자 서브컬렉션
 *       {visitorId}/
 *         name: string
 *         message: string
 *         relationship: string
 *         visitTime: Timestamp
 *         isEdited: boolean
 *         isManuallyAdded: boolean
 * 
 * payments/                        # 결제 내역
 *   {paymentId}/
 *     userId: string
 *     type: "웰컴록" | "구독" | "연장"
 *     productName: string
 *     amount: number
 *     paymentMethod: string
 *     status: "완료" | "취소" | "환불" | "실패"
 *     paidAt: Timestamp
 *     canceledAt?: Timestamp
 *     refundAmount?: number
 *     welcomeLogId?: string
 *     subscriptionId?: string
 * 
 * subscriptions/                   # 구독 정보
 *   {subscriptionId}/
 *     userId: string
 *     plan: "light" | "premium"
 *     billingCycle: "monthly" | "annual"
 *     status: "활성" | "만료" | "취소"
 *     startDate: Timestamp
 *     endDate: Timestamp
 *     autoRenewal: boolean
 *     paymentMethod: string
 * 
 * transfers/                       # 양도 정보
 *   {transferId}/
 *     welcomeLogId: string
 *     fromUserId: string
 *     toUserEmail: string
 *     isNonMember: boolean
 *     tempPassword?: string        # 암호화 저장
 *     status: "pending" | "accepted" | "rejected"
 *     createdAt: Timestamp
 * 
 * inquiries/                       # 1:1 문의
 *   {inquiryId}/
 *     userId: string
 *     title: string
 *     content: string
 *     status: "답변대기" | "답변완료"
 *     createdAt: Timestamp
 *     answer?: string
 *     answeredAt?: Timestamp
 * 
 * notices/                         # 공지사항/이벤트
 *   {noticeId}/
 *     type: "notice" | "event"
 *     title: string
 *     content: string
 *     date: Timestamp
 *     endDate?: Timestamp
 *     isActive: boolean
 * 
 * coupons/                         # 쿠폰 마스터
 *   {couponId}/
 *     code: string
 *     name: string
 *     discountType: "percent" | "amount"
 *     discountValue: number
 *     expiry: Timestamp
 *     usageLimit: number
 *     usedCount: number
 * 
 * userCoupons/                     # 사용자별 쿠폰
 *   {userCouponId}/
 *     userId: string
 *     couponId: string
 *     used: boolean
 *     usedAt?: Timestamp
 * 
 * auditLogs/                       # 감사 로그 (관리자 활동)
 *   {logId}/
 *     adminId: string
 *     actionType: string
 *     targetId: string
 *     details: object
 *     createdAt: Timestamp
 *     ip: string
 * ========================================
 */

export {};
