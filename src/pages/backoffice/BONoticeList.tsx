import { useState, useRef } from "react";
import { Plus, Pencil, Trash2, Calendar, Upload, Paperclip, X, Image } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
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
import BOLayout from "@/components/backoffice/BOLayout";
import RichTextEditor from "@/components/backoffice/RichTextEditor";

interface Notice {
  id: number;
  title: string;
  content: string;
  type: "공지" | "이벤트";
  isVisible: boolean;
  createdAt: string;
  views: number;
  scheduledAt?: string;
  images?: string[];
  attachments?: { name: string; url: string }[];
}

const mockNotices: Notice[] = [
  { id: 1, title: "웰컴록 서비스 업데이트 안내", content: "새로운 기능이 추가되었습니다...", type: "공지", isVisible: true, createdAt: "2025-12-15", views: 234 },
  { id: 2, title: "연말 할인 이벤트", content: "12월 한달간 전 플랜 20% 할인...", type: "이벤트", isVisible: true, createdAt: "2025-12-10", views: 567 },
  { id: 3, title: "서버 점검 안내", content: "12월 20일 새벽 2시-4시 서버 점검...", type: "공지", isVisible: true, createdAt: "2025-12-08", views: 123 },
  { id: 4, title: "신규 회원 웰컴 쿠폰", content: "신규 가입 시 10,000원 할인 쿠폰 제공...", type: "이벤트", isVisible: false, createdAt: "2025-11-01", views: 890 },
];

const BONoticeList = () => {
  const [notices, setNotices] = useState<Notice[]>(mockNotices);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "공지" as "공지" | "이벤트",
    isScheduled: false,
    scheduledAt: "",
    images: [] as string[],
    attachments: [] as { name: string; url: string }[],
  });

  // File input refs
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Search filters
  const [searchType, setSearchType] = useState("전체");
  const [searchTitle, setSearchTitle] = useState("");
  const [startDate, setStartDate] = useState<Date | undefined>();
  const [endDate, setEndDate] = useState<Date | undefined>();

  const filteredNotices = notices.filter((notice) => {
    const matchesType = searchType === "전체" || notice.type === searchType;
    const matchesTitle = notice.title.toLowerCase().includes(searchTitle.toLowerCase());
    const matchesStartDate = !startDate || notice.createdAt >= format(startDate, "yyyy-MM-dd");
    const matchesEndDate = !endDate || notice.createdAt <= format(endDate, "yyyy-MM-dd");
    return matchesType && matchesTitle && matchesStartDate && matchesEndDate;
  });

  const handleCreate = () => {
    setSelectedNotice(null);
    setFormData({
      title: "",
      content: "",
      type: "공지",
      isScheduled: false,
      scheduledAt: "",
      images: [],
      attachments: [],
    });
    setEditModalOpen(true);
  };

  const handleEdit = (notice: Notice) => {
    setSelectedNotice(notice);
    setFormData({
      title: notice.title,
      content: notice.content,
      type: notice.type,
      isScheduled: !!notice.scheduledAt,
      scheduledAt: notice.scheduledAt || "",
      images: notice.images || [],
      attachments: notice.attachments || [],
    });
    setEditModalOpen(true);
  };

  const handleDelete = (notice: Notice) => {
    setSelectedNotice(notice);
    setDeleteAlertOpen(true);
  };

  const handleToggleVisibility = (noticeId: number) => {
    setNotices((prev) =>
      prev.map((n) => (n.id === noticeId ? { ...n, isVisible: !n.isVisible } : n))
    );
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setFormData((prev) => ({
              ...prev,
              images: [...prev.images, event.target!.result as string],
            }));
          }
        };
        reader.readAsDataURL(file);
      });
    }
    // Reset input
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setFormData((prev) => ({
              ...prev,
              attachments: [...prev.attachments, { name: file.name, url: event.target!.result as string }],
            }));
          }
        };
        reader.readAsDataURL(file);
      });
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const handleSave = () => {
    if (selectedNotice) {
      setNotices((prev) =>
        prev.map((n) =>
          n.id === selectedNotice.id
            ? {
                ...n,
                title: formData.title,
                content: formData.content,
                type: formData.type,
                scheduledAt: formData.isScheduled ? formData.scheduledAt : undefined,
                images: formData.images,
                attachments: formData.attachments,
              }
            : n
        )
      );
    } else {
      const newNotice: Notice = {
        id: Date.now(),
        title: formData.title,
        content: formData.content,
        type: formData.type,
        isVisible: !formData.isScheduled,
        createdAt: new Date().toISOString().split("T")[0],
        views: 0,
        scheduledAt: formData.isScheduled ? formData.scheduledAt : undefined,
        images: formData.images,
        attachments: formData.attachments,
      };
      setNotices((prev) => [newNotice, ...prev]);
    }
    setEditModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (selectedNotice) {
      setNotices((prev) => prev.filter((n) => n.id !== selectedNotice.id));
    }
    setDeleteAlertOpen(false);
  };

  return (
    <BOLayout breadcrumb={["콘텐츠 관리", "공지사항 관리"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">공지사항 관리</h1>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            새 공지사항
          </Button>
        </div>

        {/* Search Filters */}
        <Card className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="w-[150px]">
              <label className="text-sm font-medium text-muted-foreground mb-1 block">유형</label>
              <Select value={searchType} onValueChange={setSearchType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="전체">전체</SelectItem>
                  <SelectItem value="공지">공지</SelectItem>
                  <SelectItem value="이벤트">이벤트</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="text-sm font-medium text-muted-foreground mb-1 block">제목</label>
              <Input
                placeholder="제목으로 검색"
                value={searchTitle}
                onChange={(e) => setSearchTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground mb-1 block">작성일</label>
              <div className="flex gap-2 items-center">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[130px] justify-start text-left font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {startDate ? format(startDate, "yyyy-MM-dd") : "시작일"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
                <span className="text-muted-foreground">~</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[130px] justify-start text-left font-normal">
                      <Calendar className="mr-2 h-4 w-4" />
                      {endDate ? format(endDate, "yyyy-MM-dd") : "종료일"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSearchType("전체");
                setSearchTitle("");
                setStartDate(undefined);
                setEndDate(undefined);
              }}
            >
              초기화
            </Button>
          </div>
        </Card>

        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{filteredNotices.length}</strong> 건
        </div>

        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">유형</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">제목</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">작성일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">예약</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">조회수</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">노출</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">관리</th>
                </tr>
              </thead>
              <tbody>
                {filteredNotices.map((notice) => (
                  <tr key={notice.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{notice.id}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        notice.type === "이벤트"
                          ? "bg-primary/10 text-primary"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {notice.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium max-w-[300px] truncate">{notice.title}</td>
                    <td className="py-3 px-4 text-muted-foreground">{notice.createdAt}</td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {notice.scheduledAt ? (
                        <span className="text-blue-500">{notice.scheduledAt}</span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">{notice.views}</td>
                    <td className="py-3 px-4 text-center">
                      <Switch
                        checked={notice.isVisible}
                        onCheckedChange={() => handleToggleVisibility(notice.id)}
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(notice)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(notice)}>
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

        {/* Hidden file inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleImageUpload}
        />
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* Edit/Create Modal */}
        <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedNotice ? "공지사항 수정" : "새 공지사항"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="flex gap-4">
                <Button
                  variant={formData.type === "공지" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFormData({ ...formData, type: "공지" })}
                >
                  공지
                </Button>
                <Button
                  variant={formData.type === "이벤트" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFormData({ ...formData, type: "이벤트" })}
                >
                  이벤트
                </Button>
              </div>
              <div>
                <label className="text-sm font-medium">제목</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="공지사항 제목"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-sm font-medium">내용</label>
                <div className="mt-1">
                  <RichTextEditor
                    value={formData.content}
                    onChange={(value) => setFormData({ ...formData, content: value })}
                    placeholder="공지사항 내용을 입력하세요"
                  />
                </div>
              </div>

              {/* Schedule Upload */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="schedule"
                    checked={formData.isScheduled}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, isScheduled: checked as boolean })
                    }
                  />
                  <label htmlFor="schedule" className="text-sm font-medium cursor-pointer">
                    업로드 예약
                  </label>
                </div>
                {formData.isScheduled && (
                  <div>
                    <label className="text-sm text-muted-foreground">예약 일시</label>
                    <Input
                      type="datetime-local"
                      value={formData.scheduledAt}
                      onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                      className="mt-1 w-[250px]"
                    />
                  </div>
                )}
              </div>

              {/* Image Upload */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Image className="h-4 w-4" />
                    이미지 첨부
                  </label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => imageInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    이미지 추가
                  </Button>
                </div>
                {formData.images.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.images.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img}
                          alt={`첨부 이미지 ${index + 1}`}
                          className="w-20 h-20 object-cover rounded border"
                        />
                        <button
                          onClick={() => handleRemoveImage(index)}
                          className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* File Attachments */}
              <div className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Paperclip className="h-4 w-4" />
                    첨부파일
                  </label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    파일 추가
                  </Button>
                </div>
                {formData.attachments.length > 0 && (
                  <div className="space-y-2">
                    {formData.attachments.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-muted rounded"
                      >
                        <span className="text-sm truncate max-w-[300px]">{file.name}</span>
                        <button
                          onClick={() => handleRemoveAttachment(index)}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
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
              <AlertDialogTitle>공지사항 삭제</AlertDialogTitle>
              <AlertDialogDescription>
                "{selectedNotice?.title}"을(를) 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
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

export default BONoticeList;
