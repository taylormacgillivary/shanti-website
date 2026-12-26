export const BOXING_DAY_SALE_PATH = "/boxing-day-sale";
export const BOXING_DAY_SALE_IMAGE = "/images-in-use/boxing-day-sale-2025.jpg";
export const BOXING_DAY_SALE_DISCOUNT = 20;

// Sale page availability in Halifax time.
export const BOXING_DAY_SALE_START = Date.parse("2026-12-26T00:01:00-04:00");
export const BOXING_DAY_SALE_END = Date.parse("2026-12-30T23:59:00-04:00");

export function isBoxingDaySaleLive(now = Date.now()): boolean {
  return now >= BOXING_DAY_SALE_START && now < BOXING_DAY_SALE_END;
}
