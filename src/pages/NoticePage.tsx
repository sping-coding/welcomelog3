/**
 * NoticePage.tsx
 * 
 * 공지 및 이벤트 페이지
 * - 공지사항/이벤트 탭 필터링
 * - 검색 기능
 * - 상세 보기
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - notices 컬렉션 조회
 *    - 공지사항 및 이벤트 목록 조회
 *    - orderBy("date", "desc")
 *    
 *    notices 컬렉션 구조:
 *    {
 *      id: string,
 *      type: "notice" | "event",    // 공지사항 또는 이벤트
 *      title: string,               // 제목
 *      content: string,             // 내용 (HTML 또는 Markdown)
 *      date: Timestamp,             // 게시일
 *      endDate?: Timestamp,         // 이벤트 종료일 (이벤트만)
 *      isNew: boolean,              // NEW 뱃지 표시 여부
 *      isActive: boolean,           // 노출 여부
 *      viewCount: number,           // 조회수
 *      createdAt: Timestamp,
 *      updatedAt: Timestamp
 *    }
 * 
 * 2. 검색 기능
 *    - 클라이언트 사이드 필터링 (소규모 데이터)
 *    - 또는 Algolia 등 검색 서비스 연동 (대규모)
 * 
 * 3. 조회수 카운트 (선택사항)
 *    - 상세 보기 클릭 시 viewCount 증가
 *    - updateDoc()으로 increment 처리
 * ========================================
 */

import { useState } from "react";
import { Search, Bell, Gift, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const mockNotices = [
  {
    id: 1,
    type: "notice" as const,
    title: "웰컴록 서비스 업데이트 안내",
    content: "안녕하세요, 웰컴록입니다. 더 나은 서비스 제공을 위해 다음과 같은 업데이트가 진행되었습니다...",
    date: "2024-01-20",
    isNew: true,
  },
  {
    id: 2,
    type: "notice" as const,
    title: "개인정보처리방침 개정 안내",
    content: "개인정보처리방침이 일부 개정되었습니다. 주요 변경 사항을 확인해주세요.",
    date: "2024-01-15",
    isNew: false,
  },
  {
    id: 3,
    type: "notice" as const,
    title: "서버 점검 안내 (1/25 02:00-06:00)",
    content: "서비스 안정화를 위한 정기 점검이 예정되어 있습니다.",
    date: "2024-01-10",
    isNew: false,
  },
];

const mockEvents = [
  {
    id: 1,
    type: "event" as const,
    title: "설날 이벤트 - 20% 할인 쿠폰 증정!",
    content: "설날을 맞아 전 회원에게 20% 할인 쿠폰을 드립니다. 쿠폰 코드: LUNAR2024",
    date: "2024-01-18",
    endDate: "2024-02-10",
    isNew: true,
  },
  {
    id: 2,
    type: "event" as const,
    title: "친구 초대 이벤트",
    content: "친구를 초대하면 초대한 분과 초대받은 분 모두에게 5,000원 크레딧을 드립니다.",
    date: "2024-01-05",
    endDate: "2024-03-31",
    isNew: false,
  },
  {
    id: 3,
    type: "event" as const,
    title: "첫 구독 50% 할인",
    content: "처음 구독하시는 분들께 첫 달 50% 할인 혜택을 드립니다.",
    date: "2024-01-01",
    endDate: "2024-12-31",
    isNew: false,
  },
];

const NoticePage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedItem, setSelectedItem] = useState<typeof mockNotices[0] | typeof mockEvents[0] | null>(null);

  const allItems = [...mockNotices, ...mockEvents].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const filteredItems = allItems.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTab = activeTab === "all" || item.type === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader currentPage="notice" />

      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          <h1 className="text-2xl font-bold text-foreground mb-2">공지 및 이벤트</h1>
          <p className="text-muted-foreground mb-8">웰컴록의 새로운 소식과 이벤트를 확인하세요.</p>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 h-12">
              <TabsTrigger value="all" className="h-10 rounded-full">
                전체
              </TabsTrigger>
              <TabsTrigger value="notice" className="h-10 rounded-full">
                <Bell className="h-4 w-4 mr-2" />
                공지사항
              </TabsTrigger>
              <TabsTrigger value="event" className="h-10 rounded-full">
                <Gift className="h-4 w-4 mr-2" />
                이벤트
              </TabsTrigger>
            </TabsList>

            {/* 검색 */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="검색어를 입력하세요"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-12 rounded-full pl-12"
              />
            </div>

            <TabsContent value={activeTab} className="space-y-4">
              {selectedItem ? (
                // 상세 보기
                <div className="space-y-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedItem(null)}
                    className="text-muted-foreground"
                  >
                    ← 목록으로
                  </Button>
                  <div className="border rounded-xl p-6 bg-card">
                    <div className="flex items-center gap-3 mb-4">
                      <span className={`text-xs px-3 py-1 rounded-full ${
                        selectedItem.type === "event" 
                          ? "bg-primary/10 text-primary" 
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {selectedItem.type === "event" ? "이벤트" : "공지"}
                      </span>
                      {selectedItem.isNew && (
                        <span className="text-xs px-2 py-0.5 rounded bg-destructive/10 text-destructive">NEW</span>
                      )}
                    </div>
                    <h2 className="text-xl font-semibold text-foreground mb-2">{selectedItem.title}</h2>
                    <p className="text-sm text-muted-foreground mb-6">{selectedItem.date}</p>
                    {"endDate" in selectedItem && (
                      <p className="text-sm text-primary mb-4">
                        이벤트 기간: {selectedItem.date} ~ {selectedItem.endDate}
                      </p>
                    )}
                    <div className="prose prose-sm max-w-none text-foreground">
                      <p>{selectedItem.content}</p>
                    </div>
                  </div>
                </div>
              ) : (
                // 목록
                <>
                  {filteredItems.length > 0 ? (
                    <div className="space-y-3">
                      {filteredItems.map((item) => (
                        <div
                          key={`${item.type}-${item.id}`}
                          className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-muted/30 transition-colors cursor-pointer"
                          onClick={() => setSelectedItem(item)}
                        >
                          <div className="flex items-center gap-3 flex-1">
                            <span className={`text-xs px-2 py-1 rounded ${
                              item.type === "event" 
                                ? "bg-primary/10 text-primary" 
                                : "bg-muted text-muted-foreground"
                            }`}>
                              {item.type === "event" ? "이벤트" : "공지"}
                            </span>
                            <div className="flex items-center gap-2 flex-1">
                              <p className="font-medium text-foreground line-clamp-1">{item.title}</p>
                              {item.isNew && (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-destructive/10 text-destructive shrink-0">N</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm text-muted-foreground">{item.date}</p>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground border rounded-xl bg-card">
                      검색 결과가 없습니다.
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NoticePage;
