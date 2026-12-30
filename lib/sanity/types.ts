import type { Image } from "sanity";

export type PricingUnitType = "adet" | "kutu" | "koli" | "palet";

export interface BulkTier {
  minQuantity: number;
  price: number;
}

export interface PricingOption {
  unitType: PricingUnitType;
  piecesPerUnit?: number;
  /**
   * Bu birimin (1 adet / 1 kutu / 1 koli / 1 palet) KDV DAHİL fiyatı.
   * Sanity'de kutu/koli/palet için ADET BAŞI fiyat girilir; fetchers
   * (normalizePricingOptions) bunu adet sayısıyla çarparak buraya yazar.
   */
  price: number;
  /** Adet başı KDV dahil fiyat (indirim varsa indirimli). */
  piecePrice?: number;
  /** İndirim uygulandıysa indirimsiz birim fiyatı (üstü çizili gösterilir). */
  originalPrice?: number;
  /** İndirim uygulandıysa indirimsiz adet fiyatı. */
  originalPiecePrice?: number;
  bulkTiers?: BulkTier[];
}

export interface Category {
  _id: string;
  title: string;
  slug: string;
  order?: number;
  description?: string;
  /** Kategorinin KDV oranı (%); boşsa ana kategoriden / %20. */
  vatRate?: number;
  _updatedAt?: string;
  /** Alt kategoriyse bağlı olduğu ana kategori. */
  parent?: CategoryRef | null;
}

export interface CategoryRef {
  _id: string;
  title: string;
  slug: string;
}

export interface ColorOption {
  _key: string;
  name: string;
  hex?: string;
  images?: Image[];
  /** Bu rengin stok adedi (ADET); tanımsızsa stok takibi yok. */
  stockQuantity?: number | null;
}

export interface ProductListItem {
  _id: string;
  name: string;
  slug: string;
  mainImage: Image;
  stockStatus: "in_stock" | "out_of_stock";
  /** Stok adedi (ADET); tanımsızsa stok takibi yok. Renkli ürünlerde renk bazında. */
  stockQuantity?: number | null;
  colorOptions?: ColorOption[] | null;
  pricingOptions: PricingOption[];
  featured?: boolean;
  vatRate?: number;
  _updatedAt?: string;
  category: CategoryRef & { parent?: CategoryRef | null };
  /** Ürüne uygulanan indirim (fetchers tarafından eklenir). */
  appliedDiscount?: { title: string; label: string };
}

export interface ProductDetail extends ProductListItem {
  gallery?: Image[];
  description?: string;
  brand?: string;
  sku?: string;
  gtin?: string;
  mpn?: string;
}

export interface SiteSettings {
  siteIcon?: Image;
  favicon?: Image;
  siteTitle?: string;
  siteTitleColor?: string;
  siteDescription?: string;
  siteDescriptionColor?: string;
  whatsappNumber: string;
  phone?: string;
  email?: string;
  address?: string;
  googleMapsEmbedUrl?: string;
  aboutTitle?: string;
  aboutText?: string;
  aboutImages?: Image[];
  catalogDownloadEnabled?: boolean;
  instagramUrl?: string;
  googleSiteVerification?: string;
  shippingFee?: number;
  freeShippingThreshold?: number;
  deliveryMinDays?: number;
  deliveryMaxDays?: number;
  returnDays?: number;
  freeReturns?: boolean;
  shippingCutoffHour?: number;
  freeShippingBannerText?: string;
  freeShippingCategoryIds?: string[];
  freeShippingCategoryTitles?: string[];
  sundayShipping?: boolean;
}

export interface BlogPostListItem {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  coverImage?: Image;
  publishedAt: string;
}

export interface BlogPostDetail extends BlogPostListItem {
  // Sanity Portable Text — @portabletext/react ile render edilir.
  body: PortableTextBlockLike[];
}

// Portable Text bloklarının tam tipini import etmek yerine (ekstra paket
// bağımlılığı gerektirir), render katmanında @portabletext/react'in kendi
// tiplerine güvenip burada gevşek bir tip kullanıyoruz.
export type PortableTextBlockLike = Record<string, unknown>;

// Ödeme sırasında sunucunun fiyatı kendi hesaplaması için gereken minimum ürün verisi.
export interface ProductCheckoutData {
  _id: string;
  name: string;
  category?: { _id?: string; parent?: { _id?: string } | null } | null;
  stockStatus: "in_stock" | "out_of_stock";
  stockQuantity?: number | null;
  colorOptions?: ColorOption[] | null;
  vatRate?: number;
  pricingOptions: PricingOption[];
}
