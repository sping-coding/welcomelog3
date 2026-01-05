/**
 * AboutPage.tsx
 * 
 * 서비스 소개 페이지
 * - 웰컴록 서비스 주요 기능 소개
 * - 이용 방법 4단계 설명
 * - 다양한 활용 사례 (결혼식, 전시회, 기업 행사, 팝업 스토어)
 * - 요금제 안내 (Free, Standard)
 * - 구독 서비스 안내 (라이트, 프리미엄)
 */

import { Link } from "react-router-dom";
import { 
  QrCode, 
  Users, 
  BarChart3, 
  Palette, 
  Smartphone, 
  Clock,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const features = [
  {
    icon: QrCode,
    title: "스마트 QR 방명록",
    description: "QR 코드 하나로 방문객의 정보를 손쉽게 수집하세요. 종이 방명록의 번거로움은 이제 안녕!",
  },
  {
    icon: Users,
    title: "실시간 방문자 관리",
    description: "방문자 데이터를 실시간으로 확인하고 관리할 수 있습니다. 엑셀 다운로드도 가능합니다.",
  },
  {
    icon: BarChart3,
    title: "통계 및 분석",
    description: "방문자 통계를 한눈에 파악하세요. 시간대별, 일자별 방문 추이를 확인할 수 있습니다.",
  },
  {
    icon: Palette,
    title: "자유로운 커스터마이징",
    description: "로딩 화면, 방명록, QR 코드까지 브랜드에 맞게 자유롭게 꾸밀 수 있습니다.",
  },
  {
    icon: Smartphone,
    title: "모바일 최적화",
    description: "방문객들이 스마트폰으로 편리하게 방명록을 작성할 수 있도록 최적화되어 있습니다.",
  },
  {
    icon: Clock,
    title: "빠른 생성",
    description: "몇 분 만에 나만의 웰컴록을 생성하고 바로 사용할 수 있습니다.",
  },
];

const useCases = [
  {
    title: "결혼식",
    description: "소중한 날, 축하해주신 분들의 메시지를 디지털로 영원히 간직하세요.",
    emoji: "💒",
  },
  {
    title: "전시회 & 갤러리",
    description: "관람객의 피드백을 실시간으로 수집하고 분석하세요.",
    emoji: "🎨",
  },
  {
    title: "기업 행사",
    description: "세미나, 컨퍼런스의 참석자 관리를 효율적으로 처리하세요.",
    emoji: "🏢",
  },
  {
    title: "팝업 스토어",
    description: "방문 고객 데이터를 수집하고 마케팅에 활용하세요.",
    emoji: "🛍️",
  },
];

const steps = [
  { step: 1, title: "플랜 선택", description: "Standard 또는 Free 플랜을 선택하세요." },
  { step: 2, title: "이벤트 정보 입력", description: "행사명과 일정을 설정하세요." },
  { step: 3, title: "커스터마이징", description: "로딩 화면, 방명록, QR 코드를 꾸미세요." },
  { step: 4, title: "QR 코드 배포", description: "생성된 QR 코드를 행사장에 비치하세요." },
];

const AboutPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-b from-primary/5 to-background">
          <div className="container max-w-4xl text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              스마트한 방명록,<br />
              <span className="text-primary">웰컴록</span>을 소개합니다
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              QR 코드 기반의 디지털 방명록으로 행사 운영을 더 스마트하게!<br />
              방문객 데이터를 실시간으로 수집하고 관리하세요.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="rounded-full px-8">
                <Link to="/signup">
                  무료로 시작하기
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full px-8">
                <Link to="/login">
                  로그인
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container max-w-6xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">웰컴록의 주요 기능</h2>
              <p className="text-muted-foreground">행사 운영에 필요한 모든 것을 제공합니다.</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="p-6 rounded-2xl border bg-card hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 bg-secondary/30">
          <div className="container max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">이용 방법</h2>
              <p className="text-muted-foreground">4단계로 간단하게 시작하세요.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-14 h-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases Section */}
        <section className="py-20">
          <div className="container max-w-5xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">다양한 활용 사례</h2>
              <p className="text-muted-foreground">어디서든 웰컴록과 함께하세요.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {useCases.map((useCase, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 p-6 rounded-2xl border bg-card hover:border-primary/30 transition-colors"
                >
                  <span className="text-4xl">{useCase.emoji}</span>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{useCase.title}</h3>
                    <p className="text-sm text-muted-foreground">{useCase.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Preview Section */}
        <section className="py-20 bg-secondary/30">
          <div className="container max-w-4xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">합리적인 가격</h2>
              <p className="text-muted-foreground">필요에 맞는 플랜을 선택하세요.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-8 rounded-2xl border bg-card">
                <h3 className="text-xl font-bold text-foreground mb-2">Free 플랜</h3>
                <p className="text-3xl font-bold text-primary mb-4">무료</p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    1일 이벤트
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    기본 커스터마이징
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    방문자 데이터 수집
                  </li>
                </ul>
                <Button asChild variant="outline" className="w-full rounded-full">
                  <Link to="/signup">무료로 시작하기</Link>
                </Button>
              </div>
              <div className="p-8 rounded-2xl border-2 border-primary bg-card relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                  인기
                </span>
                <h3 className="text-xl font-bold text-foreground mb-2">Standard 플랜</h3>
                <p className="text-3xl font-bold text-primary mb-4">
                  ₩5,900<span className="text-base font-normal text-muted-foreground">~</span>
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    최대 30일 이벤트
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    전체 커스터마이징
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    고급 통계 및 분석
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    QR 코드 로고 삽입
                  </li>
                </ul>
                <Button asChild className="w-full rounded-full">
                  <Link to="/signup">시작하기</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Subscription Section */}
        <section className="py-20">
          <div className="container max-w-5xl">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-foreground mb-4">구독 서비스</h2>
              <p className="text-muted-foreground">자주 행사를 진행하신다면 구독이 더 합리적입니다.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-8 rounded-2xl border bg-card">
                <h3 className="text-xl font-bold text-foreground mb-2">라이트 플랜</h3>
                <p className="text-3xl font-bold text-primary mb-1">
                  ₩59,000<span className="text-base font-normal text-muted-foreground">/월</span>
                </p>
                <p className="text-sm text-muted-foreground mb-6">월 50개 웰컴록 생성</p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    월 최대 50개 웰컴록 생성
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    Standard 플랜 모든 기능 포함
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    우선 고객 지원
                  </li>
                </ul>
                <Button asChild variant="outline" className="w-full rounded-full">
                  <Link to="/subscription">구독하기</Link>
                </Button>
              </div>
              <div className="p-8 rounded-2xl border-2 border-primary bg-card relative">
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-medium rounded-full">
                  추천
                </span>
                <h3 className="text-xl font-bold text-foreground mb-2">프리미엄 플랜</h3>
                <p className="text-3xl font-bold text-primary mb-1">
                  ₩99,000<span className="text-base font-normal text-muted-foreground">/월</span>
                </p>
                <p className="text-sm text-muted-foreground mb-6">무제한 웰컴록 생성</p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    무제한 웰컴록 생성
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    라이트 플랜 모든 기능 포함
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    전담 매니저 배정
                  </li>
                  <li className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    맞춤형 리포트 제공
                  </li>
                </ul>
                <Button asChild className="w-full rounded-full">
                  <Link to="/subscription">구독하기</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              지금 바로 시작하세요
            </h2>
            <p className="text-muted-foreground mb-8">
              몇 분 만에 나만의 스마트 방명록을 만들 수 있습니다.
            </p>
            <Button asChild size="lg" className="rounded-full px-10">
              <Link to="/signup">
                무료로 웰컴록 만들기
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;
