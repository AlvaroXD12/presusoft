import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

export default async function ProfilePage() {
  const session = await auth()
  if (!session?.user) redirect("/login")

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: {
      quotes: {
        select: {
          id: true,
          status: true,
          totalAmount: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  })

  const stats = {
    totalQuotes: user?.quotes.length || 0,
    totalRevenue: user?.quotes.reduce((sum, q) => sum + q.totalAmount, 0) || 0,
    approvedQuotes: user?.quotes.filter(q => q.status === "APPROVED").length || 0,
  }

  const userName = session.user.name || session.user.email || "U"
  const initials = userName.substring(0, 2).toUpperCase()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Perfil</h1>
        <p className="text-muted-foreground">
          Gestiona tu información de cuenta
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Información Personal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="text-xl bg-primary text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-lg">{session.user.name || "Sin nombre"}</p>
                <p className="text-muted-foreground">{session.user.email}</p>
              </div>
            </div>
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Miembro desde: {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("es-ES", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }) : "N/A"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estadísticas</CardTitle>
            <CardDescription>
              Resumen de tu actividad en PresuSoft
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Total Cotizaciones</span>
              <span className="text-2xl font-bold">{stats.totalQuotes}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Cotizaciones Aprobadas</span>
              <span className="text-2xl font-bold text-green-600">{stats.approvedQuotes}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Valor Total Cotizado</span>
              <span className="text-2xl font-bold">
                ${stats.totalRevenue.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
