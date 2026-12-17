import { z } from "zod";

export const projectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  techStack: z.array(z.string()).min(1, "At least one technology is required"),
  projectLink: z.string().url().optional().or(z.literal("")),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  orderIndex: z.number().int().default(0),
});

export const certificateSchema = z.object({
  title: z.string().min(1, "Title is required"),
  issuer: z.string().min(1, "Issuer is required"),
  credentialUrl: z.string().url().optional().or(z.literal("")),
  issuedAt: z.string().optional(),
  category: z.string().optional(),
  isFeatured: z.boolean().default(false),
  orderIndex: z.number().int().default(0),
});

export const contactMessageSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

const optionalText = z
  .string()
  .trim()
  .max(255)
  .optional()
  .or(z.literal(""))
  .transform((value) => value || null);
const optionalUrl = z
  .string()
  .trim()
  .url("Invalid URL")
  .optional()
  .or(z.literal(""))
  .transform((value) => value || null);
const headlineLine = z
  .string()
  .trim()
  .min(1, "Setiap baris headline wajib diisi")
  .max(28, "Setiap baris headline maksimal 28 karakter")
  .refine(
    (value) => !/[\r\n]/.test(value),
    "Satu field hanya boleh berisi satu baris",
  );

export const siteSettingsSchema = z.object({
  ownerName: z.string().trim().min(2, "Owner name is required").max(80),
  heroHeadlineLine1: headlineLine,
  heroHeadlineLine2: headlineLine,
  heroDescription: z
    .string()
    .trim()
    .min(10, "Hero description is required")
    .max(240),
  contactEmail: optionalText.refine(
    (value) => value === null || z.string().email().safeParse(value).success,
    "Invalid email address",
  ),
  githubUrl: optionalUrl,
  contactFormEnabled: z.boolean(),
  showCertificatesSection: z.boolean(),
  showGithubSection: z.boolean(),
  maintenanceMode: z.boolean(),
});

export type ProjectFormData = z.infer<typeof projectSchema>;
export type CertificateFormData = z.infer<typeof certificateSchema>;
export type ContactMessageData = z.infer<typeof contactMessageSchema>;
export type SiteSettingsData = z.infer<typeof siteSettingsSchema>;
