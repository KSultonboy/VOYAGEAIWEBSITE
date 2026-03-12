const isProduction = process.env.NODE_ENV === "production";

function readEnv(name, options = {}) {
  const {
    defaultValue = "",
    requiredInProduction = false,
    disallowInProduction = [],
  } = options;
  const raw = process.env[name];
  const value = typeof raw === "string" ? raw.trim() : "";

  if (value) {
    if (isProduction && disallowInProduction.includes(value)) {
      throw new Error(`${name} cannot use an insecure default value in production.`);
    }
    return value;
  }

  if (isProduction && requiredInProduction) {
    throw new Error(`${name} must be set in production.`);
  }

  return defaultValue;
}

export const ADMIN_USERNAME = readEnv("ADMIN_USERNAME", {
  defaultValue: "admin",
  requiredInProduction: true,
});

export const ADMIN_PASSWORD = readEnv("ADMIN_PASSWORD", {
  defaultValue: "admin123",
  requiredInProduction: true,
  disallowInProduction: ["admin123"],
});

export const ADMIN_SESSION_SECRET = readEnv("SESSION_SECRET", {
  defaultValue: "voyageai-local-dev-session-secret",
  requiredInProduction: true,
  disallowInProduction: [
    "voyageai-next-session-secret-change",
    "voyageai-local-dev-session-secret",
    "change-this-session-secret",
  ],
});

export const BACKEND_BASE_URL = readEnv("BACKEND_BASE_URL", {
  defaultValue: "http://localhost:4000",
  requiredInProduction: true,
});

export const ADMIN_SERVICE_SECRET = readEnv("ADMIN_SERVICE_SECRET", {
  defaultValue: "voyageai-local-dev-admin-service-secret",
  requiredInProduction: true,
  disallowInProduction: [
    "voyageai-admin-service-secret-change-me",
    "voyageai-local-dev-admin-service-secret",
  ],
});

export const LEGACY_ADMIN_API_TOKEN = readEnv("ADMIN_API_TOKEN");
