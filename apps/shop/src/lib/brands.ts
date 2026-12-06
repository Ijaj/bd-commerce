import { apiGet } from './api';
import type { BrandCard } from './types';

/** GET /v1/public/brands (B3). Never throws: [] when the API is down or older than B3. */
export async function getBrands(limit = 24): Promise<BrandCard[]> {
  try {
    const res = await apiGet<{ items: BrandCard[] }>(
      '/v1/public/brands',
      { limit },
      { revalidate: 300 },
    );
    return res?.items ?? [];
  } catch {
    return [];
  }
}
