import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"

interface QuoteRouteParams {
  params: Promise<{ id: string }>
}

export async function GET(req: NextRequest, { params }: QuoteRouteParams) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    
    const quote = await db.quote.findFirst({
      where: { id, userId: session.user.id },
      include: {
        items: true,
        teamMembers: true,
      },
    })

    if (!quote) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 })
    }

    return NextResponse.json(quote)
  } catch (error) {
    return NextResponse.json({ error: "Internal error" }, { status: 500 })
  }
}

export async function PUT(req: NextRequest, { params }: QuoteRouteParams) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await req.json()
    const { teamMembers = [], items = [], totals, ...quoteData } = body

    const existingQuote = await db.quote.findFirst({
      where: { id, userId: session.user.id },
    })

    if (!existingQuote) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 })
    }

    await db.quoteItem.deleteMany({ where: { quoteId: id } })
    await db.quoteTeamMember.deleteMany({ where: { quoteId: id } })

    const quote = await db.quote.update({
      where: { id, userId: session.user.id },
      data: {
        clientName: quoteData.clientName,
        projectName: quoteData.projectName,
        description: quoteData.description,
        projectType: quoteData.projectType,
        currency: quoteData.currency,
        durationValue: quoteData.durationValue,
        durationUnit: quoteData.durationUnit,
        complexityLevel: quoteData.complexityLevel,
        riskLevel: quoteData.riskLevel,
        urgencyLevel: quoteData.urgencyLevel,
        estimatedHours: quoteData.estimatedHours,
        contingencyPercent: quoteData.contingencyPercent,
        marginPercent: quoteData.marginPercent,
        observations: quoteData.observations,
        assumptions: quoteData.assumptions,
        exclusions: quoteData.exclusions,
        status: quoteData.status,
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

    return NextResponse.json({ quote })
  } catch (error: any) {
    console.error("Error updating quote:", error)
    return NextResponse.json({ error: "Error updating quote" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: QuoteRouteParams) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const existingQuote = await db.quote.findFirst({
      where: { id, userId: session.user.id },
    })

    if (!existingQuote) {
      return NextResponse.json({ error: "Quote not found" }, { status: 404 })
    }

    await db.quote.delete({
      where: { id, userId: session.user.id },
    })

    return NextResponse.json({ message: "Quote deleted" })
  } catch (error) {
    return NextResponse.json({ error: "Error deleting quote" }, { status: 500 })
  }
}
