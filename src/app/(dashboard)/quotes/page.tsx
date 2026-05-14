import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { db } from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, FileText, Search, Filter } from "lucide-react"
import { Input } from "@/components/ui/input"

const statusConfig = {
  DRAFT: { label: "Borrador", variant: "secondary" as const },
  SENT: { label: "Enviado", variant: "info" as const },
  APPROVED: { label: "Aprobado", variant: "success" as const },
  REJECTED: { label: "Rechazado", variant: "destructive" as const },
}

export default async function QuotesPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const quotes = await db.quote.findMany({
    where: { userId: session.user.id },
    orderBy: { updatedAt: "desc" },
    include: {
      items: true,
      teamMembers: true,
    },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Cotizaciones</h1>
          <p className="text-muted-foreground">
            Gestiona tus presupuestos y cotizaciones
          </p>
        </div>
        <Link href="/quotes/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nueva Cotización
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar cotizaciones..."
            className="pl-9"
          />
        </div>
        <Button variant="outline">
          <Filter className="w-4 h-4 mr-2" />
          Filtros
        </Button>
      </div>

      {quotes.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="w-16 h-16 text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay cotizaciones</h3>
            <p className="text-muted-foreground text-center mb-4">
              Comienza creando tu primera cotización de proyecto
            </p>
            <Link href="/quotes/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Crear Cotización
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {quotes.map((quote) => {
            const config = statusConfig[quote.status]
            return (
              <Link key={quote.id} href={`/quotes/${quote.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-lg">{quote.projectName}</CardTitle>
                      <p className="text-sm text-muted-foreground">{quote.clientName}</p>
                    </div>
                    <Badge variant={config.variant}>{config.label}</Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-6 text-muted-foreground">
                        <span>{quote.projectType || "Sin tipo"}</span>
                        <span>{quote.items.length} items</span>
                        <span>{quote.teamMembers.length} miembros</span>
                      </div>
                      <div className="font-semibold">
                        {quote.currency} {quote.totalAmount.toLocaleString()}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
