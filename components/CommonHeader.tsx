import Link from "next/link";

export default function CommonHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-toss bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        {/* 로고: edit-ethan 참고한 에딧 이든 */}
        <Link href="/" className="flex items-center gap-1.5 text-xl font-bold tracking-tight text-gray-900">
          <span className="text-blue-600 font-black">에딧</span>
          <span className="font-black text-black">이든</span>
          <span className="inline-block rounded-md bg-orange-500 px-1.5 py-0.5 text-[9px] font-black text-white uppercase tracking-wider">
            Ethan's Pick
          </span>
        </Link>

        {/* 네비게이션 메뉴 */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600">
          <Link href="/" className="transition hover:text-black hover-underline">홈</Link>
          <Link href="/?category=테크/가전" className="transition hover:text-black hover-underline">테크/가전</Link>
          <Link href="/?category=라이프스타일" className="transition hover:text-black hover-underline">라이프스타일</Link>
        </nav>

        {/* 오른쪽 퀵 링크 */}
        <div className="flex items-center gap-4">
          <button className="rounded-full bg-gray-50 px-3.5 py-1.5 text-xs font-bold text-gray-600 hover:bg-gray-100 transition">
            알림 받기
          </button>
        </div>
      </div>
    </header>
  );
}
