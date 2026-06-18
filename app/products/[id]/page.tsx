import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts } from "@/utils/db";
import CountdownTimer from "@/components/CountdownTimer";
import StarRating from "@/components/StarRating";
import { getAffiliateUrl } from "@/utils/affiliate";

// 실시간 파일 쓰기에 대응하기 위해 동적 렌더링 강제 적용
export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface ProductPageProps {
  params: { id: string };
}

// 1. 구글/네이버 SEO를 위한 동적 메타데이터 생성 (Dynamic Metadata)
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const products = await getProducts();
  const product = products.find((p) => p.id === params.id);

  if (!product) {
    return {
      title: "상품을 찾을 수 없습니다",
      description: "존재하지 않거나 삭제된 상품 정보입니다.",
    };
  }

  const title = `[AI 리뷰] ${product.title} 실시간 가격 및 솔직 장단점 분석`;
  const description = `${product.aiReview.summary} AI 에디터 이든(Ethan)이 객관적으로 파헤친 ${product.title}의 특징, 장점과 단점 비교 분석 보고서입니다.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      url: `https://today-kkultem.example.com/products/${product.id}`,
      images: [
        {
          url: product.imageUrl,
          width: 800,
          height: 500,
          alt: product.title,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const products = await getProducts();
  const product = products.find((p) => p.id === params.id);

  if (!product) {
    notFound();
  }

  // 디테일: .env.local 에서 사용자의 진짜 쿠팡 파트너스 링크가 설정되어 있으면 실시간 치환
  const finalAffiliateUrl = getAffiliateUrl(product.id, product.affiliateUrl);

  return (
    <div className="relative min-h-screen bg-white pb-24">
      {/* 본문 콘텐츠 영역 */}
      <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        {/* 브레드크럼 (SEO 최적화용) */}
        <nav className="mb-6 flex text-xs font-semibold text-gray-400 gap-1.5 items-center">
          <Link href="/" className="hover:text-gray-900 transition">홈</Link>
          <span>/</span>
          <Link href={`/?category=${product.category}`} className="hover:text-gray-900 transition">{product.category}</Link>
          <span>/</span>
          <span className="text-gray-700 truncate max-w-[150px] sm:max-w-xs">{product.title}</span>
        </nav>

        {/* 상품명 & 마감 타이머 */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-2">
              <span className="inline-block rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600">
                {product.category}
              </span>
              <span className="inline-block rounded-full bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600 animate-pulse">
                실시간 한정특가
              </span>
            </div>
            {/* 디테일: 실시간 마감 타이머 적용 */}
            <div className="flex items-center text-xs font-semibold text-gray-600 border border-gray-100 rounded-lg p-1.5 bg-gray-50/50 shadow-sm w-fit">
              <CountdownTimer prefix="마감까지" />
            </div>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-gray-900 sm:text-3xl leading-snug">
            {product.title}
          </h1>
        </div>

        {/* 썸네일 대형 이미지 */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-gray-100 mb-8 border border-gray-100 shadow-toss-sm">
          <img
            src={product.imageUrl}
            alt={product.title}
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* 실시간 가격 및 평점 박스 */}
        <div className="mb-10 rounded-2xl bg-gray-50 p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-4 border-b border-gray-200/50 pb-3">
            <span className="text-sm font-bold text-gray-500">실시간 분석 지표</span>
            <StarRating rating={product.rating} reviewCount={product.reviewCount} />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-red-500">{product.discountRate}%</span>
            <span className="text-3xl font-black text-gray-900">
              {product.salePrice.toLocaleString()}원
            </span>
            <span className="text-sm text-gray-400 line-through">
              {product.originalPrice.toLocaleString()}원
            </span>
          </div>
          <p className="text-[11px] text-gray-400 mt-3">
            * 제휴 프로모션 적용가로 판매자의 정책에 따라 사전 예고 없이 가격이 변경될 수 있습니다.
          </p>
        </div>

        {/* AI 한줄 요약평 (핵심 가독성) */}
        <section className="mb-10 rounded-2xl bg-blue-50/50 border border-blue-100/50 p-6">
          <h2 className="text-sm font-extrabold text-blue-800 mb-2.5 flex items-center gap-1.5">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            AI 요약 한줄평
          </h2>
          <p className="text-sm font-bold text-gray-800 leading-relaxed">
            &ldquo;{product.aiReview.summary}&rdquo;
          </p>
        </section>

        {/* AI 분석 솔직 후기 본문 */}
        <section className="review-content mb-12 border-b border-gray-100 pb-10">
          <h2 className="text-lg font-bold text-gray-900 mb-4 tracking-tight border-l-4 border-blue-600 pl-3">
            AI 에디터 이든(Ethan)의 종합 솔직 리뷰
          </h2>
          <p className="text-base text-gray-700 leading-relaxed">
            {product.aiReview.introduction}
          </p>

          <h3 className="text-base font-bold text-gray-900 mt-8 mb-4">핵심 기능 심층 분석</h3>
          <div className="space-y-6">
            {product.aiReview.features.map((feature, i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-xl p-5 shadow-toss-sm">
                <h4 className="text-sm font-bold text-gray-900 mb-2">
                  {i + 1}. {feature.title}
                </h4>
                <p className="text-sm text-gray-600 leading-relaxed mb-0">
                  {feature.content}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 장단점 요약 비교 표 */}
        <section className="mb-12">
          <h2 className="text-lg font-bold text-gray-900 mb-6 tracking-tight border-l-4 border-black pl-3">
            장단점 요약 비교
          </h2>
          
          <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-toss">
            <table className="w-full border-collapse bg-white text-left text-sm text-gray-500">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="w-1/2 px-6 py-4 font-bold text-blue-600 border-r border-gray-100">
                    추천하는 이유 (Pros)
                  </th>
                  <th scope="col" className="w-1/2 px-6 py-4 font-bold text-red-500">
                    아쉬운 점 (Cons)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 border-t border-gray-100">
                <tr className="align-top">
                  {/* 장점 리스트 */}
                  <td className="px-6 py-5 border-r border-gray-100">
                    <ul className="space-y-3">
                      {product.aiReview.pros.map((pro, index) => (
                        <li key={index} className="flex gap-2 text-xs sm:text-sm text-gray-700 leading-relaxed">
                          <span className="text-blue-500 font-extrabold select-none">✓</span>
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  {/* 단점 리스트 */}
                  <td className="px-6 py-5">
                    <ul className="space-y-3">
                      {product.aiReview.cons.map((con, index) => (
                        <li key={index} className="flex gap-2 text-xs sm:text-sm text-gray-700 leading-relaxed">
                          <span className="text-red-400 font-extrabold select-none">✕</span>
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 최종 결론 */}
        <section className="mb-14 rounded-2xl bg-gray-50 border border-gray-100 p-6 sm:p-8">
          <h2 className="text-base font-extrabold text-gray-900 mb-3">최종 구매 가이드</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            {product.aiReview.verdict}
          </p>
        </section>

        {/* 본문 중간 대형 CTA 제휴 링크 버튼 (사용자 실제 제휴링크로 바인딩) */}
        <div className="text-center">
          <a
            href={finalAffiliateUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-orange-500 hover:bg-orange-600 px-8 py-5 text-base font-extrabold text-white shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all duration-200 animate-bounce"
          >
            최저가 확인하고 구매하기 (새 창)
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </article>

      {/* 모바일 최적화 하단 고정형 플로팅 액션 바 (사용자 실제 제휴링크로 바인딩) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-toss bg-white/95 backdrop-blur-md px-4 py-3 shadow-toss sm:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-red-500 font-black">{product.discountRate}% 한정특가</span>
            <span className="text-base font-black text-gray-900">{product.salePrice.toLocaleString()}원</span>
          </div>
          <a
            href={finalAffiliateUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="flex-1 flex justify-center items-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 px-4 py-3 text-xs font-bold text-white transition-colors"
          >
            최저가 바로가기
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
