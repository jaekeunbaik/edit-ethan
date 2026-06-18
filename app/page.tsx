import Link from "next/link";
import Image from "next/image";
import { getProducts } from "@/utils/db";
import CountdownTimer from "@/components/CountdownTimer";
import StarRating from "@/components/StarRating";

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const selectedCategory = resolvedParams.category;

  // 디테일: 정적 데이터에서 파일 기반 가상 DB 연동으로 변경
  const products = await getProducts();

  // 카테고리 필터링 적용 (테크/가전 5개, 라이프스타일 5개 밸런스 완료)
  const filteredProducts = selectedCategory
    ? products.filter((product) => product.category === selectedCategory)
    : products;

  // 상위 10개 상품 추출 (큐레이션 TOP 10)
  const topProducts = filteredProducts.slice(0, 10);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16">
      {/* 히어로 영역 */}
      <div className="mb-12 text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-600 mb-4 animate-pulse">
          <span className="h-1.5 w-1.5 rounded-full bg-red-600"></span>
          에딧 이든 AI 실시간 가성비 분석 완료
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl md:text-5xl leading-tight">
          오늘 마감하는 <br className="sm:hidden" />
          <span className="text-blue-600">가성비 꿀템 TOP 10</span>
        </h1>
        <p className="mt-3 text-sm text-gray-500 sm:text-base max-w-2xl leading-relaxed">
          제휴 쇼핑몰에서 평점 4.5점 이상, 할인율 10% 이상인 인기 상품 중 AI 에디터 이든(Ethan)이 종합 분석한 베스트 추천 리스트입니다.
        </p>
      </div>

      {/* 카테고리 필터 탭 (29CM 스타일) */}
      <div className="mb-10 flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-gray-100">
        <Link
          href="/"
          className={`whitespace-nowrap px-4 py-2 text-sm font-semibold rounded-full transition ${
            !selectedCategory
              ? "bg-black text-white"
              : "bg-gray-50 text-gray-500 hover:bg-gray-100"
          }`}
        >
          전체
        </Link>
        <Link
          href="/?category=테크/가전"
          className={`whitespace-nowrap px-4 py-2 text-sm font-semibold rounded-full transition ${
            selectedCategory === "테크/가전"
              ? "bg-black text-white"
              : "bg-gray-50 text-gray-500 hover:bg-gray-100"
          }`}
        >
          테크/가전
        </Link>
        <Link
          href="/?category=라이프스타일"
          className={`whitespace-nowrap px-4 py-2 text-sm font-semibold rounded-full transition ${
            selectedCategory === "라이프스타일"
              ? "bg-black text-white"
              : "bg-gray-50 text-gray-500 hover:bg-gray-100"
          }`}
        >
          라이프스타일
        </Link>
      </div>

      {/* TOP 10 상품 리스트 (반응형 그리드, 모바일 1열 최적화) */}
      <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-2">
        {topProducts.map((product, index) => {
          return (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden bg-white border border-gray-100 hover:border-gray-200 rounded-2xl shadow-toss hover:shadow-toss-lg transition-all duration-300"
            >
              {/* 이미지 영역 */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100">
                {/* 랭킹 뱃지 */}
                <div className="absolute top-4 left-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg bg-black text-sm font-extrabold text-white">
                  {index + 1}
                </div>
                {/* 마감 실시간 카운트다운 타이머 디테일 적용 */}
                <div className="absolute top-4 right-4 z-10 flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-gray-900 border border-gray-100 shadow-sm">
                  <CountdownTimer prefix="마감" />
                </div>
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
              </div>

              {/* 정보 영역 */}
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                    {product.category}
                  </span>
                  {/* 디테일: 그래픽 별점 컴포넌트 연동 */}
                  <StarRating rating={product.rating} reviewCount={product.reviewCount} />
                </div>

                <h2 className="text-lg font-bold text-gray-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition duration-200">
                  <Link href={`/products/${product.id}`}>
                    {product.title}
                  </Link>
                </h2>

                {/* 태그 리스트 */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-block rounded bg-gray-50 px-2 py-0.5 text-[11px] font-semibold text-gray-500"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {/* 가격 정보 */}
                <div className="mt-5 flex items-baseline justify-between border-t border-gray-50 pt-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-400 line-through">
                      {product.originalPrice.toLocaleString()}원
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xl font-black text-red-500">
                        {product.discountRate}%
                      </span>
                      <span className="text-xl font-extrabold text-gray-900">
                        {product.salePrice.toLocaleString()}원
                      </span>
                    </div>
                  </div>

                  {/* 리뷰 보기 링크 버튼 */}
                  <Link
                    href={`/products/${product.id}`}
                    className="inline-flex items-center justify-center rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-600 transition-all duration-200"
                  >
                    리뷰 보기
                    <svg className="ml-1.5 h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
