/**
 * 상품 ID와 기본 모크 링크를 받아, 사용자가 .env.local에 정의한 진짜 제휴 마케팅 링크를 반환합니다.
 * Next.js/Webpack의 정적 환경 변수 인라인화(Static Inlining) 스펙에 대응하기 위해
 * 동적 문자열 조회 대신 명시적인 정적 스위치 분기 처리를 적용하여 100% 연결 성공을 보장합니다.
 * 
 * @param productId 상품 고유 ID (예: "1", "2")
 * @param defaultUrl 환경 변수가 없을 때 사용할 기본 모크 제휴 링크
 * @returns 최종 연결될 제휴 마케팅 링크 URL
 */
export function getAffiliateUrl(productId: string, defaultUrl: string): string {
  switch (productId) {
    case "1":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_1 || defaultUrl;
    case "2":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_2 || defaultUrl;
    case "3":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_3 || defaultUrl;
    case "4":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_4 || defaultUrl;
    case "5":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_5 || defaultUrl;
    case "6":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_6 || defaultUrl;
    case "7":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_7 || defaultUrl;
    case "8":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_8 || defaultUrl;
    case "9":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_9 || defaultUrl;
    case "10":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_10 || defaultUrl;
    case "11":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_11 || defaultUrl;
    case "12":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_12 || defaultUrl;
    case "13":
      return process.env.NEXT_PUBLIC_AFFILIATE_URL_13 || defaultUrl;
    default:
      // 만약 AI가 생성한 14번 이후의 동적 상품에 본인의 공통 파트너스 ID를 씌워야 할 경우를 대비해
      // products.json 에 기록된 affiliateUrl 자체를 반환합니다. (AI 수집 시 진짜 딥링크가 이미 주입되어 있음)
      return defaultUrl;
  }
}
