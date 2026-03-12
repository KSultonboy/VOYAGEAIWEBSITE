"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

const SECTION_ITEMS = [
  { key: "overview", label: "Overview", hint: "Mobile app health and recent activity" },
  { key: "geography", label: "Geography", hint: "Countries and regions used by content" },
  { key: "places", label: "Places", hint: "Destination and nearby place library" },
  { key: "services", label: "Services", hint: "Transport, hotels, restaurants and partner data" },
  { key: "users", label: "Users", hint: "Account access, status and token usage" },
];

const SERVICE_CATEGORIES = [
  { key: "transportation", label: "Transportation" },
  { key: "hotels", label: "Hotels" },
  { key: "restaurants", label: "Restaurants" },
  { key: "places", label: "Places" },
];

const PLACE_CATEGORIES = ["historical", "restaurant", "hotel", "cafe", "museum", "general"];
const COST_TIERS = ["budget", "mid", "premium"];
const BOOKING_MODE_OPTIONS = ["instant", "request", "call", "walk-in", "third-party"];
const PLACE_TYPE_OPTIONS = ["attraction", "museum", "viewpoint", "market", "activity", "landmark"];
const SERVICE_SUBTYPE_OPTIONS = {
  transportation: ["taxi", "airport transfer", "bus", "train", "private driver", "car rental"],
  hotels: ["hotel", "boutique hotel", "guesthouse", "hostel", "resort", "apartment"],
  restaurants: ["restaurant", "cafe", "tea house", "rooftop", "street food", "family dining"],
  places: PLACE_TYPE_OPTIONS,
};
const SERVICE_FIELD_GUIDES = {
  transportation: {
    title: "Transportation essentials",
    description: "Good trip planners store how travelers can book, where the service operates, and what makes pickup smooth.",
    chips: ["Coverage area", "Booking method", "Pickup notes", "Wait time", "Vehicle features"],
  },
  hotels: {
    title: "Hotel essentials",
    description: "Travelers compare hotels by check-in rules, amenities, room pricing, contact channels and booking clarity.",
    chips: ["Check-in/out", "Amenities", "Room pricing", "Breakfast", "Cancellation"],
  },
  restaurants: {
    title: "Restaurant essentials",
    description: "Restaurant cards work best when cuisine, hours, reservations, dietary fit and menu highlights are obvious.",
    chips: ["Cuisine", "Hours", "Reservations", "Dietary options", "Menu highlights"],
  },
  places: {
    title: "Place essentials",
    description: "Attraction records should quickly answer what it is, how long it takes, ticketing, accessibility and who it suits.",
    chips: ["Place type", "Visit duration", "Entry fee", "Guide languages", "Best for"],
  },
};

function emptyCountryForm() {
  return { name: "" };
}

function emptyRegionForm(countryId = "") {
  return { countryId, name: "" };
}

function emptyPlaceForm() {
  return {
    name: "",
    city: "Khiva",
    country: "Uzbekistan",
    category: "historical",
    costTier: "mid",
    latitude: "",
    longitude: "",
  };
}

function emptyUserForm() {
  return { fullName: "", email: "", role: "user", status: "active", tokensUsed: "0" };
}

function emptyServiceForm(category = "transportation") {
  return {
    category,
    name: "",
    providerName: "",
    subtype: SERVICE_SUBTYPE_OPTIONS[category]?.[0] || "",
    iconUrl: "",
    appUrl: "",
    bookingUrl: "",
    webUrl: "",
    sortOrder: "0",
    description: "",
    address: "",
    neighborhood: "",
    phone: "",
    priceFrom: "",
    priceNote: "",
    bookingMode: BOOKING_MODE_OPTIONS[0],
    hoursNote: "",
    languagesText: "",
    highlightsText: "",
    accessibilityText: "",
    policiesText: "",
    nameUz: "",
    nameRu: "",
    nameEn: "",
    descriptionUz: "",
    descriptionRu: "",
    descriptionEn: "",
    addressUz: "",
    addressRu: "",
    addressEn: "",
    priceNoteUz: "",
    priceNoteRu: "",
    priceNoteEn: "",
    infoImagesText: "",
    socialInstagram: "",
    socialTelegram: "",
    socialFacebook: "",
    socialTiktok: "",
    socialYoutube: "",
    transportModesText: "",
    serviceArea: "",
    pickupZonesText: "",
    waitTimeMinutes: "",
    vehicleFeaturesText: "",
    baggagePolicy: "",
    starRating: "",
    checkInTime: "",
    checkOutTime: "",
    amenitiesText: "",
    roomTypesText: "",
    breakfastNote: "",
    cancellationPolicy: "",
    propertyStyle: "",
    stayHighlightsText: "",
    hotelPhone: "",
    hotelEmail: "",
    hotelTelegram: "",
    hotelAddress: "",
    hotelImagesText: "",
    hotelRoomPricesText: "",
    cuisinesText: "",
    mealTypesText: "",
    dietaryOptionsText: "",
    reservationPolicy: "",
    menuUrl: "",
    ambienceText: "",
    serviceOptionsText: "",
    restaurantTablesText: "",
    restaurantMenuText: "",
    placeType: PLACE_TYPE_OPTIONS[0],
    visitDuration: "",
    bestForText: "",
    guideLanguagesText: "",
    ticketingNote: "",
    bookingRequired: "no",
    freeEntry: "no",
    visitHighlightsText: "",
  };
}

function formatDate(value) {
  if (!value) return "-";
  try {
    return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  } catch {
    return String(value);
  }
}

function formatDuration(totalSeconds) {
  const seconds = Number(totalSeconds) || 0;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function linesToList(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function tokensToList(value) {
  return String(value || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parsePairLines(value, secondKey) {
  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [left, right] = line.split(":").map((part) => part.trim());
      return {
        capacity: Number(left),
        [secondKey]: Number(right),
      };
    })
    .filter((item) => Number.isFinite(item.capacity) && Number.isFinite(item[secondKey]));
}

function parseMenuLines(value) {
  return String(value || "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name = "", price = "", imageUrl = "", nameUz = "", nameRu = "", nameEn = ""] = line
        .split("|")
        .map((part) => part.trim());
      return {
        name,
        nameI18n: { uz: nameUz, ru: nameRu, en: nameEn },
        price: Number(price),
        imageUrl,
      };
    })
    .filter((item) => item.name || item.nameI18n.uz || item.nameI18n.ru || item.nameI18n.en)
    .map((item) => ({
      ...item,
      price: Number.isFinite(item.price) ? item.price : null,
    }));
}

function listToTokenText(value) {
  return Array.isArray(value) ? value.map((item) => String(item || "").trim()).filter(Boolean).join(", ") : "";
}

function serviceItemToForm(item) {
  const category = item?.category || "transportation";
  const details = item?.info?.details || {};
  const localized = item?.info?.localized || {};
  const social = item?.info?.social || {};
  const hotelContact = item?.hotelContact || {};
  const restaurantTables = Array.isArray(item?.info?.restaurantTables) ? item.info.restaurantTables : [];
  const restaurantMenu = Array.isArray(item?.info?.restaurantMenu) ? item.info.restaurantMenu : [];
  const hotelRoomPrices = Array.isArray(item?.hotelRoomPrices) ? item.hotelRoomPrices : [];

  return {
    ...emptyServiceForm(category),
    category,
    name: String(item?.name || ""),
    providerName: String(details.providerName || ""),
    subtype: String(details.subtype || SERVICE_SUBTYPE_OPTIONS[category]?.[0] || ""),
    iconUrl: String(item?.iconUrl || ""),
    appUrl: String(item?.appUrl || ""),
    bookingUrl: String(details.bookingUrl || item?.info?.websiteUrl || ""),
    webUrl: String(item?.webUrl || item?.info?.mapUrl || ""),
    sortOrder: String(item?.sortOrder ?? 0),
    description: String(item?.info?.description || ""),
    address: String(item?.info?.address || ""),
    neighborhood: String(details.neighborhood || ""),
    phone: String(item?.info?.phone || hotelContact.phone || ""),
    priceFrom:
      item?.info?.priceFrom === null || item?.info?.priceFrom === undefined
        ? ""
        : String(item.info.priceFrom),
    priceNote: String(item?.info?.priceNote || ""),
    bookingMode: String(details.bookingMode || BOOKING_MODE_OPTIONS[0]),
    hoursNote: String(details.hoursNote || ""),
    languagesText: listToTokenText(details.languages),
    highlightsText: listToTokenText(details.highlights),
    accessibilityText: listToTokenText(details.accessibility),
    policiesText: listToTokenText(details.policies),
    nameUz: String(localized?.name?.uz || ""),
    nameRu: String(localized?.name?.ru || ""),
    nameEn: String(localized?.name?.en || ""),
    descriptionUz: String(localized?.description?.uz || ""),
    descriptionRu: String(localized?.description?.ru || ""),
    descriptionEn: String(localized?.description?.en || ""),
    addressUz: String(localized?.address?.uz || ""),
    addressRu: String(localized?.address?.ru || ""),
    addressEn: String(localized?.address?.en || ""),
    priceNoteUz: String(localized?.priceNote?.uz || ""),
    priceNoteRu: String(localized?.priceNote?.ru || ""),
    priceNoteEn: String(localized?.priceNote?.en || ""),
    infoImagesText: Array.isArray(item?.images) ? item.images.join("\n") : "",
    socialInstagram: String(social.instagram || ""),
    socialTelegram: String(social.telegram || ""),
    socialFacebook: String(social.facebook || ""),
    socialTiktok: String(social.tiktok || ""),
    socialYoutube: String(social.youtube || ""),
    transportModesText: listToTokenText(details.transportModes),
    serviceArea: String(details.serviceArea || ""),
    pickupZonesText: listToTokenText(details.pickupZones),
    waitTimeMinutes:
      details.waitTimeMinutes === null || details.waitTimeMinutes === undefined
        ? ""
        : String(details.waitTimeMinutes),
    vehicleFeaturesText: listToTokenText(details.vehicleFeatures),
    baggagePolicy: String(details.baggagePolicy || ""),
    starRating:
      details.starRating === null || details.starRating === undefined ? "" : String(details.starRating),
    checkInTime: String(details.checkInTime || ""),
    checkOutTime: String(details.checkOutTime || ""),
    amenitiesText: listToTokenText(details.amenities),
    roomTypesText: listToTokenText(details.roomTypes),
    breakfastNote: String(details.breakfastNote || ""),
    cancellationPolicy: String(details.cancellationPolicy || ""),
    propertyStyle: String(details.propertyStyle || ""),
    stayHighlightsText: listToTokenText(details.stayHighlights),
    hotelPhone: String(hotelContact.phone || ""),
    hotelEmail: String(hotelContact.email || ""),
    hotelTelegram: String(hotelContact.telegram || ""),
    hotelAddress: String(hotelContact.address || ""),
    hotelImagesText: Array.isArray(item?.hotelImages) ? item.hotelImages.join("\n") : "",
    hotelRoomPricesText: hotelRoomPrices.map((row) => `${row.capacity}:${row.price}`).join("\n"),
    cuisinesText: listToTokenText(details.cuisines),
    mealTypesText: listToTokenText(details.mealTypes),
    dietaryOptionsText: listToTokenText(details.dietaryOptions),
    reservationPolicy: String(details.reservationPolicy || ""),
    menuUrl: String(details.menuUrl || ""),
    ambienceText: listToTokenText(details.ambience),
    serviceOptionsText: listToTokenText(details.serviceOptions),
    restaurantTablesText: restaurantTables.map((row) => `${row.capacity}:${row.count}`).join("\n"),
    restaurantMenuText: restaurantMenu
      .map((row) =>
        [
          row.name || "",
          row.price ?? "",
          row.imageUrl || "",
          row.nameI18n?.uz || "",
          row.nameI18n?.ru || "",
          row.nameI18n?.en || "",
        ].join("|")
      )
      .join("\n"),
    placeType: String(details.placeType || PLACE_TYPE_OPTIONS[0]),
    visitDuration: String(details.visitDuration || ""),
    bestForText: listToTokenText(details.bestFor),
    guideLanguagesText: listToTokenText(details.guideLanguages),
    ticketingNote: String(details.ticketingNote || ""),
    bookingRequired: details.bookingRequired ? "yes" : "no",
    freeEntry: details.freeEntry ? "yes" : "no",
    visitHighlightsText: listToTokenText(details.visitHighlights),
  };
}

function syncDraftMap(items, previousDrafts, buildDraft) {
  const next = {};
  for (const item of items) {
    next[item.id] = previousDrafts[item.id] || buildDraft(item);
  }
  return next;
}

function StatusPill({ children, tone = "active" }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

function EmptyState({ children }) {
  return <div className="empty">{children}</div>;
}

export default function AdminPanelClient() {
  const [themeMode, setThemeMode] = useState("light");
  const [checkingSession, setCheckingSession] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [busyKey, setBusyKey] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");
  const [activeServiceCategory, setActiveServiceCategory] = useState("transportation");
  const [banner, setBanner] = useState(null);
  const [loginError, setLoginError] = useState("");

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [stats, setStats] = useState(null);
  const [monitoring, setMonitoring] = useState(null);
  const [countries, setCountries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [places, setPlaces] = useState([]);
  const [services, setServices] = useState([]);
  const [users, setUsers] = useState([]);

  const [countryForm, setCountryForm] = useState(emptyCountryForm());
  const [regionForm, setRegionForm] = useState(emptyRegionForm());
  const [placeForm, setPlaceForm] = useState(emptyPlaceForm());
  const [serviceForm, setServiceForm] = useState(emptyServiceForm("transportation"));
  const [editingServiceId, setEditingServiceId] = useState("");
  const [userForm, setUserForm] = useState(emptyUserForm());
  const [userDrafts, setUserDrafts] = useState({});
  const [placeQuery, setPlaceQuery] = useState("");
  const [serviceQuery, setServiceQuery] = useState("");
  const [userQuery, setUserQuery] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem("voyageai.admin.theme");
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = saved === "dark" || saved === "light" ? saved : systemDark ? "dark" : "light";
    setThemeMode(next);
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  useEffect(() => {
    if (!banner) return undefined;
    const timer = window.setTimeout(() => setBanner(null), 4200);
    return () => window.clearTimeout(timer);
  }, [banner]);

  useEffect(() => {
    setEditingServiceId("");
    setServiceForm(emptyServiceForm(activeServiceCategory));
  }, [activeServiceCategory]);

  useEffect(() => {
    if (!countries.length) {
      setRegionForm(emptyRegionForm());
      return;
    }
    setRegionForm((prev) => {
      if (prev.countryId && countries.some((item) => item.id === prev.countryId)) return prev;
      return { ...prev, countryId: countries[0].id };
    });
  }, [countries]);

  useEffect(() => {
    setUserDrafts((previous) =>
      syncDraftMap(users, previous, (item) => ({
        role: item.role,
        status: item.status,
        tokensUsed: String(item.tokensUsed ?? 0),
      }))
    );
  }, [users]);

  useEffect(() => {
    async function bootstrap() {
      try {
        await request("/api/admin/auth/me");
        setIsLoggedIn(true);
        await refreshAll();
      } catch {
        setIsLoggedIn(false);
      } finally {
        setCheckingSession(false);
      }
    }
    bootstrap();
  }, []);

  const filteredPlaces = useMemo(() => {
    const query = placeQuery.trim().toLowerCase();
    if (!query) return places;
    return places.filter((item) => `${item.name} ${item.city} ${item.country} ${item.category}`.toLowerCase().includes(query));
  }, [placeQuery, places]);

  const filteredServices = useMemo(() => {
    const base = services.filter((item) => item.category === activeServiceCategory);
    const query = serviceQuery.trim().toLowerCase();
    if (!query) return base;
    return base.filter((item) => {
      const localized = item.info?.localized?.name || {};
      const details = item.info?.details || {};
      const searchText = [
        item.name,
        item.category,
        localized.uz,
        localized.ru,
        localized.en,
        item.info?.address,
        details.subtype,
        details.providerName,
        ...(Array.isArray(details.cuisines) ? details.cuisines : []),
        ...(Array.isArray(details.amenities) ? details.amenities : []),
      ].join(" ").toLowerCase();
      return searchText.includes(query);
    });
  }, [activeServiceCategory, serviceQuery, services]);

  const filteredUsers = useMemo(() => {
    const query = userQuery.trim().toLowerCase();
    if (!query) return users;
    return users.filter((item) => `${item.fullName} ${item.email} ${item.id} ${item.role} ${item.status}`.toLowerCase().includes(query));
  }, [userQuery, users]);

  const placeSummary = useMemo(() => {
    const categoryCounts = PLACE_CATEGORIES.map((category) => ({
      label: category,
      count: places.filter((item) => item.category === category).length,
    }));
    const costTierCounts = COST_TIERS.map((tier) => ({
      label: tier,
      count: places.filter((item) => item.costTier === tier).length,
    }));
    const topCities = Object.entries(
      places.reduce((acc, item) => {
        const key = item.city || "Unknown";
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {})
    )
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);

    return {
      total: places.length,
      categoryCounts,
      costTierCounts,
      topCities,
    };
  }, [places]);

  const serviceSummary = useMemo(() => {
    const byCategory = SERVICE_CATEGORIES.map((category) => ({
      key: category.key,
      label: category.label,
      count: services.filter((item) => item.category === category.key).length,
    }));
    const missingLocalizedCopy = services.filter((item) => {
      const localizedName = item.info?.localized?.name || {};
      return !localizedName.uz || !localizedName.ru || !localizedName.en;
    }).length;
    const missingImages = services.filter((item) => !(item.images || []).length).length;
    const withDirectContact = services.filter((item) => item.info?.phone || item.hotelContact?.phone || item.hotelContact?.telegram).length;

    return {
      total: services.length,
      byCategory,
      missingLocalizedCopy,
      missingImages,
      withDirectContact,
    };
  }, [services]);

  const userSummary = useMemo(() => {
    const active = users.filter((item) => item.status === "active").length;
    const blocked = users.filter((item) => item.status === "blocked").length;
    const admins = users.filter((item) => item.role === "admin").length;
    const recentThreshold = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = users.filter((item) => {
      const timestamp = item.lastActive ? new Date(item.lastActive).getTime() : 0;
      return Number.isFinite(timestamp) && timestamp > recentThreshold;
    }).length;
    const tokenHeavy = [...users]
      .sort((a, b) => (Number(b.tokensUsed) || 0) - (Number(a.tokensUsed) || 0))
      .slice(0, 3);

    return {
      total: users.length,
      active,
      blocked,
      admins,
      recent,
      tokenHeavy,
    };
  }, [users]);

  const overviewNotes = useMemo(() => {
    const notes = [];
    if (!countries.length) notes.push("Add at least one country so destination content has a valid root.");
    if (!regions.length) notes.push("Regions are empty. Add regions before expanding beyond one city.");
    if (!placeSummary.topCities.length) notes.push("Places are still empty. Seed Khiva highlights before launch QA.");
    if (serviceSummary.byCategory.some((item) => item.count === 0)) notes.push("One or more service categories are empty. Fill map partners to avoid blank cards.");
    if (serviceSummary.missingLocalizedCopy > 0) notes.push(`${serviceSummary.missingLocalizedCopy} services still miss full UZ/RU/EN localized names.`);
    if (userSummary.blocked > userSummary.active && userSummary.total > 0) notes.push("Blocked accounts outnumber active users. Review onboarding or moderation rules.");
    return notes.slice(0, 4);
  }, [countries.length, regions.length, placeSummary.topCities.length, serviceSummary.byCategory, serviceSummary.missingLocalizedCopy, userSummary.active, userSummary.blocked, userSummary.total]);

  function setNotice(type, text) {
    setBanner({ type, text });
  }

  function toggleTheme() {
    const next = themeMode === "dark" ? "light" : "dark";
    setThemeMode(next);
    document.documentElement.setAttribute("data-theme", next);
    window.localStorage.setItem("voyageai.admin.theme", next);
  }

  async function request(url, options = {}) {
    const headers = {
      ...(options.body ? { "content-type": "application/json" } : {}),
      ...(options.headers || {}),
    };

    const response = await fetch(url, {
      credentials: "include",
      ...options,
      headers,
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload?.ok === false) {
      if (response.status === 401) setIsLoggedIn(false);
      throw new Error(payload?.message || "Request failed");
    }
    return payload;
  }

  async function refreshAll() {
    setLoadingData(true);
    try {
      const [dashboardRes, countriesRes, regionsRes, placesRes, servicesRes, usersRes] = await Promise.all([
        request("/api/admin/dashboard"),
        request("/api/admin/countries"),
        request("/api/admin/regions"),
        request("/api/admin/places"),
        request("/api/admin/services"),
        request("/api/admin/users"),
      ]);

      setStats(dashboardRes.stats || null);
      setMonitoring(dashboardRes.monitoring || null);
      setCountries(Array.isArray(countriesRes.items) ? countriesRes.items : []);
      setRegions(Array.isArray(regionsRes.items) ? regionsRes.items : []);
      setPlaces(Array.isArray(placesRes.items) ? placesRes.items : []);
      setServices(Array.isArray(servicesRes.items) ? servicesRes.items : []);
      setUsers(Array.isArray(usersRes.items) ? usersRes.items : []);
    } finally {
      setLoadingData(false);
    }
  }

  async function runAction(key, task, successText, options = {}) {
    setBusyKey(key);
    try {
      await task();
      if (successText) setNotice("success", successText);
      if (options.refresh !== false) await refreshAll();
    } catch (error) {
      setNotice("error", error.message || "Something went wrong");
    } finally {
      setBusyKey("");
    }
  }

  async function onLoginSubmit(event) {
    event.preventDefault();
    setLoginError("");
    setBusyKey("login");
    try {
      await request("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify(loginForm),
      });
      setIsLoggedIn(true);
      setLoginForm({ username: "", password: "" });
      await refreshAll();
    } catch (error) {
      setLoginError(error.message || "Could not sign in");
    } finally {
      setBusyKey("");
    }
  }

  async function onLogout() {
    await runAction(
      "logout",
      async () => {
        await request("/api/admin/auth/logout", { method: "POST" });
        setIsLoggedIn(false);
      },
      "Session closed.",
      { refresh: false }
    );
  }

  function buildServicePayload() {
    const priceFromNumber = Number(serviceForm.priceFrom);
    const waitTimeMinutes = Number(serviceForm.waitTimeMinutes);
    const starRating = Number(serviceForm.starRating);
    return {
      category: activeServiceCategory,
      name: serviceForm.name,
      iconUrl: serviceForm.iconUrl,
      appUrl: serviceForm.appUrl,
      webUrl: serviceForm.webUrl,
      sortOrder: Number(serviceForm.sortOrder) || 0,
      info: {
        description: serviceForm.description,
        address: serviceForm.address,
        phone: serviceForm.phone,
        priceFrom: Number.isFinite(priceFromNumber) ? priceFromNumber : null,
        priceNote: serviceForm.priceNote,
        websiteUrl: serviceForm.bookingUrl || serviceForm.appUrl || serviceForm.webUrl,
        mapUrl: serviceForm.webUrl,
        localized: {
          name: { uz: serviceForm.nameUz, ru: serviceForm.nameRu, en: serviceForm.nameEn },
          description: {
            uz: serviceForm.descriptionUz,
            ru: serviceForm.descriptionRu,
            en: serviceForm.descriptionEn,
          },
          address: { uz: serviceForm.addressUz, ru: serviceForm.addressRu, en: serviceForm.addressEn },
          priceNote: {
            uz: serviceForm.priceNoteUz,
            ru: serviceForm.priceNoteRu,
            en: serviceForm.priceNoteEn,
          },
        },
        social: {
          instagram: serviceForm.socialInstagram,
          telegram: serviceForm.socialTelegram,
          facebook: serviceForm.socialFacebook,
          tiktok: serviceForm.socialTiktok,
          youtube: serviceForm.socialYoutube,
        },
        details: {
          providerName: serviceForm.providerName,
          subtype: serviceForm.subtype,
          bookingUrl: serviceForm.bookingUrl,
          bookingMode: serviceForm.bookingMode,
          hoursNote: serviceForm.hoursNote,
          neighborhood: serviceForm.neighborhood,
          languages: tokensToList(serviceForm.languagesText),
          highlights: tokensToList(serviceForm.highlightsText),
          accessibility: tokensToList(serviceForm.accessibilityText),
          policies: tokensToList(serviceForm.policiesText),
          transportModes:
            activeServiceCategory === "transportation"
              ? tokensToList(serviceForm.transportModesText)
              : [],
          serviceArea:
            activeServiceCategory === "transportation" ? serviceForm.serviceArea : "",
          pickupZones:
            activeServiceCategory === "transportation"
              ? tokensToList(serviceForm.pickupZonesText)
              : [],
          waitTimeMinutes:
            activeServiceCategory === "transportation" &&
            Number.isFinite(waitTimeMinutes) &&
            waitTimeMinutes >= 0
              ? Math.round(waitTimeMinutes)
              : null,
          vehicleFeatures:
            activeServiceCategory === "transportation"
              ? tokensToList(serviceForm.vehicleFeaturesText)
              : [],
          baggagePolicy:
            activeServiceCategory === "transportation" ? serviceForm.baggagePolicy : "",
          starRating:
            activeServiceCategory === "hotels" &&
            Number.isFinite(starRating) &&
            starRating >= 0 &&
            starRating <= 5
              ? Number(starRating.toFixed(1))
              : null,
          checkInTime: activeServiceCategory === "hotels" ? serviceForm.checkInTime : "",
          checkOutTime: activeServiceCategory === "hotels" ? serviceForm.checkOutTime : "",
          amenities:
            activeServiceCategory === "hotels" ? tokensToList(serviceForm.amenitiesText) : [],
          roomTypes:
            activeServiceCategory === "hotels" ? tokensToList(serviceForm.roomTypesText) : [],
          breakfastNote:
            activeServiceCategory === "hotels" ? serviceForm.breakfastNote : "",
          cancellationPolicy:
            activeServiceCategory === "hotels" ? serviceForm.cancellationPolicy : "",
          propertyStyle:
            activeServiceCategory === "hotels" ? serviceForm.propertyStyle : "",
          stayHighlights:
            activeServiceCategory === "hotels"
              ? tokensToList(serviceForm.stayHighlightsText)
              : [],
          cuisines:
            activeServiceCategory === "restaurants"
              ? tokensToList(serviceForm.cuisinesText)
              : [],
          mealTypes:
            activeServiceCategory === "restaurants"
              ? tokensToList(serviceForm.mealTypesText)
              : [],
          dietaryOptions:
            activeServiceCategory === "restaurants"
              ? tokensToList(serviceForm.dietaryOptionsText)
              : [],
          reservationPolicy:
            activeServiceCategory === "restaurants" ? serviceForm.reservationPolicy : "",
          menuUrl: activeServiceCategory === "restaurants" ? serviceForm.menuUrl : "",
          ambience:
            activeServiceCategory === "restaurants"
              ? tokensToList(serviceForm.ambienceText)
              : [],
          serviceOptions:
            activeServiceCategory === "restaurants"
              ? tokensToList(serviceForm.serviceOptionsText)
              : [],
          placeType: activeServiceCategory === "places" ? serviceForm.placeType : "",
          visitDuration: activeServiceCategory === "places" ? serviceForm.visitDuration : "",
          bestFor:
            activeServiceCategory === "places" ? tokensToList(serviceForm.bestForText) : [],
          guideLanguages:
            activeServiceCategory === "places"
              ? tokensToList(serviceForm.guideLanguagesText)
              : [],
          ticketingNote:
            activeServiceCategory === "places" ? serviceForm.ticketingNote : "",
          bookingRequired:
            activeServiceCategory === "places" ? serviceForm.bookingRequired === "yes" : false,
          freeEntry:
            activeServiceCategory === "places" ? serviceForm.freeEntry === "yes" : false,
          visitHighlights:
            activeServiceCategory === "places"
              ? tokensToList(serviceForm.visitHighlightsText)
              : [],
        },
        restaurantTables: activeServiceCategory === "restaurants" ? parsePairLines(serviceForm.restaurantTablesText, "count") : [],
        restaurantMenu: activeServiceCategory === "restaurants" ? parseMenuLines(serviceForm.restaurantMenuText) : [],
      },
      infoImages: linesToList(serviceForm.infoImagesText),
      hotelContact:
        activeServiceCategory === "hotels"
          ? {
              phone: serviceForm.hotelPhone || serviceForm.phone,
              email: serviceForm.hotelEmail,
              telegram: serviceForm.hotelTelegram,
              address: serviceForm.hotelAddress || serviceForm.address,
            }
          : {},
      hotelImages:
        activeServiceCategory === "hotels"
          ? (linesToList(serviceForm.hotelImagesText).length
              ? linesToList(serviceForm.hotelImagesText)
              : linesToList(serviceForm.infoImagesText))
          : [],
      hotelRoomPrices: activeServiceCategory === "hotels" ? parsePairLines(serviceForm.hotelRoomPricesText, "price") : [],
    };
  }

  function resetServiceEditor(category = activeServiceCategory) {
    setEditingServiceId("");
    setServiceForm(emptyServiceForm(category));
  }

  function startServiceEdit(item) {
    setEditingServiceId(item.id);
    setServiceForm(serviceItemToForm(item));
  }

  function updateUserDraft(id, patch) {
    setUserDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        ...patch,
      },
    }));
  }

  const overviewStats = [
    { label: "Countries", value: countries.length },
    { label: "Regions", value: regions.length },
    { label: "Places", value: placeSummary.total || stats?.placesCount || 0 },
    { label: "Services", value: serviceSummary.total || stats?.servicesCount || 0 },
    { label: "Users", value: userSummary.total || stats?.totalUsers || 0 },
    { label: "Admins", value: userSummary.admins },
  ];

  const serviceCategoryLabel = SERVICE_CATEGORIES.find((item) => item.key === activeServiceCategory)?.label || "Services";

  function renderOverview() {
    return (
      <>
        <section className="card">
          <div className="section-title-row">
            <div>
              <h2>Mobile app control center</h2>
              <p className="muted">Watch launch readiness for Places, Map, Saved, Review and Account from one focused admin surface.</p>
            </div>
            <div className="admin-chip-row">
              <StatusPill>Places</StatusPill>
              <StatusPill>Map</StatusPill>
              <StatusPill>Saved</StatusPill>
              <StatusPill>Review</StatusPill>
              <StatusPill>Account</StatusPill>
            </div>
          </div>
          <div className="stats-grid">
            {overviewStats.map((item) => (
              <article className="stat-card" key={item.label}>
                <span className="stat-label">{item.label}</span>
                <strong className="stat-value">{item.value}</strong>
              </article>
            ))}
          </div>
        </section>

        <div className="grid-two">
          <section className="card">
            <div className="section-title-row">
              <div>
                <h3>Live backend signals</h3>
                <p className="muted">Quick health view for requests, websockets and uptime.</p>
              </div>
            </div>
            {monitoring ? (
              <>
                <div className="admin-mini-grid">
                  <article className="stat-card"><span className="stat-label">Uptime</span><strong className="stat-value">{formatDuration(monitoring.uptimeSec)}</strong></article>
                  <article className="stat-card"><span className="stat-label">HTTP total</span><strong className="stat-value">{monitoring.http?.total ?? 0}</strong></article>
                  <article className="stat-card"><span className="stat-label">WS active</span><strong className="stat-value">{monitoring.ws?.activeConnections ?? 0}</strong></article>
                  <article className="stat-card"><span className="stat-label">WS events</span><strong className="stat-value">{monitoring.ws?.eventsOut ?? 0}</strong></article>
                </div>
                <div className="list">
                  {(monitoring.http?.recent || []).slice(0, 6).map((entry, index) => (
                    <div className="item" key={`${entry.at}-${index}`}>
                      <div className="item-main">
                        <strong>{entry.method} {entry.path}</strong>
                        <span>{formatDate(entry.at)}</span>
                      </div>
                      <div className="item-actions">
                        <StatusPill>{entry.statusCode}</StatusPill>
                        <StatusPill>{entry.durationMs} ms</StatusPill>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : <EmptyState>Monitoring snapshot is not available yet.</EmptyState>}
          </section>

          <section className="card">
            <div className="section-title-row">
              <div>
                <h3>Content readiness</h3>
                <p className="muted">See whether the mobile app has enough content depth for launch flows.</p>
              </div>
            </div>
            <div className="admin-mini-grid">
              <article className="stat-card"><span className="stat-label">Top city</span><strong className="stat-value">{placeSummary.topCities[0]?.label || "Khiva"}</strong></article>
              <article className="stat-card"><span className="stat-label">Localized services</span><strong className="stat-value">{Math.max(serviceSummary.total - serviceSummary.missingLocalizedCopy, 0)}</strong></article>
              <article className="stat-card"><span className="stat-label">Active accounts</span><strong className="stat-value">{userSummary.active}</strong></article>
              <article className="stat-card"><span className="stat-label">Direct contacts</span><strong className="stat-value">{serviceSummary.withDirectContact}</strong></article>
            </div>
            {overviewNotes.length ? (
              <div className="list">
                {overviewNotes.map((item) => (
                  <div className="item" key={item}>
                    <div className="item-main">
                      <strong>Focus area</strong>
                      <span>{item}</span>
                    </div>
                    <span className="pill">Review</span>
                  </div>
                ))}
              </div>
            ) : <EmptyState>Core content, localization and user readiness look balanced.</EmptyState>}
          </section>
        </div>
      </>
    );
  }

  function renderGeography() {
    return (
      <div className="grid-two">
        <section className="card">
          <div className="section-title-row"><div><h2>Countries</h2><p className="muted">Add top-level destination coverage for the mobile app.</p></div></div>
          <form className="form-grid" onSubmit={(event) => { event.preventDefault(); runAction("country-create", async () => { await request("/api/admin/countries", { method: "POST", body: JSON.stringify(countryForm) }); setCountryForm(emptyCountryForm()); }, "Country added."); }}>
            <label>Country name<input value={countryForm.name} onChange={(event) => setCountryForm({ name: event.target.value })} placeholder="Uzbekistan" /></label>
            <button className="btn btn-primary service-submit" disabled={busyKey === "country-create"}>{busyKey === "country-create" ? "Saving..." : "Add country"}</button>
          </form>
          <div className="list">
            {countries.length ? countries.map((item) => (
              <div className="item" key={item.id}>
                <div className="item-main"><strong>{item.name}</strong><span>{formatDate(item.updatedAt)}</span></div>
                <div className="item-actions"><button className="ghost-btn danger" onClick={() => runAction(`country-delete-${item.id}`, async () => { await request(`/api/admin/countries/${item.id}`, { method: "DELETE" }); }, "Country removed.")}>Delete</button></div>
              </div>
            )) : <EmptyState>No countries yet.</EmptyState>}
          </div>
        </section>

        <section className="card">
          <div className="section-title-row"><div><h2>Regions</h2><p className="muted">Attach states or regions to countries for cleaner content control.</p></div></div>
          <form className="form-grid" onSubmit={(event) => { event.preventDefault(); runAction("region-create", async () => { await request("/api/admin/regions", { method: "POST", body: JSON.stringify(regionForm) }); setRegionForm(emptyRegionForm(countries[0]?.id || "")); }, "Region added."); }}>
            <label>Country<select value={regionForm.countryId} onChange={(event) => setRegionForm((prev) => ({ ...prev, countryId: event.target.value }))}>{countries.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Region name<input value={regionForm.name} onChange={(event) => setRegionForm((prev) => ({ ...prev, name: event.target.value }))} placeholder="Khorezm" /></label>
            <button className="btn btn-primary service-submit" disabled={busyKey === "region-create"}>{busyKey === "region-create" ? "Saving..." : "Add region"}</button>
          </form>
          <div className="list">
            {regions.length ? regions.map((item) => (
              <div className="item" key={item.id}>
                <div className="item-main"><strong>{item.name}</strong><span>{item.countryName || "Unknown country"} - {formatDate(item.updatedAt)}</span></div>
                <div className="item-actions"><button className="ghost-btn danger" onClick={() => runAction(`region-delete-${item.id}`, async () => { await request(`/api/admin/regions/${item.id}`, { method: "DELETE" }); }, "Region removed.")}>Delete</button></div>
              </div>
            )) : <EmptyState>No regions yet.</EmptyState>}
          </div>
        </section>
      </div>
    );
  }

  function renderPlaces() {
    return (
      <>
        <section className="card">
          <div className="section-title-row"><div><h2>Places coverage</h2><p className="muted">Track how strong the destination library is before adding or pruning new map entries.</p></div></div>
          <div className="stats-grid">
            {placeSummary.categoryCounts.map((item) => (
              <article className="stat-card" key={item.label}>
                <span className="stat-label">{item.label}</span>
                <strong className="stat-value">{item.count}</strong>
              </article>
            ))}
          </div>
          <div className="grid-two" style={{ marginTop: "1rem" }}>
            <div className="card" style={{ margin: 0 }}>
              <h3>Cost spread</h3>
              <div className="admin-chip-row">
                {placeSummary.costTierCounts.map((item) => (
                  <StatusPill key={item.label}>{item.label}: {item.count}</StatusPill>
                ))}
              </div>
            </div>
            <div className="card" style={{ margin: 0 }}>
              <h3>Top cities</h3>
              {placeSummary.topCities.length ? (
                <div className="admin-chip-row">
                  {placeSummary.topCities.map((item) => (
                    <StatusPill key={item.label}>{item.label}: {item.count}</StatusPill>
                  ))}
                </div>
              ) : <p className="muted">No cities seeded yet.</p>}
            </div>
          </div>
        </section>

        <div className="grid-two">
          <section className="card">
            <div className="section-title-row"><div><h2>Place library</h2><p className="muted">These places feed mobile discovery, map results and saved trip content.</p></div></div>
            <form className="form-grid compact" onSubmit={(event) => { event.preventDefault(); runAction("place-create", async () => { await request("/api/admin/places", { method: "POST", body: JSON.stringify({ ...placeForm, latitude: placeForm.latitude ? Number(placeForm.latitude) : null, longitude: placeForm.longitude ? Number(placeForm.longitude) : null }) }); setPlaceForm(emptyPlaceForm()); }, "Place added."); }}>
              <label>Name<input value={placeForm.name} onChange={(event) => setPlaceForm((prev) => ({ ...prev, name: event.target.value }))} placeholder="Ichan Kala Fortress" /></label>
              <label>City<input value={placeForm.city} onChange={(event) => setPlaceForm((prev) => ({ ...prev, city: event.target.value }))} placeholder="Khiva" /></label>
              <label>Country<input value={placeForm.country} onChange={(event) => setPlaceForm((prev) => ({ ...prev, country: event.target.value }))} placeholder="Uzbekistan" /></label>
              <label>Category<select value={placeForm.category} onChange={(event) => setPlaceForm((prev) => ({ ...prev, category: event.target.value }))}>{PLACE_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <label>Cost tier<select value={placeForm.costTier} onChange={(event) => setPlaceForm((prev) => ({ ...prev, costTier: event.target.value }))}>{COST_TIERS.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
              <label>Latitude<input value={placeForm.latitude} onChange={(event) => setPlaceForm((prev) => ({ ...prev, latitude: event.target.value }))} placeholder="41.378" /></label>
              <label>Longitude<input value={placeForm.longitude} onChange={(event) => setPlaceForm((prev) => ({ ...prev, longitude: event.target.value }))} placeholder="60.363" /></label>
              <button className="btn btn-primary service-submit" disabled={busyKey === "place-create"}>{busyKey === "place-create" ? "Saving..." : "Add place"}</button>
            </form>
          </section>

          <section className="card">
            <div className="section-title-row"><div><h2>Current places</h2><p className="muted">Search and remove entries that should not appear in the app.</p></div></div>
            <div className="form-grid"><label>Search places<input value={placeQuery} onChange={(event) => setPlaceQuery(event.target.value)} placeholder="Search by name, city or category" /></label></div>
            <div className="list">
              {filteredPlaces.length ? filteredPlaces.map((item) => (
                <div className="item" key={item.id}>
                  <div className="item-main"><strong>{item.name}</strong><span>{item.city}, {item.country} - {item.category} - {item.costTier}</span></div>
                  <div className="item-actions"><StatusPill>{formatDate(item.updatedAt)}</StatusPill><button className="ghost-btn danger" onClick={() => runAction(`place-delete-${item.id}`, async () => { await request(`/api/admin/places/${item.id}`, { method: "DELETE" }); }, "Place removed.")}>Delete</button></div>
                </div>
              )) : <EmptyState>No places match this query.</EmptyState>}
            </div>
          </section>
        </div>
      </>
    );
  }

  function renderServices() {
    const serviceGuide = SERVICE_FIELD_GUIDES[activeServiceCategory];
    const subtypeOptions = SERVICE_SUBTYPE_OPTIONS[activeServiceCategory] || [];
    const isEditingService = Boolean(editingServiceId);
    return (
      <>
        <section className="card">
          <div className="section-title-row"><div><h2>Partner services</h2><p className="muted">Manage map cards and partner data used inside Nearby, Transport, Restaurants and Hotels.</p></div><Link className="ghost-btn" href="/admin/service-guide" target="_blank">Open form guide</Link></div>
          <div className="admin-chip-row">{SERVICE_CATEGORIES.map((item) => <button key={item.key} type="button" className={`side-link admin-tab-btn ${activeServiceCategory === item.key ? "active" : ""}`} onClick={() => setActiveServiceCategory(item.key)}>{item.label}</button>)}</div>
          <div className="stats-grid" style={{ marginTop: "1rem" }}>
            {serviceSummary.byCategory.map((item) => (
              <article className="stat-card" key={item.key}>
                <span className="stat-label">{item.label}</span>
                <strong className="stat-value">{item.count}</strong>
              </article>
            ))}
          </div>
          <div className="admin-chip-row" style={{ marginTop: "1rem" }}>
            <StatusPill>Missing localized copy: {serviceSummary.missingLocalizedCopy}</StatusPill>
            <StatusPill>Missing images: {serviceSummary.missingImages}</StatusPill>
            <StatusPill>Direct contacts: {serviceSummary.withDirectContact}</StatusPill>
          </div>
          <div className="service-form-section wide" style={{ marginTop: "1rem" }}>
            <p className="service-form-title">{serviceGuide.title}</p>
            <p className="muted">{serviceGuide.description}</p>
            <div className="admin-chip-row" style={{ marginTop: "0.75rem" }}>
              {serviceGuide.chips.map((item) => <StatusPill key={item}>{item}</StatusPill>)}
            </div>
            <p className="muted" style={{ marginTop: "0.75rem" }}>
              Form structure is aligned to common travel listing patterns used by official place, hotel and attraction schemas.
            </p>
          </div>
        </section>

        <div className="grid-two">
          <section className="card">
            <div className="section-title-row"><div><h3>{isEditingService ? `Edit ${serviceCategoryLabel.toLowerCase()} item` : `Create ${serviceCategoryLabel.toLowerCase()} item`}</h3><p className="muted">{isEditingService ? "Update this service and save it back into the mobile app library." : "Capture what travelers need before they save, compare or book this service inside the app."}</p></div>{isEditingService ? <button type="button" className="ghost-btn" onClick={() => resetServiceEditor()}>Cancel edit</button> : null}</div>
            <form className="form-grid service-form" onSubmit={(event) => { event.preventDefault(); const payload = buildServicePayload(); runAction(`${isEditingService ? "service-update" : "service-create"}-${activeServiceCategory}`, async () => { if (isEditingService) { await request(`/api/admin/services/${editingServiceId}`, { method: "PATCH", body: JSON.stringify(payload) }); } else { await request("/api/admin/services", { method: "POST", body: JSON.stringify(payload) }); } resetServiceEditor(activeServiceCategory); }, isEditingService ? `${serviceCategoryLabel} item updated.` : `${serviceCategoryLabel} item added.`); }}>
              <div className="service-form-section wide">
                <p className="service-form-title">Identity and discovery</p>
                <div className="service-form-grid">
                  <label>Display name<input value={serviceForm.name} onChange={(event) => setServiceForm((prev) => ({ ...prev, name: event.target.value }))} placeholder={activeServiceCategory === "transportation" ? "Yandex Taxi" : activeServiceCategory === "hotels" ? "Farovon Hotel" : activeServiceCategory === "restaurants" ? "Navroz Restaurant" : "Ichan Kala Ticket Office"} /></label>
                  <label>Operator or brand<input value={serviceForm.providerName} onChange={(event) => setServiceForm((prev) => ({ ...prev, providerName: event.target.value }))} placeholder="Company or managing partner" /></label>
                  <label>Subtype<select value={serviceForm.subtype} onChange={(event) => setServiceForm((prev) => ({ ...prev, subtype: event.target.value }))}>{subtypeOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                  <label>Sort order<input value={serviceForm.sortOrder} onChange={(event) => setServiceForm((prev) => ({ ...prev, sortOrder: event.target.value }))} placeholder="0" /></label>
                  <label>Icon URL<input value={serviceForm.iconUrl} onChange={(event) => setServiceForm((prev) => ({ ...prev, iconUrl: event.target.value }))} placeholder="https://..." /></label>
                  <label>Map URL<input value={serviceForm.webUrl} onChange={(event) => setServiceForm((prev) => ({ ...prev, webUrl: event.target.value }))} placeholder="Google Maps or map deep link" /></label>
                  <label>App deep link<input value={serviceForm.appUrl} onChange={(event) => setServiceForm((prev) => ({ ...prev, appUrl: event.target.value }))} placeholder="https://app.example.com" /></label>
                  <label>Booking URL<input value={serviceForm.bookingUrl} onChange={(event) => setServiceForm((prev) => ({ ...prev, bookingUrl: event.target.value }))} placeholder="Official booking or order link" /></label>
                  <label>Phone<input value={serviceForm.phone} onChange={(event) => setServiceForm((prev) => ({ ...prev, phone: event.target.value }))} placeholder="+998 ..." /></label>
                  <label className="wide">Short description<textarea value={serviceForm.description} onChange={(event) => setServiceForm((prev) => ({ ...prev, description: event.target.value }))} placeholder="What makes this listing useful for travelers?" /></label>
                  <label className="wide">Address<input value={serviceForm.address} onChange={(event) => setServiceForm((prev) => ({ ...prev, address: event.target.value }))} placeholder="Khiva, Uzbekistan" /></label>
                  <label>Neighborhood / area<input value={serviceForm.neighborhood} onChange={(event) => setServiceForm((prev) => ({ ...prev, neighborhood: event.target.value }))} placeholder="Ichan Kala / city center / airport" /></label>
                  <label>Opening hours note<input value={serviceForm.hoursNote} onChange={(event) => setServiceForm((prev) => ({ ...prev, hoursNote: event.target.value }))} placeholder="24/7 or daily 09:00-22:00" /></label>
                  <label>Booking method<select value={serviceForm.bookingMode} onChange={(event) => setServiceForm((prev) => ({ ...prev, bookingMode: event.target.value }))}>{BOOKING_MODE_OPTIONS.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                  <label>Price from<input value={serviceForm.priceFrom} onChange={(event) => setServiceForm((prev) => ({ ...prev, priceFrom: event.target.value }))} placeholder="25" /></label>
                  <label className="wide">Price note<input value={serviceForm.priceNote} onChange={(event) => setServiceForm((prev) => ({ ...prev, priceNote: event.target.value }))} placeholder="Per ride / per night / avg bill / entry fee" /></label>
                  <label className="wide">Gallery URLs (one per line)<textarea value={serviceForm.infoImagesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, infoImagesText: event.target.value }))} placeholder="https://..." /></label>
                  <label>Languages supported<input value={serviceForm.languagesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, languagesText: event.target.value }))} placeholder="Uzbek, Russian, English" /></label>
                  <label>Traveler highlights<input value={serviceForm.highlightsText} onChange={(event) => setServiceForm((prev) => ({ ...prev, highlightsText: event.target.value }))} placeholder="Fast pickup, family-friendly, central location" /></label>
                  <label>Accessibility<input value={serviceForm.accessibilityText} onChange={(event) => setServiceForm((prev) => ({ ...prev, accessibilityText: event.target.value }))} placeholder="Wheelchair access, elevator, step-free" /></label>
                  <label className="wide">Policies / important notes<textarea value={serviceForm.policiesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, policiesText: event.target.value }))} placeholder="Cancellation, ID required, cashless only" /></label>
                </div>
              </div>
              {activeServiceCategory === "transportation" ? (
                <div className="service-form-section wide">
                  <p className="service-form-title">Transportation details</p>
                  <div className="service-form-grid">
                    <label>Transport modes<input value={serviceForm.transportModesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, transportModesText: event.target.value }))} placeholder="Taxi, airport transfer, city rides" /></label>
                    <label>Service area<input value={serviceForm.serviceArea} onChange={(event) => setServiceForm((prev) => ({ ...prev, serviceArea: event.target.value }))} placeholder="Khiva old city, Urgench airport, intercity" /></label>
                    <label>Pickup / drop zones<input value={serviceForm.pickupZonesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, pickupZonesText: event.target.value }))} placeholder="Train station, airport, city center" /></label>
                    <label>Typical wait (minutes)<input value={serviceForm.waitTimeMinutes} onChange={(event) => setServiceForm((prev) => ({ ...prev, waitTimeMinutes: event.target.value }))} placeholder="7" /></label>
                    <label>Vehicle features<input value={serviceForm.vehicleFeaturesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, vehicleFeaturesText: event.target.value }))} placeholder="Cashless, child seat, large luggage" /></label>
                    <label className="wide">Baggage / pickup note<textarea value={serviceForm.baggagePolicy} onChange={(event) => setServiceForm((prev) => ({ ...prev, baggagePolicy: event.target.value }))} placeholder="Airport pickups, trunk size, late-night surcharge" /></label>
                  </div>
                </div>
              ) : null}

              <div className="service-form-section wide">
                <p className="service-form-title">Localized copy</p>
                <div className="service-form-grid">
                  <label>Name (UZ)<input value={serviceForm.nameUz} onChange={(event) => setServiceForm((prev) => ({ ...prev, nameUz: event.target.value }))} /></label>
                  <label>Name (RU)<input value={serviceForm.nameRu} onChange={(event) => setServiceForm((prev) => ({ ...prev, nameRu: event.target.value }))} /></label>
                  <label>Name (EN)<input value={serviceForm.nameEn} onChange={(event) => setServiceForm((prev) => ({ ...prev, nameEn: event.target.value }))} /></label>
                  <label className="wide">Description (UZ)<textarea value={serviceForm.descriptionUz} onChange={(event) => setServiceForm((prev) => ({ ...prev, descriptionUz: event.target.value }))} /></label>
                  <label className="wide">Description (RU)<textarea value={serviceForm.descriptionRu} onChange={(event) => setServiceForm((prev) => ({ ...prev, descriptionRu: event.target.value }))} /></label>
                  <label className="wide">Description (EN)<textarea value={serviceForm.descriptionEn} onChange={(event) => setServiceForm((prev) => ({ ...prev, descriptionEn: event.target.value }))} /></label>
                  <label>Address (UZ)<input value={serviceForm.addressUz} onChange={(event) => setServiceForm((prev) => ({ ...prev, addressUz: event.target.value }))} /></label>
                  <label>Address (RU)<input value={serviceForm.addressRu} onChange={(event) => setServiceForm((prev) => ({ ...prev, addressRu: event.target.value }))} /></label>
                  <label>Address (EN)<input value={serviceForm.addressEn} onChange={(event) => setServiceForm((prev) => ({ ...prev, addressEn: event.target.value }))} /></label>
                  <label>Price note (UZ)<input value={serviceForm.priceNoteUz} onChange={(event) => setServiceForm((prev) => ({ ...prev, priceNoteUz: event.target.value }))} /></label>
                  <label>Price note (RU)<input value={serviceForm.priceNoteRu} onChange={(event) => setServiceForm((prev) => ({ ...prev, priceNoteRu: event.target.value }))} /></label>
                  <label>Price note (EN)<input value={serviceForm.priceNoteEn} onChange={(event) => setServiceForm((prev) => ({ ...prev, priceNoteEn: event.target.value }))} /></label>
                </div>
              </div>

              <div className="service-form-section wide">
                <p className="service-form-title">Social links</p>
                <div className="service-form-grid">
                  <label>Instagram<input value={serviceForm.socialInstagram} onChange={(event) => setServiceForm((prev) => ({ ...prev, socialInstagram: event.target.value }))} /></label>
                  <label>Telegram<input value={serviceForm.socialTelegram} onChange={(event) => setServiceForm((prev) => ({ ...prev, socialTelegram: event.target.value }))} /></label>
                  <label>Facebook<input value={serviceForm.socialFacebook} onChange={(event) => setServiceForm((prev) => ({ ...prev, socialFacebook: event.target.value }))} /></label>
                  <label>TikTok<input value={serviceForm.socialTiktok} onChange={(event) => setServiceForm((prev) => ({ ...prev, socialTiktok: event.target.value }))} /></label>
                  <label>YouTube<input value={serviceForm.socialYoutube} onChange={(event) => setServiceForm((prev) => ({ ...prev, socialYoutube: event.target.value }))} /></label>
                </div>
              </div>

              {activeServiceCategory === "hotels" ? (
                <div className="service-form-section wide">
                  <p className="service-form-title">Hotel details</p>
                  <div className="service-form-grid">
                    <label>Star rating<input value={serviceForm.starRating} onChange={(event) => setServiceForm((prev) => ({ ...prev, starRating: event.target.value }))} placeholder="4.0" /></label>
                    <label>Check-in time<input value={serviceForm.checkInTime} onChange={(event) => setServiceForm((prev) => ({ ...prev, checkInTime: event.target.value }))} placeholder="14:00" /></label>
                    <label>Check-out time<input value={serviceForm.checkOutTime} onChange={(event) => setServiceForm((prev) => ({ ...prev, checkOutTime: event.target.value }))} placeholder="12:00" /></label>
                    <label>Property style<input value={serviceForm.propertyStyle} onChange={(event) => setServiceForm((prev) => ({ ...prev, propertyStyle: event.target.value }))} placeholder="Boutique, family, business" /></label>
                    <label>Hotel amenities<input value={serviceForm.amenitiesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, amenitiesText: event.target.value }))} placeholder="Wi-Fi, breakfast, parking, pool" /></label>
                    <label>Room types<input value={serviceForm.roomTypesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, roomTypesText: event.target.value }))} placeholder="Standard, twin, suite" /></label>
                    <label>Breakfast note<input value={serviceForm.breakfastNote} onChange={(event) => setServiceForm((prev) => ({ ...prev, breakfastNote: event.target.value }))} placeholder="Included / extra / buffet" /></label>
                    <label>Cancellation policy<input value={serviceForm.cancellationPolicy} onChange={(event) => setServiceForm((prev) => ({ ...prev, cancellationPolicy: event.target.value }))} placeholder="Free until 24h before" /></label>
                    <label>Stay highlights<input value={serviceForm.stayHighlightsText} onChange={(event) => setServiceForm((prev) => ({ ...prev, stayHighlightsText: event.target.value }))} placeholder="Rooftop view, spa, family rooms" /></label>
                    <label>Hotel phone<input value={serviceForm.hotelPhone} onChange={(event) => setServiceForm((prev) => ({ ...prev, hotelPhone: event.target.value }))} /></label>
                    <label>Hotel email<input value={serviceForm.hotelEmail} onChange={(event) => setServiceForm((prev) => ({ ...prev, hotelEmail: event.target.value }))} /></label>
                    <label>Hotel telegram<input value={serviceForm.hotelTelegram} onChange={(event) => setServiceForm((prev) => ({ ...prev, hotelTelegram: event.target.value }))} /></label>
                    <label className="wide">Hotel address<input value={serviceForm.hotelAddress} onChange={(event) => setServiceForm((prev) => ({ ...prev, hotelAddress: event.target.value }))} /></label>
                    <label className="wide">Hotel images (one URL per line)<textarea value={serviceForm.hotelImagesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, hotelImagesText: event.target.value }))} /></label>
                    <label className="wide">Room prices (`capacity:price` per line)<textarea value={serviceForm.hotelRoomPricesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, hotelRoomPricesText: event.target.value }))} placeholder="1:120&#10;2:180" /></label>
                  </div>
                </div>
              ) : null}

              {activeServiceCategory === "restaurants" ? (
                <div className="service-form-section wide">
                  <p className="service-form-title">Restaurant details</p>
                  <div className="service-form-grid">
                    <label>Cuisines<input value={serviceForm.cuisinesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, cuisinesText: event.target.value }))} placeholder="Uzbek, Turkish, European" /></label>
                    <label>Meal types<input value={serviceForm.mealTypesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, mealTypesText: event.target.value }))} placeholder="Breakfast, lunch, dinner" /></label>
                    <label>Dietary options<input value={serviceForm.dietaryOptionsText} onChange={(event) => setServiceForm((prev) => ({ ...prev, dietaryOptionsText: event.target.value }))} placeholder="Vegetarian, halal, gluten-free" /></label>
                    <label>Reservation policy<input value={serviceForm.reservationPolicy} onChange={(event) => setServiceForm((prev) => ({ ...prev, reservationPolicy: event.target.value }))} placeholder="Recommended at dinner / walk-ins welcome" /></label>
                    <label>Menu URL<input value={serviceForm.menuUrl} onChange={(event) => setServiceForm((prev) => ({ ...prev, menuUrl: event.target.value }))} placeholder="https://..." /></label>
                    <label>Ambience<input value={serviceForm.ambienceText} onChange={(event) => setServiceForm((prev) => ({ ...prev, ambienceText: event.target.value }))} placeholder="Rooftop, romantic, live music" /></label>
                    <label>Service options<input value={serviceForm.serviceOptionsText} onChange={(event) => setServiceForm((prev) => ({ ...prev, serviceOptionsText: event.target.value }))} placeholder="Delivery, takeaway, terrace, kids menu" /></label>
                    <label className="wide">Table counts (`capacity:count` per line)<textarea value={serviceForm.restaurantTablesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, restaurantTablesText: event.target.value }))} placeholder="2:6&#10;4:10" /></label>
                    <label className="wide">Menu lines (`name|price|imageUrl|nameUz|nameRu|nameEn`)<textarea value={serviceForm.restaurantMenuText} onChange={(event) => setServiceForm((prev) => ({ ...prev, restaurantMenuText: event.target.value }))} placeholder="Plov|45000|https://...|Osh|Плов|Plov" /></label>
                  </div>
                </div>
              ) : null}

              {activeServiceCategory === "places" ? (
                <div className="service-form-section wide">
                  <p className="service-form-title">Place details</p>
                  <div className="service-form-grid">
                    <label>Place type<select value={serviceForm.placeType} onChange={(event) => setServiceForm((prev) => ({ ...prev, placeType: event.target.value }))}>{PLACE_TYPE_OPTIONS.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
                    <label>Visit duration<input value={serviceForm.visitDuration} onChange={(event) => setServiceForm((prev) => ({ ...prev, visitDuration: event.target.value }))} placeholder="45 min / 2 hours / half day" /></label>
                    <label>Best for<input value={serviceForm.bestForText} onChange={(event) => setServiceForm((prev) => ({ ...prev, bestForText: event.target.value }))} placeholder="Families, history lovers, solo travelers" /></label>
                    <label>Guide languages<input value={serviceForm.guideLanguagesText} onChange={(event) => setServiceForm((prev) => ({ ...prev, guideLanguagesText: event.target.value }))} placeholder="English, Russian" /></label>
                    <label>Booking required<select value={serviceForm.bookingRequired} onChange={(event) => setServiceForm((prev) => ({ ...prev, bookingRequired: event.target.value }))}><option value="no">No</option><option value="yes">Yes</option></select></label>
                    <label>Free entry<select value={serviceForm.freeEntry} onChange={(event) => setServiceForm((prev) => ({ ...prev, freeEntry: event.target.value }))}><option value="no">No</option><option value="yes">Yes</option></select></label>
                    <label>Ticketing note<input value={serviceForm.ticketingNote} onChange={(event) => setServiceForm((prev) => ({ ...prev, ticketingNote: event.target.value }))} placeholder="Entry fee, combo pass, guided tour only" /></label>
                    <label>Visit highlights<input value={serviceForm.visitHighlightsText} onChange={(event) => setServiceForm((prev) => ({ ...prev, visitHighlightsText: event.target.value }))} placeholder="Sunset view, exhibitions, photo spots" /></label>
                  </div>
                </div>
              ) : null}

              <button className="btn btn-primary service-submit" disabled={busyKey === `${isEditingService ? "service-update" : "service-create"}-${activeServiceCategory}`}>{busyKey === `${isEditingService ? "service-update" : "service-create"}-${activeServiceCategory}` ? "Saving..." : isEditingService ? `Save ${serviceCategoryLabel.toLowerCase()} item` : `Add ${serviceCategoryLabel.toLowerCase()} item`}</button>
            </form>
          </section>

          <section className="card">
            <div className="section-title-row"><div><h3>{serviceCategoryLabel} library</h3><p className="muted">Current records already available to the mobile map flows.</p></div></div>
            <div className="form-grid"><label>Search services<input value={serviceQuery} onChange={(event) => setServiceQuery(event.target.value)} placeholder={`Search ${serviceCategoryLabel.toLowerCase()} items`} /></label></div>
            <div className="list">
              {filteredServices.length ? filteredServices.map((item) => (
                <div className="item" key={item.id}>
                  <div className="item-main"><strong>{item.info?.localized?.name?.en || item.name}</strong><span>{[item.info?.details?.subtype, item.info?.details?.bookingMode, item.info?.address || item.webUrl || "No address"].filter(Boolean).join(" - ")}</span></div>
                  <div className="item-actions"><StatusPill>{formatDate(item.updatedAt)}</StatusPill><button className="ghost-btn" onClick={() => startServiceEdit(item)}>Edit</button><button className="ghost-btn danger" onClick={() => runAction(`service-delete-${item.id}`, async () => { await request(`/api/admin/services/${item.id}`, { method: "DELETE" }); if (editingServiceId === item.id) { resetServiceEditor(activeServiceCategory); } }, "Service removed.")}>Delete</button></div>
                </div>
              )) : <EmptyState>No services found in this category.</EmptyState>}
            </div>
          </section>
        </div>
      </>
    );
  }

  function renderUsers() {
    return (
      <>
        <section className="card">
          <div className="section-title-row"><div><h2>User health</h2><p className="muted">Track access mix and token-heavy accounts before support issues reach the mobile app.</p></div></div>
          <div className="stats-grid">
            <article className="stat-card"><span className="stat-label">Total users</span><strong className="stat-value">{userSummary.total}</strong></article>
            <article className="stat-card"><span className="stat-label">Active</span><strong className="stat-value">{userSummary.active}</strong></article>
            <article className="stat-card"><span className="stat-label">Blocked</span><strong className="stat-value">{userSummary.blocked}</strong></article>
            <article className="stat-card"><span className="stat-label">Admins</span><strong className="stat-value">{userSummary.admins}</strong></article>
            <article className="stat-card"><span className="stat-label">Active in 7 days</span><strong className="stat-value">{userSummary.recent}</strong></article>
          </div>
          <div className="list" style={{ marginTop: "1rem" }}>
            {userSummary.tokenHeavy.length ? userSummary.tokenHeavy.map((item) => (
              <div className="item" key={item.id}>
                <div className="item-main">
                  <strong>{item.fullName}</strong>
                  <span>{item.email}</span>
                </div>
                <StatusPill>{Number(item.tokensUsed) || 0} tokens</StatusPill>
              </div>
            )) : <EmptyState>No user activity to summarize yet.</EmptyState>}
          </div>
        </section>

        <div className="grid-two">
          <section className="card">
            <div className="section-title-row"><div><h2>Create user</h2><p className="muted">Add new mobile app accounts or internal admin users.</p></div></div>
            <form className="form-grid" onSubmit={(event) => { event.preventDefault(); runAction("user-create", async () => { await request("/api/admin/users", { method: "POST", body: JSON.stringify({ ...userForm, tokensUsed: Number(userForm.tokensUsed) || 0 }) }); setUserForm(emptyUserForm()); }, "User added."); }}>
              <label>Full name<input value={userForm.fullName} onChange={(event) => setUserForm((prev) => ({ ...prev, fullName: event.target.value }))} /></label>
              <label>Email<input value={userForm.email} onChange={(event) => setUserForm((prev) => ({ ...prev, email: event.target.value }))} /></label>
              <label>Role<select value={userForm.role} onChange={(event) => setUserForm((prev) => ({ ...prev, role: event.target.value }))}><option value="user">user</option><option value="admin">admin</option></select></label>
              <label>Status<select value={userForm.status} onChange={(event) => setUserForm((prev) => ({ ...prev, status: event.target.value }))}><option value="active">active</option><option value="blocked">blocked</option></select></label>
              <label>Initial tokens used<input value={userForm.tokensUsed} onChange={(event) => setUserForm((prev) => ({ ...prev, tokensUsed: event.target.value }))} /></label>
              <button className="btn btn-primary service-submit" disabled={busyKey === "user-create"}>{busyKey === "user-create" ? "Saving..." : "Add user"}</button>
            </form>
          </section>

          <section className="card">
            <div className="section-title-row"><div><h2>User controls</h2><p className="muted">Change access, block accounts or adjust token usage.</p></div></div>
            <div className="form-grid"><label>Search users<input value={userQuery} onChange={(event) => setUserQuery(event.target.value)} placeholder="Search by name, email or id" /></label></div>
            <div className="list">
              {filteredUsers.length ? filteredUsers.map((item) => {
                const draft = userDrafts[item.id] || { role: item.role, status: item.status, tokensUsed: String(item.tokensUsed || 0) };
                return (
                  <div className="item item-stack" key={item.id}>
                    <div className="item-main"><strong>{item.fullName}</strong><span>{item.email} - ID {item.id} - last active {formatDate(item.lastActive)}</span></div>
                    <div className="admin-inline-form">
                      <label>Role<select value={draft.role} onChange={(event) => updateUserDraft(item.id, { role: event.target.value })}><option value="user">user</option><option value="admin">admin</option></select></label>
                      <label>Status<select value={draft.status} onChange={(event) => updateUserDraft(item.id, { status: event.target.value })}><option value="active">active</option><option value="blocked">blocked</option></select></label>
                      <label>Tokens used<input value={draft.tokensUsed} onChange={(event) => updateUserDraft(item.id, { tokensUsed: event.target.value })} /></label>
                    </div>
                    <div className="item-actions"><StatusPill tone={item.status === "blocked" ? "blocked" : "active"}>{item.status}</StatusPill><button className="ghost-btn" onClick={() => runAction(`user-update-${item.id}`, async () => { await request(`/api/admin/users/${item.id}`, { method: "PATCH", body: JSON.stringify({ role: draft.role, status: draft.status, tokensUsed: Number(draft.tokensUsed) || 0 }) }); }, "User updated.")}>Save</button><button className="ghost-btn danger" onClick={() => runAction(`user-delete-${item.id}`, async () => { await request(`/api/admin/users/${item.id}`, { method: "DELETE" }); }, "User removed.")}>Delete</button></div>
                  </div>
                );
              }) : <EmptyState>No users match this query.</EmptyState>}
            </div>
          </section>
        </div>
      </>
    );
  }

  function renderSection() {
    switch (activeSection) {
      case "geography": return renderGeography();
      case "places": return renderPlaces();
      case "services": return renderServices();
      case "users": return renderUsers();
      default: return renderOverview();
    }
  }

  if (checkingSession) {
    return (
      <div className="admin-page"><div className="admin-shell"><section className="card login-card"><div className="brand-head"><Image src="/app-icon.png" alt="Voyage AI" width={1536} height={1024} /><div><h2>Voyage AI Admin</h2><p className="muted">Checking session...</p></div></div></section></div></div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="admin-page">
        <div className="admin-shell">
          <section className="card login-card">
            <div className="brand-head">
              <Image src="/app-icon.png" alt="Voyage AI" width={1536} height={1024} />
              <div>
                <h2>Voyage AI Admin</h2>
                <p className="muted">Fresh admin workspace for the mobile app. Sign in to manage live content and operations.</p>
              </div>
            </div>
            <form className="form-grid" onSubmit={onLoginSubmit}>
              <label>Username<input value={loginForm.username} onChange={(event) => setLoginForm((prev) => ({ ...prev, username: event.target.value }))} /></label>
              <label>Password<input type="password" value={loginForm.password} onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))} /></label>
              <button className="btn btn-primary" type="submit" disabled={busyKey === "login"}>{busyKey === "login" ? "Signing in..." : "Sign in"}</button>
            </form>
            <p className="error-text">{loginError}</p>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <header className="card panel-head">
          <div className="head-left">
            <button className="menu-toggle" type="button" onClick={() => setMenuOpen((prev) => !prev)}>Menu</button>
            <div className="brand-head compact">
              <Image src="/app-icon.png" alt="Voyage AI" width={1536} height={1024} />
              <div>
                <h2>Voyage AI Admin</h2>
                <p className="muted">Rebuilt around the live mobile app content flow.</p>
              </div>
            </div>
          </div>
          <div className="head-actions">
            <button className="ghost-btn" type="button" onClick={toggleTheme}>{themeMode === "dark" ? "Light mode" : "Dark mode"}</button>
            <button className="ghost-btn" type="button" onClick={() => runAction("refresh", refreshAll, "Data refreshed.", { refresh: false })}>{loadingData || busyKey === "refresh" ? "Refreshing..." : "Refresh"}</button>
            <button className="btn btn-danger" type="button" onClick={onLogout}>Sign out</button>
          </div>
        </header>

        {banner ? <section className={`card admin-banner ${banner.type === "error" ? "error" : "success"}`}><strong>{banner.type === "error" ? "Action failed" : "Done"}</strong><p>{banner.text}</p></section> : null}

        <div className="admin-layout">
          <aside className={`card admin-sidebar ${menuOpen ? "open" : ""}`}>
            <div className="side-links">
              {SECTION_ITEMS.map((item) => (
                <button key={item.key} className={`side-link admin-nav-link ${activeSection === item.key ? "active" : ""}`} onClick={() => { setActiveSection(item.key); setMenuOpen(false); }}>
                  <span>{item.label}</span>
                  <small className="nav-meta">{item.hint}</small>
                </button>
              ))}
            </div>
          </aside>
          <main className="admin-main">{renderSection()}</main>
        </div>
      </div>
    </div>
  );
}
