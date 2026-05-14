import { db } from "../src/lib/db"
import { Prisma } from "@prisma/client"

async function main() {
  console.log("Starting seed...")

  // Clean existing data
  await db.quoteTeamMember.deleteMany()
  await db.quoteItem.deleteMany()
  await db.quote.deleteMany()
  await db.techComponent.deleteMany()
  await db.techCategory.deleteMany()
  await db.template.deleteMany()
  await db.role.deleteMany()
  await db.session.deleteMany()
  await db.account.deleteMany()
  await db.verificationToken.deleteMany()
  await db.user.deleteMany()

  console.log("Cleaned existing data")

  // Create Tech Categories
  const categories = await Promise.all([
    db.techCategory.create({
      data: { name: "Frontend", slug: "frontend", sortOrder: 1, icon: "Code" },
    }),
    db.techCategory.create({
      data: { name: "Backend", slug: "backend", sortOrder: 2, icon: "Server" },
    }),
    db.techCategory.create({
      data: { name: "Base de Datos", slug: "database", sortOrder: 3, icon: "Database" },
    }),
    db.techCategory.create({
      data: { name: "Infraestructura", slug: "infraestructura", sortOrder: 4, icon: "Cloud" },
    }),
    db.techCategory.create({
      data: { name: "Autenticación", slug: "autenticacion", sortOrder: 5, icon: "Lock" },
    }),
    db.techCategory.create({
      data: { name: "Despliegue", slug: "despliegue", sortOrder: 6, icon: "Rocket" },
    }),
    db.techCategory.create({
      data: { name: "CI/CD", slug: "cicd", sortOrder: 7, icon: "Workflow" },
    }),
    db.techCategory.create({
      data: { name: "Monitoreo", slug: "monitoreo", sortOrder: 8, icon: "Monitor" },
    }),
    db.techCategory.create({
      data: { name: "Correo y Notificaciones", slug: "correo", sortOrder: 9, icon: "Mail" },
    }),
    db.techCategory.create({
      data: { name: "Storage", slug: "storage", sortOrder: 10, icon: "HardDrive" },
    }),
    db.techCategory.create({
      data: { name: "Dominio y DNS", slug: "dominio", sortOrder: 11, icon: "Globe" },
    }),
    db.techCategory.create({
      data: { name: "Analytics", slug: "analytics", sortOrder: 12, icon: "BarChart" },
    }),
  ])
  console.log("Created categories")

  // Create Tech Components
  const components = [
    // Frontend
    { categoryId: categories[0].id, name: "React", description: "Biblioteca JavaScript para interfaces de usuario", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[0].id, name: "Next.js", description: "Framework React con SSR y SSG", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[0].id, name: "Vue.js", description: "Framework progresivo para construir interfaces", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "LOW" },
    { categoryId: categories[0].id, name: "Angular", description: "Platforma de desarrollo web", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "HIGH" },
    { categoryId: categories[0].id, name: "Svelte", description: "Framework JS compilado", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "LOW" },
    { categoryId: categories[0].id, name: "Tailwind CSS", description: "Framework CSS utility-first", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },

    // Backend
    { categoryId: categories[1].id, name: "Node.js", description: "Runtime JavaScript del lado del servidor", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[1].id, name: "NestJS", description: "Framework Node.js progresivo", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[1].id, name: "Express.js", description: "Framework web Node.js minimalista", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "LOW" },
    { categoryId: categories[1].id, name: "Laravel", description: "Framework PHP elegante", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "MEDIUM" },
    { categoryId: categories[1].id, name: "Django", description: "Framework Python de alto nivel", isOpenSource: true, licenseType: "BSD", pricingModel: "FREE", implementationComplexity: "MEDIUM" },
    { categoryId: categories[1].id, name: "Spring Boot", description: "Framework Java para aplicaciones empresariales", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", implementationComplexity: "HIGH" },
    { categoryId: categories[1].id, name: ".NET", description: "Plataforma de desarrollo Microsoft", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "MEDIUM" },
    { categoryId: categories[1].id, name: "FastAPI", description: "Framework Python moderno y rápido", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },

    // Database
    { categoryId: categories[2].id, name: "PostgreSQL", description: "Sistema de base de datos objeto-relacional", isOpenSource: true, licenseType: "PostgreSQL", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[2].id, name: "MySQL", description: "Sistema de gestión de bases de datos relacional", isOpenSource: true, licenseType: "GPL", pricingModel: "FREE", implementationComplexity: "LOW" },
    { categoryId: categories[2].id, name: "MongoDB", description: "Base de datos NoSQL orientada a documentos", isOpenSource: true, licenseType: "SSPL", pricingModel: "FREE_TIER", monthlyCost: 0, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[2].id, name: "SQL Server", description: "Sistema de gestión de bases de datos de Microsoft", isOpenSource: false, licenseType: "Commercial", pricingModel: "PER_INSTANCE", provider: "Microsoft", monthlyCost: 75, implementationComplexity: "MEDIUM" },
    { categoryId: categories[2].id, name: "Redis", description: "Almacén de estructura de datos en memoria", isOpenSource: true, licenseType: "BSD", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[2].id, name: "Supabase", description: "Alternativa open source a Firebase", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE_TIER", isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[2].id, name: "PlanetScale", description: "Base de datos MySQL serverless", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "PlanetScale", monthlyCost: 0, implementationComplexity: "LOW" },

    // Infraestructura
    { categoryId: categories[3].id, name: "AWS EC2", description: "Computación en la nube de Amazon", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Amazon", monthlyCost: 25, isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[3].id, name: "AWS Lambda", description: "Computación sin servidor", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Amazon", monthlyCost: 0, isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[3].id, name: "Vercel", description: "Plataforma para frontend moderno", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Vercel", monthlyCost: 0, isRecommended: true, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[3].id, name: "Netlify", description: "Plataforma de entrega moderna", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Netlify", monthlyCost: 0, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[3].id, name: "DigitalOcean", description: "Cloud computing simplificado", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "DigitalOcean", monthlyCost: 5, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[3].id, name: "Azure", description: "Servicios en la nube de Microsoft", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Microsoft", monthlyCost: 25, implementationComplexity: "MEDIUM" },
    { categoryId: categories[3].id, name: "Google Cloud", description: "Cloud computing de Google", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Google", monthlyCost: 25, implementationComplexity: "MEDIUM" },
    { categoryId: categories[3].id, name: "Railway", description: "Plataforma de despliegue moderno", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Railway", monthlyCost: 0, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[3].id, name: "Render", description: "Cloud para desarrolladores", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Render", monthlyCost: 0, implementationComplexity: "VERY_LOW" },

    // Autenticación
    { categoryId: categories[4].id, name: "NextAuth.js", description: "Autenticación para Next.js", isOpenSource: true, licenseType: "ISC", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[4].id, name: "Auth0", description: "Plataforma de autenticación", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Auth0", monthlyCost: 0, implementationComplexity: "LOW" },
    { categoryId: categories[4].id, name: "Firebase Auth", description: "Servicio de autenticación de Firebase", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Google", monthlyCost: 0, implementationComplexity: "LOW" },
    { categoryId: categories[4].id, name: "Keycloak", description: "Proveedor de identidad y acceso", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", implementationComplexity: "MEDIUM" },
    { categoryId: categories[4].id, name: "Clerk", description: "Autenticación y gestión de usuarios", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Clerk", monthlyCost: 0, isRecommended: true, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[4].id, name: "Supabase Auth", description: "Autenticación de Supabase", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },

    // Despliegue
    { categoryId: categories[5].id, name: "Docker", description: "Plataforma de contenedores", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[5].id, name: "Kubernetes", description: "Orquestación de contenedores", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", implementationComplexity: "VERY_HIGH" },
    { categoryId: categories[5].id, name: "Vercel", description: "Despliegue para Next.js y más", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Vercel", monthlyCost: 0, isRecommended: true, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[5].id, name: "PM2", description: "Gestor de procesos de producción", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "LOW" },
    { categoryId: categories[5].id, name: "Nginx", description: "Servidor web de alto rendimiento", isOpenSource: true, licenseType: "BSD", pricingModel: "FREE", implementationComplexity: "MEDIUM" },

    // CI/CD
    { categoryId: categories[6].id, name: "GitHub Actions", description: "Automatización de CI/CD", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "GitHub", monthlyCost: 0, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[6].id, name: "GitLab CI", description: "CI/CD integrado de GitLab", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[6].id, name: "Jenkins", description: "Servidor de automatización open source", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "MEDIUM" },
    { categoryId: categories[6].id, name: "CircleCI", description: "Plataforma de CI/CD", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "CircleCI", monthlyCost: 0, implementationComplexity: "LOW" },
    { categoryId: categories[6].id, name: "Vercel", description: "CI/CD integrado con despliegues", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Vercel", monthlyCost: 0, isRecommended: true, implementationComplexity: "VERY_LOW" },

    // Monitoreo
    { categoryId: categories[7].id, name: "Sentry", description: "Monitoreo de errores", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Sentry", monthlyCost: 0, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[7].id, name: "Datadog", description: "Plataforma de monitoreo cloud", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Datadog", monthlyCost: 0, implementationComplexity: "MEDIUM" },
    { categoryId: categories[7].id, name: "Grafana", description: "Plataforma de visualización y monitoreo", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[7].id, name: "Prometheus", description: "Sistema de monitoreo y alertas", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[7].id, name: "New Relic", description: "Observabilidad completa", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "New Relic", monthlyCost: 0, implementationComplexity: "LOW" },
    { categoryId: categories[7].id, name: "PM2", description: "Monitoreo de procesos Node.js", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", implementationComplexity: "LOW" },

    // Correo
    { categoryId: categories[8].id, name: "SendGrid", description: "API de correo electrónico", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Twilio", monthlyCost: 0, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[8].id, name: "Mailgun", description: "API de correo para desarrolladores", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Mailgun", monthlyCost: 0, implementationComplexity: "LOW" },
    { categoryId: categories[8].id, name: "Resend", description: "API de correo moderna", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Resend", monthlyCost: 0, isRecommended: true, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[8].id, name: "AWS SES", description: "Servicio de correo de AWS", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Amazon", monthlyCost: 0, implementationComplexity: "MEDIUM" },
    { categoryId: categories[8].id, name: "Postmark", description: "Correo transaccional confiable", isOpenSource: false, licenseType: "Commercial", pricingModel: "PER_USER", provider: "Postmark", monthlyCost: 10, implementationComplexity: "LOW" },
    { categoryId: categories[8].id, name: "Twilio", description: "Comunicación y notificaciones", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Twilio", monthlyCost: 1, implementationComplexity: "LOW" },

    // Storage
    { categoryId: categories[9].id, name: "AWS S3", description: "Almacenamiento de objetos en la nube", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Amazon", monthlyCost: 5, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[9].id, name: "Cloudinary", description: "Gestión de medios y imágenes", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Cloudinary", monthlyCost: 0, isRecommended: true, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[9].id, name: "UploadThing", description: "Upload de archivos para Next.js", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "UploadThing", monthlyCost: 0, isRecommended: true, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[9].id, name: "MinIO", description: "Almacenamiento de objetos compatible con S3", isOpenSource: true, licenseType: "Apache-2.0", pricingModel: "FREE", implementationComplexity: "MEDIUM" },
    { categoryId: categories[9].id, name: "R2", description: "Almacenamiento sin egress fees", isOpenSource: false, licenseType: "Commercial", pricingModel: "USAGE_BASED", provider: "Cloudflare", monthlyCost: 5, implementationComplexity: "LOW" },

    // Dominio
    { categoryId: categories[10].id, name: "Cloudflare", description: "CDN y protección DNS", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Cloudflare", monthlyCost: 0, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[10].id, name: "GoDaddy", description: "Registro de dominios", isOpenSource: false, licenseType: "Commercial", pricingModel: "ANNUAL", provider: "GoDaddy", annualCost: 12, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[10].id, name: "Namecheap", description: "Registro de dominios económico", isOpenSource: false, licenseType: "Commercial", pricingModel: "ANNUAL", provider: "Namecheap", annualCost: 8, implementationComplexity: "VERY_LOW" },
    { categoryId: categories[10].id, name: "Vercel Domains", description: "Gestión de dominios en Vercel", isOpenSource: false, licenseType: "Commercial", pricingModel: "ANNUAL", provider: "Vercel", annualCost: 20, implementationComplexity: "VERY_LOW" },

    // Analytics
    { categoryId: categories[11].id, name: "Google Analytics 4", description: "Análisis web de Google", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE", provider: "Google", monthlyCost: 0, isRecommended: true, implementationComplexity: "LOW" },
    { categoryId: categories[11].id, name: "PostHog", description: "Product analytics open source", isOpenSource: true, licenseType: "MIT", pricingModel: "FREE", isRecommended: true, implementationComplexity: "MEDIUM" },
    { categoryId: categories[11].id, name: "Mixpanel", description: "Análisis de producto", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Mixpanel", monthlyCost: 0, implementationComplexity: "LOW" },
    { categoryId: categories[11].id, name: "Amplitude", description: "Inteligencia de producto", isOpenSource: false, licenseType: "Commercial", pricingModel: "FREE_TIER", provider: "Amplitude", monthlyCost: 0, implementationComplexity: "LOW" },
    { categoryId: categories[11].id, name: "Plausible", description: "Analytics simple y respetuoso con la privacidad", isOpenSource: false, licenseType: "Commercial", pricingModel: "PER_INSTANCE", provider: "Plausible", monthlyCost: 9, implementationComplexity: "VERY_LOW" },
  ]

  for (const comp of components) {
    await db.techComponent.create({
      data: {
        categoryId: comp.categoryId,
        name: comp.name,
        description: comp.description,
        isOpenSource: comp.isOpenSource,
        licenseType: comp.licenseType,
        pricingModel: comp.pricingModel as any,
        monthlyCost: comp.monthlyCost || 0,
        annualCost: comp.annualCost || 0,
        provider: comp.provider,
        isRecommended: comp.isRecommended || false,
        implementationComplexity: comp.implementationComplexity as any,
      },
    })
  }
  console.log(`Created ${components.length} tech components`)

  // Create Roles
  const roles = await Promise.all([
    db.role.create({ data: { name: "Frontend Developer", seniority: "JUNIOR", hourlyRate: 20, monthlyRate: 3200, productivityFactor: 0.7 } }),
    db.role.create({ data: { name: "Frontend Developer", seniority: "MID", hourlyRate: 30, monthlyRate: 4800, productivityFactor: 0.85 } }),
    db.role.create({ data: { name: "Frontend Developer", seniority: "SENIOR", hourlyRate: 45, monthlyRate: 7200, productivityFactor: 1.0 } }),
    db.role.create({ data: { name: "Frontend Developer", seniority: "LEAD", hourlyRate: 60, monthlyRate: 9600, productivityFactor: 1.15 } }),
    db.role.create({ data: { name: "Backend Developer", seniority: "JUNIOR", hourlyRate: 22, monthlyRate: 3500, productivityFactor: 0.7 } }),
    db.role.create({ data: { name: "Backend Developer", seniority: "MID", hourlyRate: 35, monthlyRate: 5600, productivityFactor: 0.85 } }),
    db.role.create({ data: { name: "Backend Developer", seniority: "SENIOR", hourlyRate: 50, monthlyRate: 8000, productivityFactor: 1.0 } }),
    db.role.create({ data: { name: "Backend Developer", seniority: "LEAD", hourlyRate: 65, monthlyRate: 10400, productivityFactor: 1.15 } }),
    db.role.create({ data: { name: "Full Stack Developer", seniority: "MID", hourlyRate: 40, monthlyRate: 6400, productivityFactor: 0.85 } }),
    db.role.create({ data: { name: "Full Stack Developer", seniority: "SENIOR", hourlyRate: 55, monthlyRate: 8800, productivityFactor: 1.0 } }),
    db.role.create({ data: { name: "UI/UX Designer", seniority: "JUNIOR", hourlyRate: 20, monthlyRate: 3200, productivityFactor: 0.7 } }),
    db.role.create({ data: { name: "UI/UX Designer", seniority: "MID", hourlyRate: 35, monthlyRate: 5600, productivityFactor: 0.85 } }),
    db.role.create({ data: { name: "UI/UX Designer", seniority: "SENIOR", hourlyRate: 50, monthlyRate: 8000, productivityFactor: 1.0 } }),
    db.role.create({ data: { name: "QA Engineer", seniority: "JUNIOR", hourlyRate: 18, monthlyRate: 2880, productivityFactor: 0.7 } }),
    db.role.create({ data: { name: "QA Engineer", seniority: "MID", hourlyRate: 28, monthlyRate: 4480, productivityFactor: 0.85 } }),
    db.role.create({ data: { name: "QA Engineer", seniority: "SENIOR", hourlyRate: 40, monthlyRate: 6400, productivityFactor: 1.0 } }),
    db.role.create({ data: { name: "Project Manager", seniority: "MID", hourlyRate: 40, monthlyRate: 6400, productivityFactor: 0.9 } }),
    db.role.create({ data: { name: "Project Manager", seniority: "SENIOR", hourlyRate: 55, monthlyRate: 8800, productivityFactor: 1.0 } }),
    db.role.create({ data: { name: "DevOps Engineer", seniority: "SENIOR", hourlyRate: 60, monthlyRate: 9600, productivityFactor: 1.0 } }),
    db.role.create({ data: { name: "Tech Lead", seniority: "LEAD", hourlyRate: 75, monthlyRate: 12000, productivityFactor: 1.2 } }),
  ])
  console.log(`Created ${roles.length} roles`)

  // Create Templates
  const templates = await Promise.all([
    db.template.create({
      data: {
        name: "Landing Page",
        slug: "landing-page",
        description: "Página de aterrizaje profesional con diseño responsive, formulario de contacto e integración con analytics",
        projectType: "Web",
        baseHours: 40,
        minBudget: 800,
        maxBudget: 2000,
        suggestedComplexity: "LOW",
        suggestedStackSummary: "Next.js,Tailwind CSS,Vercel,Cloudflare",
        features: "Diseño responsive,Formulario de contacto,SEO básico,Analytics,Animaciones",
      },
    }),
    db.template.create({
      data: {
        name: "Web Corporativa",
        slug: "web-corporativa",
        description: "Sitio web empresarial con múltiples páginas, blog, formulario de contacto y panel de administración",
        projectType: "Web",
        baseHours: 120,
        minBudget: 3000,
        maxBudget: 6000,
        suggestedComplexity: "MEDIUM",
        suggestedStackSummary: "Next.js,PostgreSQL,Tailwind CSS,Vercel,Cloudflare",
        features: "Multi-página,Blog,Panel admin,SEO,Formularios,Analytics",
      },
    }),
    db.template.create({
      data: {
        name: "E-commerce Básico",
        slug: "ecommerce-basico",
        description: "Tienda online con catálogo de productos, carrito de compras, pagos básicos y panel de administración",
        projectType: "E-commerce",
        baseHours: 200,
        minBudget: 5000,
        maxBudget: 12000,
        suggestedComplexity: "HIGH",
        suggestedStackSummary: "Next.js,PostgreSQL,Stripe,Cloudinary,AWS S3",
        features: "Catálogo,Carrito,Pagos,Inventario,Panel admin,Email transactional",
      },
    }),
    db.template.create({
      data: {
        name: "Sistema Administrativo",
        slug: "sistema-administrativo",
        description: "Sistema de gestión empresarial con módulos de usuarios, reportes, dashboards y gestión de datos",
        projectType: "Sistema",
        baseHours: 300,
        minBudget: 8000,
        maxBudget: 20000,
        suggestedComplexity: "HIGH",
        suggestedStackSummary: "React,NestJS,PostgreSQL,Docker,Vercel",
        features: "CRUD completo,Reportes,Dashboards,Roles y permisos,Import/Export",
      },
    }),
    db.template.create({
      data: {
        name: "SaaS Multiusuario",
        slug: "saas-multiusuario",
        description: "Aplicación SaaS con autenticación multi-tenant, suscripciones, dashboard y panel de administración",
        projectType: "SaaS",
        baseHours: 400,
        minBudget: 15000,
        maxBudget: 40000,
        suggestedComplexity: "VERY_HIGH",
        suggestedStackSummary: "Next.js,NestJS,PostgreSQL,Stripe,Auth0,Sentry",
        features: "Multi-tenant,Subsripciones,Webhooks,Dashboard,API,Analytics",
      },
    }),
    db.template.create({
      data: {
        name: "CRM",
        slug: "crm",
        description: "Sistema de gestión de relaciones con clientes con pipeline de ventas, contactos, tareas y reportes",
        projectType: "CRM",
        baseHours: 350,
        minBudget: 10000,
        maxBudget: 25000,
        suggestedComplexity: "HIGH",
        suggestedStackSummary: "React,NestJS,PostgreSQL,Redis,S3",
        features: "Pipeline,Kanban,Contactos,Tareas,Reportes,Email integration",
      },
    }),
    db.template.create({
      data: {
        name: "App Móvil con Backend",
        slug: "app-movil-backend",
        description: "Aplicación móvil nativa o híbrida con backend API REST, base de datos y panel administrativo",
        projectType: "App Móvil",
        baseHours: 300,
        minBudget: 8000,
        maxBudget: 18000,
        suggestedComplexity: "HIGH",
        suggestedStackSummary: "React Native,Node.js,PostgreSQL,AWS,Firebase",
        features: "App móvil,API REST,Push notifications,Backend admin,Database",
      },
    }),
    db.template.create({
      data: {
        name: "Marketplace",
        slug: "marketplace",
        description: "Plataforma de compraventa con múltiples vendedores, pagos, gestión de pedidos y comisiones",
        projectType: "Marketplace",
        baseHours: 500,
        minBudget: 20000,
        maxBudget: 50000,
        suggestedComplexity: "VERY_HIGH",
        suggestedStackSummary: "Next.js,NestJS,PostgreSQL,Stripe,AWS,S3",
        features: "Multi-vendedor,Pagos split,Wallet,Reviews,Panel vendor,Admin",
      },
    }),
    db.template.create({
      data: {
        name: "Plataforma Educativa",
        slug: "plataforma-educativa",
        description: "Plataforma de e-learning con cursos, videos, quizzes, progreso de estudiantes y certificados",
        projectType: "SaaS",
        baseHours: 400,
        minBudget: 12000,
        maxBudget: 30000,
        suggestedComplexity: "VERY_HIGH",
        suggestedStackSummary: "Next.js,NestJS,MongoDB,AWS S3,Stripe,Cloudfront",
        features: "Cursos,Videos,Quizzes,Certificados,Progreso,Foros",
      },
    }),
    db.template.create({
      data: {
        name: "API RESTful",
        slug: "api-restful",
        description: "Backend API REST con autenticación, documentación, tests y despliegues automatizados",
        projectType: "Backend",
        baseHours: 80,
        minBudget: 2000,
        maxBudget: 5000,
        suggestedComplexity: "MEDIUM",
        suggestedStackSummary: "Node.js,PostgreSQL,Docker,GitHub Actions,AWS Lambda",
        features: "REST API,Auth,Documentation,Tests,CI/CD,Monitoring",
      },
    }),
  ])
  console.log(`Created ${templates.length} templates`)

  console.log("Seed completed successfully!")
}

main()
  .catch((e) => {
    console.error("Seed error:", e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
