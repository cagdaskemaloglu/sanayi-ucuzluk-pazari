import type { StructureResolver } from "sanity/structure";

// Site Ayarları tekil (singleton) belge; Siparişler durumlarına göre
// gruplanmış listeler; diğer tipler (ürün, kategori, blog) normal liste.
const orderList = (
  S: Parameters<StructureResolver>[0],
  id: string,
  title: string,
  filter: string
) =>
  S.listItem()
    .id(id)
    .title(title)
    .child(
      S.documentList()
        .id(id)
        .title(title)
        .schemaType("order")
        .filter(`_type == "order" && (${filter})`)
        .defaultOrdering([{ field: "_createdAt", direction: "desc" }])
    );

export const structure: StructureResolver = (S) =>
  S.list()
    .title("İçerik")
    .items([
      S.listItem()
        .title("Site Ayarları")
        .id("siteSettings")
        .child(
          S.document()
            .schemaType("siteSettings")
            .documentId("siteSettings")
            .title("Site Ayarları")
        ),
      S.divider(),
      S.listItem()
        .id("orders")
        .title("Siparişler")
        .child(
          S.list()
            .id("orders-by-status")
            .title("Siparişler")
            .items([
              orderList(S, "orders-new", "🆕 Yeni Siparişler (kartla ödendi)", 'status == "paid"'),
              orderList(S, "orders-whatsapp", "💬 WhatsApp Talepleri", 'status == "whatsapp"'),
              orderList(S, "orders-preparing", "📦 Hazırlanıyor", 'status == "preparing"'),
              orderList(S, "orders-shipped", "🚚 Kargoda", 'status == "shipped"'),
              orderList(S, "orders-delivered", "✅ Teslim Edildi", 'status == "delivered"'),
              orderList(S, "orders-cancelled", "↩️ İptal / İade", 'status == "cancelled"'),
              S.divider(),
              orderList(
                S,
                "orders-unpaid",
                "⏳ Ödeme Bekleyen / Başarısız",
                'status in ["pending", "failed"]'
              ),
              orderList(S, "orders-all", "Tüm Siparişler", "true"),
            ])
        ),
      S.listItem()
        .id("customers")
        .title("Üyeler")
        .child(
          S.documentList()
            .id("customers")
            .title("Üyeler")
            .schemaType("customer")
            .filter('_type == "customer"')
            .defaultOrdering([{ field: "_createdAt", direction: "desc" }])
        ),
      S.divider(),
      // Kategoriler sitedeki menüyle aynı sırada (Sıralama numarasına göre).
      S.listItem()
        .id("category")
        .title("Kategoriler")
        .schemaType("category")
        .child(
          S.documentTypeList("category")
            .title("Kategoriler (menü sırasıyla)")
            .defaultOrdering([
              { field: "order", direction: "asc" },
              { field: "title", direction: "asc" },
            ])
        ),
      S.listItem()
        .id("color")
        .title("Renkler")
        .schemaType("color")
        .child(
          S.documentTypeList("color")
            .title("Renkler")
            .defaultOrdering([
              { field: "order", direction: "asc" },
              { field: "name", direction: "asc" },
            ])
        ),
      ...S.documentTypeListItems().filter(
        (listItem) =>
          !["siteSettings", "order", "customer", "category", "color"].includes(listItem.getId() ?? "")
      ),
    ]);
