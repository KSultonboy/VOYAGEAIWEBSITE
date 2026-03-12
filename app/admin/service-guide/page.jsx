import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

const COMMON_FIELDS = [
  ["Display name", "Traveler ko'radigan asosiy nom. Qisqa va aniq yozing.", "Yandex Taxi Khiva"],
  ["Operator or brand", "Servisni boshqarayotgan kompaniya yoki hamkor nomi.", "Yandex Go Uzbekistan"],
  ["Subtype", "Servisning aniq turi. Kategoriyaga mos variant tanlang.", "taxi / boutique hotel / cafe / attraction"],
  ["Sort order", "Kichik son tepada chiqadi. Muhim servislar uchun 0, 1, 2 ishlating.", "0"],
  ["Icon URL", "Logo yoki kichik ikon rasmi linki.", "https://cdn.example.com/yandex-taxi.png"],
  ["Map URL", "Google Maps yoki map deep-link. Joyni topish uchun.", "https://maps.google.com/?q=41.378,60.363"],
  ["App deep link", "Servisning app/open linki. Bo'lmasa bo'sh qoldirsa ham bo'ladi.", "yandexgo://open"],
  ["Booking URL", "Buyurtma yoki bron qilish sahifasi.", "https://go.yandex/khiva"],
  ["Phone", "Mijoz bog'lana oladigan telefon.", "+998 90 123 45 67"],
  ["Short description", "1-2 gap bilan servis nimaga foydali ekanini yozing.", "Fast city rides with airport pickup in Khiva."],
  ["Address", "Asosiy manzil yoki xizmat markazi.", "Khiva, Uzbekistan"],
  ["Neighborhood / area", "Joylashuvni oson tushuntiradigan hudud.", "Ichan Kala / airport road / city center"],
  ["Opening hours note", "24/7 yoki ish vaqti.", "Daily 09:00-22:00"],
  ["Booking method", "Qanday ishlaydi: instant, request, call, walk-in, third-party.", "instant"],
  ["Price from", "Eng past boshlang'ich narx.", "25"],
  ["Price note", "Narx nimaga tegishli ekanini yozing.", "Per ride / per night / average bill / entry fee"],
  ["Gallery URLs", "Har qatorda bitta rasm linki. App kartalarida ishlatiladi.", "https://cdn.example.com/photo-1.jpg"],
  ["Languages supported", "Vergul bilan: qaysi tillarda xizmat bor.", "Uzbek, Russian, English"],
  ["Traveler highlights", "Vergul bilan: 3-5 ta kuchli afzallik.", "Central location, fast booking, family-friendly"],
  ["Accessibility", "Vergul bilan: accessibility imkoniyatlari.", "Wheelchair access, elevator, step-free entrance"],
  ["Policies / important notes", "Bekor qilish, oldindan bron, ID kerakligi kabi muhim eslatmalar.", "Free cancellation up to 24h before"],
];

const CATEGORY_GUIDES = [
  {
    title: "Transportation",
    intro: "Taxi, transfer, bus, private driver va shunga o'xshash servislar uchun.",
    fields: [
      ["Transport modes", "Vergul bilan xizmat turlari.", "Taxi, airport transfer, city rides"],
      ["Service area", "Qayerlarda ishlashini yozing.", "Khiva old city, Urgench airport, Khorezm region"],
      ["Pickup / drop zones", "Mashhur pickup nuqtalari.", "Airport, train station, Ichan Kala gate"],
      ["Typical wait (minutes)", "O'rtacha kutish vaqti.", "7"],
      ["Vehicle features", "Avtomobil qulayliklari.", "Cashless, child seat, large luggage"],
      ["Baggage / pickup note", "Katta bagaj, tungi pickup, surcharge kabi izohlar.", "Airport pickup available, extra fee after midnight"],
    ],
  },
  {
    title: "Hotels",
    intro: "Hotel, guesthouse, boutique hotel, hostel, apartment listinglari uchun.",
    fields: [
      ["Star rating", "Rasmiy yoki ichki baholash. 0-5 oralig'ida.", "4.0"],
      ["Check-in time", "Check-in boshlanish vaqti.", "14:00"],
      ["Check-out time", "Check-out yakun vaqti.", "12:00"],
      ["Property style", "Mehmonxona uslubi.", "Boutique / family / business"],
      ["Hotel amenities", "Vergul bilan asosiy qulayliklar.", "Wi-Fi, breakfast, parking, pool"],
      ["Room types", "Vergul bilan xonalar turlari.", "Standard, twin, suite"],
      ["Breakfast note", "Nonushta haqidagi eslatma.", "Included buffet breakfast"],
      ["Cancellation policy", "Bronni bekor qilish qoidasi.", "Free until 24h before arrival"],
      ["Stay highlights", "Sayyohga yoqadigan 3-5 ta highlight.", "Rooftop view, spa, family rooms"],
      ["Hotel phone/email/telegram", "To'g'ridan-to'g'ri aloqa kanallari.", "+998..., hello@hotel.uz, @hotel_support"],
      ["Hotel address", "Reception yoki property manzili.", "17 Pahlavon Mahmoud, Khiva"],
      ["Hotel images", "Har qatorda bitta rasm linki.", "https://cdn.example.com/hotel-front.jpg"],
      ["Room prices", "`capacity:price` formatida, har qatorda bittadan.", "1:120\n2:180"],
    ],
  },
  {
    title: "Restaurants",
    intro: "Restaurant, cafe, tea house, rooftop va boshqa ovqatlanish joylari uchun.",
    fields: [
      ["Cuisines", "Vergul bilan oshxona turlari.", "Uzbek, Turkish, European"],
      ["Meal types", "Qaysi paytlar uchun mos.", "Breakfast, lunch, dinner"],
      ["Dietary options", "Maxsus ovqat variantlari.", "Halal, vegetarian, gluten-free"],
      ["Reservation policy", "Oldindan bron kerakmi yoki walk-in bo'ladimi.", "Recommended for dinner"],
      ["Menu URL", "Online menu linki bo'lsa kiriting.", "https://navroz.menu"],
      ["Ambience", "Atmosfera tasviri.", "Rooftop, romantic, live music"],
      ["Service options", "Qo'shimcha servislar.", "Terrace, takeaway, kids menu"],
      ["Table counts", "`capacity:count` formatida stol sonlari.", "2:6\n4:10"],
      ["Menu lines", "`name|price|imageUrl|nameUz|nameRu|nameEn` formatida.", "Plov|45000|https://...|Osh|Плов|Plov"],
    ],
  },
  {
    title: "Places",
    intro: "Attraction, museum, landmark, viewpoint, activity va shunga o'xshash joylar uchun.",
    fields: [
      ["Place type", "Joyning aniq turi.", "attraction / museum / landmark"],
      ["Visit duration", "O'rtacha qancha vaqt ketadi.", "45 min / 2 hours / half day"],
      ["Best for", "Kimlarga ayniqsa mosligini yozing.", "Families, history lovers, solo travelers"],
      ["Guide languages", "Guide yoki staff tillari.", "English, Russian"],
      ["Booking required", "Oldindan bron kerak bo'lsa Yes.", "Yes / No"],
      ["Free entry", "Bepul kirish bo'lsa Yes.", "Yes / No"],
      ["Ticketing note", "Bilet, combo pass yoki guided-only izohi.", "Entry fee applies, combo ticket available"],
      ["Visit highlights", "Joyning asosiy ko'rishga arziydigan tomonlari.", "Sunset view, exhibitions, photo spots"],
    ],
  },
];

function GuideTable({ rows }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={cellHeadStyle}>Field</th>
            <th style={cellHeadStyle}>What to write</th>
            <th style={cellHeadStyle}>Example</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([field, what, example]) => (
            <tr key={field}>
              <td style={cellStyle}><strong>{field}</strong></td>
              <td style={cellStyle}>{what}</td>
              <td style={cellStyle}><code>{example}</code></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const cellHeadStyle = {
  textAlign: "left",
  padding: "0.9rem 1rem",
  borderBottom: "1px solid var(--line)",
  fontSize: "0.9rem",
};

const cellStyle = {
  padding: "0.95rem 1rem",
  borderBottom: "1px solid var(--line)",
  verticalAlign: "top",
  fontSize: "0.96rem",
  lineHeight: 1.55,
};

export default async function AdminServiceGuidePage() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin");
  }

  return (
    <div className="admin-page">
      <div className="admin-shell" style={{ maxWidth: 1200 }}>
        <section className="card">
          <div className="section-title-row">
            <div>
              <h1 style={{ marginBottom: "0.5rem" }}>Service Form Guide</h1>
              <p className="muted">
                Bu fayl admin ichidagi `Transportation`, `Hotels`, `Restaurants`, `Places`
                formalarini to&apos;ldirish uchun step-by-step yo&apos;riqnoma.
              </p>
            </div>
            <Link href="/admin" className="ghost-btn">
              Back to admin
            </Link>
          </div>
          <div className="admin-chip-row" style={{ marginTop: "1rem" }}>
            <span className="pill">1. Common fields</span>
            <span className="pill">2. Category fields</span>
            <span className="pill">3. Localized copy</span>
            <span className="pill">4. Save to library</span>
          </div>
        </section>

        <section className="card">
          <h2>1. Common fields</h2>
          <p className="muted" style={{ marginBottom: "1rem" }}>
            Avval umumiy ma&apos;lumotlarni to&apos;ldiring. Bular barcha servis turlarida ishlatiladi.
          </p>
          <GuideTable rows={COMMON_FIELDS} />
        </section>

        {CATEGORY_GUIDES.map((section, index) => (
          <section className="card" key={section.title}>
            <h2>{index + 2}. {section.title}</h2>
            <p className="muted" style={{ marginBottom: "1rem" }}>{section.intro}</p>
            <GuideTable rows={section.fields} />
          </section>
        ))}

        <section className="card">
          <h2>Final checklist</h2>
          <div className="list">
            <div className="item">
              <div className="item-main">
                <strong>Localized copy</strong>
                <span>Name, description, address va price note uchun UZ/RU/EN to&apos;ldiring.</span>
              </div>
            </div>
            <div className="item">
              <div className="item-main">
                <strong>Images</strong>
                <span>Kamida 1 ta sifatli rasm linkini kiriting. Hotel bo&apos;lsa `Hotel images` ham to&apos;ldiring.</span>
              </div>
            </div>
            <div className="item">
              <div className="item-main">
                <strong>Booking and contact</strong>
                <span>Traveler booking qila olishi yoki bog&apos;lana olishi kerak: `Booking URL` yoki `Phone` bo&apos;lsin.</span>
              </div>
            </div>
            <div className="item">
              <div className="item-main">
                <strong>Save flow</strong>
                <span>Save qilgandan keyin item `Services library`da ko&apos;rinadi. Keyin `Edit` orqali qayta tahrirlash mumkin.</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
