import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calculator, Clock, Users, ArrowRight } from "lucide-react"

const complexityLabels: Record<string, string> = {
  VERY_LOW: "Muy Baja",
  LOW: "Baja",
  MEDIUM: "Media",
  HIGH: "Alta",
  VERY_HIGH: "Muy Alta",
}

export default async function TemplatesPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const templates = await db.template.findMany({
    where: { isActive: true },
    orderBy: { useCount: "desc" },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Plantillas</h1>
        <p className="text-muted-foreground">
          Plantillas predefinidas para acelerar la creación de cotizaciones
        </p>
      </div>

      {templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Calculator className="w-16 h-16 text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No hay plantillas</h3>
            <p className="text-muted-foreground text-center">
              Las plantillas estarán disponibles pronto
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card key={template.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {template.projectType}
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">
                    {complexityLabels[template.suggestedComplexity]}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {template.description}
                </p>
                
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">Horas</p>
                    <p className="text-sm font-medium">{template.baseHours}h</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Users className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">Equipo</p>
                    <p className="text-sm font-medium">
                      {template.suggestedStackSummary?.split(",").length || 2}+
                    </p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <Calculator className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">Presupuesto</p>
                    <p className="text-sm font-medium">
                      ${template.minBudget.toLocaleString()}-${template.maxBudget.toLocaleString()}
                    </p>
                  </div>
                </div>

                {template.features && (
                  <div className="mb-4">
                    <p className="text-xs font-medium mb-2">Características:</p>
                    <div className="flex flex-wrap gap-1">
                      {template.features.split(",").slice(0, 4).map((feature, i) => (
                        <Badge key={i} variant="outline" className="text-xs">
                          {feature.trim()}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <Link href={`/quotes/new?template=${template.slug}`}>
                  <Button className="w-full">
                    Usar Plantilla
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
