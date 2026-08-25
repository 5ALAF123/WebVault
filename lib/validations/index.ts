import { z } from "zod";

export const RESOURCE_TYPE_VALUES = [
  "website",
  "article",
  "github_repo",
  "youtube_video",
  "documentation",
  "ai_tool",
  "design_inspiration",
  "tutorial",
  "tool",
  "other",
] as const;

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters");

export const urlField = z
  .string()
  .trim()
  .min(1, "URL is required")
  .max(2048, "URL is too long")
  .refine((value) => {
    try {
      const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
      const parsed = new URL(withProtocol);
      return parsed.hostname.includes(".") && (parsed.protocol === "https:" || parsed.protocol === "http:");
    } catch {
      return false;
    }
  }, "Enter a valid URL, e.g. https://example.com");

export const signUpSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: passwordSchema,
  confirm: z.string(),
}).refine((data) => data.password === data.confirm, {
  message: "Passwords do not match",
  path: ["confirm"],
});

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const resetPasswordSchema = z.object({
  password: passwordSchema,
  confirm: z.string(),
}).refine((data) => data.password === data.confirm, {
  message: "Passwords do not match",
  path: ["confirm"],
});

export const resourceFormSchema = z.object({
  url: urlField,
  title: z.string().trim().min(1, "Title is required").max(200, "Keep the title under 200 characters"),
  description: z.string().trim().max(500, "Keep the description under 500 characters").optional().or(z.literal("")),
  resource_type: z.enum(RESOURCE_TYPE_VALUES),
  notes: z.string().trim().max(5000, "Notes are too long").optional().or(z.literal("")),
  tagIds: z.array(z.string()).max(20, "Too many tags").optional(),
  collectionId: z.string().uuid().nullable().optional(),
  favicon_url: z.string().url().nullable().optional().or(z.literal("")),
  thumbnail_url: z.string().url().nullable().optional().or(z.literal("")),
});

export type ResourceFormValues = z.infer<typeof resourceFormSchema>;

export const collectionFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60, "Keep the name under 60 characters"),
  description: z.string().trim().max(300, "Keep the description under 300 characters").optional().or(z.literal("")),
  icon: z.string().min(1).default("folder"),
});

export type CollectionFormValues = z.infer<typeof collectionFormSchema>;

export const profileFormSchema = z.object({
  display_name: z.string().trim().min(1, "Name cannot be empty").max(60, "Keep it under 60 characters"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(24, "Username must be at most 24 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers and underscores"),
  avatar_url: z.string().trim().max(2048).optional().or(z.literal("")),
});

export type ProfileFormValues = z.infer<typeof profileFormSchema>;

export const metadataRequestSchema = z.object({
  url: urlField,
});

export const TAG_NAME_MAX = 32;

export const createTagSchema = z
  .string()
  .trim()
  .min(1, "Tag name is required")
  .max(TAG_NAME_MAX, `Tags are limited to ${TAG_NAME_MAX} characters`);
