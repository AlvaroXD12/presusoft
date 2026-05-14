import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { getDashboardStats } from "@/modules/quotes/services/quote-service"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
  Plus,
  FileText,
  CheckCircle,
  XCircle,
  Send,
  Clock,
  TrendingUp,
  DollarSign,
  Calculator,
  FolderOpen,
  Sparkles,
  ArrowRight,
  Calendar,
  User,
  Zap,
  Target,
  BarChart3,
  ArrowUpRight,
  Layers,
  PieChart
} from "lucide-react"

// Format helpers
function formatCurrency(amount: number, currency: string = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("es-ES", {
    month: "short",
    day: "numeric",
  })
}

function formatRelativeTime(date: Date | string) {
  const now = new Date()
  const past = new Date(date)
  const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60))

  if (diffInHours < 1) return "hace minutos"
  if (diffInHours < 24) return `hace ${diffInHours}h`
  if (diffInHours < 48) return "ayer"
  return formatDate(date)
}

// Status config
const statusConfig = {
  DRAFT: {
    label: "Borrador",
    color: "text-slate-600",
    bgColor: "bg-slate-100",
    borderColor: "border-slate-200",
    icon: FileText,
    badge: "bg-slate-100 text-slate-700 border-slate-200",
  },
  SENT: {
    label: "Enviado",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    icon: Send,
    badge: "bg-blue-50 text-blue-700 border-blue-200",
  },
  APPROVED: {
    label: "Aprobado",
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    borderColor: "border-emerald-200",
    icon: CheckCircle,
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  REJECTED: {
    label: "Rechazado",
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    icon: XCircle,
    badge: "bg-red-50 text-red-700 border-red-200",
  },
}

// Premium Stat Card Component
function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  trend,
  trendUp,
}: {
  title: string
  value: string | number
  description: string
  icon: typeof FileText
  color: string
  trend?: string
  trendUp?: boolean
}) {
  const colorClasses: Record<string, { bg: string; border: string; icon: string }> = {
    slate: { bg: "bg-slate-50", border: "border-slate-200", icon: "text-slate-600" },
    blue: { bg: "bg-blue-50", border: "border-blue-200", icon: "text-blue-600" },
    emerald: { bg: "bg-emerald-50", border: "border-emerald-200", icon: "text-emerald-600" },
    indigo: { bg: "bg-indigo-50", border: "border-indigo-200", icon: "text-indigo-600" },
    violet: { bg: "bg-violet-50", border: "border-violet-200", icon: "text-violet-600" },
  }

  const colors = colorClasses[color] || colorClasses.slate

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-xl hover:shadow-slate-900/5 hover:border-slate-300 transition-all duration-300">
      {/* Subtle gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-50`} />

      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl ${colors.bg} border ${colors.border} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
            <Icon className={`w-6 h-6 ${colors.icon}`} />
          </div>
          {trend && (
            <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${trendUp ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
              <TrendingUp className={`w-3 h-3 ${trendUp ? '' : 'rotate-180'}`} />
              {trend}
            </div>
          )}
        </div>

        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
      </div>
    </div>
  )
}

// Progress Bar Component
function StatusBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const percentage = total > 0 ? (count / total) * 100 : 0
  const colorClasses: Record<string, string> = {
    slate: "bg-slate-500",
    blue: "bg-blue-500",
    emerald: "bg-emerald-500",
    red: "bg-red-500",
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-900">{count}</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClasses[color]} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect("/login")

  const userId = session.user.id
  const stats = await getDashboardStats(userId)
  const userName = session.user.name || session.user.email?.split("@")[0] || "Usuario"

  return (
    <div className="min-h-screen">
      {/* Premium Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-slate-100" />
        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-blue-50/50 to-transparent" />
        {/* Decorative blurs - matching login style */}
        <div className="absolute top-20 right-20 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute top-40 left-20 w-72 h-72 bg-indigo-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/3 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* HERO SECTION */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-8 md:p-12">
          {/* Background effects */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
          </div>
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-white/60 text-sm font-medium uppercase tracking-wider">PresuSoft</span>
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold">
                  ¡Hola, {userName}!
                </h1>
                <p className="text-white/70 text-lg mt-2 max-w-lg">
                  {stats.total === 0
                    ? "Comienza creando tu primera cotización profesional"
                    : `Tienes ${stats.draft + stats.sent} cotizaciones activas y ${formatCurrency(stats.approvedAmount)} aprobados`}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/templates">
                <Button
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white hover:text-slate-900 backdrop-blur-sm gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Ver Plantillas
                </Button>
              </Link>
              <Link href="/quotes/new">
                <Button className="bg-white text-slate-900 hover:bg-white/90 gap-2 shadow-lg shadow-white/20">
                  <Plus className="w-4 h-4" />
                  Nueva Cotización
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* STATS GRID */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Cotizaciones"
            value={stats.total}
            description={`${stats.approved} aprobadas • ${stats.rejected} rechazadas`}
            icon={FileText}
            color="slate"
          />
          <StatCard
            title="Pipeline Activo"
            value={stats.draft + stats.sent}
            description={`${stats.draft} borradores • ${stats.sent} enviadas`}
            icon={Target}
            color="blue"
          />
          <StatCard
            title="Tasa de Aprobación"
            value={stats.total > 0 ? `${Math.round((stats.approved / stats.total) * 100)}%` : "0%"}
            description={`${stats.approved} de ${stats.total} cotizaciones`}
            icon={TrendingUp}
            color="emerald"
            trend={stats.approved > 0 ? "+0%" : undefined}
            trendUp={true}
          />
          <StatCard
            title="Valor Total"
            value={formatCurrency(stats.totalAmount)}
            description={`${formatCurrency(stats.approvedAmount)} aprobado`}
            icon={DollarSign}
            color="indigo"
          />
        </div>

        {/* SECONDARY STATS - Only when data exists */}
        {stats.total > 0 && (
          <div className="grid gap-6 md:grid-cols-3">
            {/* Pipeline Value */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-500">Pipeline de Ventas</p>
                  <p className="text-2xl font-bold text-slate-900">{formatCurrency(stats.pendingAmount)}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <PieChart className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="space-y-3">
                <StatusBar label="Borradores" count={stats.draft} total={stats.total} color="slate" />
                <StatusBar label="Enviadas" count={stats.sent} total={stats.total} color="blue" />
                <StatusBar label="Aprobadas" count={stats.approved} total={stats.total} color="emerald" />
                <StatusBar label="Rechazadas" count={stats.rejected} total={stats.total} color="red" />
              </div>
            </div>

            {/* Recent Activity Summary */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-500">Última Actividad</p>
                  <p className="text-lg font-semibold text-slate-900">
                    {stats.lastUpdated ? formatRelativeTime(stats.lastUpdated) : "Sin actividad"}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
              </div>
              {stats.recentQuote ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="font-medium text-slate-900 mb-1">{stats.recentQuote.projectName}</p>
                    <p className="text-sm text-slate-500 mb-2">{stats.recentQuote.clientName}</p>
                    <div className="flex items-center gap-2">
                      <Badge className={statusConfig[stats.recentQuote.status as keyof typeof statusConfig]?.badge}>
                        {statusConfig[stats.recentQuote.status as keyof typeof statusConfig]?.label}
                      </Badge>
                      <span className="text-sm font-medium text-slate-900">
                        {formatCurrency(stats.recentQuote.totalAmount, stats.recentQuote.currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No hay actividad reciente</p>
              )}
            </div>

            {/* Quick Stats */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-white" />
                </div>
                <span className="font-medium">Resumen</span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Total cotizado</span>
                  <span className="font-bold">{formatCurrency(stats.totalAmount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Total aprobado</span>
                  <span className="font-bold text-emerald-400">{formatCurrency(stats.approvedAmount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Conversión</span>
                  <span className="font-bold">{stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}%</span>
                </div>
                <div className="pt-4 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Por cerrar</span>
                    <span className="font-bold text-blue-400">{formatCurrency(stats.pendingAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAIN CONTENT GRID */}
        <div className="grid gap-6 lg:grid-cols-7">
          {/* Left Column - Recent Activity */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center">
                  <Layers className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">Actividad Reciente</h2>
              </div>
              {stats.total > 0 && (
                <Link href="/quotes">
                  <Button variant="ghost" size="sm" className="gap-1 text-slate-600 hover:text-slate-900">
                    Ver todas
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </Link>
              )}
            </div>

            {stats.total === 0 ? (
              <EmptyState />
            ) : (
              <div className="space-y-3">
                {[stats.recentQuote].filter(Boolean).map((quote: any) => {
                  const config = statusConfig[quote.status as keyof typeof statusConfig]
                  const Icon = config?.icon || FileText
                  return (
                    <Link
                      key={quote.id}
                      href={`/quotes/${quote.id}`}
                      className="group block"
                    >
                      <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-5 hover:shadow-lg hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-300">
                        <div className="flex items-start gap-4">
                          <div className={`w-14 h-14 rounded-2xl ${config?.bgColor} ${config?.borderColor} border flex items-center justify-center flex-shrink-0`}>
                            <Icon className={`w-7 h-7 ${config?.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                                  {quote.projectName}
                                </h3>
                                <p className="text-sm text-slate-500 mt-0.5">{quote.clientName}</p>
                              </div>
                              <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors" />
                            </div>
                            <div className="flex items-center gap-3 mt-3">
                              <Badge variant="outline" className={config?.badge}>
                                <Icon className="w-3 h-3 mr-1" />
                                {config?.label}
                              </Badge>
                              <span className="text-sm font-semibold text-slate-900">
                                {formatCurrency(quote.totalAmount, quote.currency)}
                              </span>
                              <span className="text-sm text-slate-400">•</span>
                              <span className="text-sm text-slate-500">
                                {formatRelativeTime(quote.updatedAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right Column - Quick Actions */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900">Acciones Rápidas</h2>
            </div>

            <div className="space-y-3">
              {/* Nueva Cotización */}
              <Link href="/quotes/new" className="group block">
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white hover:shadow-xl hover:shadow-slate-900/20 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Plus className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">Nueva Cotización</h3>
                      <p className="text-white/60 text-sm mt-1">Crea desde cero un presupuesto detallado</p>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-white/40 group-hover:text-white transition-colors" />
                  </div>
                </div>
              </Link>

              {/* Usar Plantilla */}
              <Link href="/templates" className="group block">
                <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-lg hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Sparkles className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">Usar Plantilla</h3>
                      <p className="text-slate-500 text-sm mt-1">Comienza con una base preconfigurada</p>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                  </div>
                </div>
              </Link>

              {/* Catálogo */}
              <Link href="/catalog" className="group block">
                <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-lg hover:border-emerald-200 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <FolderOpen className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">Catálogo Tecnológico</h3>
                      <p className="text-slate-500 text-sm mt-1">Explora componentes y servicios</p>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 transition-colors" />
                  </div>
                </div>
              </Link>

              {/* Perfil */}
              <Link href="/profile" className="group block">
                <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-6 hover:shadow-lg hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <User className="w-6 h-6 text-slate-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900">Configurar Perfil</h3>
                      <p className="text-slate-500 text-sm mt-1">Actualiza tus datos y preferencias</p>
                    </div>
                    <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors" />
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-dashed border-slate-200 p-12 text-center">
      {/* Decorative elements */}
      <div className="absolute top-4 right-4 w-20 h-20 bg-blue-400/10 rounded-full blur-2xl" />
      <div className="absolute bottom-4 left-4 w-16 h-16 bg-indigo-400/10 rounded-full blur-2xl" />

      <div className="relative">
        <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
          <FileText className="w-10 h-10 text-slate-500" />
        </div>
        <h3 className="text-xl font-semibold text-slate-900 mb-2">
          Comienza con tu primera cotización
        </h3>
        <p className="text-slate-500 mb-8 max-w-sm mx-auto">
          Crea presupuestos profesionales en minutos con nuestras plantillas y catálogo tecnológico
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/quotes/new">
            <Button size="lg" className="gap-2 shadow-lg shadow-slate-900/20">
              <Plus className="w-4 h-4" />
              Crear Cotización
            </Button>
          </Link>
          <Link href="/templates">
            <Button variant="outline" size="lg" className="gap-2">
              <Sparkles className="w-4 h-4" />
              Ver Plantillas
            </Button>
          </Link>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-200">
          <p className="text-sm text-slate-400 mb-4">¿Necesitas ayuda para comenzar?</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link href="/catalog">
              <Button variant="ghost" size="sm" className="text-slate-600">
                Explorar catálogo
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}