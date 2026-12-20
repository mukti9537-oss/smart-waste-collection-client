export interface WasteCategory {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  examples?: string[];
  pricePerKg: number;
  isActive: boolean;
}

interface ApiEnvelope<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function getActiveCategories(): Promise<{
  categories: WasteCategory[];
  error: string | null;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/categories?isActive=true`, {
      next: { revalidate: 60 },
    });

    const payload = (await response.json().catch(() => null)) as ApiEnvelope<WasteCategory[]> | null;

    if (!response.ok) {
      return {
        categories: [],
        error: payload?.message || "Unable to load waste categories right now.",
      };
    }

    const data = Array.isArray(payload?.data) ? payload.data : [];
    return { categories: data, error: null };
  } catch {
    return {
      categories: [],
      error: "Unable to connect to the server. Please make sure the API is running.",
    };
  }
}
