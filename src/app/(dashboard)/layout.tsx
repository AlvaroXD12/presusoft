import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { logout } from "@/app/actions/logout"
import { 
  LayoutDashboard, 
  FileText, 
  FolderOpen, 
  Settings,
  LogOut,
  Calculator
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Cotizaciones", href: "/quotes", icon: FileText },
  { name: "Catálogo", href: "/catalog", icon: FolderOpen },
  { name: "Plantillas", href: "/templates", icon: Calculator },
  { name: "Perfil", href: "/profile", icon: Settings },
]

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login")
  }

  const userName = session.user.name || session.user.email || "U"
  const initials = userName.substring(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="flex h-16 items-center border-b bg-white px-6 shadow-sm">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-xl text-primary">
            <Calculator className="w-6 h-6" />
            PresuSoft
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <item.icon className="w-4 h-4" />
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {initials}
              </AvatarFallback>
            </Avatar>
            <span className="hidden md:block text-sm font-medium">
              {session.user.name || session.user.email}
            </span>
          </div>
          <form action={logout}>
            <Button variant="ghost" size="icon" type="submit">
              <LogOut className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
      <main className="p-6">
        {children}
      </main>
    </div>
  )
}
