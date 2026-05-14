# PresuSoft

Sistema de generación de presupuestos y cotizaciones para proyectos de software, sistemas e infraestructura tecnológica.

## Características

- **Autenticación**: Registro e inicio de sesión de usuarios
- **Gestión de Cotizaciones**: Crear, editar, duplicar y eliminar cotizaciones
- **Catálogo Tecnológico**: Componentes de infraestructura, licencias y servicios
- **Plantillas**: Plantillas predefinidas para diferentes tipos de proyectos
- **Cálculos Automáticos**: Costos de desarrollo, infraestructura, licencias, contingencia y margen
- **Equipo de Trabajo**: Definición de roles, tarifas y duración
- **Dashboard**: Resumen de cotizaciones y estadísticas

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **shadcn/ui**
- **Prisma ORM**
- **PostgreSQL**
- **NextAuth.js**
- **Zod**
- **React Hook Form**

## Requisitos

- Node.js 18+
- PostgreSQL 14+
- npm o yarn

## Instalación

1. **Clonar el repositorio**

```bash
cd presusoft
```

2. **Instalar dependencias**

```bash
npm install
```

3. **Configurar variables de entorno**

Copia el archivo `.env.example` a `.env` y configura tus variables:

```bash
cp .env.example .env
```

Edita `.env` con tu configuración de base de datos:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/presusoft?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="genera-una-clave-secreta-aqui"
```

Para generar una clave secreta:
```bash
openssl rand -base64 32
```

4. **Configurar la base de datos**

```bash
# Crear las tablas en la base de datos
npx prisma db push

# Opcional: Crear migraciones
npx prisma migrate dev
```

5. **Cargar datos iniciales (seed)**

```bash
npm run db:seed
```

Esto creará:
- Categorías tecnológicas
- Componentes de ejemplo (Open Source y comerciales)
- Roles con tarifas
- Plantillas de proyectos

6. **Ejecutar el servidor de desarrollo**

```bash
npm run dev
```

7. **Abrir en el navegador**

Visita [http://localhost:3000](http://localhost:3000)

## Estructura del Proyecto

```
presusoft/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Rutas de autenticación
│   │   ├── (dashboard)/       # Rutas protegidas
│   │   └── api/               # API routes
│   ├── components/
│   │   ├── ui/                # Componentes shadcn/ui
│   │   ├── auth/              # Componentes de auth
│   │   ├── quotes/            # Componentes de cotizaciones
│   │   └── dashboard/         # Componentes del dashboard
│   ├── lib/
│   │   ├── auth.ts            # Configuración de NextAuth
│   │   ├── db.ts              # Cliente de Prisma
│   │   ├── utils.ts           # Utilidades
│   │   └── validations/       # Esquemas Zod
│   └── modules/
│       ├── quotes/            # Lógica de negocio de cotizaciones
│       ├── users/             # Lógica de usuarios
│       ├── catalog/           # Lógica del catálogo
│       └── templates/         # Lógica de plantillas
└── prisma/
    ├── schema.prisma          # Schema de la base de datos
    └── seed.ts                # Datos iniciales
```

## Uso

### Crear una Cotización

1. Inicia sesión o regístrate
2. Ve al Dashboard
3. Click en "Nueva Cotización"
4. Completa los datos del proyecto:
   - Datos generales (nombre, cliente, tipo)
   - Equipo de trabajo (roles, tarifas)
   - Stack tecnológico (infraestructura, licencias)
   - Parámetros de costo (complejidad, riesgo)
   - Notas adicionales
5. El resumen se calcula automáticamente
6. Guarda la cotización

### Gestionar Cotizaciones

- **Ver**: Click en cualquier cotización para ver detalles
- **Editar**: Modifica cualquier aspecto de la cotización
- **Duplicar**: Crea una copia de una cotización existente
- **Cambiar estado**: Borrador → Enviado → Aprobado/Rechazado

## Scripts Disponibles

```bash
npm run dev          # Iniciar servidor de desarrollo
npm run build        # Construir para producción
npm run start        # Iniciar servidor de producción
npm run lint         # Ejecutar linter
npm run db:push      # Sincronizar schema con DB
npm run db:migrate   # Crear migraciones
npm run db:seed      # Cargar datos iniciales
npm run db:studio    # Abrir Prisma Studio
```

## Licencia

MIT
