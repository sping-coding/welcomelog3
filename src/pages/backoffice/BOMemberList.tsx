import { useState } from "react";
import { Search, RefreshCw, Filter, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BOLayout from "@/components/backoffice/BOLayout";

interface Member {
  id: number;
  memberNo: string;
  name: string;
  email: string;
  memberType: "일반" | "구독" | "체험" | "비회원";
  status: "활성" | "휴면" | "탈퇴";
  phone: string;
  joinDate: string;
  welcomeLogCount: number;
}

const mockMembers: Member[] = [
  { id: 1, memberNo: "1037197650", name: "이 *우", email: "kim****@naver.com", memberType: "구독", status: "활성", phone: "010****5131", joinDate: "2025-12-11 13:07", welcomeLogCount: 3 },
  { id: 2, memberNo: "1047191874", name: "이 **소비자", email: "lee****@gmail.com", memberType: "일반", status: "활성", phone: "010****2345", joinDate: "2025-12-02 14:22", welcomeLogCount: 1 },
  { id: 3, memberNo: "1057186098", name: "백 *훈", email: "baek****@daum.net", memberType: "구독", status: "활성", phone: "010****3456", joinDate: "2025-12-02 12:35", welcomeLogCount: 5 },
  { id: 4, memberNo: "1067180322", name: "이 **소비자사업자", email: "park****@naver.com", memberType: "일반", status: "휴면", phone: "010****4567", joinDate: "2025-11-28 11:20", welcomeLogCount: 0 },
  { id: 5, memberNo: "1077174546", name: "백 *훈", email: "jung****@gmail.com", memberType: "체험", status: "활성", phone: "010****5678", joinDate: "2025-12-01 15:55", welcomeLogCount: 1 },
];

const BOMemberList = () => {
  const [searchType, setSearchType] = useState("name");
  const [searchQuery, setSearchQuery] = useState("");
  const [memberTypeFilter, setMemberTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const filteredMembers = mockMembers.filter((member) => {
    const matchesSearch =
      searchQuery === "" ||
      (searchType === "name" && member.name.includes(searchQuery)) ||
      (searchType === "email" && member.email.includes(searchQuery)) ||
      (searchType === "memberNo" && member.memberNo.includes(searchQuery));

    const matchesMemberType =
      memberTypeFilter === "all" || member.memberType === memberTypeFilter;

    const matchesStatus =
      statusFilter === "all" || member.status === statusFilter;

    return matchesSearch && matchesMemberType && matchesStatus;
  });

  const handleViewDetail = (member: Member) => {
    setSelectedMember(member);
    setDetailModalOpen(true);
  };

  return (
    <BOLayout breadcrumb={["회원관리", "회원 통합 조회"]}>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-foreground">회원 통합 조회</h1>

        {/* Filters */}
        <Card className="p-4 bg-card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">회원구분</label>
              <Select value={memberTypeFilter} onValueChange={setMemberTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="일반">일반</SelectItem>
                  <SelectItem value="구독">구독</SelectItem>
                  <SelectItem value="체험">체험</SelectItem>
                  <SelectItem value="비회원">비회원</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">회원상태</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="전체" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  <SelectItem value="all">전체</SelectItem>
                  <SelectItem value="활성">활성</SelectItem>
                  <SelectItem value="휴면">휴면</SelectItem>
                  <SelectItem value="탈퇴">탈퇴</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs text-muted-foreground mb-1 block">검색</label>
              <div className="flex gap-2">
                <Select value={searchType} onValueChange={setSearchType}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    <SelectItem value="name">이름</SelectItem>
                    <SelectItem value="email">이메일</SelectItem>
                    <SelectItem value="memberNo">회원번호</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex-1 relative">
                  <Input
                    placeholder="검색어를 입력하세요."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pr-10"
                  />
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
                <Button variant="outline" size="icon">
                  <RefreshCw className="h-4 w-4" />
                </Button>
                <Button className="gap-2">
                  <Search className="h-4 w-4" />
                  검색
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Results Count */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            총 <strong className="text-foreground">{filteredMembers.length}</strong> 건
          </span>
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="h-4 w-4" />
            필터
          </Button>
        </div>

        {/* Table */}
        <Card className="bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원번호</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원명</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">이메일</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원구분</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">회원상태</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">연락처</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">웰컴록 수</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">가입일</th>
                  <th className="text-center py-3 px-4 font-medium text-muted-foreground">상세</th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map((member) => (
                  <tr key={member.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="py-3 px-4">{member.memberNo}</td>
                    <td className="py-3 px-4 font-medium">{member.name}</td>
                    <td className="py-3 px-4 text-muted-foreground">{member.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        member.memberType === "구독"
                          ? "bg-primary/10 text-primary"
                          : member.memberType === "체험"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {member.memberType}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        member.status === "활성"
                          ? "bg-green-100 text-green-700"
                          : member.status === "휴면"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {member.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">{member.phone}</td>
                    <td className="py-3 px-4">{member.welcomeLogCount}</td>
                    <td className="py-3 px-4 text-muted-foreground">{member.joinDate}</td>
                    <td className="py-3 px-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleViewDetail(member)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Member Detail Modal */}
        <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader className="border-b border-border pb-4">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-lg">회원 상세</DialogTitle>
                {selectedMember && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{selectedMember.memberType}</span>
                    <span className="font-medium">{selectedMember.name}</span>
                    <span className="text-muted-foreground">{selectedMember.memberNo}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      selectedMember.status === "활성"
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}>
                      {selectedMember.status}
                    </span>
                  </div>
                )}
              </div>
            </DialogHeader>

            {selectedMember && (
              <Tabs defaultValue="basic" className="mt-4">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">기본정보</TabsTrigger>
                  <TabsTrigger value="welcomelogs">웰컴록</TabsTrigger>
                  <TabsTrigger value="subscription">구독정보</TabsTrigger>
                  <TabsTrigger value="activity">활동기록</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="mt-6 space-y-6">
                  <div>
                    <h3 className="font-semibold mb-4">기본정보</h3>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground mb-1">회원번호</p>
                        <p className="font-medium">{selectedMember.memberNo}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">회원명</p>
                        <p className="font-medium">{selectedMember.name}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">회원구분</p>
                        <p className="font-medium">{selectedMember.memberType}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">이메일</p>
                        <p className="font-medium">{selectedMember.email}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">회원상태</p>
                        <p className="font-medium">{selectedMember.status}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">연락처</p>
                        <p className="font-medium">{selectedMember.phone}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">가입일</p>
                        <p className="font-medium">{selectedMember.joinDate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button variant="destructive">비밀번호 초기화</Button>
                  </div>
                </TabsContent>

                <TabsContent value="welcomelogs" className="mt-6">
                  <p className="text-muted-foreground">웰컴록 목록이 여기에 표시됩니다.</p>
                </TabsContent>

                <TabsContent value="subscription" className="mt-6">
                  <p className="text-muted-foreground">구독 정보가 여기에 표시됩니다.</p>
                </TabsContent>

                <TabsContent value="activity" className="mt-6">
                  <p className="text-muted-foreground">활동 기록이 여기에 표시됩니다.</p>
                </TabsContent>
              </Tabs>
            )}

            <div className="flex justify-end pt-4 border-t border-border">
              <Button variant="outline" onClick={() => setDetailModalOpen(false)}>
                닫기
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </BOLayout>
  );
};

export default BOMemberList;
