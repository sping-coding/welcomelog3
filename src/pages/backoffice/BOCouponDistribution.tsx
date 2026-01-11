/**
 * BOCouponDistribution.tsx
 * 
 * 백오피스 - 쿠폰 발급 페이지
 * - 쿠폰 선택 및 대상 회원 선택
 * - 전체/개인/기업/개별 회원 발급
 * - 발급 이력 조회
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. Firestore - coupons 컬렉션 조회
 *    - 활성 쿠폰 목록 조회: where("isActive", "==", true)
 * 
 * 2. Firestore - users 컬렉션 조회
 *    - 발급 대상 회원 검색
 *    - 필터: memberType, status
 * 
 * 3. 쿠폰 발급 (Cloud Functions 권장)
 *    - /api/admin/distributeCoupons
 *    - 대상 회원에게 일괄 발급
 *    - userCoupons 컬렉션에 문서 생성:
 *    {
 *      userId: string,
 *      couponId: string,
 *      code: string,
 *      used: false,
 *      issuedAt: Timestamp,
 *      issuedBy: string,             // 발급한 관리자 UID
 *      distributionId: string        // 발급 이력 ID
 *    }
 * 
 * 4. 발급 이력 저장
 *    - couponDistributions 컬렉션:
 *    {
 *      couponId: string,
 *      couponName: string,
 *      couponCode: string,
 *      targetType: "전체" | "개인" | "기업" | "개별",
 *      targetCount: number,
 *      issuedBy: string,             // 관리자 이름
 *      createdAt: Timestamp
 *    }
 * 
 * 5. 알림 발송 (Cloud Functions)
 *    - 쿠폰 발급 대상 회원에게 이메일/푸시 알림
 * ========================================
 */

import { useState } from "react";
import { Send, Search, Users, UserCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import BOLayout from "@/components/backoffice/BOLayout";

interface Coupon {
  id: number;
  code: string;
  name: string;
  type: "정액" | "정률";
  discountValue: number;
  isActive: boolean;
}

interface Member {
  id: number;
  name: string;
  email: string;
  phone: string;
  memberType: "개인" | "기업";
  status: "활성" | "휴면" | "탈퇴";
}

interface DistributionHistory {
  id: number;
  couponName: string;
  couponCode: string;
  targetType: "전체" | "개인" | "기업" | "개별";
  targetCount: number;
  distributedAt: string;
  distributedBy: string;
}

const mockCoupons: Coupon[] = [
  { id: 1, code: "WELCOME2025", name: "신규 가입 축하 쿠폰", type: "정액", discountValue: 10000, isActive: true },
  { id: 2, code: "NEWYEAR20", name: "새해 20% 할인", type: "정률", discountValue: 20, isActive: true },
  { id: 3, code: "PREMIUM5000", name: "프리미엄 전용 할인", type: "정액", discountValue: 5000, isActive: false },
];

const mockMembers: Member[] = [
  { id: 1, name: "이성우", email: "leesung@naver.com", phone: "010-1234-5678", memberType: "개인", status: "활성" },
  { id: 2, name: "(주)이벤트플래닝", email: "contact@eventplanning.co.kr", phone: "02-1234-5678", memberType: "기업", status: "활성" },
  { id: 3, name: "백승훈", email: "baeksh@daum.net", phone: "010-2345-6789", memberType: "개인", status: "활성" },
  { id: 4, name: "웨딩마스터", email: "info@weddingmaster.kr", phone: "02-9876-5432", memberType: "기업", status: "휴면" },
  { id: 5, name: "백민지", email: "baekmj@gmail.com", phone: "010-3456-7890", memberType: "개인", status: "활성" },
];

const mockHistory: DistributionHistory[] = [
  { id: 1, couponName: "신규 가입 축하 쿠폰", couponCode: "WELCOME2025", targetType: "전체", targetCount: 1500, distributedAt: "2025-01-15 10:30", distributedBy: "관리자" },
  { id: 2, couponName: "새해 20% 할인", couponCode: "NEWYEAR20", targetType: "개인", targetCount: 1200, distributedAt: "2025-01-01 00:00", distributedBy: "시스템" },
  { id: 3, couponName: "프리미엄 전용 할인", couponCode: "PREMIUM5000", targetType: "개별", targetCount: 5, distributedAt: "2024-12-20 15:45", distributedBy: "관리자" },
];

const BOCouponDistribution = () => {
  const { toast } = useToast();
  const [distributeModalOpen, setDistributeModalOpen] = useState(false);
  const [memberSelectModalOpen, setMemberSelectModalOpen] = useState(false);
  
  const [selectedCoupon, setSelectedCoupon] = useState<string>("");
  const [distributionType, setDistributionType] = useState<"all" | "memberType" | "individual">("all");
  const [selectedMemberType, setSelectedMemberType] = useState<"개인" | "기업">("개인");
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredMembers = mockMembers.filter(
    (m) =>
      m.status !== "탈퇴" &&
      (m.name.includes(searchQuery) || m.email.includes(searchQuery) || m.phone.includes(searchQuery))
  );

  const handleOpenDistribute = () => {
    setSelectedCoupon("");
    setDistributionType("all");
    setSelectedMemberType("개인");
    setSelectedMembers([]);
    setDistributeModalOpen(true);
  };

  const handleSelectMembers = () => {
    setSearchQuery("");
    setMemberSelectModalOpen(true);
  };

  const handleToggleMember = (memberId: number) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleConfirmMemberSelection = () => {
    setMemberSelectModalOpen(false);
  };

  const handleDistribute = () => {
    if (!selectedCoupon) {
      toast({
        title: "오류",
        description: "배부할 쿠폰을 선택해주세요.",
        variant: "destructive",
      });
      return;
    }

    if (distributionType === "individual" && selectedMembers.length === 0) {
      toast({
        title: "오류",
        description: "배부할 회원을 선택해주세요.",
        variant: "destructive",
      });
      return;
    }

    let targetDesc = "";
    let targetCount = 0;

    if (distributionType === "all") {
      targetDesc = "전체 회원";
      targetCount = mockMembers.filter((m) => m.status !== "탈퇴").length;
    } else if (distributionType === "memberType") {
      targetDesc = `${selectedMemberType} 회원`;
      targetCount = mockMembers.filter((m) => m.memberType === selectedMemberType && m.status !== "탈퇴").length;
    } else {
      targetDesc = `선택한 ${selectedMembers.length}명`;
      targetCount = selectedMembers.length;
    }

    const coupon = mockCoupons.find((c) => c.id.toString() === selectedCoupon);

    toast({
      title: "쿠폰 배부 완료",
      description: `"${coupon?.name}" 쿠폰이 ${targetDesc}(${targetCount}명)에게 배부되었습니다.`,
    });

    setDistributeModalOpen(false);
  };

  const getTargetTypeBadge = (type: string) => {
    switch (type) {
      case "전체":
        return <Badge className="bg-blue-500">전체</Badge>;
      case "개인":
        return <Badge className="bg-green-500">개인</Badge>;
      case "기업":
        return <Badge className="bg-purple-500">기업</Badge>;
      case "개별":
        return <Badge variant="outline">개별</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  return (
    <BOLayout breadcrumb={["쿠폰 관리", "쿠폰 배부"]}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">쿠폰 배부</h1>
          <Button onClick={handleOpenDistribute} className="gap-2">
            <Send className="h-4 w-4" />
            쿠폰 배부
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4 bg-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">총 배부 가능 회원</p>
                <p className="text-2xl font-bold">{mockMembers.filter((m) => m.status !== "탈퇴").length}명</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <User className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">개인 회원</p>
                <p className="text-2xl font-bold">{mockMembers.filter((m) => m.memberType === "개인" && m.status !== "탈퇴").length}명</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100">
                <UserCheck className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">기업 회원</p>
                <p className="text-2xl font-bold">{mockMembers.filter((m) => m.memberType === "기업" && m.status !== "탈퇴").length}명</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Distribution History */}
        <div>
          <h2 className="text-lg font-semibold mb-4">배부 내역</h2>
          <Card className="bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">쿠폰명</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">쿠폰코드</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">배부 대상</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">배부 인원</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">배부일시</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">배부자</th>
                  </tr>
                </thead>
                <tbody>
                  {mockHistory.map((history) => (
                    <tr key={history.id} className="border-b border-border/50 hover:bg-muted/30">
                      <td className="py-3 px-4">{history.id}</td>
                      <td className="py-3 px-4 font-medium">{history.couponName}</td>
                      <td className="py-3 px-4">
                        <code className="bg-muted px-2 py-0.5 rounded text-xs font-mono">
                          {history.couponCode}
                        </code>
                      </td>
                      <td className="py-3 px-4 text-center">{getTargetTypeBadge(history.targetType)}</td>
                      <td className="py-3 px-4 text-center">{history.targetCount.toLocaleString()}명</td>
                      <td className="py-3 px-4 text-muted-foreground">{history.distributedAt}</td>
                      <td className="py-3 px-4">{history.distributedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Distribute Modal */}
        <Dialog open={distributeModalOpen} onOpenChange={setDistributeModalOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>쿠폰 배부</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {/* Coupon Selection */}
              <div>
                <Label className="text-sm font-medium">배부할 쿠폰</Label>
                <Select value={selectedCoupon} onValueChange={setSelectedCoupon}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="쿠폰을 선택하세요" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    {mockCoupons
                      .filter((c) => c.isActive)
                      .map((coupon) => (
                        <SelectItem key={coupon.id} value={coupon.id.toString()}>
                          {coupon.name} ({coupon.code})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Distribution Type */}
              <div>
                <Label className="text-sm font-medium mb-3 block">배부 대상</Label>
                <RadioGroup
                  value={distributionType}
                  onValueChange={(value: "all" | "memberType" | "individual") => setDistributionType(value)}
                  className="space-y-3"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="all" />
                    <Label htmlFor="all" className="flex items-center gap-2 cursor-pointer">
                      <Users className="h-4 w-4" />
                      전체 회원 ({mockMembers.filter((m) => m.status !== "탈퇴").length}명)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="memberType" id="memberType" />
                    <Label htmlFor="memberType" className="cursor-pointer">회원 유형별</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="individual" id="individual" />
                    <Label htmlFor="individual" className="cursor-pointer">개별 회원 선택</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Member Type Selection */}
              {distributionType === "memberType" && (
                <div className="pl-6">
                  <Select value={selectedMemberType} onValueChange={(value: "개인" | "기업" | "신규 등록" | "전환") => setSelectedMemberType(value as any)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="개인">
                        개인 회원 ({mockMembers.filter((m) => m.memberType === "개인" && m.status !== "탈퇴").length}명)
                      </SelectItem>
                      <SelectItem value="기업">
                        기업 회원 ({mockMembers.filter((m) => m.memberType === "기업" && m.status !== "탈퇴").length}명)
                      </SelectItem>
                      <SelectItem value="신규 등록">
                        신규 등록 회원 (이번 달 가입)
                      </SelectItem>
                      <SelectItem value="전환">
                        전환 회원 (권한 양수로 정회원 전환)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Individual Member Selection */}
              {distributionType === "individual" && (
                <div className="pl-6">
                  <Button variant="outline" onClick={handleSelectMembers} className="gap-2">
                    <UserCheck className="h-4 w-4" />
                    회원 선택 ({selectedMembers.length}명 선택됨)
                  </Button>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDistributeModalOpen(false)}>
                취소
              </Button>
              <Button onClick={handleDistribute} className="gap-2">
                <Send className="h-4 w-4" />
                배부하기
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Member Selection Modal */}
        <Dialog open={memberSelectModalOpen} onOpenChange={setMemberSelectModalOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>회원 선택</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative">
                <Input
                  placeholder="회원명, 이메일, 회원번호로 검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                />
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </div>
              
              <div className="text-sm text-muted-foreground">
                {selectedMembers.length}명 선택됨
              </div>

              <div className="max-h-80 overflow-y-auto border rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 sticky top-0">
                    <tr className="border-b border-border">
                      <th className="w-10 py-2 px-3"></th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">회원명</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">이메일</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">연락처</th>
                      <th className="text-left py-2 px-3 font-medium text-muted-foreground">유형</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMembers.map((member) => (
                      <tr
                        key={member.id}
                        className="border-b border-border/50 hover:bg-muted/30 cursor-pointer"
                        onClick={() => handleToggleMember(member.id)}
                      >
                        <td className="py-2 px-3">
                          <Checkbox
                            checked={selectedMembers.includes(member.id)}
                            onCheckedChange={() => handleToggleMember(member.id)}
                          />
                        </td>
                        <td className="py-2 px-3 font-medium">{member.name}</td>
                        <td className="py-2 px-3 text-muted-foreground">{member.email}</td>
                        <td className="py-2 px-3 text-muted-foreground">{member.phone}</td>
                        <td className="py-2 px-3">
                          <Badge variant="outline">{member.memberType}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setMemberSelectModalOpen(false)}>
                취소
              </Button>
              <Button onClick={handleConfirmMemberSelection}>
                선택 완료 ({selectedMembers.length}명)
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </BOLayout>
  );
};

export default BOCouponDistribution;
