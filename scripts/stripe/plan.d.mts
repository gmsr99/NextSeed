export declare const PRODUCT_ID: string;
export declare const PRODUCT_NAME: string;
export declare const COUPON: {
  id: string; name: string; percent_off: number; duration: string; duration_in_months: number; max_redemptions: number;
};
export declare const LOOKUP_KEYS: string[];
export interface StripeConfig { currency: string; prices: Record<string, number> }
export interface ExistingPrice {
  id: string; lookup_key: string | null; unit_amount: number | null; currency: string; active?: boolean;
  recurring?: { interval?: string } | null; product: string | { id: string };
}
export type PriceOp =
  | { op: "keep"; key: string; id: string }
  | { op: "create"; key: string; want: { lookup_key: string; unit_amount: number; currency: string; interval: string; tier: number }; archive: string | null };
export declare function validateConfig(cfg: unknown): string[];
export declare function planPrices(existing: ExistingPrice[], cfg: StripeConfig, productId?: string): PriceOp[];
export declare function planCoupon(existing: Record<string, unknown> | null): { op: "create" | "keep" } | { op: "differs"; fields: string[] };
export declare function checkKey(key: string | null | undefined, live: boolean): string | null;
export declare function form(obj: Record<string, unknown>, prefix?: string, out?: URLSearchParams): URLSearchParams;
