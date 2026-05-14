import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Server, 
  Database, 
  Cloud, 
  Code, 
  Lock, 
  Mail, 
  Monitor, 
  Globe, 
  BarChart3,
  Package,
  Workflow
} from "lucide-react"

const iconMap: Record<string, any> = {
  frontend: Code,
  backend: Server,
  database: Database,
  infraestructura: Cloud,
  autenticacion: Lock,
  correo: Mail,
  monitoreo: Monitor,
  dominio: Globe,
  analytics: BarChart3,
  storage: Package,
  cicd: Workflow,
}

export default async function CatalogPage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const categories = await db.techCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      components: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Catálogo Tecnológico</h1>
        <p className="text-muted-foreground">
          Componentes y servicios disponibles para tus cotizaciones
        </p>
      </div>

      <div className="grid gap-6">
        {categories.map((category) => {
          const Icon = iconMap[category.slug] || Server
          return (
            <Card key={category.id}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-primary" />
                  <CardTitle>{category.name}</CardTitle>
                </div>
                <CardDescription>
                  {category.components.length} componentes disponibles
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {category.components.map((component) => (
                    <div
                      key={component.id}
                      className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium">{component.name}</h4>
                        {component.isOpenSource ? (
                          <Badge variant="success" className="text-xs">Open Source</Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">Comercial</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        {component.description}
                      </p>
                      {component.provider && (
                        <p className="text-xs text-muted-foreground">
                          Proveedor: {component.provider}
                        </p>
                      )}
                      <Separator className="my-3" />
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Costo:</span>
                        <span className="font-medium">
                          {component.monthlyCost > 0 
                            ? `$${component.monthlyCost}/mes` 
                            : component.annualCost > 0 
                              ? `$${component.annualCost}/año`
                              : "Gratis"}
                        </span>
                      </div>
                      {component.isRecommended && (
                        <Badge variant="info" className="mt-2 text-xs">
                          Recomendado
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
