// Hazır renk paletini Sanity'ye BİR KEZ ekler (Vercel'de her build öncesi
// "prebuild" olarak çalışır, ama yalnızca ilk seferde iş yapar).
//
// - Renkler lib/data/color-palette.json'dan; kimlikleri sabit (color-siyah…).
// - İş bitince "sistem.renkPaleti" işareti yazılır; sonraki build'ler hiçbir
//   şey yapmaz. Böylece mağaza sahibi bir rengi silerse veya adını
//   değiştirirse geri getirilmez/üzerine yazılmaz.
// - SANITY_API_TOKEN veya proje kimliği yoksa (ör. yerel build) sessizce
//   atlanır. Hata olursa build'i ASLA durdurmaz.
import { readFile } from "node:fs/promises";
import { createClient } from "@sanity/client";

const MARKER_ID = "sistem.renkPaleti";

async function main() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const token = process.env.SANITY_API_TOKEN;
  if (!projectId || !token || projectId.startsWith("dummy")) {
    console.log("[renk paleti] Sanity token/proje yok, atlandı.");
    return;
  }

  const client = createClient({
    projectId,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-01-01",
    token,
    useCdn: false,
  });

  const palette = JSON.parse(
    await readFile(new URL("../lib/data/color-palette.json", import.meta.url), "utf8")
  );
  await seedPalette(client, palette);
}

/** Paleti ekler (işaret varsa hiçbir şey yapmaz). Test için ayrı. */
export async function seedPalette(client, palette) {
  if (await client.fetch(`count(*[_id == $id])`, { id: MARKER_ID })) {
    console.log("[renk paleti] Daha önce eklenmiş, atlandı.");
    return;
  }
  const tx = client.transaction();
  for (const color of palette) {
    tx.createIfNotExists({
      _id: `color-${color.id}`,
      _type: "color",
      name: color.name,
      ...(color.hex ? { hex: color.hex } : {}),
      order: color.order,
    });
  }
  tx.createIfNotExists({
    _id: MARKER_ID,
    _type: "systemMarker",
    note: "Hazır renk paleti eklendi; bu belge silinirse palet bir sonraki deploy'da tekrar eklenir.",
    createdAt: new Date().toISOString(),
  });
  await tx.commit();
  console.log(`[renk paleti] ${palette.length} renk eklendi.`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    console.warn("[renk paleti] Eklenemedi (build devam ediyor):", error?.message ?? error);
  });
}
