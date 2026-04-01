import { axiosInstance } from "../utils/axios";
import { normalizeListingCard, normalizeListingDetail } from "../utils/listingFields";

const LIST_PATH = "/api/v1/million_miles/listings";

export const SORT_OPTIONS = [
  { value: "updated_desc", label: "Сначала новые" },
  { value: "updated_asc", label: "Сначала старые по дате" },
  { value: "price_asc", label: "Цена ↑" },
  { value: "price_desc", label: "Цена ↓" },
  { value: "year_desc", label: "Год ↓" },
  { value: "year_asc", label: "Год ↑" },
  { value: "mileage_asc", label: "Пробег ↑" },
  { value: "mileage_desc", label: "Пробег ↓" },
];

export async function fetchListings(params = {}) {
  const {
    page = 1,
    limit = 20,
    sort = "updated_desc",
    year_min,
    year_max,
    price_min_krw,
    price_max_krw,
  } = params;

  const { data } = await axiosInstance.get(LIST_PATH, {
    params: {
      page,
      limit,
      sort,
      year_min,
      year_max,
      price_min_krw,
      price_max_krw,
    },
  });

  const items = (data.items ?? [])
    .map(normalizeListingCard)
    .filter(Boolean);

  return {
    items,
    total: data.total ?? 0,
    page: data.page ?? page,
    limit: data.limit ?? limit,
  };
}

export async function fetchListingById(id) {
  const { data } = await axiosInstance.get(`${LIST_PATH}/${id}`);
  return normalizeListingDetail(data);
}
