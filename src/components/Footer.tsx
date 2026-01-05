/**
 * Footer.tsx
 * 
 * 공통 푸터 컴포넌트
 * - 회사 정보 및 이메일 연락처 표시
 * - 개인정보보호방침, 이용약관 모달 제공
 * - 저작권 정보 표시
 */

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Mail } from "lucide-react";

const Footer = () => {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  return (
    <>
      <footer className="border-t border-border bg-muted">
        <div className="container py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Company Info */}
            <div className="text-center md:text-left">
              <p className="font-semibold text-foreground">로그 컴퍼니</p>
              <a 
                href="mailto:team.welcomelog@gmail.com"
                className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 justify-center md:justify-start mt-1"
              >
                <Mail className="h-4 w-4" />
                team.welcomelog@gmail.com
              </a>
            </div>

            {/* Links */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setPrivacyOpen(true)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                개인정보보호방침
              </button>
              <span className="text-border">|</span>
              <button
                onClick={() => setTermsOpen(true)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                이용약관
              </button>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-border text-center">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} 로그 컴퍼니. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Privacy Policy Modal */}
      <Dialog open={privacyOpen} onOpenChange={setPrivacyOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">개인정보보호방침</DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <h3 className="text-foreground font-semibold mt-4">제1조 (목적)</h3>
            <p>
              로그 컴퍼니(이하 '회사')는 이용자의 개인정보를 중요시하며, 「개인정보 보호법」을 준수하고 있습니다.
              회사는 개인정보처리방침을 통하여 이용자가 제공하는 개인정보가 어떠한 용도와 방식으로 이용되고 있으며,
              개인정보보호를 위해 어떠한 조치가 취해지고 있는지 알려드립니다.
            </p>

            <h3 className="text-foreground font-semibold mt-4">제2조 (수집하는 개인정보)</h3>
            <p>
              회사는 서비스 제공을 위해 다음과 같은 개인정보를 수집합니다:
            </p>
            <ul className="list-disc pl-5">
              <li>필수정보: 이름, 연락처, 이메일</li>
              <li>선택정보: 프로필 사진, 소속</li>
              <li>자동수집정보: 접속 IP, 접속 일시, 서비스 이용 기록</li>
            </ul>

            <h3 className="text-foreground font-semibold mt-4">제3조 (개인정보의 이용목적)</h3>
            <p>
              수집된 개인정보는 다음의 목적을 위해 활용됩니다:
            </p>
            <ul className="list-disc pl-5">
              <li>서비스 제공 및 본인 인증</li>
              <li>고객 문의 응대 및 공지사항 전달</li>
              <li>서비스 개선 및 신규 서비스 개발</li>
            </ul>

            <h3 className="text-foreground font-semibold mt-4">제4조 (개인정보의 보유 및 이용기간)</h3>
            <p>
              회사는 개인정보 수집 및 이용목적이 달성된 후에는 해당 정보를 지체 없이 파기합니다.
              단, 관련 법령에 따라 보존할 필요가 있는 경우 회사는 관계 법령에서 정한 일정 기간 동안 개인정보를 보관합니다.
            </p>

            <h3 className="text-foreground font-semibold mt-4">제5조 (개인정보보호책임자)</h3>
            <p>
              이메일: team.welcomelog@gmail.com
            </p>
          </div>
        </DialogContent>
      </Dialog>

      {/* Terms of Service Modal */}
      <Dialog open={termsOpen} onOpenChange={setTermsOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">이용약관</DialogTitle>
          </DialogHeader>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <h3 className="text-foreground font-semibold mt-4">제1조 (목적)</h3>
            <p>
              이 약관은 로그 컴퍼니(이하 '회사')가 제공하는 웰컴록 서비스(이하 '서비스')의 이용과 관련하여
              회사와 이용자 간의 권리, 의무 및 책임사항, 기타 필요한 사항을 규정함을 목적으로 합니다.
            </p>

            <h3 className="text-foreground font-semibold mt-4">제2조 (정의)</h3>
            <ul className="list-disc pl-5">
              <li>'서비스'란 회사가 제공하는 QR 코드 기반 스마트 방명록 서비스를 말합니다.</li>
              <li>'이용자'란 서비스에 접속하여 이 약관에 따라 회사가 제공하는 서비스를 이용하는 회원 및 비회원을 말합니다.</li>
              <li>'회원'이란 서비스에 회원가입을 하고 이용자 아이디(ID)를 부여받은 자를 말합니다.</li>
            </ul>

            <h3 className="text-foreground font-semibold mt-4">제3조 (서비스의 제공)</h3>
            <p>
              회사는 다음과 같은 서비스를 제공합니다:
            </p>
            <ul className="list-disc pl-5">
              <li>QR 코드 기반 방명록 생성 및 관리 서비스</li>
              <li>방문자 정보 수집 및 통계 서비스</li>
              <li>방명록 커스터마이징 서비스</li>
              <li>기타 회사가 정하는 서비스</li>
            </ul>

            <h3 className="text-foreground font-semibold mt-4">제4조 (이용계약의 성립)</h3>
            <p>
              이용계약은 이용자가 약관의 내용에 대하여 동의를 하고 회원가입 신청을 한 후
              회사가 이를 승낙함으로써 체결됩니다.
            </p>

            <h3 className="text-foreground font-semibold mt-4">제5조 (회원의 의무)</h3>
            <p>
              회원은 다음 행위를 하여서는 안 됩니다:
            </p>
            <ul className="list-disc pl-5">
              <li>타인의 정보 도용</li>
              <li>회사가 게시한 정보의 변경</li>
              <li>서비스를 이용하여 얻은 정보의 무단 사용</li>
              <li>회사 및 제3자의 저작권 등 지적재산권 침해</li>
            </ul>

            <h3 className="text-foreground font-semibold mt-4">제6조 (문의)</h3>
            <p>
              본 약관에 대한 문의사항은 아래 연락처로 문의하시기 바랍니다.
              <br />
              이메일: team.welcomelog@gmail.com
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Footer;
