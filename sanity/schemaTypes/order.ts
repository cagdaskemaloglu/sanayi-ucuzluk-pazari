import { defineField, defineType } from "sanity";
import {
  CARRIERS,
  ORDER_STATUSES,
  orderStatusTitle,
} from "../../lib/orders/status";

export const orderType = defineType({
  name: "order",
  title: "Sipariş",
  type: "document",
  groups: [
    { name: "durum", title: "Durum ve Kargo", default: true },
    { name: "musteri", title: "Müşteri" },
    { name: "urunler", title: "Ürünler ve Tutar" },
    { name: "odeme", title: "Ödeme Kaydı" },
  ],
  fields: [
    defineField({
      name: "orderNumber",
      group: "durum",
      title: "Sipariş No",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "status",
      title: "Durum",
      description:
        "Durumu değiştirip PUBLISH'e bastığınızda müşteriye (e-postası " +
        "varsa) otomatik e-posta gider (Hazırlanıyor, Kargolandı, Teslim " +
        "Edildi, İptal / İade). 'WhatsApp Talebi', 'Ödeme Bekleniyor', " +
        "'Yeni Sipariş' ve 'Ödeme Başarısız' durumlarını sistem kendisi yazar.",
      type: "string",
      group: "durum",
      options: {
        list: ORDER_STATUSES.map(({ value, title }) => ({ value, title })),
        layout: "radio",
      },
      initialValue: "pending",
    }),
    defineField({
      name: "channel",
      title: "Sipariş Kanalı",
      type: "string",
      group: "durum",
      readOnly: true,
      options: {
        list: [
          { title: "💳 Kartla ödeme (site)", value: "online" },
          { title: "💬 WhatsApp", value: "whatsapp" },
        ],
      },
    }),
    defineField({
      name: "customerNote",
      title: "Müşterinin Mesajı",
      description: "Müşterinin sepette yazdığı not (WhatsApp talepleri).",
      type: "text",
      rows: 2,
      group: "durum",
      readOnly: true,
      hidden: ({ document }) => !document?.customerNote,
    }),
    defineField({
      name: "carrier",
      title: "Kargo Firması",
      type: "string",
      group: "durum",
      options: { list: CARRIERS.map((name) => ({ title: name, value: name })) },
      hidden: ({ document }) =>
        !["shipped", "delivered"].includes(document?.status as string),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const status = (context.document as { status?: string } | undefined)?.status;
          if (status === "shipped" && !value) {
            return "Kargolandı durumunda kargo firması seçilmeli (müşteriye e-postada gider).";
          }
          return true;
        }),
    }),
    defineField({
      name: "trackingNumber",
      title: "Kargo Takip Numarası",
      type: "string",
      group: "durum",
      hidden: ({ document }) =>
        !["shipped", "delivered"].includes(document?.status as string),
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const doc = context.document as { status?: string; carrier?: string } | undefined;
          if (doc?.status === "shipped" && !value && doc?.carrier !== "Ambar / Nakliye") {
            return "Kargolandı durumunda takip numarası girilmeli (müşteriye e-postada gider).";
          }
          return true;
        }),
    }),
    defineField({
      name: "trackingUrl",
      title: "Kargo Takip Linki (opsiyonel)",
      description:
        "Kargo firmasının sitesindeki takip sayfasının linki. Girilirse " +
        "e-postada 'Kargomu Takip Et' butonu olarak gösterilir.",
      type: "url",
      group: "durum",
      hidden: ({ document }) =>
        !["shipped", "delivered"].includes(document?.status as string),
    }),
    defineField({
      name: "statusNote",
      title: "Müşteriye Not (opsiyonel)",
      description:
        "Bir sonraki durum e-postasına eklenir. Örn. 'Ürününüz yarın öğlene " +
        "kadar kargoya verilecek.' veya iptal nedeni.",
      type: "text",
      rows: 2,
      group: "durum",
    }),
    defineField({
      name: "statusEmails",
      title: "Gönderilen Durum E-postaları",
      description: "Sistem tarafından tutulur; her durum için e-posta bir kez gider.",
      type: "array",
      group: "durum",
      readOnly: true,
      of: [
        {
          type: "object",
          name: "statusEmail",
          fields: [
            defineField({ name: "status", title: "Durum", type: "string" }),
            defineField({ name: "result", title: "Sonuç", type: "string" }),
            defineField({ name: "at", title: "Zaman", type: "datetime" }),
            defineField({ name: "error", title: "Hata", type: "string" }),
            defineField({ name: "note", title: "Gönderilen Not", type: "text" }),
          ],
          preview: {
            select: { status: "status", result: "result", at: "at", error: "error" },
            prepare({ status, result, at, error }) {
              const resultLabel =
                {
                  sent: "gönderildi",
                  sending: "gönderiliyor…",
                  failed: "GÖNDERİLEMEDİ",
                  skipped: "atlandı (e-posta ayarı yok)",
                }[result as string] ?? result;
              return {
                title: `${orderStatusTitle(status)} — ${resultLabel}`,
                subtitle: [
                  at ? new Date(at).toLocaleString("tr-TR") : "",
                  error ?? "",
                ]
                  .filter(Boolean)
                  .join(" · "),
              };
            },
          },
        },
      ],
    }),
    defineField({
      name: "customer",
      group: "musteri",
      title: "Üye Hesabı",
      description: "Sipariş üye girişi yapılarak verildiyse bağlı üye. Boşsa üyeliksiz sipariş.",
      type: "reference",
      to: [{ type: "customer" }],
      weak: true,
      readOnly: true,
    }),
    defineField({
      name: "customerName",
      group: "musteri",
      title: "Ad",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "customerSurname",
      group: "musteri",
      title: "Soyad",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "customerEmail",
      group: "musteri",
      title: "E-posta",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "customerPhone",
      group: "musteri",
      title: "Telefon",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "customerCity",
      group: "musteri",
      title: "İl",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "customerDistrict",
      group: "musteri",
      title: "İlçe",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "customerTaxNumber",
      group: "musteri",
      title: "Vergi Kimlik No / TC Kimlik No",
      description: "Müşteri fatura için girdiyse.",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "customerAddress",
      group: "musteri",
      title: "Adres",
      type: "text",
      rows: 2,
      readOnly: true,
    }),
    defineField({
      name: "items",
      group: "urunler",
      title: "Ürünler",
      type: "array",
      readOnly: true,
      of: [
        {
          type: "object",
          name: "orderItem",
          fields: [
            defineField({ name: "productName", title: "Ürün Adı", type: "string" }),
            defineField({ name: "colorName", title: "Renk", type: "string" }),
            defineField({ name: "unitLabel", title: "Birim", type: "string" }),
            defineField({ name: "quantity", title: "Miktar", type: "number" }),
            defineField({ name: "unitPrice", title: "Birim Fiyat (KDV Dahil)", type: "number" }),
            defineField({ name: "lineTotal", title: "Satır Toplamı", type: "number" }),
            // Stok düşme / iade için (Studio'da gizli).
            defineField({ name: "productId", type: "string", hidden: true }),
            defineField({ name: "colorKey", type: "string", hidden: true }),
            defineField({ name: "pieces", title: "Satılan Adet", type: "number", hidden: true }),
            defineField({ name: "stockDeducted", title: "Stoktan Düşülen Adet", type: "number", hidden: true }),
          ],
          preview: {
            select: { title: "productName", color: "colorName", unit: "unitLabel", quantity: "quantity", price: "lineTotal" },
            prepare({ title, color, unit, quantity, price }) {
              return {
                title: `${title}${color ? ` (${color})` : ""}`,
                subtitle: `${unit ?? ""} × ${quantity} — ${price} ₺`,
              };
            },
          },
        },
      ],
    }),
    defineField({
      name: "totalExcludingVat",
      group: "urunler",
      title: "Toplam (KDV Hariç)",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "totalVat",
      group: "urunler",
      title: "Toplam KDV",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "totalIncludingVat",
      group: "urunler",
      title: "Ürünler Toplamı (KDV Dahil)",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "shippingFee",
      group: "urunler",
      title: "Kargo Ücreti (₺, KDV Dahil)",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "grandTotal",
      group: "urunler",
      title: "Ödenecek Toplam (Kargo Dahil)",
      description: "Müşteriden tahsil edilen tutar: ürünler + kargo.",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "paidTotal",
      group: "odeme",
      title: "Tahsil Edilen Tutar (₺)",
      description:
        "PayTR'ın bildirdiği tahsilat tutarı. Taksitli ödemelerde vade farkı nedeniyle sipariş tutarından yüksek olabilir.",
      type: "number",
      readOnly: true,
    }),
    defineField({
      name: "paymentFailureReason",
      group: "odeme",
      title: "Başarısızlık Nedeni",
      type: "string",
      readOnly: true,
    }),
    defineField({
      name: "paidAt",
      group: "odeme",
      title: "Ödeme Tarihi",
      type: "datetime",
      readOnly: true,
    }),
    defineField({
      name: "stockShortage",
      group: "durum",
      title: "⚠️ Stok Uyarısı",
      description:
        "Ödeme onaylandığında bu ürünlerin stoğu yetersizdi (aynı anda başka " +
        "bir sipariş verilmiş olabilir). Müşteriyle iletişime geçin.",
      type: "text",
      rows: 2,
      readOnly: true,
      hidden: ({ document }) => !document?.stockShortage,
    }),
    defineField({ name: "stockDeductedAt", title: "Stoktan Düşüldü", type: "datetime", group: "odeme", readOnly: true }),
    defineField({ name: "stockRestoredAt", title: "Stok Geri Eklendi (iptal)", type: "datetime", group: "odeme", readOnly: true }),
    defineField({
      name: "notificationEmailSentAt",
      group: "odeme",
      title: "Sipariş Onay E-postaları Gönderildi",
      description:
        "Ödeme onayından sonra işletmeye ve müşteriye e-posta gönderildiği zaman.",
      type: "datetime",
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: "En Yeni",
      name: "createdDesc",
      by: [{ field: "_createdAt", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      orderNumber: "orderNumber",
      status: "status",
      total: "grandTotal",
      productsTotal: "totalIncludingVat",
      name: "customerName",
      surname: "customerSurname",
    },
    prepare({ orderNumber, status, total, productsTotal, name, surname }) {
      return {
        title: `${name ?? ""} ${surname ?? ""} — ${total ?? productsTotal ?? 0} ₺`.trim(),
        subtitle: `${orderStatusTitle(status)} · ${orderNumber ?? "?"}`,
      };
    },
  },
});
