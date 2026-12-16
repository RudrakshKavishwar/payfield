const values = {
  SITE_NAME: process.env.SITE_NAME?.trim(),
  SITE_URL: process.env.SITE_URL?.trim(),
  CONTACT_EMAIL: process.env.CONTACT_EMAIL?.trim(),
  AUTHOR_NAME: process.env.AUTHOR_NAME?.trim(),
  AUTHOR_BIO: process.env.AUTHOR_BIO?.trim(),
};
export function validateSite(input: typeof values = values) {
  const invalid = Object.entries(input)
    .filter(([, v]) => !v || /\.example/i.test(v))
    .map(([key]) => key);
  if (invalid.length)
    throw Error(
      "Missing or placeholder site configuration: " + invalid.join(", "),
    );
  const url = new URL(input.SITE_URL!);
  if (!/^https?:$/.test(url.protocol) || url.href !== url.origin + "/")
    throw Error("SITE_URL must be an HTTP(S) origin");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.CONTACT_EMAIL!))
    throw Error("Invalid CONTACT_EMAIL");
}
export const SITE_NAME = values.SITE_NAME || "Payfield",
  SITE_URL = values.SITE_URL || "https://payfield.example",
  CONTACT_EMAIL = values.CONTACT_EMAIL || "hello@payfield.example",
  AUTHOR_NAME = values.AUTHOR_NAME || SITE_NAME,
  AUTHOR_BIO =
    values.AUTHOR_BIO ||
    "The editorial team reviews wage calculations and public data sources.";
