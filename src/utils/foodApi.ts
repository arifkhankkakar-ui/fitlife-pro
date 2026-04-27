export interface FoodSearchResult {
  id: string;
  name: string;
  brand?: string;
  caloriesPer100g: number;
  carbsPer100g: number;
  proteinPer100g: number;
  fatPer100g: number;
}

interface OFFProduct {
  code?: string;
  product_name?: string;
  brands?: string;
  nutriments?: {
    'energy-kcal_100g'?: number;
    energy_100g?: number;
    carbohydrates_100g?: number;
    proteins_100g?: number;
    fat_100g?: number;
  };
}

interface OFFResponse {
  products?: OFFProduct[];
}

export const searchFood = async (query: string): Promise<FoodSearchResult[]> => {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
    trimmed,
  )}&search_simple=1&action=process&json=1&page_size=20&fields=code,product_name,brands,nutriments`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'FitLifePro/1.0 (https://github.com/)',
    },
  });
  if (!res.ok) {
    throw new Error(`Food search failed (${res.status})`);
  }
  const data: OFFResponse = await res.json();
  const products = data.products ?? [];
  return products
    .map((p, idx): FoodSearchResult | null => {
      const name = p.product_name?.trim();
      const kcal =
        p.nutriments?.['energy-kcal_100g'] ??
        (p.nutriments?.energy_100g ? p.nutriments.energy_100g / 4.184 : undefined);
      if (!name || kcal == null || isNaN(kcal)) return null;
      return {
        id: p.code ?? `${idx}-${name}`,
        name,
        brand: p.brands?.split(',')[0]?.trim() || undefined,
        caloriesPer100g: Math.round(kcal),
        carbsPer100g: Math.round(p.nutriments?.carbohydrates_100g ?? 0),
        proteinPer100g: Math.round(p.nutriments?.proteins_100g ?? 0),
        fatPer100g: Math.round(p.nutriments?.fat_100g ?? 0),
      };
    })
    .filter((x): x is FoodSearchResult => x !== null);
};
