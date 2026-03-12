import fs from "node:fs";
import path from "node:path";

function readLocalEnv() {
  const candidates = [".env.local", ".env"];
  const output = {};

  for (const candidate of candidates) {
    const filePath = path.resolve(process.cwd(), candidate);
    if (!fs.existsSync(filePath)) {
      continue;
    }

    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
        continue;
      }
      const index = trimmed.indexOf("=");
      const key = trimmed.slice(0, index).trim();
      const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
      if (key && !(key in output)) {
        output[key] = value;
      }
    }
  }

  return output;
}

const fileEnv = readLocalEnv();
const BASE_URL = String(
  process.env.WEBSITE_BASE_URL || fileEnv.WEBSITE_BASE_URL || "http://localhost:4173"
).replace(/\/$/, "");
const ADMIN_USERNAME = String(process.env.ADMIN_USERNAME || fileEnv.ADMIN_USERNAME || "").trim();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || fileEnv.ADMIN_PASSWORD || "").trim();

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function readSetCookie(response) {
  if (typeof response.headers.getSetCookie === "function") {
    return response.headers.getSetCookie();
  }
  const single = response.headers.get("set-cookie");
  return single ? [single] : [];
}

function mergeCookies(existing, setCookieHeaders) {
  const jar = new Map();

  for (const chunk of String(existing || "").split(";")) {
    const trimmed = chunk.trim();
    if (!trimmed || !trimmed.includes("=")) {
      continue;
    }
    const [name, value] = trimmed.split("=");
    jar.set(name, value);
  }

  for (const header of setCookieHeaders) {
    const first = String(header || "").split(";")[0];
    if (!first || !first.includes("=")) {
      continue;
    }
    const [name, value] = first.split("=");
    jar.set(name, value);
  }

  return [...jar.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
}

async function request(pathname, options = {}, cookie = "") {
  const response = await fetch(`${BASE_URL}${pathname}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(cookie ? { cookie } : {}),
    },
  });

  const raw = await response.text();
  let payload = {};

  try {
    payload = raw ? JSON.parse(raw) : {};
  } catch {
    payload = { raw };
  }

  return {
    response,
    payload,
    cookies: readSetCookie(response),
  };
}

async function createOrFindCountry(cookie, name) {
  const created = await request(
    "/api/admin/countries",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name }),
    },
    cookie
  );

  if (created.response.ok) {
    return created.payload.item;
  }

  if (created.response.status !== 409) {
    throw new Error(`Country create failed: ${created.payload?.message || created.response.status}`);
  }

  const list = await request("/api/admin/countries", { method: "GET" }, cookie);
  return list.payload.items.find((item) => item.name.toLowerCase() === name.toLowerCase());
}

async function createOrFindRegion(cookie, countryId, name) {
  const created = await request(
    "/api/admin/regions",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ countryId, name }),
    },
    cookie
  );

  if (created.response.ok) {
    return created.payload.item;
  }

  if (created.response.status !== 409) {
    throw new Error(`Region create failed: ${created.payload?.message || created.response.status}`);
  }

  const list = await request(`/api/admin/regions?countryId=${encodeURIComponent(countryId)}`, { method: "GET" }, cookie);
  return list.payload.items.find((item) => item.name.toLowerCase() === name.toLowerCase());
}

async function createRecord(cookie, pathname, body, label) {
  const response = await request(
    pathname,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    },
    cookie
  );

  if (!response.response.ok) {
    throw new Error(`${label} create failed: ${response.payload?.message || response.response.status}`);
  }

  return response.payload.item;
}

async function run() {
  assert(ADMIN_USERNAME && ADMIN_PASSWORD, "ADMIN_USERNAME and ADMIN_PASSWORD must be set.");

  let cookie = "";
  const login = await request("/api/admin/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      username: ADMIN_USERNAME,
      password: ADMIN_PASSWORD,
    }),
  });

  assert(login.response.ok, `Admin login failed: ${login.payload?.message || login.response.status}`);
  cookie = mergeCookies(cookie, login.cookies);

  const country = await createOrFindCountry(cookie, "Uzbekistan");
  assert(country?.id, "Country id is missing.");

  const region = await createOrFindRegion(cookie, country.id, "Xorazm");
  assert(region?.id, "Region id is missing.");

  const timestamp = Date.now();
  const user = await createRecord(
    cookie,
    "/api/admin/users",
    {
      fullName: "Khorezm Content Tester",
      email: `khorezm-content-${timestamp}@voyageai.test`,
      role: "user",
      status: "active",
      tokensUsed: 0,
    },
    "User"
  );

  const placeA = await createRecord(
    cookie,
    "/api/admin/places",
    {
      name: `Ichan Kala ${timestamp}`,
      city: "Khiva",
      country: "Uzbekistan",
      category: "historical",
      costTier: "mid",
      latitude: 41.3783,
      longitude: 60.3639,
    },
    "Place"
  );

  const placeB = await createRecord(
    cookie,
    "/api/admin/places",
    {
      name: `Tosh Hovli ${timestamp}`,
      city: "Khiva",
      country: "Uzbekistan",
      category: "landmark",
      costTier: "mid",
      latitude: 41.3774,
      longitude: 60.3609,
    },
    "Place"
  );

  const services = [
    {
      category: "transportation",
      name: `Khiva City Taxi ${timestamp}`,
      sortOrder: 10,
      appUrl: "https://taxi.example.com/open",
      webUrl: "https://maps.example.com/taxi",
      iconUrl: "https://cdn.example.com/icons/taxi.png",
      info: {
        description: "City taxi for Khiva routes.",
        address: "Khiva, Uzbekistan",
        phone: "+998901112233",
        priceFrom: 15000,
        priceNote: "Base fare",
        localized: {
          name: { en: `Khiva City Taxi ${timestamp}`, uz: `Khiva City Taxi ${timestamp}`, ru: `Khiva City Taxi ${timestamp}` },
          description: {
            en: "City taxi for Khiva routes.",
            uz: "Xiva ichidagi taxi xizmati.",
            ru: "Такси по Хиве.",
          },
          address: { en: "Khiva, Uzbekistan", uz: "Xiva, O'zbekiston", ru: "Хива, Узбекистан" },
          priceNote: { en: "Base fare", uz: "Boshlang'ich narx", ru: "Базовая цена" },
        },
        details: {
          subtype: "taxi",
          providerName: "Khiva City Taxi",
          transportModes: ["taxi"],
          serviceArea: "Khiva center",
          pickupZones: ["Ichan Kala", "Rail station"],
          waitTimeMinutes: 10,
          vehicleFeatures: ["AC"],
        },
      },
    },
    {
      category: "hotels",
      name: `Farovon Hotel ${timestamp}`,
      sortOrder: 20,
      appUrl: "https://hotel.example.com/book",
      webUrl: "https://hotel.example.com",
      iconUrl: "https://cdn.example.com/icons/hotel.png",
      info: {
        description: "Hotel near Khiva attractions.",
        address: "Khiva, Uzbekistan",
        phone: "+998907778899",
        priceFrom: 65,
        priceNote: "Nightly from",
        localized: {
          name: { en: `Farovon Hotel ${timestamp}`, uz: `Farovon Hotel ${timestamp}`, ru: `Farovon Hotel ${timestamp}` },
          description: {
            en: "Hotel near Khiva attractions.",
            uz: "Xivadagi diqqatga sazovor joylarga yaqin hotel.",
            ru: "Отель рядом с достопримечательностями Хивы.",
          },
          address: { en: "Khiva, Uzbekistan", uz: "Xiva, O'zbekiston", ru: "Хива, Узбекистан" },
          priceNote: { en: "Nightly from", uz: "Tuniga", ru: "За ночь от" },
        },
        details: {
          starRating: 4,
          checkInTime: "14:00",
          checkOutTime: "12:00",
          amenities: ["Wi-Fi", "Breakfast"],
          roomTypes: ["Standard", "Deluxe"],
          breakfastNote: "Included",
          propertyStyle: "city hotel",
        },
      },
      hotelContact: {
        phone: "+998907778899",
        email: "stay@example.com",
        telegram: "@farovonhotel",
        address: "Khiva, Uzbekistan",
      },
      hotelRoomPrices: [
        { capacity: 1, price: 65 },
        { capacity: 2, price: 90 },
      ],
    },
    {
      category: "restaurants",
      name: `Navroz Restaurant ${timestamp}`,
      sortOrder: 30,
      appUrl: "https://restaurant.example.com",
      webUrl: "https://maps.example.com/restaurant",
      iconUrl: "https://cdn.example.com/icons/restaurant.png",
      info: {
        description: "Traditional Uzbek dining in Khiva.",
        address: "Khiva, Uzbekistan",
        phone: "+998909991122",
        priceFrom: 10,
        priceNote: "Average check",
        localized: {
          name: { en: `Navroz Restaurant ${timestamp}`, uz: `Navroz Restaurant ${timestamp}`, ru: `Navroz Restaurant ${timestamp}` },
          description: {
            en: "Traditional Uzbek dining in Khiva.",
            uz: "Xivadagi an'anaviy o'zbek taomlari.",
            ru: "Традиционная узбекская кухня в Хиве.",
          },
          address: { en: "Khiva, Uzbekistan", uz: "Xiva, O'zbekiston", ru: "Хива, Узбекистан" },
          priceNote: { en: "Average check", uz: "O'rtacha чек", ru: "Средний чек" },
        },
        details: {
          cuisines: ["Uzbek"],
          mealTypes: ["Lunch", "Dinner"],
          dietaryOptions: ["Vegetarian"],
          ambience: ["Family"],
          serviceOptions: ["Dine-in"],
        },
      },
    },
    {
      category: "places",
      name: `Ichan Kala Guided Walk ${timestamp}`,
      sortOrder: 40,
      appUrl: "https://tickets.example.com/ichan-kala",
      webUrl: "https://maps.example.com/ichan-kala",
      iconUrl: "https://cdn.example.com/icons/place.png",
      info: {
        description: "Guided walk through Khiva old city.",
        address: "Khiva, Uzbekistan",
        phone: "+998901234567",
        priceFrom: 8,
        priceNote: "Entry from",
        localized: {
          name: {
            en: `Ichan Kala Guided Walk ${timestamp}`,
            uz: `Ichan Kala Guided Walk ${timestamp}`,
            ru: `Ichan Kala Guided Walk ${timestamp}`,
          },
          description: {
            en: "Guided walk through Khiva old city.",
            uz: "Xiva eski shahri bo'ylab gidli sayr.",
            ru: "Экскурсия по старому городу Хивы.",
          },
          address: { en: "Khiva, Uzbekistan", uz: "Xiva, O'zbekiston", ru: "Хива, Узбекистан" },
          priceNote: { en: "Entry from", uz: "Kirish narxi", ru: "Вход от" },
        },
        details: {
          placeType: "historical landmark",
          visitDuration: "1-2 hours",
          bestFor: ["Families", "Solo"],
          guideLanguages: ["English", "Uzbek", "Russian"],
          bookingRequired: false,
          freeEntry: false,
          ticketingNote: "Tickets at entry gate",
          visitHighlights: ["City walls", "Historic gates"],
        },
      },
    },
  ];

  const createdServices = [];
  for (const item of services) {
    const created = await createRecord(cookie, "/api/admin/services", item, `${item.category} service`);
    createdServices.push(created);
  }

  const [countries, regions, places, servicesList, users] = await Promise.all([
    request("/api/admin/countries", { method: "GET" }, cookie),
    request("/api/admin/regions", { method: "GET" }, cookie),
    request("/api/admin/places", { method: "GET" }, cookie),
    request("/api/admin/services", { method: "GET" }, cookie),
    request("/api/admin/users", { method: "GET" }, cookie),
  ]);

  console.log("Admin seed completed.");
  console.log(`- country: ${country.name}`);
  console.log(`- region: ${region.name}`);
  console.log(`- places added: ${placeA.name}, ${placeB.name}`);
  console.log(`- services added: ${createdServices.length}`);
  console.log(`- user added: ${user.email}`);
  console.log(`- totals -> countries:${countries.payload.items.length}, regions:${regions.payload.items.length}, places:${places.payload.items.length}, services:${servicesList.payload.items.length}, users:${users.payload.items.length}`);
}

run().catch((error) => {
  console.error("Admin seed failed:", error.message);
  process.exit(1);
});
