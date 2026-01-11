/**
 * SubscriptionPage.tsx
 * 
 * 구독 플랜 선택 페이지
 * - 라이트/프리미엄 플랜 카드
 * - 월간/연간 결제 토글 (연간 20% 할인)
 * - 프리미엄 기능 소개
 * - Free/라이트/프리미엄 요금제 비교표
 * 
 * ========================================
 * 🔥 FIREBASE 연동 필요 항목
 * ========================================
 * 
 * 1. 사용자 로그인 상태 확인 (Firebase Auth)
 *    - auth.currentUser로 로그인 여부 확인
 *    - 비회원일 경우 로그인 페이지로 이동
 * 
 * 2. 현재 구독 상태 확인 (Firestore)
 *    - users/{uid} 문서에서 subscriptionStatus 조회
 *    - 이미 구독 중인 경우 다른 UI 표시 (업그레이드 안내 등)
 *    {
 *      subscriptionStatus: "일반" | "구독",
 *      subscriptionPlan: "없음" | "라이트" | "프리미엄"
 *    }
 * 
 * 3. 플랜 가격 정보 (선택사항 - Firestore)
 *    - settings/pricing 문서에서 동적으로 가격 로드 가능
 *    {
 *      subscription: {
 *        light: { monthly: 59000, annual: 47200 },
 *        premium: { monthly: 99000, annual: 79000 }
 *      }
 *    }
 * 
 * 4. 플랜 선택 후 결제 페이지로 이동
 *    - URL 파라미터로 plan, billing 정보 전달
 *    - navigate(`/subscription/payment?plan=${plan}&billing=${billing}`)
 * ========================================
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Star, Zap, Shield, Clock, Users, QrCode, BarChart3, Sparkles, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const features = [
  {
    icon: QrCode,
    title: "무제한 QR 코드 생성",
    description: "원하는 만큼 웰컴록 QR 코드를 생성하세요",
  },
  {
    icon: Users,
    title: "무제한 방문객 등록",
    description: "방문객 수에 제한 없이 데이터를 수집하세요",
  },
  {
    icon: BarChart3,
    title: "고급 통계 분석",
    description: "방문객 데이터를 심층 분석하세요",
  },
  {
    icon: Sparkles,
    title: "프리미엄 커스터마이징",
    description: "모든 디자인 옵션을 자유롭게 사용하세요",
  },
  {
    icon: Shield,
    title: "데이터 보안",
    description: "안전한 데이터 보관 및 백업 서비스",
  },
  {
    icon: Clock,
    title: "우선 지원",
    description: "24시간 이내 빠른 고객 지원",
  },
];

const comparisons = [
  { feature: "웰컴록 생성", free: "월 1회", light: "월 50회", premium: "무제한" },
  { feature: "행사 기간", free: "1일", light: "최대 30일", premium: "최대 30일" },
  { feature: "방문객 등록", free: "100명", light: "무제한", premium: "무제한" },
  { feature: "커스터마이징", free: "기본", light: "프리미엄", premium: "프리미엄 전체" },
  { feature: "통계 분석", free: "기본", light: "고급 분석", premium: "고급 분석" },
  { feature: "데이터 내보내기", free: "CSV", light: "CSV, Excel", premium: "CSV, Excel, PDF" },
  { feature: "로고 삽입", free: "-", light: "O", premium: "O" },
  { feature: "광고 제거", free: "-", light: "O", premium: "O" },
];

const SubscriptionPage = () => {
  const navigate = useNavigate();
  const [isAnnual, setIsAnnual] = useState(false);

  // TODO: 실제 로그인 상태 확인 로직으로 대체
  // Firebase Auth 연동 시: const isLoggedIn = !!auth.currentUser;
  const isLoggedIn = false; // 현재는 비로그인 상태로 가정

  const handleSubscribe = (plan: "light" | "premium") => {
    if (!isLoggedIn) {
      // 비회원일 경우 로그인 페이지로 이동
      navigate("/login");
      return;
    }
    navigate(`/subscription/payment?plan=${plan}&billing=${isAnnual ? "annual" : "monthly"}`);
  };

  const lightMonthlyPrice = 59000;
  const lightAnnualPrice = 47200; // 20% 할인
  const premiumMonthlyPrice = 99000;
  const premiumAnnualPrice = 79000; // 20% 할인

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/20" />
          <div className="container relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Star className="h-4 w-4 fill-primary" />
                구독 플랜
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                웰컴록 구독으로<br />
                <span className="text-primary">더 특별한 행사</span>를 만드세요
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                라이트 플랜으로 시작하거나, 프리미엄 플랜으로 모든 기능을 경험하세요.<br />
                지금 구독하고 완벽한 행사를 준비해보세요.
              </p>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section className="py-16">
          <div className="container">
            {/* Toggle */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <span className={`text-sm font-medium ${!isAnnual ? "text-foreground" : "text-muted-foreground"}`}>
                월간 결제
              </span>
              <button
                onClick={() => setIsAnnual(!isAnnual)}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  isAnnual ? "bg-primary" : "bg-muted"
                }`}
              >
                <div
                  className={`absolute top-1 w-6 h-6 rounded-full bg-white transition-transform ${
                    isAnnual ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
              <span className={`text-sm font-medium ${isAnnual ? "text-foreground" : "text-muted-foreground"}`}>
                연간 결제
                <span className="ml-2 text-xs text-primary font-bold">20% 할인</span>
              </span>
            </div>

            {/* Pricing Cards */}
            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
              {/* Light Plan */}
              <Card className="relative overflow-hidden border-2 border-border hover:border-primary/50 transition-colors">
                <CardHeader className="text-center pb-4 pt-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mx-auto mb-4">
                    <Zap className="h-8 w-8 text-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">라이트</h3>
                  <p className="text-muted-foreground">월 50개 웰컴록 생성</p>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="mb-6">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-5xl font-bold text-foreground">
                        ₩{(isAnnual ? lightAnnualPrice : lightMonthlyPrice).toLocaleString()}
                      </span>
                      <span className="text-muted-foreground">/월</span>
                    </div>
                    {isAnnual && (
                      <p className="text-sm text-muted-foreground mt-2">
                        연간 ₩{(lightAnnualPrice * 12).toLocaleString()} 결제
                        <span className="ml-2 text-primary line-through">₩{(lightMonthlyPrice * 12).toLocaleString()}</span>
                      </p>
                    )}
                  </div>

                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full h-14 rounded-full text-lg font-semibold mb-6"
                    onClick={() => handleSubscribe("light")}
                  >
                    라이트 구독하기
                  </Button>

                  <ul className="space-y-3 text-left">
                    {[
                      "월 50개 웰컴록 생성",
                      "무제한 방문객 등록",
                      "프리미엄 커스터마이징",
                      "고급 통계 분석",
                      "데이터 내보내기 (CSV, Excel)",
                      "로고 삽입 기능",
                      "광고 제거",
                    ].map((item, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-muted flex items-center justify-center">
                          <Check className="h-3 w-3 text-foreground" />
                        </div>
                        <span className="text-sm text-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Premium Plan */}
              <Card className="relative overflow-hidden border-2 border-primary shadow-xl">
                <div className="absolute top-0 right-0 px-4 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-bl-lg">
                  BEST
                </div>
                <CardHeader className="text-center pb-4 pt-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mx-auto mb-4">
                    <Crown className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">프리미엄</h3>
                  <p className="text-muted-foreground">모든 기능을 무제한으로</p>
                </CardHeader>
                <CardContent className="text-center">
                  <div className="mb-6">
                    <div className="flex items-baseline justify-center gap-1">
                      <span className="text-5xl font-bold text-foreground">
                        ₩{(isAnnual ? premiumAnnualPrice : premiumMonthlyPrice).toLocaleString()}
                      </span>
                      <span className="text-muted-foreground">/월</span>
                    </div>
                    {isAnnual && (
                      <p className="text-sm text-muted-foreground mt-2">
                        연간 ₩{(premiumAnnualPrice * 12).toLocaleString()} 결제
                        <span className="ml-2 text-primary line-through">₩{(premiumMonthlyPrice * 12).toLocaleString()}</span>
                      </p>
                    )}
                  </div>

                  <Button
                    size="lg"
                    className="w-full h-14 rounded-full text-lg font-semibold mb-6"
                    onClick={() => handleSubscribe("premium")}
                  >
                    프리미엄 구독하기
                  </Button>

                  <ul className="space-y-3 text-left">
                    {[
                      "무제한 웰컴록 생성",
                      "무제한 방문객 등록",
                      "프리미엄 커스터마이징",
                      "고급 통계 분석",
                      "데이터 내보내기 (CSV, Excel, PDF)",
                      "로고 삽입 기능",
                      "광고 제거",
                      "우선 고객 지원",
                    ].map((item, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-sm text-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-16 bg-muted/30">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">프리미엄 기능</h2>
              <p className="text-muted-foreground">구독 시 이용 가능한 모든 기능을 확인하세요</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <Card key={index} className="border-border/50 hover:border-primary/30 transition-colors">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">요금제 비교</h2>
              <p className="text-muted-foreground">Free, 라이트, 프리미엄의 차이를 확인하세요</p>
            </div>
            <div className="max-w-3xl mx-auto overflow-hidden rounded-2xl border border-border">
              <div className="grid grid-cols-4 bg-muted/50 py-4 px-6 font-semibold text-sm">
                <div className="text-muted-foreground">기능</div>
                <div className="text-center text-muted-foreground">Free</div>
                <div className="text-center text-foreground">라이트</div>
                <div className="text-center text-primary">프리미엄</div>
              </div>
              {comparisons.map((item, index) => (
                <div
                  key={index}
                  className={`grid grid-cols-4 py-4 px-6 text-sm ${
                    index % 2 === 0 ? "bg-background" : "bg-muted/20"
                  }`}
                >
                  <div className="text-foreground font-medium">{item.feature}</div>
                  <div className="text-center text-muted-foreground">{item.free}</div>
                  <div className="text-center text-foreground">{item.light}</div>
                  <div className="text-center text-primary font-medium">{item.premium}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary/10 via-background to-accent/20">
          <div className="container text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              지금 바로 시작하세요
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              웰컴록 구독으로 더 특별하고 완벽한 행사를 만들어보세요.<br />
              언제든지 구독을 취소할 수 있습니다.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                variant="outline"
                className="h-14 px-10 rounded-full text-lg font-semibold"
                onClick={() => handleSubscribe("light")}
              >
                라이트 구독하기
              </Button>
              <Button
                size="lg"
                className="h-14 px-10 rounded-full text-lg font-semibold"
                onClick={() => handleSubscribe("premium")}
              >
                프리미엄 구독하기
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default SubscriptionPage;
