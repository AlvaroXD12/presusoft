import { db } from "@/lib/db"
import { 
  ComplexityLevel, 
  RiskLevel, 
  UrgencyLevel,
  QuoteStatus,
  type Quote,
  type QuoteItem,
  type QuoteTeamMember 
} from "@prisma/client"

const COMPLEXITY_FACTORS: Record<ComplexityLevel, number> = {
  VERY_LOW: 1.0,
  LOW: 1.1,
  MEDIUM: 1.25,
  HIGH: 1.5,
  VERY_HIGH: 1.8,
}

const RISK_FACTORS: Record<RiskLevel, number> = {
  LOW: 1.0,
  MEDIUM: 1.1,
  HIGH: 1.25,
}

const URGENCY_FACTORS: Record<UrgencyLevel, number> = {
  NORMAL: 1.0,
  URGENT: 1.2,
  VERY_URGENT: 1.35,
}

export interface QuoteWithDetails extends Quote {
  items: QuoteItem[]
  teamMembers: QuoteTeamMember[]
}

export function calculateDevelopmentCost(
  estimatedHours: number,
  teamMembers: { hourlyRate: number; hoursPerWeek: number; durationWeeks: number; peopleCount: number }[],
  complexity: ComplexityLevel,
  risk: RiskLevel,
  urgency: UrgencyLevel
): number {
  const complexityFactor = COMPLEXITY_FACTORS[complexity]
  const riskFactor = RISK_FACTORS[risk]
  const urgencyFactor = URGENCY_FACTORS[urgency]

  const teamCost = teamMembers.reduce((total, member) => {
    const memberCost = member.hourlyRate * member.hoursPerWeek * member.durationWeeks * member.peopleCount
    return total + memberCost
  }, 0)

  if (teamCost > 0) {
    return teamCost * complexityFactor * riskFactor * urgencyFactor
  }

  const baseHourlyRate = 50
  return estimatedHours * baseHourlyRate * complexityFactor * riskFactor * urgencyFactor
}

export function calculateInfrastructureCost(
  items: { monthlyCost: number; months: number; quantity: number }[]
): number {
  return items.reduce((total, item) => {
    return total + (item.monthlyCost * item.months * item.quantity)
  }, 0)
}

export function calculateLicensesCost(
  items: { annualCost: number; quantity: number }[]
): number {
  return items.reduce((total, item) => {
    return total + (item.annualCost * item.quantity)
  }, 0)
}

export function calculateManagementCost(developmentCost: number): number {
  return developmentCost * 0.15
}

export function calculateQaCost(developmentCost: number): number {
  return developmentCost * 0.12
}

export function calculateContingency(subtotal: number, percent: number): number {
  return subtotal * (percent / 100)
}

export function calculateMargin(subtotal: number, percent: number): number {
  return subtotal * (percent / 100)
}

export interface QuoteTotals {
  subtotalDevelopment: number
  subtotalInfrastructure: number
  subtotalLicenses: number
  subtotalManagement: number
  subtotalQa: number
  contingencyAmount: number
  marginAmount: number
  totalAmount: number
}

export function calculateQuoteTotals(
  quote: {
    complexityLevel: ComplexityLevel
    riskLevel: RiskLevel
    urgencyLevel: UrgencyLevel
    estimatedHours?: number | null
    contingencyPercent: number
    marginPercent: number
  },
  items: QuoteItem[],
  teamMembers: QuoteTeamMember[]
): QuoteTotals {
  const infrastructureItems = items.map(item => ({
    monthlyCost: item.monthlyCost,
    months: item.months,
    quantity: item.quantity,
  }))
  
  const licenseItems = items.map(item => ({
    annualCost: item.annualCost,
    quantity: item.quantity,
  }))

  const teamData = teamMembers.map(member => ({
    hourlyRate: member.hourlyRate,
    hoursPerWeek: member.hoursPerWeek,
    durationWeeks: member.durationWeeks,
    peopleCount: member.peopleCount,
  }))

  const subtotalDevelopment = calculateDevelopmentCost(
    quote.estimatedHours || 0,
    teamData,
    quote.complexityLevel,
    quote.riskLevel,
    quote.urgencyLevel
  )

  const subtotalInfrastructure = calculateInfrastructureCost(infrastructureItems)
  const subtotalLicenses = calculateLicensesCost(licenseItems)
  const subtotalManagement = calculateManagementCost(subtotalDevelopment)
  const subtotalQa = calculateQaCost(subtotalDevelopment)

  const subtotalBeforeContingency = 
    subtotalDevelopment + 
    subtotalInfrastructure + 
    subtotalLicenses + 
    subtotalManagement + 
    subtotalQa

  const contingencyAmount = calculateContingency(subtotalBeforeContingency, quote.contingencyPercent)
  
  const subtotalWithContingency = subtotalBeforeContingency + contingencyAmount
  const marginAmount = calculateMargin(subtotalWithContingency, quote.marginPercent)
  
  const totalAmount = subtotalWithContingency + marginAmount

  return {
    subtotalDevelopment: Math.round(subtotalDevelopment * 100) / 100,
    subtotalInfrastructure: Math.round(subtotalInfrastructure * 100) / 100,
    subtotalLicenses: Math.round(subtotalLicenses * 100) / 100,
    subtotalManagement: Math.round(subtotalManagement * 100) / 100,
    subtotalQa: Math.round(subtotalQa * 100) / 100,
    contingencyAmount: Math.round(contingencyAmount * 100) / 100,
    marginAmount: Math.round(marginAmount * 100) / 100,
    totalAmount: Math.round(totalAmount * 100) / 100,
  }
}

export async function getQuotesByUserId(userId: string) {
  return db.quote.findMany({
    where: { userId },
    include: {
      items: true,
      teamMembers: true,
    },
    orderBy: { updatedAt: "desc" },
  })
}

export interface DashboardStats {
  total: number
  draft: number
  sent: number
  approved: number
  rejected: number
  totalAmount: number
  approvedAmount: number
  pendingAmount: number
  recentQuote: Quote | null
  lastUpdated: Date | null
}

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const quotes = await db.quote.findMany({
    where: { userId },
    select: {
      id: true,
      status: true,
      totalAmount: true,
      clientName: true,
      projectName: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
  })

  return {
    total: quotes.length,
    draft: quotes.filter(q => q.status === "DRAFT").length,
    sent: quotes.filter(q => q.status === "SENT").length,
    approved: quotes.filter(q => q.status === "APPROVED").length,
    rejected: quotes.filter(q => q.status === "REJECTED").length,
    totalAmount: quotes.reduce((sum, q) => sum + q.totalAmount, 0),
    approvedAmount: quotes.filter(q => q.status === "APPROVED").reduce((sum, q) => sum + q.totalAmount, 0),
    pendingAmount: quotes.filter(q => ["SENT", "DRAFT"].includes(q.status)).reduce((sum, q) => sum + q.totalAmount, 0),
    recentQuote: quotes.length > 0 ? { ...quotes[0] } as any : null,
    lastUpdated: quotes.length > 0 ? quotes[0].updatedAt : null,
  }
}

export async function getQuoteById(id: string, userId: string) {
  return db.quote.findFirst({
    where: { id, userId },
    include: {
      items: true,
      teamMembers: true,
    },
  })
}

export async function createQuote(
  data: {
    clientName: string
    projectName: string
    description?: string
    projectType?: string
    currency?: string
    durationValue?: number
    durationUnit?: string
    complexityLevel?: ComplexityLevel
    riskLevel?: RiskLevel
    urgencyLevel?: UrgencyLevel
    estimatedHours?: number
    contingencyPercent?: number
    marginPercent?: number
    observations?: string
    assumptions?: string
    exclusions?: string
  },
  userId: string
) {
  const quoteData = {
    ...data,
    userId,
    currency: (data.currency as any) || "USD",
    durationUnit: data.durationUnit as any || null,
    complexityLevel: (data.complexityLevel as any) || "MEDIUM",
    riskLevel: (data.riskLevel as any) || "MEDIUM",
    urgencyLevel: (data.urgencyLevel as any) || "NORMAL",
    contingencyPercent: data.contingencyPercent || 10,
    marginPercent: data.marginPercent || 20,
  }

  return db.quote.create({
    data: quoteData as any,
    include: {
      items: true,
      teamMembers: true,
    },
  })
}

export async function updateQuote(
  id: string,
  userId: string,
  data: Partial<{
    clientName: string
    projectName: string
    description: string
    projectType: string
    currency: string
    durationValue: number
    durationUnit: string
    complexityLevel: ComplexityLevel
    riskLevel: RiskLevel
    urgencyLevel: UrgencyLevel
    estimatedHours: number
    contingencyPercent: number
    marginPercent: number
    observations: string
    assumptions: string
    exclusions: string
    status: QuoteStatus
  }>
) {
  return db.quote.update({
    where: { id, userId },
    data: data as any,
    include: {
      items: true,
      teamMembers: true,
    },
  })
}

export async function deleteQuote(id: string, userId: string) {
  return db.quote.delete({
    where: { id: id, userId },
  })
}

export async function duplicateQuote(id: string, userId: string) {
  const original = await getQuoteById(id, userId)
  if (!original) return null

  const newQuote = await db.quote.create({
    data: {
      userId,
      clientName: `${original.clientName} (Copia)`,
      projectName: `${original.projectName} (Copia)`,
      description: original.description,
      projectType: original.projectType,
      currency: original.currency,
      durationValue: original.durationValue,
      durationUnit: original.durationUnit,
      complexityLevel: original.complexityLevel,
      riskLevel: original.riskLevel,
      urgencyLevel: original.urgencyLevel,
      estimatedHours: original.estimatedHours,
      contingencyPercent: original.contingencyPercent,
      marginPercent: original.marginPercent,
      observations: original.observations,
      assumptions: original.assumptions,
      exclusions: original.exclusions,
      status: "DRAFT",
      subtotalDevelopment: original.subtotalDevelopment,
      subtotalInfrastructure: original.subtotalInfrastructure,
      subtotalLicenses: original.subtotalLicenses,
      subtotalManagement: original.subtotalManagement,
      subtotalQa: original.subtotalQa,
      contingencyAmount: original.contingencyAmount,
      marginAmount: original.marginAmount,
      totalAmount: original.totalAmount,
    },
    include: {
      items: true,
      teamMembers: true,
    },
  })

  for (const item of original.items) {
    await db.quoteItem.create({
      data: {
        quoteId: newQuote.id,
        componentId: item.componentId,
        name: item.name,
        description: item.description,
        category: item.category,
        quantity: item.quantity,
        months: item.months,
        monthlyCost: item.monthlyCost,
        annualCost: item.annualCost,
        usageCost: item.usageCost,
        isOpenSource: item.isOpenSource,
        subtotal: item.subtotal,
      },
    })
  }

  for (const member of original.teamMembers) {
    await db.quoteTeamMember.create({
      data: {
        quoteId: newQuote.id,
        roleId: member.roleId,
        roleName: member.roleName,
        seniority: member.seniority,
        peopleCount: member.peopleCount,
        hoursPerWeek: member.hoursPerWeek,
        durationWeeks: member.durationWeeks,
        hourlyRate: member.hourlyRate,
        monthlyRate: member.monthlyRate,
        subtotal: member.subtotal,
      },
    })
  }

  return getQuoteById(newQuote.id, userId)
}

export async function updateQuoteItems(quoteId: string, userId: string, items: any[]) {
  await db.quoteItem.deleteMany({ where: { quoteId } })
  
  for (const item of items) {
    await db.quoteItem.create({
      data: {
        quoteId,
        componentId: item.componentId,
        name: item.name,
        description: item.description,
        category: item.category,
        quantity: item.quantity,
        months: item.months,
        monthlyCost: item.monthlyCost,
        annualCost: item.annualCost,
        usageCost: item.usageCost,
        isOpenSource: item.isOpenSource,
        subtotal: (item.monthlyCost * item.months * item.quantity) + 
                  (item.annualCost * item.quantity) + 
                  item.usageCost,
      },
    })
  }
}

export async function updateQuoteTeamMembers(quoteId: string, userId: string, members: any[]) {
  await db.quoteTeamMember.deleteMany({ where: { quoteId } })
  
  for (const member of members) {
    await db.quoteTeamMember.create({
      data: {
        quoteId,
        roleId: member.roleId,
        roleName: member.roleName,
        seniority: member.seniority,
        peopleCount: member.peopleCount,
        hoursPerWeek: member.hoursPerWeek,
        durationWeeks: member.durationWeeks,
        hourlyRate: member.hourlyRate,
        monthlyRate: member.monthlyRate,
        subtotal: member.hourlyRate * member.hoursPerWeek * member.durationWeeks * member.peopleCount,
      },
    })
  }
}
