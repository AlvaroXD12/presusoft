import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const isOnDashboard = req.nextUrl.pathname.startsWith("/dashboard")
  const isOnQuotes = req.nextUrl.pathname.startsWith("/quotes")
  const isOnCatalog = req.nextUrl.pathname.startsWith("/catalog")
  const isOnTemplates = req.nextUrl.pathname.startsWith("/templates")
  const isOnProfile = req.nextUrl.pathname.startsWith("/profile")
  const isOnApi = req.nextUrl.pathname.startsWith("/api")
  
  const protectedRoutes = isOnDashboard || isOnQuotes || isOnCatalog || isOnTemplates || isOnProfile

  if (protectedRoutes && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.nextUrl))
  }

  if (isOnApi && !isLoggedIn && 
      !req.nextUrl.pathname.includes("/auth/register") && 
      !req.nextUrl.pathname.includes("/api/auth/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/dashboard/:path*", "/quotes/:path*", "/catalog/:path*", "/templates/:path*", "/profile/:path*", "/api/:path*"],
}
