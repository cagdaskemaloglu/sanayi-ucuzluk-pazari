import { defineField, defineType } from "sanity";

export const categoryType = defineType({
  name: "category",
  title: "Kategori",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Kategori Adı",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "parent",
      title: "Üst Kategori",
      description:
        "Bu bir ALT kategoriyse bağlı olduğu ana kategoriyi seçin (örn. " +
        "'Yapı Kimyasalları' altında 'Silikon ve Mastikler'). Ana kategori " +
        "ise boş bırakın. Ana kategori sayfasında alt kategorilerin " +
        "ürünleri de listelenir.",
      type: "reference",
      to: [{ type: "category" }],
      options: {
        // Yalnızca ana kategoriler seçilebilir (tek seviye alt kategori) ve
        // kategori kendisini üst kategori seçemez.
        filter: ({ document }) => ({
          filter: "!defined(parent) && _id != $id && _id != $draftId",
          params: {
            id: (document._id ?? "").replace(/^drafts\./, ""),
            draftId: `drafts.${(document._id ?? "").replace(/^drafts\./, "")}`,
          },
        }),
      },
    }),
    defineField({
      name: "vatRate",
      title: "KDV Oranı (%)",
      description:
        "Bu kategorideki ürünlerin KDV oranı. Ürün fiyatları KDV DAHİL " +
        "girilir; sistem KDV'yi bu orana göre fiyattan ayırır (sepet, fatura " +
        "bilgisi, ödeme). Alt kategoride boş bırakılırsa ana kategorinin " +
        "oranı, o da boşsa %20 kullanılır.",
      type: "number",
      options: {
        list: [
          { title: "%20", value: 20 },
          { title: "%10", value: 10 },
          { title: "%1", value: 1 },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "order",
      title: "Sıralama",
      description:
        "Menüde soldan sağa görünüş sırası: 1, 2, 3… (küçük sayı önce gelir). " +
        "Her kategoriye farklı bir numara verin; numarası boş olanlar en sona " +
        "gelir. Alt kategoriler kendi ana kategorisinin altında aynı kurala " +
        "göre sıralanır.",
      type: "number",
      validation: (Rule) => Rule.min(0).integer(),
    }),
    defineField({
      name: "description",
      title: "Açıklama (SEO)",
      description:
        "Bu kategorinin kendi sayfasında (/kategori/...) başlığın altında " +
        "gösterilir, ayrıca Google'da bu sayfanın arama sonucu açıklaması " +
        "olarak kullanılır. 1-2 cümle yeterli.",
      type: "text",
      rows: 3,
    }),
  ],
  preview: {
    select: { title: "title", parentTitle: "parent.title", order: "order", vatRate: "vatRate", parentVat: "parent.vatRate" },
    prepare({ title, parentTitle, order, vatRate, parentVat }) {
      const position = typeof order === "number" ? `Sıra ${order}` : "Sıra yok";
      const vat =
        typeof vatRate === "number"
          ? `KDV %${vatRate}`
          : typeof parentVat === "number"
            ? `KDV %${parentVat} (ana kategoriden)`
            : "KDV %20 (varsayılan)";
      return {
        title: parentTitle ? `${parentTitle} › ${title}` : title,
        subtitle: `${position} · ${vat} · ${parentTitle ? "Alt kategori" : "Ana kategori"}`,
      };
    },
  },
  orderings: [
    {
      title: "Sıralama",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
});
