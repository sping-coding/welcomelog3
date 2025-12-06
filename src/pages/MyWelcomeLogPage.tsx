import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileX, Search, PlusCircle, ChevronDown, Calendar, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import AuthHeader from "@/components/AuthHeader";
import Footer from "@/components/Footer";

const MyWelcomeLogPage = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [welcomeLogs] = useState<any[]>([]); // 빈 배열로 초기화 (웰컴록 없는 상태)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader currentPage="my-welcomelog" />
      
      <main className="flex-1 container py-8">
        {/* 페이지 타이틀 */}
        <h1 className="text-2xl font-bold text-center mb-8">나의 웰컴록</h1>

        {/* 필터 및 검색 영역 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <button className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors">
              <Calendar className="h-4 w-4" />
              <span>전체</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            <button className="flex items-center gap-1 text-sm text-foreground hover:text-primary transition-colors">
              <Filter className="h-4 w-4" />
              <span>전체</span>
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>
          <div className="relative w-full sm:w-64">
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="검색"
              className="h-10 pr-10 rounded-md border-border bg-background"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>
        </div>

        {/* 총 건수 */}
        <p className="text-sm text-muted-foreground mb-6">총 {welcomeLogs.length}건</p>

        {/* 웰컴록 목록 또는 빈 상태 */}
        {welcomeLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border rounded-lg">
            <div className="w-20 h-20 mb-4 flex items-center justify-center text-muted-foreground">
              <FileX className="w-16 h-16" />
            </div>
            <p className="text-center text-muted-foreground mb-2">
              생성하신 웰컴록이 없어요.
            </p>
            <p className="text-center text-muted-foreground text-sm mb-6">
              특별한 날 특별한 웰컴록을 만들어보세요.
            </p>
            <Button 
              className="rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={() => navigate("/create-welcomelog")}
            >
              웰컴록 생성하기
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 웰컴록 카드들이 여기에 렌더링됨 */}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MyWelcomeLogPage;
