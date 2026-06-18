import fs from "fs/promises";
import path from "path";
import { Product, mockProducts } from "@/data/mockData";

// 데이터가 저장될 JSON 파일 경로 설정
const DB_FILE_PATH = path.join(process.cwd(), "data", "products.json");

/**
 * 로컬 products.json 데이터베이스에서 전체 상품 목록을 가져옵니다.
 * 파일이 없을 경우 기존 mockProducts 데이터를 초기값으로 파일을 자동 생성합니다.
 */
export async function getProducts(): Promise<Product[]> {
  try {
    const fileContent = await fs.readFile(DB_FILE_PATH, "utf-8");
    return JSON.parse(fileContent);
  } catch (error: any) {
    if (error.code === "ENOENT") {
      try {
        await fs.mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
        await fs.writeFile(DB_FILE_PATH, JSON.stringify(mockProducts, null, 2), "utf-8");
        return mockProducts;
      } catch (mkdirError) {
        console.error("데이터 폴더 또는 초기 파일 생성 실패:", mkdirError);
      }
    }
    return mockProducts;
  }
}

/**
 * 전체 상품 목록을 로컬 products.json 파일에 저장합니다.
 */
export async function saveProducts(products: Product[]): Promise<{ success: boolean; error?: string }> {
  try {
    await fs.writeFile(DB_FILE_PATH, JSON.stringify(products, null, 2), "utf-8");
    return { success: true };
  } catch (error: any) {
    console.error("products.json 저장 실패:", error);
    return { success: false, error: error.message || String(error) };
  }
}

/**
 * 단일 상품을 로컬 products.json 파일의 처음에 추가합니다.
 */
export async function addProduct(newProduct: Product): Promise<{ success: boolean; error?: string }> {
  try {
    const products = await getProducts();
    
    // 1. 중복 추가 방지 (이미 존재하는 ID인 경우 에러 처리)
    if (products.some((p) => p.id === newProduct.id)) {
      return { 
        success: false, 
        error: `이미 존재하는 상품 ID(${newProduct.id})입니다. 중복 저장을 방지합니다.` 
      };
    }

    // 2. 제목 기준 중복 추가 방지
    if (products.some((p) => p.title === newProduct.title)) {
      return { 
        success: false, 
        error: `이미 등록된 상품 제목('${newProduct.title}')입니다. 중복 포스팅을 방지합니다.` 
      };
    }
    
    const updatedProducts = [newProduct, ...products];
    return await saveProducts(updatedProducts);
  } catch (error: any) {
    console.error("상품 추가 실패:", error);
    return { success: false, error: error.message || String(error) };
  }
}
