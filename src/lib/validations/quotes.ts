import { z } from "zod"

export const quoteSchema = z.object({
  clientName: z.string().min(1, "El nombre del cliente es requerido"),
  projectName: z.string().min(1, "El nombre del proyecto es requerido"),
  description: z.string().optional(),
  projectType: z.string().optional(),
  currency: z.enum(["USD", "EUR", "MXN", "COP", "ARS"]).default("USD"),
  durationValue: z.number().min(1).optional(),
  durationUnit: z.enum(["WEEKS", "MONTHS"]).optional(),
  complexityLevel: z.enum(["VERY_LOW", "LOW", "MEDIUM", "HIGH", "VERY_HIGH"]).default("MEDIUM"),
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  urgencyLevel: z.enum(["NORMAL", "URGENT", "VERY_URGENT"]).default("NORMAL"),
  estimatedHours: z.number().min(0).optional(),
  contingencyPercent: z.number().min(0).max(100).default(10),
  marginPercent: z.number().min(0).max(100).default(20),
  observations: z.string().optional(),
  assumptions: z.string().optional(),
  exclusions: z.string().optional(),
})

export const quoteItemSchema = z.object({
  componentId: z.string().optional(),
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().optional(),
  category: z.string().optional(),
  quantity: z.number().min(1).default(1),
  months: z.number().min(1).default(1),
  monthlyCost: z.number().min(0).default(0),
  annualCost: z.number().min(0).default(0),
  usageCost: z.number().min(0).default(0),
  isOpenSource: z.boolean().default(false),
})

export const quoteTeamMemberSchema = z.object({
  roleId: z.string().optional(),
  roleName: z.string().min(1, "El rol es requerido"),
  seniority: z.enum(["JUNIOR", "MID", "SENIOR", "LEAD"]).default("MID"),
  peopleCount: z.number().min(1).default(1),
  hoursPerWeek: z.number().min(0).default(40),
  durationWeeks: z.number().min(1).default(4),
  hourlyRate: z.number().min(0).default(0),
  monthlyRate: z.number().min(0).default(0),
})

export type QuoteInput = z.infer<typeof quoteSchema>
export type QuoteItemInput = z.infer<typeof quoteItemSchema>
export type QuoteTeamMemberInput = z.infer<typeof quoteTeamMemberSchema>
