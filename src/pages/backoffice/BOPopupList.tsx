import { useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, Image, Calendar } from "lucide-react";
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import BOLayout from "@/components/backoffice/BOLayout";

interface Popup {
  id: number;
  title: string;
  imageUrl: string;
  linkUrl: string;
  position: "center" | "left" | "right";
  startDate: string;
  endDate: string;
  isVisible: boolean;
  createdAt: string;
  views: number;
}

const mockPopups: Popup[] = [
  {
    id: 1,
    title: "연말 할인 이벤트 팝업",
    imageUrl: "/placeholder.svg",
    linkUrl: "/notice",
    position: "center",
    startDate: "2025-12-01",
    endDate: "2025-12-31",
    isVisible: true,
    createdAt: "2025-12-01",
    views: 1234,
  },
  {
    id: 2,
    title: "신규 기능 안내",
    imageUrl: "/placeholder.svg",
    linkUrl: "/about",
    position: "left",
    startDate: "2025-12-15",
    endDate: "2025-12-25",
    isVisible: true,
    createdAt: "2025-12-10",
    views: 567,
  },
  {
    id: 3,
    title: "서비스 점검 안내",
    imageUrl: "/placeholder.svg",
    linkUrl: "",
    position: "center",
    startDate: "2025-12-20",
    endDate: "2025-12-20",
    isVisible: false,
    createdAt: "2025-12-18",
    views: 89,
  },
];

const BOPopupList = () => {
  const [popups, setPopups] = useState<Popup[]>(mockPopups);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [selectedPopup, setSelectedPopup] = useState<Popup | null>(null);

  // Search filters
  const [searchTitle, setSearchTitle] = useState("");
  const [filterStatus, setFilterStatus] = useState("전체");
  const [startDateFilter, setStartDateFilter] = useState<Date | undefined>();
  const [endDateFilter, setEndDateFilter] = useState<Date | undefined>();

  // Form data
  const [formData, setFormData] = useState({
    title: "",
    imageUrl: "",
    linkUrl: "",
    position: "center" as "center" | "left" | "right",
    startDate: "",
    endDate: "",
  });

  const filteredPopups = popups.filter((popup) => {
    const matchesTitle = popup.title.toLowerCase().includes(searchTitle.toLowerCase());
    const matchesStatus =
      filterStatus === "전체" ||
      (filterStatus === "노출" && popup.isVisible) ||
      (filterStatus === "미노출" && !popup.isVisible);
    const matchesStartDate = !startDateFilter || popup.createdAt >= format(startDateFilter, "yyyy-MM-dd");
    const matchesEndDate = !endDateFilter || popup.createdAt <= format(endDateFilter, "yyyy-MM-dd");
    return matchesTitle && matchesStatus && matchesStartDate && matchesEndDate;
  });

  const handleCreate = () => {
    setSelectedPopup(null);
    setFormData({
      title: "",
      imageUrl: "",
      linkUrl: "",
      position: "center",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date().toISOString().split("T")[0],
    });
    setEditModalOpen(true);
  };

  const handleEdit = (popup: Popup) => {
    setSelectedPopup(popup);
    setFormData({
      title: popup.title,
      imageUrl: popup.imageUrl,
      linkUrl: popup.linkUrl,
      position: popup.position,
      startDate: popup.startDate,
      endDate: popup.endDate,
    });
    setEditModalOpen(true);
  };

  const handleDelete = (popup: Popup) => {
    setSelectedPopup(popup);
    setDeleteAlertOpen(true);
  };

  const handleToggleVisibility = (popupId: number) => {
    setPopups((prev) =>
      prev.map((p) => (p.id === popupId ? { ...p, isVisible: !p.isVisible } : p))
    );
  };

  const handleSave = () => {
    if (selectedPopup) {
      setPopups((prev) =>
        prev.map((p) =>
          p.id === selectedPopup.id
            ? { ...p, ...formData }
            : p
        )
      );
    } else {
      const newPopup: Popup = {
        id: Date.now(),
        ...formData,
        isVisible: true,
        createdAt: new Date().toISOString().split("T")[0],
        views: 0,
      };
      setPopups((prev) => [newPopup, ...prev]);
    }
    setEditModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (selectedPopup) {
      setPopups((prev) => prev.filter((p) => p.id !== selectedPopup.id));
    }
    setDeleteAlertOpen(false);
  };

  const getStatusBadge = (popup: Popup) => {
    const today = new Date().toISOString().split("T")[0];
    if (!popup.isVisible) return <Badge variant="secondary">미노출</Badge>;
    if (popup.startDate > today) return <Badge className="bg-blue-500">예정</Badge>;
    if (popup.endDate < today) return <Badge variant="secondary">종료</Badge>;
    return <Badge className="bg-green-500">진행중</Badge>;
  };

  return (
    <BOLayout breadcrumb={["콘텐츠 관리", "팝업 관리"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">팝업 관리</h1>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            새 팝업
          </Button>
        </div>

        {/* Search Filters */}
        <Card className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-muted-foreground mb-1 block">제목</label>
              <Input
                placeholder="팝업 제목 검색"
                value={searchTitle}
                onChange={(e) => setSearchTitle(e.target.value)}
              />
            </div>
            <div className="w-[150px]">
              <label className="text-sm font-medium text-muted-foreground mb-1 block">상태</label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="전체">전체</SelectItem>
                  <SelectItem value="노출">노출</SelectItem>
                  <SelectItem value="미노출">미노출</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1 block">등록일</label>
              <div className="flex gap-2 items-center">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[130px] justify-start text-left font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {startDateFilter ? format(startDateFilter, "yyyy-MM-dd") : "시작일"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={startDateFilter}
                      onSelect={setStartDateFilter}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
                <span className="text-muted-foreground">~</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[130px] justify-start text-left font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {endDateFilter ? format(endDateFilter, "yyyy-MM-dd") : "종료일"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={endDateFilter}
                      onSelect={setEndDateFilter}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSearchTitle("");
                setFilterStatus("전체");
                setStartDateFilter(undefined);
                setEndDateFilter(undefined);
              }}
            >
              초기화
            </Button>
          </div>
        </Card>

        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredPopups.length}</strong> 건
        </div>

        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">제목</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">위치</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">게시기간</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상태</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">조회수</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">노출</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">관리</th>
                </tr>
              </thead>
              <tbody>
                {filteredPopups.map((popup) => (
                  <tr key={popup.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{popup.id}</td>
                    <td className="py-3 px-4 font-medium max-w-[200px] truncate">{popup.title}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline">
                        {popup.position === "center" ? "중앙" : popup.position === "left" ? "좌측" : "우측"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {popup.startDate} ~ {popup.endDate}
                    </td>
                    <td className="py-3 px-4 text-center">{getStatusBadge(popup)}</td>
                    <td className="py-3 px-4 text-right">{popup.views}</td>
                    <td className="py-3 px-4 text-center">
                      <Switch
                        checked={popup.isVisible}
                        onCheckedChange={() => handleToggleVisibility(popup.id)}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(popup)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(popup)}>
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
              <DialogTitle>{selectedPopup ? "팝업 수정" : "새 팝업"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <label className="text-sm font-medium">제목</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="팝업 제목"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">이미지 URL</label>
                <Input
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  placeholder="이미지 URL"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">링크 URL</label>
                <Input
                  value={formData.linkUrl}
                  onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })}
                  placeholder="클릭 시 이동할 URL (선택)"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">위치</label>
                <Select
                  value={formData.position}
                  onValueChange={(value: "center" | "left" | "right") =>
                    setFormData({ ...formData, position: value })
                  }
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="center">중앙</SelectItem>
                    <SelectItem value="left">좌측</SelectItem>
                    <SelectItem value="right">우측</SelectItem>
                  </SelectContent>
                </Select>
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
              <AlertDialogTitle>팝업 삭제</AlertDialogTitle>
              <AlertDialogDescription>
                "{selectedPopup?.title}"을(를) 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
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

export default BOPopupList;
