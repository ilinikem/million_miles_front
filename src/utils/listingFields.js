/** Нормализация полей карточки под разные варианты имён в API */

const firstString = (...candidates) => {
  for (const v of candidates) {
    if (v !== undefined && v !== null && String(v).trim() !== "") return String(v);
  }
  return null;
};

const firstNumber = (...candidates) => {
  for (const v of candidates) {
    if (v === undefined || v === null || v === "") continue;
    const n = Number(v);
    if (!Number.isNaN(n)) return n;
  }
  return null;
};

export function normalizeListingCard(raw) {
  if (!raw || typeof raw !== "object") return null;
  const title =
    firstString(
      raw.title,
      raw.name,
      raw.full_title,
      [raw.make, raw.model].filter(Boolean).join(" ").trim() || null
    ) ?? "Автомобиль";

  return {
    id: raw.id,
    title,
    year: firstNumber(raw.year, raw.year_value),
    mileageKm: firstNumber(raw.mileage_km, raw.mileage, raw.odometer_km),
    priceKrw: firstNumber(raw.price_krw, raw.price, raw.price_krw_total),
    imageUrl: firstString(
      raw.image_url,
      raw.cover_image_url,
      raw.thumbnail_url,
      raw.photo_url,
      raw.primary_image_url,
      Array.isArray(raw.images) ? raw.images[0] : null
    ),
  };
}

export function normalizeListingDetail(raw) {
  const base = normalizeListingCard(raw);
  if (!base) return null;
  const gallery = Array.isArray(raw.images)
    ? raw.images.map((u) => String(u)).filter(Boolean)
    : [];
  const primary = base.imageUrl;
  const images =
    gallery.length > 0
      ? gallery
      : primary
        ? [primary]
        : [];

  return {
    ...base,
    description: firstString(raw.description, raw.notes, raw.comment),
    images,
  };
}
