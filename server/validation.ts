import { z } from "zod";

const SAFE_URL_PROTOCOLS = new Set(["http:", "https:"]);

export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return SAFE_URL_PROTOCOLS.has(parsed.protocol);
  } catch {
    return false;
  }
}

export const positiveIntIdSchema = z
  .string()
  .regex(/^\d+$/, "ID must be a positive integer")
  .transform((v) => Number(v))
  .refine((n) => Number.isSafeInteger(n) && n > 0, "ID must be a positive integer");

const optionalTrimmedString = (max: number) =>
  z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined) return null;
      const trimmed = v.trim();
      return trimmed.length > 0 ? trimmed : null;
    })
    .refine((v) => v === null || v.length <= max, `Must be at most ${max} characters`);

const optionalSafeUrlSchema = (fieldLabel: string) =>
  z
    .union([z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined) return null;
      const trimmed = v.trim();
      return trimmed.length > 0 ? trimmed : null;
    })
    .refine((v) => v === null || v.length <= 500, `${fieldLabel} must be at most 500 characters`)
    .refine(
      (v) => v === null || isSafeHttpUrl(v),
      `${fieldLabel} must be a valid http:// or https:// URL`
    );

export const eventTypeSchema = z.enum(["Workshop", "Competition", "Seminar", "Meetup"]);
export const eventStatusSchema = z.enum(["upcoming", "archive"]);

export const eventPayloadSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  date: z.string().trim().min(2, "Date is required").max(100),
  time: optionalTrimmedString(100),
  location: optionalTrimmedString(200),
  attendees: optionalTrimmedString(50),
  description: optionalTrimmedString(2000),
  type: eventTypeSchema.default("Workshop"),
  status: eventStatusSchema.default("upcoming"),
  featured: z.boolean().default(false),
  image: optionalSafeUrlSchema("Image URL").optional().or(
    z
      .string()
      .trim()
      .refine((v) => v === "" || v.startsWith("/"), "Image must be a relative path or http(s) URL")
      .transform((v) => (v === "" ? null : v))
  ),
});

export const projectCategorySchema = z.enum([
  "Web Dev",
  "AI/ML",
  "CP",
  "Graphics",
  "Video",
  "Mobile",
]);

export const projectPayloadSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  description: optionalTrimmedString(2000),
  tech: z
    .union([z.array(z.string()), z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (!v) return [];
      const raw = Array.isArray(v) ? v : v.split(",");
      return Array.from(
        new Set(raw.map((item) => item.trim()).filter((item) => item.length > 0 && item.length <= 40))
      ).slice(0, 15);
    }),
  stars: z.coerce.number().int().min(0).max(1_000_000).default(0),
  forks: z.coerce.number().int().min(0).max(1_000_000).default(0),
  featured: z.boolean().default(false),
  category: projectCategorySchema.default("Web Dev"),
  github_url: optionalSafeUrlSchema("GitHub URL").refine(
    (v) => {
      if (v === null) return true;
      try {
        const host = new URL(v).hostname.toLowerCase();
        return host === "github.com" || host === "www.github.com" || host.endsWith(".github.io");
      } catch {
        return false;
      }
    },
    "GitHub URL must point to github.com"
  ),
  demo_url: optionalSafeUrlSchema("Demo URL"),
});

export const applicationCreateSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(200),
  track: optionalTrimmedString(100),
  experience: optionalTrimmedString(100),
  motivation: optionalTrimmedString(3000),
});

export const applicationStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const applicationUpdateSchema = z.object({
  status: applicationStatusSchema,
});

export const loginPayloadSchema = z.object({
  password: z.string().min(1, "Password is required").max(200),
});

export const strongPasswordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters")
  .max(128, "Password must be at most 128 characters")
  .refine((v) => /[A-Z]/.test(v), "Password must include at least one uppercase letter")
  .refine((v) => /[a-z]/.test(v), "Password must include at least one lowercase letter")
  .refine((v) => /[0-9]/.test(v), "Password must include at least one number");

export const setupPasswordSchema = z.object({
  password: strongPasswordSchema,
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required").max(200),
  newPassword: strongPasswordSchema,
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: "New passwords do not match",
  path: ["confirmPassword"],
}).refine((d) => d.newPassword !== d.currentPassword, {
  message: "New password must differ from current password",
  path: ["newPassword"],
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional().default(""),
  status: z.string().trim().max(40).optional().default(""),
  entityType: z.string().trim().max(40).optional().default(""),
});

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  if (!first) return "Invalid request data";
  return first.message;
}
