import Link from "next/link";
import { headers } from "next/headers";
import { getLanguageFromAcceptLanguage, getSiteCopy } from "@/lib/site-copy";

export default async function NotFoundPage() {
  const headerStore = await headers();
  const language = getLanguageFromAcceptLanguage(headerStore.get("accept-language"));
  const t = getSiteCopy(language);

  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div
        style={{
          border: "1px solid var(--line)",
          background: "var(--surface)",
          borderRadius: 16,
          padding: 24,
          textAlign: "center",
          boxShadow: "var(--shadow)",
          maxWidth: 420,
          width: "100%",
        }}
      >
        <p style={{ color: "var(--muted)", marginBottom: 6 }}>404</p>
        <h1 style={{ marginBottom: 8 }}>{t.notFound.title}</h1>
        <p style={{ color: "var(--muted)", marginBottom: 18 }}>{t.notFound.description}</p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 44,
            padding: "0 18px",
            borderRadius: 999,
            background: "var(--accent)",
            color: "var(--accent-contrast)",
            textDecoration: "none",
            fontWeight: 700,
          }}
        >
          {t.notFound.action}
        </Link>
      </div>
    </div>
  );
}
