/**
 * BOCouponList.tsx
 * 
 * 백오피스 - 쿠폰 관리 페이지
 * - 쿠폰 목록 조회 (검색, 필터링)
 * - 쿠폰 생성/수정/삭제
 * - 활성화 토글
 * - 쿠폰 코드 복사
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - coupons 컬렉션 CRUD
 *    coupons 컬렉션 구조:
 *    {
 *      id: string,
 *      code: string,                 // 쿠폰 코드 (unique)
 *      name: string,                 // 쿠폰명
 *      type: "정액" | "정률",        // 할인 유형
 *      discountValue: number,        // 할인 금액 또는 비율
 *      minOrderAmount: number,       // 최소 주문 금액
 *      maxDiscountAmount?: number,   // 최대 할인 금액 (정률만)
 *      usageLimit: number,           // 총 사용 가능 횟수
 *      usedCount: number,            // 사용된 횟수
 *      startDate: Timestamp,         // 유효기간 시작
 *      endDate: Timestamp,           // 유효기간 종료
 *      isActive: boolean,            // 활성화 여부
 *      createdAt: Timestamp,
 *      updatedAt: Timestamp
 *    }
 * 
 * 2. 쿠폰 코드 중복 확인
 *    - 쿠폰 생성 전 where("code", "==", newCode) 쿼리로 확인
 * 
 * 3. 쿠폰 생성 (addDoc)
 *    - usedCount: 0으로 초기화
 * 
 * 4. 쿠폰 수정 (updateDoc)
 *    - 기존 문서 업데이트
 *    - 코드 변경 시 중복 확인 필요
 * 
 * 5. 쿠폰 삭제 (deleteDoc)
 *    - 문서 삭제
 *    - 이미 발급된 userCoupons 처리 고려
 * 
 * 6. 활성화 토글 (updateDoc)
 *    - isActive 필드 업데이트
 * 
 * 7. 쿠폰 사용 처리 (Cloud Functions 권장)
 *    - 결제 시 쿠폰 적용
 *    - usedCount 증가 (트랜잭션 처리)
 *    - userCoupons 컬렉션에 사용 기록
 * 
 * 8. 통계 집계
 *    - 활성 쿠폰 수, 총 사용 횟수, 평균 사용률
 * ========================================
 */

import { useState } from "react";
import { Plus, Pencil, Trash2, Search, Download, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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

interface Coupon {
  id: number;
  code: string;
  name: string;
  type: "정액" | "정률";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

const mockCoupons: Coupon[] = [
  {
    id: 1,
    code: "WELCOME2025",
    name: "신규 가입 축하 쿠폰",
    type: "정액",
    discountValue: 10000,
    minOrderAmount: 30000,
    usageLimit: 1000,
    usedCount: 234,
    startDate: "2025-01-01",
    endDate: "2025-12-31",
    isActive: true,
    createdAt: "2025-01-01",
  },
  {
    id: 2,
    code: "NEWYEAR20",
    name: "새해 20% 할인",
    type: "정률",
    discountValue: 20,
    minOrderAmount: 50000,
    maxDiscountAmount: 20000,
    usageLimit: 500,
    usedCount: 123,
    startDate: "2025-01-01",
    endDate: "2025-01-31",
    isActive: true,
    createdAt: "2024-12-20",
  },
  {
    id: 3,
    code: "PREMIUM5000",
    name: "프리미엄 전용 할인",
    type: "정액",
    discountValue: 5000,
    minOrderAmount: 20000,
    usageLimit: 200,
    usedCount: 200,
    startDate: "2024-11-01",
    endDate: "2024-12-31",
    isActive: false,
    createdAt: "2024-11-01",
  },
];

const BOCouponList = () => {
  const { toast } = useToast();
  const [coupons, setCoupons] = useState<Coupon[]>(mockCoupons);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    type: "정액" as "정액" | "정률",
    discountValue: 0,
    minOrderAmount: 0,
    maxDiscountAmount: 0,
    usageLimit: 100,
    startDate: "",
    endDate: "",
  });

  const filteredCoupons = coupons.filter((coupon) => {
    const matchesSearch =
      searchQuery === "" ||
      coupon.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coupon.name.includes(searchQuery);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && coupon.isActive) ||
      (statusFilter === "inactive" && !coupon.isActive);

    const matchesType = typeFilter === "all" || coupon.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const handleCreate = () => {
    setSelectedCoupon(null);
    setFormData({
      code: "",
      name: "",
      type: "정액",
      discountValue: 0,
      minOrderAmount: 0,
      maxDiscountAmount: 0,
      usageLimit: 100,
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date().toISOString().split("T")[0],
    });
    setEditModalOpen(true);
  };

  const handleEdit = (coupon: Coupon) => {
    setSelectedCoupon(coupon);
    setFormData({
      code: coupon.code,
      name: coupon.name,
      type: coupon.type,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      maxDiscountAmount: coupon.maxDiscountAmount || 0,
      usageLimit: coupon.usageLimit,
      startDate: coupon.startDate,
      endDate: coupon.endDate,
    });
    setEditModalOpen(true);
  };

  const handleDelete = (coupon: Coupon) => {
    setSelectedCoupon(coupon);
    setDeleteAlertOpen(true);
  };

  const handleToggleActive = (couponId: number) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: "복사 완료",
      description: `쿠폰 코드 "${code}"가 클립보드에 복사되었습니다.`,
    });
  };

  const handleSave = () => {
    if (!formData.code || !formData.name) {
      toast({
        title: "오류",
        description: "쿠폰 코드와 이름을 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (selectedCoupon) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.id === selectedCoupon.id
            ? {
                ...c,
                code: formData.code,
                name: formData.name,
                type: formData.type,
                discountValue: formData.discountValue,
                minOrderAmount: formData.minOrderAmount,
                maxDiscountAmount: formData.type === "정률" ? formData.maxDiscountAmount : undefined,
                usageLimit: formData.usageLimit,
                startDate: formData.startDate,
                endDate: formData.endDate,
              }
            : c
        )
      );
      toast({ title: "수정 완료", description: "쿠폰이 수정되었습니다." });
    } else {
      const newCoupon: Coupon = {
        id: Date.now(),
        code: formData.code,
        name: formData.name,
        type: formData.type,
        discountValue: formData.discountValue,
        minOrderAmount: formData.minOrderAmount,
        maxDiscountAmount: formData.type === "정률" ? formData.maxDiscountAmount : undefined,
        usageLimit: formData.usageLimit,
        usedCount: 0,
        startDate: formData.startDate,
        endDate: formData.endDate,
        isActive: true,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setCoupons((prev) => [newCoupon, ...prev]);
      toast({ title: "생성 완료", description: "새 쿠폰이 생성되었습니다." });
    }
    setEditModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (selectedCoupon) {
      setCoupons((prev) => prev.filter((c) => c.id !== selectedCoupon.id));
      toast({ title: "삭제 완료", description: "쿠폰이 삭제되었습니다." });
    }
    setDeleteAlertOpen(false);
  };

  const getStatusBadge = (coupon: Coupon) => {
    const today = new Date().toISOString().split("T")[0];
    if (!coupon.isActive) return <Badge variant="secondary">비활성</Badge>;
    if (coupon.usedCount >= coupon.usageLimit) return <Badge variant="secondary">소진</Badge>;
    if (coupon.endDate < today) return <Badge variant="secondary">만료</Badge>;
    if (coupon.startDate > today) return <Badge className="bg-blue-500">예정</Badge>;
    return <Badge className="bg-green-500">진행중</Badge>;
  };

  const formatDiscount = (coupon: Coupon) => {
    if (coupon.type === "정액") {
      return `₩${coupon.discountValue.toLocaleString()}`;
    }
    return `${coupon.discountValue}%`;
  };

  return (
    <BOLayout breadcrumb={["쿠폰 관리", "쿠폰 목록"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">쿠폰 관리</h1>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            새 쿠폰
          </Button>
        </div>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="flex flex-wrap gap-4">
            <div className="w-32">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="유형" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="정액">정액</SelectItem>
                  <SelectItem value="정률">정률</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="w-32">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="상태" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="active">활성</SelectItem>
                  <SelectItem value="inactive">비활성</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="쿠폰 코드 또는 이름 검색"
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
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              엑셀 다운로드
            </Button>
          </div>
        </Card>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">전체 쿠폰</p>
            <p className="text-2xl font-bold">{coupons.length}</p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">활성 쿠폰</p>
            <p className="text-2xl font-bold text-green-600">
              {coupons.filter((c) => c.isActive).length}
            </p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">총 사용 횟수</p>
            <p className="text-2xl font-bold text-primary">
              {coupons.reduce((sum, c) => sum + c.usedCount, 0).toLocaleString()}회
            </p>
          </Card>
          <Card className="p-4 bg-card">
            <p className="text-sm text-muted-foreground">평균 사용률</p>
            <p className="text-2xl font-bold">
              {Math.round(
                (coupons.reduce((sum, c) => sum + c.usedCount, 0) /
                  coupons.reduce((sum, c) => sum + c.usageLimit, 0)) *
                  100
              ) || 0}%
            </p>
          </Card>
        </div>

        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredCoupons.length}</strong> 건
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">쿠폰코드</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">쿠폰명</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">유형</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">할인</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">사용/제한</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">유효기간</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상태</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">활성</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">관리</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{coupon.id}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <code className="bg-muted px-2 py-0.5 rounded text-xs font-mono">
                          {coupon.code}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleCopyCode(coupon.code)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium max-w-[200px] truncate">{coupon.name}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline">{coupon.type}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-medium">{formatDiscount(coupon)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={coupon.usedCount >= coupon.usageLimit ? "text-red-500" : ""}>
                        {coupon.usedCount}/{coupon.usageLimit}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">
                      {coupon.startDate} ~ {coupon.endDate}
                    </td>
                    <td className="py-3 px-4 text-center">{getStatusBadge(coupon)}</td>
                    <td className="py-3 px-4 text-center">
                      <Switch
                        checked={coupon.isActive}
                        onCheckedChange={() => handleToggleActive(coupon.id)}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(coupon)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(coupon)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Edit/Create Modal */}
        <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{selectedCoupon ? "쿠폰 수정" : "새 쿠폰"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">쿠폰 코드</label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="COUPON2025"
                  className="mt-1 uppercase"
                />
              </div>
              <div>
                <label className="text-sm font-medium">쿠폰명</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="신규 가입 축하 쿠폰"
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">할인 유형</label>
                  <Select
                    value={formData.type}
                    onValueChange={(value: "정액" | "정률") => setFormData({ ...formData, type: value })}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="정액">정액 할인</SelectItem>
                      <SelectItem value="정률">정률 할인 (%)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">
                    {formData.type === "정액" ? "할인 금액 (원)" : "할인율 (%)"}
                  </label>
                  <Input
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">최소 주문 금액</label>
                  <Input
                    type="number"
                    value={formData.minOrderAmount}
                    onChange={(e) => setFormData({ ...formData, minOrderAmount: Number(e.target.value) })}
                    className="mt-1"
                  />
                </div>
                {formData.type === "정률" && (
                  <div>
                    <label className="text-sm font-medium">최대 할인 금액</label>
                    <Input
                      type="number"
                      value={formData.maxDiscountAmount}
                      onChange={(e) => setFormData({ ...formData, maxDiscountAmount: Number(e.target.value) })}
                      className="mt-1"
                    />
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium">발급 수량</label>
                  <Input
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: Number(e.target.value) })}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">시작일</label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">종료일</label>
                  <Input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="mt-1"
                  />
                </div>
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
              <AlertDialogTitle>쿠폰 삭제</AlertDialogTitle>
              <AlertDialogDescription>
                "{selectedCoupon?.name}"을(를) 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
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

export default BOCouponList;
