/**
 * FAQPage.tsx
 * 
 * 고객센터 페이지
 * - FAQ 탭: 자주 묻는 질문 검색 및 카테고리 필터링
 * - 1:1 문의 탭: 새 문의 작성 및 문의 내역/답변 확인
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - faqs 컬렉션 조회
 *    - 카테고리별 FAQ 목록 조회
 *    - where("isVisible", "==", true)
 *    - orderBy("order", "asc")
 *    {
 *      id: string,
 *      category: string,              // 카테고리
 *      question: string,              // 질문
 *      answer: string,                // 답변
 *      order: number,                 // 순서
 *      isVisible: boolean,            // 노출 여부
 *      views: number                  // 조회수
 *    }
 * 
 * 2. 1:1 문의 등록 (Firestore)
 *    - inquiries 컬렉션에 문서 생성
 *    {
 *      userId: string,
 *      title: string,
 *      content: string,
 *      status: "대기",
 *      createdAt: Timestamp
 *    }
 * 
 * 3. 내 문의 내역 조회
 *    - inquiries 컬렉션에서 userId로 필터
 *    - where("userId", "==", currentUser.uid)
 *    - orderBy("createdAt", "desc")
 * 
 * 4. 검색 기능
 *    - 클라이언트 사이드 필터링 (소규모 데이터)
 *    - 또는 Algolia 등 검색 서비스 연동 (대규모)
 * ========================================
 */

import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, ChevronRight, MessageSquare, HelpCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const faqCategories = [
  { id: "all", name: "전체" },
  { id: "service", name: "서비스 이용" },
  { id: "payment", name: "결제/환불" },
  { id: "subscription", name: "구독" },
  { id: "account", name: "계정" },
];

const faqData = [
  {
    id: 1,
    category: "service",
    question: "웰컴록은 어떻게 만들 수 있나요?",
    answer: "로그인 후 '웰컴록 만들기' 버튼을 클릭하여 원하는 플랜을 선택하고, 이벤트 정보를 입력한 후 커스터마이징을 진행하시면 됩니다. 생성 후에도 수정이 가능합니다."
  },
  {
    id: 2,
    category: "service",
    question: "QR 코드는 어떻게 활용하나요?",
    answer: "웰컴록 생성 완료 후 상세 페이지에서 QR 코드를 다운로드할 수 있습니다. 다운로드한 QR 코드를 행사장에 비치하면 방문객들이 스캔하여 방명록을 작성할 수 있습니다."
  },
  {
    id: 3,
    category: "service",
    question: "방문객 데이터는 어디서 확인할 수 있나요?",
    answer: "마이 웰컴록 > 해당 웰컴록 상세 페이지에서 방문자 데이터 탭을 통해 실시간으로 확인할 수 있습니다. 엑셀 다운로드도 가능합니다."
  },
  {
    id: 4,
    category: "payment",
    question: "결제 수단은 무엇이 있나요?",
    answer: "신용카드, 체크카드, 계좌이체 등 다양한 결제 수단을 지원합니다."
  },
  {
    id: 5,
    category: "payment",
    question: "환불은 어떻게 받을 수 있나요?",
    answer: "행사 일정 1일차 시작 2일 전까지 환불 요청이 가능합니다. 마이페이지 > 결제 내역 관리에서 환불 버튼을 클릭하여 요청하실 수 있습니다. 기간이 지난 웰컴록은 환불이 불가합니다."
  },
  {
    id: 6,
    category: "payment",
    question: "영수증은 어디서 발급받을 수 있나요?",
    answer: "마이페이지 > 결제 내역 관리에서 각 결제 내역 옆 다운로드 버튼을 클릭하여 영수증을 발급받을 수 있습니다."
  },
  {
    id: 7,
    category: "subscription",
    question: "구독 플랜의 차이점은 무엇인가요?",
    answer: "라이트 플랜(월 ₩59,000)은 월 50개의 웰컴록 생성이 가능하며, 프리미엄 플랜(월 ₩99,000)은 무제한으로 웰컴록을 생성할 수 있습니다."
  },
  {
    id: 8,
    category: "subscription",
    question: "구독 해지는 어떻게 하나요?",
    answer: "마이페이지 > 구독 정보에서 구독 해지를 진행하실 수 있습니다. 해지 시 해당 결제 주기까지는 서비스를 이용하실 수 있습니다."
  },
  {
    id: 9,
    category: "account",
    question: "비밀번호를 잊어버렸어요.",
    answer: "로그인 페이지에서 '비밀번호 찾기'를 클릭하고, 가입 시 등록한 보안 질문에 답변하시면 비밀번호를 재설정할 수 있습니다."
  },
  {
    id: 10,
    category: "account",
    question: "회원 탈퇴는 어떻게 하나요?",
    answer: "마이페이지 > 계정 관리에서 회원 탈퇴를 진행하실 수 있습니다. 탈퇴 시 모든 데이터가 삭제되며 복구가 불가능합니다."
  },
];

// Mock 1:1 문의 내역
const mockInquiries = [
  {
    id: 1,
    title: "결제 오류 문의",
    content: "결제가 정상적으로 처리되지 않았습니다.",
    status: "답변완료",
    createdAt: "2024-01-15",
    answer: "안녕하세요. 결제 오류 확인 결과, 일시적인 네트워크 문제로 인한 것으로 확인되었습니다. 현재는 정상 처리되었으니 다시 시도해 주시기 바랍니다.",
    answeredAt: "2024-01-16"
  },
  {
    id: 2,
    title: "QR 코드 인식 불량",
    content: "생성한 QR 코드가 일부 기기에서 인식되지 않습니다.",
    status: "답변대기",
    createdAt: "2024-01-20",
    answer: null,
    answeredAt: null
  },
];

const FAQPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "faq";
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeTab, setActiveTab] = useState(defaultTab);

  const filteredFAQs = faqData.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />

      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          <h1 className="text-2xl font-bold text-foreground mb-2">고객센터</h1>
          <p className="text-muted-foreground mb-8">궁금한 점이 있으시면 FAQ를 확인하거나 1:1 문의를 남겨주세요.</p>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-2 h-12">
              <TabsTrigger value="faq" className="h-10 rounded-full">
                <HelpCircle className="h-4 w-4 mr-2" />
                자주 묻는 질문
              </TabsTrigger>
              <TabsTrigger value="inquiry" className="h-10 rounded-full">
                <MessageSquare className="h-4 w-4 mr-2" />
                1:1 문의
              </TabsTrigger>
            </TabsList>

            {/* FAQ 탭 */}
            <TabsContent value="faq" className="space-y-6">
              {/* 검색 */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="궁금한 내용을 검색해보세요"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 rounded-full pl-12"
                />
              </div>

              {/* 카테고리 필터 */}
              <div className="flex flex-wrap gap-2">
                {faqCategories.map((category) => (
                  <Button
                    key={category.id}
                    variant={selectedCategory === category.id ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    {category.name}
                  </Button>
                ))}
              </div>

              {/* FAQ 목록 */}
              <Accordion type="single" collapsible className="space-y-3">
                {filteredFAQs.length > 0 ? (
                  filteredFAQs.map((faq) => (
                    <AccordionItem
                      key={faq.id}
                      value={`faq-${faq.id}`}
                      className="border rounded-xl px-6 bg-card"
                    >
                      <AccordionTrigger className="hover:no-underline text-left">
                        <div className="flex items-start gap-3">
                          <span className="text-primary font-bold">Q</span>
                          <span className="font-medium">{faq.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="pt-2 pb-4">
                        <div className="flex items-start gap-3 pl-6">
                          <span className="text-muted-foreground font-bold">A</span>
                          <p className="text-muted-foreground">{faq.answer}</p>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    검색 결과가 없습니다.
                  </div>
                )}
              </Accordion>

              {/* 1:1 문의 안내 */}
              <div className="p-6 bg-muted/30 rounded-xl text-center">
                <p className="text-muted-foreground mb-4">
                  원하는 답변을 찾지 못하셨나요?
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Button
                    onClick={() => setActiveTab("inquiry")}
                    className="rounded-full"
                  >
                    1:1 문의하기
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                  <span className="text-muted-foreground text-sm">또는</span>
                  <a 
                    href="mailto:team.welcomelog@gmail.com" 
                    className="text-primary hover:underline text-sm font-medium"
                  >
                    team.welcomelog@gmail.com
                  </a>
                </div>
              </div>
            </TabsContent>

            {/* 1:1 문의 탭 */}
            <TabsContent value="inquiry" className="space-y-6">
              {/* 새 문의 작성 - 아코디언 */}
              <Accordion type="single" collapsible className="space-y-3">
                <AccordionItem
                  value="new-inquiry"
                  className="border rounded-xl px-6 bg-card"
                >
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      <span className="font-semibold">새 문의 작성</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-4 space-y-4">
                    <Input
                      placeholder="제목을 입력하세요"
                      className="h-12 rounded-full px-5"
                    />
                    <textarea
                      placeholder="문의 내용을 입력하세요"
                      className="w-full h-32 p-4 rounded-xl border border-input bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <div className="flex justify-end">
                      <Button className="rounded-full px-6">
                        문의하기
                      </Button>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* 문의 내역 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-foreground">내 문의 내역</h3>
                </div>

                {mockInquiries.length > 0 ? (
                  <Accordion type="single" collapsible className="space-y-3">
                    {mockInquiries.map((inquiry) => (
                      <AccordionItem
                        key={inquiry.id}
                        value={`inquiry-${inquiry.id}`}
                        className="border rounded-xl px-6 bg-card"
                      >
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center justify-between w-full pr-4">
                            <div className="text-left">
                              <p className="font-medium">{inquiry.title}</p>
                              <p className="text-sm text-muted-foreground">{inquiry.createdAt}</p>
                            </div>
                            <span className={`text-xs px-3 py-1 rounded-full ${
                              inquiry.status === "답변완료" 
                                ? "bg-primary/10 text-primary" 
                                : "bg-muted text-muted-foreground"
                            }`}>
                              {inquiry.status}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 pb-4 space-y-4">
                          <div className="p-4 bg-muted/30 rounded-xl">
                            <p className="text-sm font-medium text-muted-foreground mb-1">문의 내용</p>
                            <p className="text-foreground">{inquiry.content}</p>
                          </div>
                          {inquiry.answer && (
                            <div className="p-4 bg-primary/5 rounded-xl border border-primary/20">
                              <p className="text-sm font-medium text-primary mb-1">답변 ({inquiry.answeredAt})</p>
                              <p className="text-foreground">{inquiry.answer}</p>
                            </div>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <div className="text-center py-8 text-muted-foreground border rounded-xl bg-card">
                    문의 내역이 없습니다.
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FAQPage;
