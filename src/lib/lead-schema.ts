// Shared lead validation (client + server). Error messages are message keys
// under "form.errors" in messages/*.json, translated by the form.
import { z } from "zod";
import { serviceSlugs } from "@/data/services";
import { locales } from "@/i18n/routing";
import { normalizeEgyptianMobile } from "./phone";

const short = z.string().trim().max(300).optional();

export const leadMetaSchema = z.object({
  locale: z.enum(locales),
  page: z.string().max(500).optional(),
  referrer: z.string().max(500).optional(),
  landingPage: z.string().max(500).optional(),
  utm_source: short,
  utm_medium: short,
  utm_campaign: short,
  utm_content: short,
  utm_term: short,
  gclid: short,
  fbclid: short,
  timestamp: z.string().max(40).optional(),
});

export const leadSchema = z.object({
  name: z
    .string({ error: "nameRequired" })
    .trim()
    .min(1, { error: "nameRequired" })
    .min(2, { error: "nameShort" })
    .max(80, { error: "nameLong" }),
  phone: z
    .string({ error: "phoneRequired" })
    .trim()
    .min(1, { error: "phoneRequired" })
    .refine((v) => normalizeEgyptianMobile(v) !== null, { error: "phoneInvalid" })
    .transform((v) => normalizeEgyptianMobile(v) as string),
  unitType: z.string().trim().max(80, { error: "unitLong" }).optional().default(""),
  message: z.string().trim().max(1000, { error: "messageLong" }).optional().default(""),
  service: z.union([z.enum(serviceSlugs), z.literal("")]).optional().default(""),
  /** Honeypot: real people never fill it. */
  company: z.string().max(200).optional().default(""),
  meta: leadMetaSchema,
});

export type LeadInput = z.input<typeof leadSchema>;
export type Lead = z.output<typeof leadSchema>;
export type LeadField = "name" | "phone" | "unitType" | "message";

export const MESSAGE_MAX = 1000;
