import { useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
import BOLayout from "@/components/backoffice/BOLayout";

interface Notice {
  id: number;
  title: string;
  content: string;
  type: "공지" | "이벤트";
  isVisible: boolean;
  createdAt: string;
  views: number;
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
  const [formData, setFormData] = useState({ title: "", content: "", type: "공지" as "공지" | "이벤트" });

  const handleCreate = () => {
    setSelectedNotice(null);
    setFormData({ title: "", content: "", type: "공지" });
    setEditModalOpen(true);
  };

  const handleEdit = (notice: Notice) => {
    setSelectedNotice(notice);
    setFormData({ title: notice.title, content: notice.content, type: notice.type });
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

  const handleSave = () => {
    if (selectedNotice) {
      setNotices((prev) =>
        prev.map((n) =>
          n.id === selectedNotice.id
            ? { ...n, title: formData.title, content: formData.content, type: formData.type }
            : n
        )
      );
    } else {
      const newNotice: Notice = {
        id: Date.now(),
        title: formData.title,
        content: formData.content,
        type: formData.type,
        isVisible: true,
        createdAt: new Date().toISOString().split("T")[0],
        views: 0,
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

        <div className="text-sm text-muted-foreground">
          총 <strong className="text-foreground">{notices.length}</strong> 건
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
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">조회수</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">노출</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">관리</th>
                </tr>
              </thead>
              <tbody>
                {notices.map((notice) => (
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

        {/* Edit/Create Modal */}
        <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
          <DialogContent>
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
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="공지사항 내용"
                  className="mt-1 min-h-[200px]"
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
