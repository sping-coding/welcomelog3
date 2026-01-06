/**
 * BOFAQList.tsx
 * 
 * 백오피스 - FAQ 관리 페이지
 * - 카테고리별 FAQ 목록 조회
 * - FAQ 생성/수정/삭제
 * - 노출 여부 토글
 * - 드래그 앤 드롭 순서 변경
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - faqs 컬렉션 CRUD
 *    faqs 컬렉션 구조:
 *    {
 *      id: string,
 *      category: string,             // 카테고리 (서비스 이용, 결제/환불 등)
 *      question: string,             // 질문
 *      answer: string,               // 답변
 *      order: number,                // 카테고리 내 순서
 *      isVisible: boolean,           // 노출 여부
 *      createdAt: Timestamp,
 *      updatedAt: Timestamp,
 *      views: number                 // 조회수
 *    }
 * 
 * 2. 카테고리 설정 (선택사항)
 *    - settings/faqCategories 문서에 카테고리 목록 저장
 *    - 또는 코드에 하드코딩 (현재 방식)
 * 
 * 3. FAQ 생성 (addDoc)
 *    - 해당 카테고리의 마지막 order + 1로 설정
 * 
 * 4. FAQ 수정 (updateDoc)
 *    - 기존 문서 업데이트
 * 
 * 5. FAQ 삭제 (deleteDoc)
 *    - 문서 삭제
 *    - 동일 카테고리 FAQ들의 order 재정렬 (선택사항)
 * 
 * 6. 순서 변경 (writeBatch)
 *    - 드래그 앤 드롭 시 여러 문서의 order 일괄 업데이트
 *    - batch.update()로 트랜잭션 처리
 * 
 * 7. 노출 여부 토글 (updateDoc)
 *    - isVisible 필드 업데이트
 * ========================================
 */

import { useState } from "react";
import { Plus, Pencil, Trash2, GripVertical, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import BOLayout from "@/components/backoffice/BOLayout";

interface FAQ {
  id: number;
  category: string;
  question: string;
  answer: string;
  order: number;
  isVisible: boolean;
  createdAt: string;
  views: number;
}

const faqCategories = [
  "서비스 이용",
  "결제/환불",
  "웰컴록 제작",
  "구독/요금제",
  "계정/회원",
  "기술 지원",
];

const mockFAQs: FAQ[] = [
  {
    id: 1,
    category: "서비스 이용",
    question: "웰컴록이란 무엇인가요?",
    answer: "웰컴록은 결혼식, 돌잔치 등 행사에서 사용할 수 있는 디지털 방명록 서비스입니다. QR코드를 통해 하객들이 쉽게 축하 메시지를 남길 수 있습니다.",
    order: 1,
    isVisible: true,
    createdAt: "2025-01-01",
    views: 1234,
  },
  {
    id: 2,
    category: "서비스 이용",
    question: "웰컴록을 어떻게 만들 수 있나요?",
    answer: "회원가입 후 '새 웰컴록 만들기' 버튼을 클릭하여 행사 정보를 입력하고, 디자인을 선택하면 쉽게 만들 수 있습니다.",
    order: 2,
    isVisible: true,
    createdAt: "2025-01-01",
    views: 987,
  },
  {
    id: 3,
    category: "결제/환불",
    question: "결제 수단은 무엇이 있나요?",
    answer: "신용카드, 체크카드, 간편결제(카카오페이, 네이버페이, 토스페이) 등 다양한 결제 수단을 지원합니다.",
    order: 1,
    isVisible: true,
    createdAt: "2025-01-02",
    views: 567,
  },
  {
    id: 4,
    category: "결제/환불",
    question: "환불은 어떻게 진행되나요?",
    answer: "행사일 7일 전까지 100% 환불이 가능합니다. 마이페이지 > 결제내역에서 환불 신청을 하시거나, 1:1 문의를 통해 요청해 주세요.",
    order: 2,
    isVisible: true,
    createdAt: "2025-01-02",
    views: 432,
  },
  {
    id: 5,
    category: "구독/요금제",
    question: "구독 요금제의 차이점은 무엇인가요?",
    answer: "라이트 요금제는 월 1개의 웰컴록을, 프리미엄 요금제는 무제한 웰컴록 생성과 추가 디자인 테마를 제공합니다.",
    order: 1,
    isVisible: false,
    createdAt: "2025-01-03",
    views: 321,
  },
];

const BOFAQList = () => {
  const { toast } = useToast();
  const [faqs, setFAQs] = useState<FAQ[]>(mockFAQs);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedIds, setExpandedIds] = useState<number[]>([]);

  const [formData, setFormData] = useState({
    category: "서비스 이용",
    question: "",
    answer: "",
  });

  const filteredFAQs = faqs.filter((faq) => {
    const matchesCategory = categoryFilter === "all" || faq.category === categoryFilter;
    const matchesSearch =
      searchQuery === "" ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const groupedFAQs = filteredFAQs.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, FAQ[]>);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCreate = () => {
    setSelectedFAQ(null);
    setFormData({
      category: "서비스 이용",
      question: "",
      answer: "",
    });
    setEditModalOpen(true);
  };

  const handleEdit = (faq: FAQ) => {
    setSelectedFAQ(faq);
    setFormData({
      category: faq.category,
      question: faq.question,
      answer: faq.answer,
    });
    setEditModalOpen(true);
  };

  const handleDelete = (faq: FAQ) => {
    setSelectedFAQ(faq);
    setDeleteAlertOpen(true);
  };

  const handleToggleVisibility = (faqId: number) => {
    setFAQs((prev) =>
      prev.map((f) => (f.id === faqId ? { ...f, isVisible: !f.isVisible } : f))
    );
  };

  const handleSave = () => {
    if (!formData.question || !formData.answer) {
      toast({
        title: "오류",
        description: "질문과 답변을 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (selectedFAQ) {
      setFAQs((prev) =>
        prev.map((f) =>
          f.id === selectedFAQ.id
            ? {
                ...f,
                category: formData.category,
                question: formData.question,
                answer: formData.answer,
              }
            : f
        )
      );
      toast({ title: "수정 완료", description: "FAQ가 수정되었습니다." });
    } else {
      const categoryFAQs = faqs.filter((f) => f.category === formData.category);
      const newFAQ: FAQ = {
        id: Date.now(),
        category: formData.category,
        question: formData.question,
        answer: formData.answer,
        order: categoryFAQs.length + 1,
        isVisible: true,
        createdAt: new Date().toISOString().split("T")[0],
        views: 0,
      };
      setFAQs((prev) => [newFAQ, ...prev]);
      toast({ title: "생성 완료", description: "새 FAQ가 생성되었습니다." });
    }
    setEditModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (selectedFAQ) {
      setFAQs((prev) => prev.filter((f) => f.id !== selectedFAQ.id));
      toast({ title: "삭제 완료", description: "FAQ가 삭제되었습니다." });
    }
    setDeleteAlertOpen(false);
  };

  return (
    <BOLayout breadcrumb={["콘텐츠 관리", "FAQ 관리"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">FAQ 관리</h1>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            새 FAQ
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="flex flex-wrap gap-4">
            <div className="w-40">
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="카테고리" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  {faqCategories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 max-w-md">
              <Input
                placeholder="질문 또는 답변 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">전체 FAQ</p>
            <p className="text-2xl font-bold">{faqs.length}</p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">노출 중</p>
            <p className="text-2xl font-bold text-green-600">
              {faqs.filter((f) => f.isVisible).length}
            </p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">카테고리 수</p>
            <p className="text-2xl font-bold text-primary">{faqCategories.length}</p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">총 조회수</p>
            <p className="text-2xl font-bold">
              {faqs.reduce((sum, f) => sum + f.views, 0).toLocaleString()}
            </p>
          </Card>
        </div>

        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredFAQs.length}</strong> 건
        </div>

        {/* FAQ List by Category */}
        <div className="space-y-4">
          {Object.entries(groupedFAQs).map(([category, categoryFAQs]) => (
            <Card key={category} className="bg-card overflow-hidden">
              <div className="bg-muted/50 px-4 py-3 border-b border-border">
                <h3 className="font-semibold text-foreground">{category} ({categoryFAQs.length})</h3>
              </div>
              <div className="divide-y divide-border/50">
                {categoryFAQs.sort((a, b) => a.order - b.order).map((faq) => (
                  <div key={faq.id} className="hover:bg-muted/30">
                    <div className="flex items-center gap-3 px-4 py-3">
                      <GripVertical className="h-4 w-4 text-muted-foreground cursor-move" />
                      <button
                        onClick={() => toggleExpand(faq.id)}
                        className="flex-1 flex items-center gap-2 text-left"
                      >
                        {expandedIds.includes(faq.id) ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                        <span className="font-medium">{faq.question}</span>
                      </button>
                      <span className="text-xs text-muted-foreground">
                        조회 {faq.views.toLocaleString()}
                      </span>
                      <Switch
                        checked={faq.isVisible}
                        onCheckedChange={() => handleToggleVisibility(faq.id)}
                      />
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(faq)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(faq)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    {expandedIds.includes(faq.id) && (
                      <div className="px-4 pb-4 pl-14">
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{faq.answer}</p>
                        <p className="text-xs text-muted-foreground mt-2">작성일: {faq.createdAt}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        {/* Edit/Create Modal */}
        <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedFAQ ? "FAQ 수정" : "새 FAQ"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">카테고리</label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    {faqCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">질문</label>
                <Input
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="자주 묻는 질문을 입력하세요"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">답변</label>
                <Textarea
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  placeholder="답변을 입력하세요"
                  className="mt-1 min-h-[150px]"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditModalOpen(false)}>
                취소
              </Button>
              <Button onClick={handleSave}>저장</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={deleteAlertOpen} onOpenChange={setDeleteAlertOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>FAQ 삭제</AlertDialogTitle>
              <AlertDialogDescription>
                이 FAQ를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>취소</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmDelete} className="bg-destructive text-destructive-foreground">
                삭제
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </BOLayout>
  );
};

export default BOFAQList;
