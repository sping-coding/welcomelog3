/**
 * BOInquiryList.tsx
 * 
 * 백오피스 - 1:1 문의 관리 페이지
 * - 문의 목록 조회 (검색, 상태 필터링)
 * - 문의 상세 보기 및 답변 등록
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - inquiries 컬렉션 조회
 *    - 관리자 권한으로 전체 문의 목록 조회
 *    - 필터: where("status", "==", filter)
 *    - 정렬: orderBy("createdAt", "desc")
 *    
 *    inquiries 컬렉션 구조:
 *    {
 *      id: string,
 *      userId: string,               // 문의자 UID
 *      memberName: string,           // 문의자 이름
 *      email: string,                // 문의자 이메일
 *      subject: string,              // 문의 제목
 *      content: string,              // 문의 내용
 *      status: "대기" | "답변완료",
 *      createdAt: Timestamp,
 *      answer?: string,              // 답변 내용
 *      answeredAt?: Timestamp,       // 답변 일시
 *      answeredBy?: string           // 답변자 (관리자 UID)
 *    }
 * 
 * 2. 답변 등록 (updateDoc)
 *    - answer, answeredAt, answeredBy 필드 업데이트
 *    - status: "답변완료"로 변경
 * 
 * 3. 답변 등록 시 알림 발송 (Cloud Functions)
 *    - 문의자에게 이메일 알림
 *    - 앱 푸시 알림 (선택사항)
 * 
 * 4. 사용자 정보 조회
 *    - userId로 users 컬렉션에서 추가 정보 조회 (필요시)
 * ========================================
 */

import { useState } from "react";
import { Search, MessageSquare, CheckCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import BOLayout from "@/components/backoffice/BOLayout";

interface Inquiry {
  id: number;
  memberName: string;
  email: string;
  subject: string;
  content: string;
  status: "대기" | "답변완료";
  createdAt: string;
  answer?: string;
  answeredAt?: string;
  answererName?: string;
  answererEmail?: string;
}

const mockInquiries: Inquiry[] = [
  { id: 1, memberName: "김*우", email: "kim****@naver.com", subject: "결제 오류 문의", content: "결제 시 오류가 발생합니다. 확인 부탁드립니다.", status: "대기", createdAt: "2025-12-19 14:30" },
  { id: 2, memberName: "이*진", email: "lee****@gmail.com", subject: "구독 취소 방법", content: "구독을 취소하고 싶은데 어떻게 해야 하나요?", status: "대기", createdAt: "2025-12-19 11:20" },
  { id: 3, memberName: "박*현", email: "park****@daum.net", subject: "방명록 삭제 요청", content: "악성 방명록이 있어서 삭제 요청드립니다.", status: "답변완료", createdAt: "2025-12-18 16:45", answer: "해당 방명록을 확인하여 삭제 처리하였습니다.", answeredAt: "2025-12-18 17:30", answererName: "관리자", answererEmail: "admin@welcomelog.com" },
  { id: 4, memberName: "최*영", email: "choi****@naver.com", subject: "QR코드 인쇄 문의", content: "QR코드를 인쇄하려고 하는데 해상도가 낮아요.", status: "답변완료", createdAt: "2025-12-17 09:15", answer: "고해상도 QR코드 다운로드 기능을 안내드렸습니다.", answeredAt: "2025-12-17 10:00", answererName: "홍길동", answererEmail: "hong@welcomelog.com" },
];

const BOInquiryList = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [inquiries, setInquiries] = useState<Inquiry[]>(mockInquiries);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [answerText, setAnswerText] = useState("");

  const filteredInquiries = inquiries.filter((inquiry) => {
    const matchesSearch =
      searchQuery === "" ||
      inquiry.subject.includes(searchQuery) ||
      inquiry.memberName.includes(searchQuery);

    const matchesStatus =
      statusFilter === "all" || inquiry.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleViewDetail = (inquiry: Inquiry) => {
    setSelectedInquiry(inquiry);
    setAnswerText(inquiry.answer || "");
    setDetailModalOpen(true);
  };

  const handleSubmitAnswer = () => {
    if (selectedInquiry && answerText.trim()) {
      setInquiries((prev) =>
        prev.map((inq) =>
          inq.id === selectedInquiry.id
            ? {
                ...inq,
                status: "답변완료" as const,
                answer: answerText,
                answeredAt: new Date().toLocaleString("ko-KR"),
                answererName: "관리자",
                answererEmail: "admin@welcomelog.com",
              }
            : inq
        )
      );
      setDetailModalOpen(false);
    }
  };

  const pendingCount = inquiries.filter((i) => i.status === "대기").length;

  return (
    <BOLayout breadcrumb={["고객지원", "1:1 문의"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">1:1 문의</h1>
          {pendingCount > 0 && (
            <span className="px-3 py-1 bg-destructive/10 text-destructive rounded-full text-sm font-medium">
              미답변 {pendingCount}건
            </span>
          )}
        </div>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="flex flex-wrap gap-4">
            <div className="w-32">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="대기">대기</SelectItem>
                  <SelectItem value="답변완료">답변완료</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="제목 또는 회원명 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button className="gap-2">
              <Search className="h-4 w-4" />
              검색
            </Button>
          </div>
        </Card>

        {/* Results Count */}
        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredInquiries.length}</strong> 건
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">상태</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원명</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이메일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">제목</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">문의일시</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">답변자</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">답변</th>
                </tr>
              </thead>
              <tbody>
                {filteredInquiries.map((inquiry) => (
                  <tr key={inquiry.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{inquiry.id}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        inquiry.status === "대기"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-green-100 text-green-700"
                      }`}>
                        {inquiry.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium">{inquiry.memberName}</td>
                    <td className="py-3 px-4 text-muted-foreground">{inquiry.email}</td>
                    <td className="py-3 px-4 max-w-[250px] truncate">{inquiry.subject}</td>
                    <td className="py-3 px-4 text-muted-foreground">{inquiry.createdAt}</td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {inquiry.answererName ? (
                        <span>{inquiry.answererName} ({inquiry.answererEmail})</span>
                      ) : (
                        <span className="text-muted-foreground/50">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Button
                        variant={inquiry.status === "대기" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleViewDetail(inquiry)}
                        className="gap-1"
                      >
                        {inquiry.status === "대기" ? (
                          <>
                            <MessageSquare className="h-3 w-3" />
                            답변하기
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-3 w-3" />
                            상세보기
                          </>
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Detail/Answer Modal */}
        <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>문의 상세</DialogTitle>
            </DialogHeader>
            {selectedInquiry && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">회원명</p>
                    <p className="font-medium">{selectedInquiry.memberName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">이메일</p>
                    <p className="font-medium">{selectedInquiry.email}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">문의일시</p>
                    <p className="font-medium">{selectedInquiry.createdAt}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">상태</p>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedInquiry.status === "대기"
                        ? "bg-orange-100 text-orange-700"
                        : "bg-green-100 text-green-700"
                    }`}>
                      {selectedInquiry.status}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">제목</p>
                  <p className="font-medium">{selectedInquiry.subject}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">문의 내용</p>
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="whitespace-pre-wrap">{selectedInquiry.content}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">답변</p>
                  {selectedInquiry.status === "답변완료" ? (
                    <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <p className="whitespace-pre-wrap">{selectedInquiry.answer}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground mt-2">
                        <span>답변일시: {selectedInquiry.answeredAt}</span>
                        {selectedInquiry.answererName && (
                          <span>답변자: {selectedInquiry.answererName} ({selectedInquiry.answererEmail})</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <Textarea
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      placeholder="답변 내용을 입력하세요."
                      className="min-h-[150px]"
                    />
                  )}
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setDetailModalOpen(false)}>
                닫기
              </Button>
              {selectedInquiry?.status === "대기" && (
                <Button onClick={handleSubmitAnswer} disabled={!answerText.trim()}>
                  답변 등록
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </BOLayout>
  );
};

export default BOInquiryList;
