import { QrCode, Users, Sparkles, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

const HeroSection = () => {
  const features = [
    {
      icon: QrCode,
      title: "QR 코드 스캔",
      description: "간편한 QR 스캔으로 빠른 방문 등록",
    },
    {
      icon: Users,
      title: "스마트 관리",
      description: "방문자 정보를 한눈에 관리",
    },
    {
      icon: Clock,
      title: "실시간 확인",
      description: "실시간 방문 현황 모니터링",
    },
    {
      icon: Sparkles,
      title: "맞춤 디자인",
      description: "나만의 방명록 커스터마이징",
    },
  ];

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-gradient-to-b from-cream to-cream-dark opacity-50" />
        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <h1 
              className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6 opacity-0 animate-fade-in"
              style={{ animationDelay: "0.1s" }}
            >
              QR 코드로 시작하는
              <br />
              <span className="text-primary">스마트 방명록</span>
            </h1>
            <p 
              className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto opacity-0 animate-fade-in"
              style={{ animationDelay: "0.3s" }}
            >
              결혼식, 돌잔치, 행사장 어디서든!
              <br />
              웰컴록으로 특별한 순간을 기록하세요.
            </p>
            <div 
              className="flex flex-col sm:flex-row gap-4 justify-center opacity-0 animate-fade-in"
              style={{ animationDelay: "0.5s" }}
            >
              <Button size="lg" className="text-base px-8">
                무료로 시작하기
              </Button>
              <Button variant="outline" size="lg" className="text-base px-8">
                자세히 알아보기
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-card">
        <div className="container">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
            웰컴록이 <span className="text-primary">특별한 이유</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group p-6 rounded-xl bg-background border border-border/50 hover:shadow-elegant-md transition-all duration-300 opacity-0 animate-fade-in"
                style={{ animationDelay: `${0.2 + index * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container">
          <div className="max-w-2xl mx-auto text-center p-8 md:p-12 rounded-2xl bg-primary text-primary-foreground">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              지금 바로 시작하세요
            </h2>
            <p className="text-primary-foreground/80 mb-6">
              복잡한 방명록은 그만! 웰컴록으로 간편하게 관리하세요.
            </p>
            <Button 
              size="lg" 
              variant="secondary"
              className="text-base px-8"
            >
              무료 체험하기
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default HeroSection;
