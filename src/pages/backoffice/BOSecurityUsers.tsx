/**
 * BOSecurityUsers.tsx
 * 
 * 백오피스 - 보안 사용자 관리 페이지
 * - 관리자 계정 목록 조회
 * - 관리자 생성/수정/삭제
 * - 권한 설정 및 활성화 관리
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - admins 컬렉션 CRUD
 *    admins 컬렉션 구조:
 *    {
 *      id: string,
 *      uid: string,                  // Firebase Auth UID
 *      name: string,                 // 관리자 이름
 *      email: string,                // 이메일
 *      role: "super" | "manager" | "viewer",  // 역할
 *      department: string,           // 부서
 *      isActive: boolean,            // 활성화 여부
 *      permissions: {                // 권한 설정
 *        memberManage: boolean,
 *        paymentManage: boolean,
 *        contentManage: boolean,
 *        couponManage: boolean,
 *        systemManage: boolean
 *      },
 *      createdAt: Timestamp,
 *      lastLoginAt?: Timestamp
 *    }
 * 
 * 2. 관리자 계정 생성 (Cloud Functions)
 *    - Firebase Admin SDK로 Auth 계정 생성
 *    - admins 컬렉션에 문서 생성
 *    - 초기 비밀번호 이메일 발송
 * 
 * 3. 관리자 정보 수정 (updateDoc)
 *    - 권한, 역할, 활성화 상태 변경
 * 
 * 4. 관리자 계정 삭제 (Cloud Functions)
 *    - Firebase Auth 계정 비활성화 또는 삭제
 *    - admins 문서 삭제 또는 상태 변경
 * 
 * 5. 권한 검증 (Security Rules)
 *    - super 역할만 관리자 관리 가능
 *    - 각 메뉴별 permissions 확인
 * ========================================
 */

import { useState } from "react";
import { Search, Plus, Edit, Trash2, Key } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import BOLayout from "@/components/backoffice/BOLayout";

interface BOUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: "활성" | "비활성";
  canUnmask: boolean;
  accessibleMenus: string[];
  lastLogin: string;
  createdAt: string;
  secondaryPin: string;
}

const allMenus = [
  { id: "dashboard", label: "대시보드" },
  { id: "members", label: "회원관리" },
  { id: "welcomelogs", label: "웰컴록 관리" },
  { id: "subscriptions", label: "구독/결제 관리" },
  { id: "contents", label: "콘텐츠 관리" },
  { id: "support", label: "고객지원" },
  { id: "security", label: "보안 관리" },
];

const deleteReasons = [
  { value: "test_account", label: "테스트 계정 삭제" },
  { value: "resignation", label: "퇴사" },
  { value: "re_register", label: "재등록 예정" },
  { value: "other", label: "기타" },
];

const mockUsers: BOUser[] = [
  {
    id: 1,
    name: "관리자",
    email: "admin@welcomelog.com",
    role: "슈퍼관리자",
    status: "활성",
    canUnmask: true,
    accessibleMenus: ["dashboard", "members", "welcomelogs", "subscriptions", "contents", "support", "security"],
    lastLogin: "2025-12-21 09:30",
    createdAt: "2024-01-01",
    secondaryPin: "0000",
  },
  {
    id: 2,
    name: "김운영",
    email: "operator@welcomelog.com",
    role: "운영자",
    status: "활성",
    canUnmask: false,
    accessibleMenus: ["dashboard", "members", "welcomelogs", "contents", "support"],
    lastLogin: "2025-12-20 14:22",
    createdAt: "2024-06-15",
    secondaryPin: "0000",
  },
  {
    id: 3,
    name: "이상담",
    email: "cs@welcomelog.com",
    role: "상담원",
    status: "활성",
    canUnmask: false,
    accessibleMenus: ["dashboard", "support"],
    lastLogin: "2025-12-19 17:45",
    createdAt: "2024-09-01",
    secondaryPin: "0000",
  },
];

const BOSecurityUsers = () => {
  const [users, setUsers] = useState<BOUser[]>(mockUsers);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<BOUser | null>(null);
  
  // Form state
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formSecondaryPin, setFormSecondaryPin] = useState("");
  const [formRole, setFormRole] = useState("");
  const [formCanUnmask, setFormCanUnmask] = useState(false);
  const [formMenus, setFormMenus] = useState<string[]>([]);
  
  // Delete reason state
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteReasonDetail, setDeleteReasonDetail] = useState("");

  const filteredUsers = users.filter((user) =>
    user.name.includes(searchQuery) || user.email.includes(searchQuery)
  );

  const resetForm = () => {
    setFormName("");
    setFormEmail("");
    setFormPassword("");
    setFormSecondaryPin("");
    setFormRole("");
    setFormCanUnmask(false);
    setFormMenus([]);
  };

  const handleAddUser = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleEditUser = (user: BOUser) => {
    setSelectedUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormPassword("");
    setFormSecondaryPin("");
    setFormRole(user.role);
    setFormCanUnmask(user.canUnmask);
    setFormMenus(user.accessibleMenus);
    setIsEditDialogOpen(true);
  };

  const handleDeleteUser = (user: BOUser) => {
    setSelectedUser(user);
    setDeleteReason("");
    setDeleteReasonDetail("");
    setIsDeleteDialogOpen(true);
  };

  const handleMenuToggle = (menuId: string) => {
    setFormMenus((prev) =>
      prev.includes(menuId) ? prev.filter((m) => m !== menuId) : [...prev, menuId]
    );
  };

  const handleSelectAllMenus = (checked: boolean) => {
    if (checked) {
      setFormMenus(allMenus.map((m) => m.id));
    } else {
      setFormMenus([]);
    }
  };

  const isAllMenusSelected = formMenus.length === allMenus.length;

  const handleSubmitAdd = () => {
    if (!formSecondaryPin || formSecondaryPin.length !== 4) {
      toast({ title: "2차 비밀번호 4자리를 입력해주세요.", variant: "destructive" });
      return;
    }
    const newUser: BOUser = {
      id: users.length + 1,
      name: formName,
      email: formEmail,
      role: formRole,
      status: "활성",
      canUnmask: formCanUnmask,
      accessibleMenus: formMenus,
      lastLogin: "-",
      createdAt: new Date().toISOString().split("T")[0],
      secondaryPin: formSecondaryPin,
    };
    setUsers([...users, newUser]);
    setIsAddDialogOpen(false);
    toast({ title: "사용자가 등록되었습니다." });
  };

  const handleSubmitEdit = () => {
    if (!selectedUser) return;
    setUsers(
      users.map((u) =>
        u.id === selectedUser.id
          ? {
              ...u,
              name: formName,
              email: formEmail,
              role: formRole,
              canUnmask: formCanUnmask,
              accessibleMenus: formMenus,
              ...(formSecondaryPin.length === 4 && { secondaryPin: formSecondaryPin }),
            }
          : u
      )
    );
    setIsEditDialogOpen(false);
    toast({ title: "사용자 정보가 수정되었습니다." });
  };

  const handleConfirmDelete = () => {
    if (!selectedUser) return;
    if (!deleteReason) {
      toast({ title: "삭제 사유를 선택해주세요.", variant: "destructive" });
      return;
    }
    if (deleteReason === "other" && !deleteReasonDetail.trim()) {
      toast({ title: "기타 사유를 입력해주세요.", variant: "destructive" });
      return;
    }
    setUsers(users.filter((u) => u.id !== selectedUser.id));
    setIsDeleteDialogOpen(false);
    toast({ title: "사용자가 삭제되었습니다." });
  };

  const UserFormContent = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>이름</Label>
          <Input
            value={formName}
            onChange={(e) => setFormName(e.target.value)}
            placeholder="이름 입력"
          />
        </div>
        <div className="space-y-2">
          <Label>역할</Label>
          <Input
            value={formRole}
            onChange={(e) => setFormRole(e.target.value)}
            placeholder="예: 운영자, 상담원"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label>이메일</Label>
        <Input
          type="email"
          value={formEmail}
          onChange={(e) => setFormEmail(e.target.value)}
          placeholder="이메일 입력"
        />
      </div>
      <div className="space-y-2">
        <Label>1차 비밀번호 {isEditDialogOpen && "(변경 시에만 입력)"}</Label>
        <Input
          type="password"
          value={formPassword}
          onChange={(e) => setFormPassword(e.target.value)}
          placeholder="1차 비밀번호 입력"
        />
      </div>
      <div className="space-y-2">
        <Label className="flex items-center gap-2">
          <Key className="h-4 w-4" />
          2차 비밀번호 (4자리 숫자) {isEditDialogOpen && "(변경 시에만 입력)"}
        </Label>
        <Input
          type="password"
          maxLength={4}
          value={formSecondaryPin}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, '');
            setFormSecondaryPin(value);
          }}
          placeholder="4자리 숫자 입력"
        />
        <p className="text-xs text-muted-foreground">백오피스 접근 시 필요한 2차 인증 비밀번호입니다.</p>
      </div>
      
      <div className="space-y-3 pt-4 border-t">
        <div className="flex items-center justify-between">
          <Label className="text-base font-medium">접근 가능 메뉴</Label>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="select-all-menus"
              checked={isAllMenusSelected}
              onCheckedChange={handleSelectAllMenus}
            />
            <Label htmlFor="select-all-menus" className="font-normal cursor-pointer text-sm">
              전체 선택
            </Label>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {allMenus.map((menu) => (
            <div key={menu.id} className="flex items-center space-x-2">
              <Checkbox
                id={menu.id}
                checked={formMenus.includes(menu.id)}
                onCheckedChange={() => handleMenuToggle(menu.id)}
              />
              <Label htmlFor={menu.id} className="font-normal cursor-pointer">
                {menu.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t">
        <div>
          <Label className="text-base font-medium">개인정보 마스킹 해제 권한</Label>
          <p className="text-sm text-muted-foreground">회원의 마스킹된 개인정보를 볼 수 있습니다.</p>
        </div>
        <Switch checked={formCanUnmask} onCheckedChange={setFormCanUnmask} />
      </div>
    </div>
  );

  return (
    <BOLayout breadcrumb={["보안 관리", "BO 사용자 관리"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">BO 사용자 관리</h1>
          <Button onClick={handleAddUser} className="gap-2">
            <Plus className="h-4 w-4" />
            사용자 등록
          </Button>
        </div>

        {/* Search */}
        <Card className="p-4 bg-card">
          <div className="flex gap-4">
            <div className="flex-1 relative max-w-md">
              <Input
                placeholder="이름 또는 이메일 검색"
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

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이름</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이메일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">역할</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상태</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">마스킹 해제</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">접근 메뉴</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">최근 로그인</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">관리</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{user.id}</td>
                    <td className="py-3 px-4 font-medium">{user.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{user.email}</td>
                    <td className="py-3 px-4">
                      <Badge variant={user.role === "슈퍼관리자" ? "default" : "secondary"}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <Badge variant={user.status === "활성" ? "default" : "outline"}>
                        {user.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {user.canUnmask ? (
                        <Badge className="bg-green-100 text-green-700">가능</Badge>
                      ) : (
                        <Badge variant="outline">불가</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-wrap gap-1">
                        {user.accessibleMenus.slice(0, 3).map((menuId) => (
                          <Badge key={menuId} variant="outline" className="text-xs">
                            {allMenus.find((m) => m.id === menuId)?.label}
                          </Badge>
                        ))}
                        {user.accessibleMenus.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{user.accessibleMenus.length - 3}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{user.lastLogin}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUser(user)}
                          disabled={user.role === "슈퍼관리자"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Add User Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>BO 사용자 등록</DialogTitle>
          </DialogHeader>
          <UserFormContent />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              취소
            </Button>
            <Button onClick={handleSubmitAdd}>등록</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>BO 사용자 수정</DialogTitle>
          </DialogHeader>
          <UserFormContent />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              취소
            </Button>
            <Button onClick={handleSubmitEdit}>저장</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation with Reason */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>사용자 삭제</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-muted-foreground">
              '{selectedUser?.name}' 사용자를 삭제하시겠습니까?
            </p>
            <div className="space-y-2">
              <Label>삭제 사유 <span className="text-destructive">*</span></Label>
              <Select value={deleteReason} onValueChange={setDeleteReason}>
                <SelectTrigger>
                  <SelectValue placeholder="삭제 사유 선택" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {deleteReasons.map((reason) => (
                    <SelectItem key={reason.value} value={reason.value}>
                      {reason.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {deleteReason === "other" && (
              <div className="space-y-2">
                <Label>상세 사유 <span className="text-destructive">*</span></Label>
                <Textarea
                  value={deleteReasonDetail}
                  onChange={(e) => setDeleteReasonDetail(e.target.value)}
                  placeholder="삭제 사유를 입력해주세요."
                  rows={3}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              취소
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </BOLayout>
  );
};

export default BOSecurityUsers;