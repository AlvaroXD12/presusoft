import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { QuoteForm } from "@/components/quotes/quote-form"
import { notFound } from "next/navigation"

interface QuotePageProps {
  params: Promise<{ id: string }>
}

export default async function QuotePage({ params }: QuotePageProps) {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const { id } = await params
  
  const quote = await db.quote.findFirst({
    where: { id, userId: session.user.id },
    include: {
      items: true,
      teamMembers: true,
    },
  })

  if (!quote) {
    notFound()
  }

  const initialData = {
    clientName: quote.clientName,
    projectName: quote.projectName,
    description: quote.description || "",
    projectType: quote.projectType || "",
    currency: quote.currency,
    durationValue: quote.durationValue || 4,
    durationUnit: quote.durationUnit || "WEEKS",
    complexityLevel: quote.complexityLevel,
    riskLevel: quote.riskLevel,
    urgencyLevel: quote.urgencyLevel,
    estimatedHours: quote.estimatedHours || 160,
    contingencyPercent: quote.contingencyPercent,
    marginPercent: quote.marginPercent,
    observations: quote.observations || "",
    assumptions: quote.assumptions || "",
    exclusions: quote.exclusions || "",
    status: quote.status,
    teamMembers: quote.teamMembers.map(m => ({
      roleName: m.roleName,
      seniority: m.seniority,
      peopleCount: m.peopleCount,
      hoursPerWeek: m.hoursPerWeek,
      durationWeeks: m.durationWeeks,
      hourlyRate: m.hourlyRate,
      monthlyRate: m.monthlyRate,
    })),
    items: quote.items.map(i => ({
      name: i.name,
      description: i.description || "",
      category: i.category || "",
      quantity: i.quantity,
      months: i.months,
      monthlyCost: i.monthlyCost,
      annualCost: i.annualCost,
      usageCost: i.usageCost,
    })),
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Cotización</h1>
        <p className="text-muted-foreground">
          {quote.projectName} - {quote.clientName}
        </p>
      </div>
      <QuoteForm initialData={initialData} quoteId={quote.id} />
    </div>
  )
}
