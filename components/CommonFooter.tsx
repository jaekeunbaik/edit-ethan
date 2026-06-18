import Link from "next/link";

export default function CommonFooter() {
  return (
    <footer className="w-full bg-gray-50 border-t border-toss py-12 px-4 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-sm font-black text-gray-900 mb-3 tracking-tight">에딧 이든 (Edit Ethan)</h3>
            <p className="text-xs text-gray-500 leading-relaxed max-w-sm">
              에딧 이든은 AI가 엄선하여 분석하고 큐레이션하는 실시간 가성비 쇼핑 정보 플랫폼입니다. 
              거짓 없는 팩트 중심 리뷰와 한눈에 들어오는 비교 표로 스마트한 소비를 도와드립니다.
            </p>
          </div>
          <div className="flex flex-col md:items-end">
            <h4 className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wider">주요 카테고리</h4>
            <div className="flex gap-4 text-xs font-medium text-gray-500">
              <Link href="/?category=테크/가전" className="hover:text-gray-900 transition">테크/가전</Link>
              <span className="text-gray-300">|</span>
              <Link href="/?category=라이프스타일" className="hover:text-gray-900 transition">라이프스타일</Link>
            </div>
          </div>
        </div>

        {/* 제휴 마케팅 공정위 고지 문구 (SEO와 제휴 블로그 필수) */}
        <div className="border-t border-gray-200/80 pt-6">
          <p className="text-[10px] sm:text-xs text-gray-400 leading-relaxed mb-4">
            공지사항: 본 사이트의 추천 정보는 쿠팡 파트너스, 알리익스프레스 어소시에이트 등 제휴 마케팅 활동의 일환으로 수수료를 제공받을 수 있으며, 이는 구매자에게 어떠한 추가 비용도 발생시키지 않습니다. 가격 및 재고 상황은 실시간으로 변동될 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <p className="text-xs text-gray-400 font-medium">
              &copy; {new Date().getFullYear()} 에딧 이든 (Edit Ethan). All rights reserved.
            </p>
            <div className="flex gap-4 text-[11px] text-gray-400">
              <Link href="#" className="hover:underline">이용약관</Link>
              <Link href="#" className="hover:underline">개인정보처리방침</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
