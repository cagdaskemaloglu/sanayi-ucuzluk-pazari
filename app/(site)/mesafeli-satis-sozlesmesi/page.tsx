import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/features/legal/legal-page-layout";
import { LegalSection } from "@/components/features/legal/legal-section";
import { getBusinessContact } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Mesafeli Satış Sözleşmesi",
  alternates: { canonical: "/mesafeli-satis-sozlesmesi" },
};

export default async function MesafeliSatisSozlesmesiPage() {
  const contact = await getBusinessContact();

  return (
    <LegalPageLayout title="Mesafeli Satış Sözleşmesi">
      <LegalSection title="1. Taraflar">
        <p>
          <span className="font-medium">Satıcı:</span> {contact.name}
          <br />
          Adres: {contact.address}
          <br />
          E-posta: {contact.email}
        </p>
        <p>
          <span className="font-medium">Alıcı:</span> Site üzerinden ürün
          seçip online ödeme ile sipariş veren kişi/kurum.
        </p>
      </LegalSection>

      <LegalSection title="2. Sözleşmenin Konusu">
        <p>
          İşbu sözleşmenin konusu, Alıcı&apos;nın Satıcı&apos;ya ait
          internet sitesi üzerinden elektronik ortamda seçtiği ürün(ler)e
          ilişkin sipariş sürecinin ve tarafların hak ve
          yükümlülüklerinin belirlenmesidir.
        </p>
      </LegalSection>

      <LegalSection title="3. Sipariş Süreci">
        <p>
          Alıcı, Site üzerinden ürünleri sepete ekler ve Kartla Öde butonu
          ile, ödeme kuruluşu PayTR&apos;nin güvenli ödeme sayfası üzerinden
          kredi/banka kartıyla ödeme yapar. Kart bilgileri Satıcı&apos;ya
          iletilmez ve Site&apos;de saklanmaz. Ödemenin başarıyla
          tamamlanmasıyla sipariş oluşur ve Alıcı&apos;ya e-posta ile
          bildirilir.
        </p>
      </LegalSection>

      <LegalSection title="4. Fiyatlandırma">
        <p>
          Site üzerinde ürünler için gösterilen fiyatlara KDV dahildir.
          Kargo ücreti (varsa) ödeme sayfasında ayrıca gösterilir. Siparişte
          geçerli olan fiyat, ödemenin yapıldığı andaki fiyattır.
        </p>
      </LegalSection>

      <LegalSection title="5. Teslimat">
        <p>
          Sipariş, Site&apos;deki &quot;İade ve Kargo Koşulları&quot;
          sayfasında belirtilen süre ve koşullarda kargoya verilir; kargo
          bilgileri Alıcı&apos;ya e-posta ile bildirilir.
        </p>
      </LegalSection>

      <LegalSection title="6. Cayma Hakkı">
        <p>
          6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli
          Sözleşmeler Yönetmeliği kapsamında, tüketici sıfatıyla hareket
          eden Alıcılar, teslim tarihinden itibaren 14 (on dört) gün
          içinde herhangi bir gerekçe göstermeksizin sözleşmeden cayma
          hakkına sahiptir. Ticari/mesleki amaçla (B2B) yapılan alımlarda
          taraflar arasında ayrıca mutabık kalınmadıkça cayma hakkı
          hükümleri uygulanmayabilir. Niteliği itibarıyla iade edilemeyecek
          ürünler (özel üretim/kesim ürünler vb.) cayma hakkı kapsamı
          dışındadır.
        </p>
      </LegalSection>

      <LegalSection title="7. Mücbir Sebepler">
        <p>
          Doğal afet, isyan, savaş, grev, iletişim/altyapı sorunları gibi
          tarafların kontrolü dışında gelişen ve öngörülemeyen durumlarda,
          etkilenen taraf yükümlülüklerini zamanında yerine getiremediği
          için sorumlu tutulamaz.
        </p>
      </LegalSection>

      <LegalSection title="8. Uyuşmazlıkların Çözümü">
        <p>
          İşbu sözleşmeden doğan uyuşmazlıklarda, Ticaret Bakanlığı
          tarafından ilan edilen parasal sınırlar dahilinde Tüketici
          Hakem Heyetleri, bu sınırları aşan uyuşmazlıklarda ise Tüketici
          Mahkemeleri yetkilidir.
        </p>
      </LegalSection>

      <LegalSection title="9. Yürürlük">
        <p>
          Alıcı&apos;nın ödeme adımını tamamlaması, işbu sözleşmenin
          şartlarını okuduğu ve kabul ettiği anlamına gelir.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
