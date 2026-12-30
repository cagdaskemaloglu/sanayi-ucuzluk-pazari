import { createElement } from "react";
import { defineField, defineType } from "sanity";

// Renk tanımları. Ürünlerde renk seçenekleri bu listeden seçilir; yeni renk
// buradan (veya ürün formundaki "oluştur" butonundan) eklenir. Sık
// kullanılan renkler ilk deploy'da hazır eklenir (scripts/seed-colors.mjs).
export const colorType = defineType({
  name: "color",
  title: "Renk",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Renk Adı",
      description: "Sitede müşteriye görünen ad. Örn. Kırmızı, Antrasit, Şeffaf",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "hex",
      title: "Renk Kodu",
      description:
        "Sitede yuvarlak renk kutucuğu olarak gösterilir. Örn. #E53935. " +
        "Şeffaf gibi kodla gösterilemeyen renklerde boş bırakın.",
      type: "string",
      validation: (Rule) =>
        Rule.regex(/^#([0-9A-Fa-f]{3}){1,2}$/, { name: "hexRenk" }).warning(
          "Geçerli bir renk kodu girin, örn. #E53935"
        ),
    }),
    defineField({
      name: "order",
      title: "Sıralama",
      description: "Renk listesinde görünüş sırası (küçük sayı önce).",
      type: "number",
      validation: (Rule) => Rule.integer().min(0),
    }),
  ],
  orderings: [
    { title: "Sıralama", name: "orderAsc", by: [{ field: "order", direction: "asc" }, { field: "name", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", hex: "hex" },
    prepare({ title, hex }) {
      return {
        title,
        subtitle: hex || "renk kodu yok",
        media: createElement("span", {
          style: {
            display: "block",
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            border: "1px solid rgba(0,0,0,0.15)",
            background: hex || "repeating-conic-gradient(#ddd 0% 25%, #fff 0% 50%) 50% / 10px 10px",
          },
        }),
      };
    },
  },
});
