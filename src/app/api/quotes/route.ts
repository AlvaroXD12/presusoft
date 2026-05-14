import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { quoteSchema } from "@/lib/validations/quotes"
import { z } from "zod"

export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const quotes = await db.quote.findMany({
    where: { userId: session.user.id },
    include: {
      items: true,
      teamMembers: true,
    },
    orderBy: { updatedAt: "desc" },
  })

  return NextResponse.json(quotes)
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const userId = session.user.id
    const body = await req.json()
    const { teamMembers = [], items = [], totals, ...quoteData } = body

    const validatedQuote = quoteSchema.parse(quoteData)

    const quote = await db.quote.create({
      data: {
        userId,
        clientName: validatedQuote.clientName,
        projectName: validatedQuote.projectName,
        description: validatedQuote.description,
        projectType: validatedQuote.projectType,
        currency: validatedQuote.currency,
        durationValue: validatedQuote.durationValue,
        durationUnit: validatedQuote.durationUnit,
        complexityLevel: validatedQuote.complexityLevel,
        riskLevel: validatedQuote.riskLevel,
        urgencyLevel: validatedQuote.urgencyLevel,
        estimatedHours: validatedQuote.estimatedHours,
        contingencyPercent: validatedQuote.contingencyPercent,
        marginPercent: validatedQuote.marginPercent,
        observations: validatedQuote.observations,
        assumptions: validatedQuote.assumptions,
        exclusions: validatedQuote.exclusions,
        subtotalDevelopment: totals.development,
        subtotalInfrastructure: totals.infrastructure,
        subtotalLicenses: totals.licenses,
        contingencyAmount: totals.contingency,
        marginAmount: totals.margin,
        totalAmount: totals.total,
        items: {
          create: items.map((item: any) => ({
            name: item.name,
            description: item.description,
            category: item.category,
            quantity: item.quantity || 1,
            months: item.months || 1,
            monthlyCost: item.monthlyCost || 0,
            annualCost: item.annualCost || 0,
            usageCost: item.usageCost || 0,
            subtotal: (item.monthlyCost * item.months * item.quantity) + 
                      (item.annualCost * item.quantity) + 
                      (item.usageCost || 0),
          })),
        },
        teamMembers: {
          create: teamMembers.map((member: any) => ({
            roleName: member.roleName,
            seniority: member.seniority,
            peopleCount: member.peopleCount || 1,
            hoursPerWeek: member.hoursPerWeek || 40,
            durationWeeks: member.durationWeeks || 4,
            hourlyRate: member.hourlyRate || 0,
            monthlyRate: member.monthlyRate || 0,
            subtotal: member.hourlyRate * member.hoursPerWeek * member.durationWeeks * member.peopleCount,
          })),
        },
      },
      include: {
        items: true,
        teamMembers: true,
      },
    })

    return NextResponse.json({ quote }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating quote:", error)
    if (error.name === "ZodError") {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    }
    return NextResponse.json({ error: "Error creating quote" }, { status: 500 })
  }
}
