import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { GoogleGenerativeAI } from "@google/generative-ai";
import CryptoJS from "crypto-js";
import { getProducts, addProduct } from "@/utils/db";
import { Product } from "@/data/mockData";

// 백업용 가상 추천 상품 후보 리스트 (쿠팡 API 호출 실패 시의 Fallback 보장)
const FALLBACK_CANDIDATES = [
  {
    title: "애플 에어팟 프로 2세대 USB-C (정품)",
    originalPrice: 359000,
    salePrice: 319000,
    discountRate: 11,
    category: "테크/가전",
    tags: ["노이즈캔슬링", "음질종결", "애플생태계"],
    imageUrl: "https://images.unsplash.com/photo-1588449668338-d13417f16af1?auto=format&fit=crop&w=600&q=80",
    productUrl: "https://www.coupang.com/np/search?q=%EC%97%90%EC%96%B4%ED%8C%9F%ED%94%84%EB%A1%9C2%EC%85%B8%EB%8C%80USB-C",
    affiliateUrl: "https://link.coupang.com/a/airpods-pro2-mock"
  },
  {
    title: "LG전자 시네빔 미니 빔프로젝터 PH550",
    originalPrice: 450000,
    salePrice: 398000,
    discountRate: 11,
    category: "테크/가전",
    tags: ["방구석영화관", "캠핑용", "가성비빔"],
    imageUrl: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=600&q=80",
    productUrl: "https://www.coupang.com/np/search?q=LG%EC%8B%9C%EB%84%A4%EB%B9%94PH550",
    affiliateUrl: "https://link.coupang.com/a/lg-cinebeam-mock"
  },
  {
    title: "오랄비 iO 시리즈 무선 전동칫솔",
    originalPrice: 199000,
    salePrice: 149000,
    discountRate: 25,
    category: "라이프스타일",
    tags: ["구강케어", "스마트칫솔", "위생가전"],
    imageUrl: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80",
    productUrl: "https://www.coupang.com/np/search?q=%EC%98%A4%EB%9E%84%EB%B9%84iO",
    affiliateUrl: "https://link.coupang.com/a/oralb-io-mock"
  },
  {
    title: "네스프레소 에센자 미니 C30 캡슐 커피머신",
    originalPrice: 179000,
    salePrice: 139000,
    discountRate: 22,
    category: "라이프스타일",
    tags: ["홈카페", "캡슐커피", "미니멀리즘"],
    imageUrl: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80",
    productUrl: "https://www.coupang.com/np/search?q=%EB%84%A4%EC%8A%A4%ED%94%84%EB%A0%88%EC%86%8C%EC%97%90%EC%84%BC%EC%9E%90%EB%AF%B8%EB%8B%88C30",
    affiliateUrl: "https://link.coupang.com/a/nespresso-c30-mock"
  }
];

// 쿠팡 파트너스 API 서명(Signature) 및 Authorization 헤더 생성 유틸리티
function getCoupangHeaders(method: string, path: string, queryStr = "") {
  const accessKey = process.env.COUPANG_ACCESS_KEY;
  const secretKey = process.env.COUPANG_SECRET_KEY;

  if (!accessKey || !secretKey) {
    throw new Error("COUPANG_ACCESS_KEY 또는 COUPANG_SECRET_KEY가 없습니다.");
  }

  // 1. GMT 표준 시간 기준으로 YYMMDDTHHMMSSZ 규격 시간 생성
  const date = new Date();
  const y = String(date.getUTCFullYear()).slice(2);
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  const ss = String(date.getUTCSeconds()).padStart(2, "0");
  const datetime = `${y}${m}${d}T${hh}${mm}${ss}Z`;

  // 2. 서명할 메시지 결합
  const message = `${datetime}${method}${path}${queryStr ? `?${queryStr}` : ""}`;

  // 3. HMAC-SHA256 해싱 및 Hex 인코딩
  const hash = CryptoJS.HmacSHA256(message, secretKey);
  const signature = hash.toString(CryptoJS.enc.Hex);

  // 4. 최종 헤더 문자열 반환
  const authorization = `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${datetime}, signature=${signature}`;

  return {
    "Content-Type": "application/json",
    "Authorization": authorization
  };
}

/**
 * 일반 쿠팡 상품 주소를 본인의 파트너스 ID가 삽입된 진짜 딥링크로 실시간 변환합니다.
 */
async function generateCoupangDeepLink(originalUrl: string): Promise<string> {
  const path = "/v1/partners/products/links";
  const headers = getCoupangHeaders("POST", path);
  
  const response = await fetch(`https://api-gateway.coupang.com${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      coupangUrls: [originalUrl]
    })
  });
  
  if (!response.ok) {
    throw new Error(`딥링크 생성 실패 (HTTP ${response.status})`);
  }
  
  const resData = await response.json();
  if (resData.data && resData.data[0] && resData.data[0].shortenUrl) {
    return resData.data[0].shortenUrl;
  }
  
  throw new Error("딥링크 발급 결과 데이터 부족");
}

/**
 * 실시간 쿠팡 파트너스 골드박스 상품 조회 및 자동 큐레이션 통합 처리기
 */
async function fetchRealCoupangGoldbox(): Promise<any> {
  const path = "/v1/partners/products/goldbox";
  const headers = getCoupangHeaders("GET", path);
  
  const response = await fetch(`https://api-gateway.coupang.com${path}`, {
    method: "GET",
    headers,
    // API 조회 캐싱 차단
    cache: "no-store"
  });
  
  if (!response.ok) {
    throw new Error(`골드박스 조회 실패 (HTTP ${response.status})`);
  }
  
  const result = await response.json();
  if (result.data && result.data.length > 0) {
    return result.data;
  }
  
  throw new Error("골드박스 상품이 비어있습니다.");
}

export async function GET() {
  return handleAutomation();
}

export async function POST() {
  return handleAutomation();
}

async function handleAutomation() {
  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!geminiApiKey || geminiApiKey.trim() === "") {
    return NextResponse.json(
      {
        success: false,
        message: "GEMINI_API_KEY 환경변수가 설정되지 않았습니다. .env.local 파일을 확인해 주세요.",
      },
      { status: 500 }
    );
  }

  // 최종 등록할 후보 상품 데이터 선언
  let targetProduct: {
    title: string;
    originalPrice: number;
    salePrice: number;
    discountRate: number;
    category: string;
    tags: string[];
    imageUrl: string;
    affiliateUrl: string;
  };

  let isRealCoupangApiUsed = false;
  const existingProducts = await getProducts();

  try {
    // 1. 진짜 쿠팡 파트너스 API 호출 시도 (골드박스 초특가 상품 수집)
    console.log("실시간 쿠팡 골드박스 API 수집을 시도합니다...");
    const goldboxItems = await fetchRealCoupangGoldbox();
    
    // 이미 등록된 제목의 상품이 아닌 신규 골드박스 상품 탐색
    const newGoldboxItem = goldboxItems.find(
      (item: any) => !existingProducts.some((p) => p.title.includes(item.productName.slice(0, 10)))
    );

    if (newGoldboxItem) {
      console.log(`골드박스 신규 상품 발견: ${newGoldboxItem.productName}`);
      
      // 해당 상품에 대한 진짜 쿠팡 파트너스 딥링크 동적 발급
      const realDeepLink = await generateCoupangDeepLink(newGoldboxItem.productUrl);
      
      targetProduct = {
        title: newGoldboxItem.productName,
        originalPrice: newGoldboxItem.originalPrice,
        salePrice: newGoldboxItem.salePrice,
        discountRate: newGoldboxItem.discountRate,
        category: newGoldboxItem.categoryName || "라이프스타일",
        tags: ["골드박스특가", "실시간추천", "가성비최고"],
        imageUrl: newGoldboxItem.productImage,
        affiliateUrl: realDeepLink // 본인의 파트너스 링크 매핑 완료!
      };
      isRealCoupangApiUsed = true;
    } else {
      throw new Error("골드박스 상품 중 아직 등록되지 않은 신규 상품이 없습니다.");
    }

  } catch (apiError: any) {
    // 2. 쿠팡 API 호출 실패 또는 한도 초과 시 백업 시나리오(Fallback) 작동
    console.warn("쿠팡 API 연동 실패 또는 신규 상품 부재로 백업 후보군(Fallback)을 가동합니다. 사유:", apiError.message);
    
    const unpostedCandidates = FALLBACK_CANDIDATES.filter(
      (c) => !existingProducts.some((p) => p.title.includes(c.title.split(" ")[0]))
    );

    if (unpostedCandidates.length === 0) {
      return NextResponse.json({
        success: true,
        message: "AI 후보 상품 및 골드박스 신규 포스팅 대상이 모두 등록 완료되었습니다.",
      });
    }

    const candidate = unpostedCandidates[0];
    let candidateAffiliateUrl = candidate.affiliateUrl;

    // 백업 후보군 상품도 사용자 쿠팡 API 키가 있으면 본인의 딥링크로 동적 치환 생성 시도
    try {
      if (process.env.COUPANG_ACCESS_KEY && process.env.COUPANG_SECRET_KEY) {
        console.log(`백업 상품 딥링크 생성 시도: ${candidate.title}`);
        candidateAffiliateUrl = await generateCoupangDeepLink(candidate.productUrl);
        console.log(`백업 상품 딥링크 생성 성공: ${candidateAffiliateUrl}`);
      }
    } catch (deepLinkError: any) {
      console.warn("백업 상품 딥링크 생성 실패, 기본 모크 링크를 유지합니다. 사유:", deepLinkError.message);
    }

    targetProduct = {
      ...candidate,
      affiliateUrl: candidateAffiliateUrl
    };
  }

  // 3. Google Gemini API 초기화 (모델 폴백 안전장치 탑재)
  let textResponse = "";
  try {
    const ai = new GoogleGenerativeAI(geminiApiKey);
    const prompt = `
너는 가성비 큐레이션 쇼핑 블로그 "에딧 이든 (Edit Ethan)"의 수석 AI 에디터 "이든(Ethan)"이야.
아래 제공된 실제 쿠팡 특가 상품 정보를 바탕으로, 소비자들이 가독성 있게 열광할 수 있는 극도로 객관적이고 매끄러운 줄글 형태의 솔직 리뷰를 작성해 줘.

[상품 정보]
- 상품명: ${targetProduct.title}
- 정상가: ${targetProduct.originalPrice}원
- 할인가: ${targetProduct.salePrice}원
- 할인율: ${targetProduct.discountRate}%
- 카테고리: ${targetProduct.category}

반드시 다음 JSON 스키마 구조를 완벽하게 만족하는 JSON 객체 1개로만 답변해줘. 마크다운 기호(\`\`\`json \`\`\`) 등 다른 부연설명 텍스트는 절대 붙이지 말고 오직 순수한 JSON만 출력해.

{
  "summary": "제품의 가치와 핵심 추천 타겟을 요약하는 1~2줄의 날카로운 한줄평",
  "introduction": "소비자들의 지갑을 열게 만들며 이 제품의 일상속 유용성을 자연스럽게 소개하는 상세한 도입부 단락 (300자 내외)",
  "features": [
    {
      "title": "주요 기능 또는 스펙 특징 제목 (예: 하루종일 지속되는 배터리 등)",
      "content": "이 특징이 실제로 직장인, 학생 등 실사용자에게 어떤 장점을 안겨다 주는지 아주 구체적으로 분석한 내용 (150자 내외)"
    },
    {
      "title": "두 번째 핵심 특징 제목",
      "content": "상세 분석 내용"
    },
    {
      "title": "세 번째 핵심 특징 제목",
      "content": "상세 분석 내용"
    }
  ],
  "pros": [
    "실제 사용 시 대단히 만족스러운 사실 기반 장점 1 (최소 3개 이상)",
    "장점 2",
    "장점 3"
  ],
  "cons": [
    "제품을 사고 후회하지 않도록 사전에 솔직하게 고지하는 아쉬운 단점 1 (최소 2개)",
    "단점 2"
  ],
  "verdict": "어떤 니즈를 가진 사용자에게 강력 권장하고, 어떤 사용자라면 걸러야 하는지 최종 구매 가이드라인 요약 결론 (200자 내외)"
}
`;

    const availableModels = [
      { name: "gemini-2.5-flash", version: "v1" },
      { name: "gemini-2.0-flash", version: "v1" },
      { name: "gemini-1.5-flash", version: "v1" },
      { name: "gemini-1.5-flash-latest", version: "v1" },
      { name: "gemini-pro", version: "v1" },
      { name: "gemini-2.5-flash", version: "v1beta" },
      { name: "gemini-2.0-flash", version: "v1beta" },
      { name: "gemini-1.5-flash", version: "v1beta" },
      { name: "gemini-1.5-flash-latest", version: "v1beta" },
      { name: "gemini-pro", version: "v1beta" }
    ];

    let lastError: any = null;

    for (const modelConfig of availableModels) {
      try {
        console.log(`Gemini 모델 호출 시도: ${modelConfig.name} (${modelConfig.version})`);
        // getGenerativeModel의 두 번째 매개변수로 apiVersion을 v1 또는 v1beta로 강제 주입
        const model = ai.getGenerativeModel(
          { model: modelConfig.name },
          { apiVersion: modelConfig.version }
        );
        const response = await model.generateContent(prompt);
        const resText = response.response.text();
        
        if (resText && resText.trim() !== "") {
          textResponse = resText;
          console.log(`Gemini 모델 호출 성공: ${modelConfig.name} (${modelConfig.version})`);
          break;
        }
      } catch (err: any) {
        console.warn(`${modelConfig.name} (${modelConfig.version}) 모델 호출 실패:`, err.message);
        lastError = err;
      }
    }

    if (!textResponse) {
      throw new Error(`지원되는 모든 Gemini 모델 및 API 버전(v1/v1beta) 호출에 실패했습니다. 최종 에러: ${lastError?.message}`);
    }

    const cleanJsonText = textResponse
      .replace(/```json/i, "")
      .replace(/```/g, "")
      .trim();

    const parsedReview = JSON.parse(cleanJsonText);

    // 4. 상품 고유 ID 생성 (최댓값 + 1)
    const newId = String(
      Math.max(...existingProducts.map((p) => parseInt(p.id, 10))) + 1
    );

    const newProduct: Product = {
      id: newId,
      title: targetProduct.title,
      originalPrice: targetProduct.originalPrice,
      salePrice: targetProduct.salePrice,
      discountRate: targetProduct.discountRate,
      rating: parseFloat((4.5 + Math.random() * 0.4).toFixed(1)),
      reviewCount: Math.floor(100 + Math.random() * 1200),
      imageUrl: targetProduct.imageUrl,
      tags: targetProduct.tags,
      category: targetProduct.category,
      affiliateUrl: targetProduct.affiliateUrl,
      closingTime: "오늘 23:59 마감",
      aiReview: {
        summary: parsedReview.summary,
        introduction: parsedReview.introduction,
        features: parsedReview.features,
        pros: parsedReview.pros,
        cons: parsedReview.cons,
        verdict: parsedReview.verdict
      }
    };

    // 5. 가상 DB에 추가
    const saveResult = await addProduct(newProduct);

    if (saveResult.success) {
      // 6. Next.js 캐시 갱신 (실시간 무인 발행 즉시 노출)
      revalidatePath("/");
      
      return NextResponse.json({
        success: true,
        message: `[${newProduct.title}] 상품이 성공적으로 자동 등록되었습니다!`,
        source: isRealCoupangApiUsed ? "Coupang Goldbox API" : "Fallback Candidates",
        product: newProduct
      });
    } else {
      return NextResponse.json(
        { 
          success: false, 
          message: "상품을 DB 파일에 쓰는 것에 실패했습니다.",
          error: saveResult.error
        },
        { status: 500 }
      );
    }

  } catch (error: any) {
    console.error("AI 자동화 포스팅 에러:", error);
    return NextResponse.json(
      {
        success: false,
        message: "AI 포스팅 작성 도중 파싱 에러 또는 API 에러가 발생했습니다.",
        error: error.message
      },
      { status: 500 }
    );
  }
}
