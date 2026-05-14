"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Plus,
  Trash2,
  Save,
  Loader2,
  FileText,
  Users,
  Cpu,
  DollarSign,
  StickyNote,
  TrendingUp,
  Shield,
  Zap,
  ChevronRight,
  Calculator,
} from "lucide-react"

const quoteFormSchema = z.object({
  clientName: z.string().min(1, "El nombre del cliente es requerido"),
  projectName: z.string().min(1, "El nombre del proyecto es requerido"),
  description: z.string().optional(),
  projectType: z.string().optional(),
  currency: z.enum(["USD", "EUR", "MXN", "COP", "ARS"]).default("USD"),
  durationValue: z.number().min(1).optional(),
  durationUnit: z.enum(["WEEKS", "MONTHS"]).optional(),
  complexityLevel: z.enum(["VERY_LOW", "LOW", "MEDIUM", "HIGH", "VERY_HIGH"]).default("MEDIUM"),
  riskLevel: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  urgencyLevel: z.enum(["NORMAL", "URGENT", "VERY_URGENT"]).default("NORMAL"),
  estimatedHours: z.number().min(0).default(160),
  contingencyPercent: z.number().min(0).max(100).default(10),
  marginPercent: z.number().min(0).max(100).default(20),
  observations: z.string().optional(),
  assumptions: z.string().optional(),
  exclusions: z.string().optional(),
  status: z.enum(["DRAFT", "SENT", "APPROVED", "REJECTED"]).optional(),
})

type QuoteFormValues = z.infer<typeof quoteFormSchema>

interface TeamMember {
  roleName: string
  seniority: "JUNIOR" | "MID" | "SENIOR" | "LEAD"
  peopleCount: number
  hoursPerWeek: number
  durationWeeks: number
  hourlyRate: number
  monthlyRate: number
}

interface QuoteItem {
  name: string
  category: string
  monthlyCost: number
  annualCost: number
  quantity: number
  months: number
}

const complexityOptions = [
  { value: "VERY_LOW", label: "Muy Baja", factor: 1.0 },
  { value: "LOW", label: "Baja", factor: 1.1 },
  { value: "MEDIUM", label: "Media", factor: 1.25 },
  { value: "HIGH", label: "Alta", factor: 1.5 },
  { value: "VERY_HIGH", label: "Muy Alta", factor: 1.8 },
]

const riskOptions = [
  { value: "LOW", label: "Bajo", factor: 1.0 },
  { value: "MEDIUM", label: "Medio", factor: 1.1 },
  { value: "HIGH", label: "Alto", factor: 1.25 },
]

const urgencyOptions = [
  { value: "NORMAL", label: "Normal", factor: 1.0 },
  { value: "URGENT", label: "Urgente", factor: 1.2 },
  { value: "VERY_URGENT", label: "Muy Urgente", factor: 1.35 },
]

const projectTypes = [
  "Landing Page",
  "Web Corporativa",
  "Sistema Administrativo",
  "E-commerce",
  "CRM",
  "ERP",
  "SaaS Multiusuario",
  "App Móvil con Backend",
  "Marketplace",
  "Plataforma Educativa",
  "Blog / CMS",
  "Portal de Noticias",
  "Otro",
]

const tabs = [
  { id: "general", label: "General", icon: FileText },
  { id: "team", label: "Equipo", icon: Users },
  { id: "tech", label: "Tech Stack", icon: Cpu },
  { id: "costs", label: "Costos", icon: DollarSign },
  { id: "notes", label: "Notas", icon: StickyNote },
]

// Shared input class matching login page design
const inputClass = "h-12 px-4 bg-slate-50 border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all duration-200"
const labelClass = "text-sm font-medium text-slate-700"
const textareaClass = "px-4 py-3 bg-slate-50 border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-all duration-200 resize-none"

interface QuoteFormProps {
  initialData?: QuoteFormValues & { teamMembers?: TeamMember[]; items?: QuoteItem[] }
  quoteId?: string
}

export function QuoteForm({ initialData, quoteId }: QuoteFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("general")

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: initialData || {
      clientName: "",
      projectName: "",
      description: "",
      projectType: "",
      currency: "USD",
      durationValue: 4,
      durationUnit: "WEEKS",
      complexityLevel: "MEDIUM",
      riskLevel: "MEDIUM",
      urgencyLevel: "NORMAL",
      estimatedHours: 160,
      contingencyPercent: 10,
      marginPercent: 20,
      observations: "",
      assumptions: "",
      exclusions: "",
    },
  })

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(initialData?.teamMembers || [])
  const [items, setItems] = useState<QuoteItem[]>(initialData?.items || [])

  const watchComplexity = useWatch({ control: form.control, name: "complexityLevel" })
  const watchRisk = useWatch({ control: form.control, name: "riskLevel" })
  const watchUrgency = useWatch({ control: form.control, name: "urgencyLevel" })
  const watchEstimatedHours = useWatch({ control: form.control, name: "estimatedHours" }) || 0
  const watchContingencyPercent = useWatch({ control: form.control, name: "contingencyPercent" }) || 10
  const watchMarginPercent = useWatch({ control: form.control, name: "marginPercent" }) || 20

  const calculateTotals = useCallback(() => {
    const complexityFactor = complexityOptions.find(o => o.value === watchComplexity)?.factor || 1
    const riskFactor = riskOptions.find(o => o.value === watchRisk)?.factor || 1
    const urgencyFactor = urgencyOptions.find(o => o.value === watchUrgency)?.factor || 1

    const baseHourlyRate = 40
    const developmentCost = watchEstimatedHours * baseHourlyRate * complexityFactor * riskFactor * urgencyFactor

    const teamCost = teamMembers.reduce((total, member) => {
      return total + (member.hourlyRate * member.hoursPerWeek * member.durationWeeks * member.peopleCount)
    }, 0)

    const finalDevelopmentCost = teamCost > 0 ? teamCost * complexityFactor * riskFactor * urgencyFactor : developmentCost

    const infrastructureCost = items
      .filter((item) => item.category === "infraestructura")
      .reduce((total, item) => total + (item.monthlyCost || 0) * (item.months || 1) * (item.quantity || 1), 0)

    const licenseCost = items
      .filter((item) => item.category === "licencia")
      .reduce((total, item) => total + (item.annualCost || 0) * (item.quantity || 1), 0)

    const subtotal = finalDevelopmentCost + infrastructureCost + licenseCost
    const contingency = subtotal * (watchContingencyPercent / 100)
    const subtotalWithContingency = subtotal + contingency
    const margin = subtotalWithContingency * (watchMarginPercent / 100)
    const total = subtotalWithContingency + margin

    return {
      development: Math.round(finalDevelopmentCost),
      infrastructure: Math.round(infrastructureCost),
      licenses: Math.round(licenseCost),
      contingency: Math.round(contingency),
      margin: Math.round(margin),
      total: Math.round(total),
    }
  }, [watchComplexity, watchRisk, watchUrgency, watchEstimatedHours, teamMembers, items, watchContingencyPercent, watchMarginPercent])

  const totals = calculateTotals()

  const onSubmit = async (data: QuoteFormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        ...data,
        teamMembers,
        items,
        totals,
      }

      const url = quoteId ? `/api/quotes/${quoteId}` : "/api/quotes"
      const method = quoteId ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error("Error saving quote")

      const result = await response.json()
      router.push(`/quotes/${result.quote?.id || quoteId}`)
    } catch (error) {
      console.error(error)
    } finally {
      setIsLoading(false)
    }
  }

  const addTeamMember = () => {
    setTeamMembers([...teamMembers, { roleName: "Developer", seniority: "MID", peopleCount: 1, hoursPerWeek: 40, durationWeeks: 4, hourlyRate: 40, monthlyRate: 0 }])
  }

  const removeTeamMember = (index: number) => {
    setTeamMembers(teamMembers.filter((_, i) => i !== index))
  }

  const updateTeamMember = (index: number, field: keyof TeamMember, value: string | number) => {
    const updated = [...teamMembers]
    updated[index] = { ...updated[index], [field]: value }
    setTeamMembers(updated)
  }

  const addItem = () => {
    setItems([...items, { name: "", category: "infraestructura", monthlyCost: 0, annualCost: 0, quantity: 1, months: 1 }])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: keyof QuoteItem, value: string | number) => {
    const updated = [...items]
    updated[index] = { ...updated[index], [field]: value }
    setItems(updated)
  }

  const currencySymbol = {
    USD: "$", EUR: "€", MXN: "$", COP: "$", ARS: "$",
  }[form.watch("currency") || "USD"]

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {quoteId ? "Editar Cotización" : "Nueva Cotización"}
            </h1>
            <p className="text-sm text-slate-500">
              Crea un presupuesto detallado para tu proyecto
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tab Navigation */}
          <div className="bg-white border border-slate-200 rounded-2xl p-1.5 shadow-sm">
            <div className="flex gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Tab: General */}
          {activeTab === "general" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">Datos del Proyecto</h2>
                <p className="text-sm text-slate-500 mt-1">Información básica de la cotización</p>
              </div>
              <div className="px-8 py-6 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="projectName" className={labelClass}>Nombre del Proyecto *</Label>
                    <Input id="projectName" {...form.register("projectName")} placeholder="Sistema de Gestión" className={inputClass} />
                    {form.formState.errors.projectName && <p className="text-sm text-red-600">{form.formState.errors.projectName.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="clientName" className={labelClass}>Cliente *</Label>
                    <Input id="clientName" {...form.register("clientName")} placeholder="Empresa ABC" className={inputClass} />
                    {form.formState.errors.clientName && <p className="text-sm text-red-600">{form.formState.errors.clientName.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className={labelClass}>Tipo de Proyecto</Label>
                  <Select value={form.watch("projectType")} onValueChange={(value) => form.setValue("projectType", value)}>
                    <SelectTrigger className={inputClass}><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger>
                    <SelectContent className="rounded-xl border-slate-200">
                      {projectTypes.map((type) => (<SelectItem key={type} value={type}>{type}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className={labelClass}>Descripción</Label>
                  <Textarea id="description" {...form.register("description")} placeholder="Describe brevemente el proyecto..." rows={3} className={textareaClass} />
                </div>

                <Separator className="bg-slate-100" />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-2">
                    <Label className={labelClass}>Moneda</Label>
                    <Select value={form.watch("currency")} onValueChange={(value) => form.setValue("currency", value as "USD" | "EUR" | "MXN" | "COP" | "ARS")}>
                      <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200">
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                        <SelectItem value="MXN">MXN ($)</SelectItem>
                        <SelectItem value="COP">COP ($)</SelectItem>
                        <SelectItem value="ARS">ARS ($)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>Duración</Label>
                    <div className="flex gap-2">
                      <Input type="number" {...form.register("durationValue", { valueAsNumber: true })} placeholder="4" className={inputClass} />
                      <Select value={form.watch("durationUnit")} onValueChange={(value) => form.setValue("durationUnit", value as "WEEKS" | "MONTHS")}>
                        <SelectTrigger className={`${inputClass} w-28 flex-shrink-0`}><SelectValue /></SelectTrigger>
                        <SelectContent className="rounded-xl border-slate-200">
                          <SelectItem value="WEEKS">Semanas</SelectItem>
                          <SelectItem value="MONTHS">Meses</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>Horas Estimadas</Label>
                    <Input type="number" {...form.register("estimatedHours", { valueAsNumber: true })} placeholder="160" className={inputClass} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Equipo */}
          {activeTab === "team" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Equipo de Trabajo</h2>
                  <p className="text-sm text-slate-500 mt-1">Define los roles y personas necesarias</p>
                </div>
                <Button
                  type="button"
                  onClick={addTeamMember}
                  className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 h-10 transition-all duration-200 hover:shadow-lg hover:shadow-slate-900/20 active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4 mr-2" />Agregar
                </Button>
              </div>
              <div className="px-8 py-6">
                {teamMembers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                      <Users className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-slate-500 font-medium">Sin miembros de equipo</p>
                    <p className="text-sm text-slate-400 mt-1">Agrega roles y personas al proyecto</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {teamMembers.map((member, index) => (
                      <div key={index} className="bg-slate-50 border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors duration-200">
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                          <div className="space-y-2">
                            <Label className={labelClass}>Rol</Label>
                            <Input value={member.roleName} onChange={(e) => updateTeamMember(index, "roleName", e.target.value)} placeholder="Frontend Dev" className={inputClass} />
                          </div>
                          <div className="space-y-2">
                            <Label className={labelClass}>Seniority</Label>
                            <Select value={member.seniority} onValueChange={(value) => updateTeamMember(index, "seniority", value)}>
                              <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                              <SelectContent className="rounded-xl border-slate-200">
                                <SelectItem value="JUNIOR">Junior</SelectItem>
                                <SelectItem value="MID">Mid</SelectItem>
                                <SelectItem value="SENIOR">Senior</SelectItem>
                                <SelectItem value="LEAD">Lead</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className={labelClass}>Personas</Label>
                            <Input type="number" value={member.peopleCount} onChange={(e) => updateTeamMember(index, "peopleCount", parseInt(e.target.value))} className={inputClass} />
                          </div>
                          <div className="space-y-2">
                            <Label className={labelClass}>$/Hora</Label>
                            <Input type="number" value={member.hourlyRate} onChange={(e) => updateTeamMember(index, "hourlyRate", parseFloat(e.target.value))} className={inputClass} />
                          </div>
                          <div className="space-y-2 flex items-end gap-2">
                            <div className="flex-1 space-y-2">
                              <Label className={labelClass}>Semanas</Label>
                              <Input type="number" value={member.durationWeeks} onChange={(e) => updateTeamMember(index, "durationWeeks", parseInt(e.target.value))} className={inputClass} />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeTeamMember(index)}
                              className="h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-xl text-red-400 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Tech Stack */}
          {activeTab === "tech" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Stack Tecnológico</h2>
                  <p className="text-sm text-slate-500 mt-1">Infraestructura, licencias y servicios</p>
                </div>
                <Button
                  type="button"
                  onClick={addItem}
                  className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 h-10 transition-all duration-200 hover:shadow-lg hover:shadow-slate-900/20 active:scale-[0.98]"
                >
                  <Plus className="w-4 h-4 mr-2" />Agregar
                </Button>
              </div>
              <div className="px-8 py-6">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                      <Cpu className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-slate-500 font-medium">Sin componentes tecnológicos</p>
                    <p className="text-sm text-slate-400 mt-1">Agrega infraestructura, licencias o servicios</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((item, index) => (
                      <div key={index} className="bg-slate-50 border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors duration-200">
                        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                          <div className="space-y-2 md:col-span-2">
                            <Label className={labelClass}>Nombre</Label>
                            <Input value={item.name} onChange={(e) => updateItem(index, "name", e.target.value)} placeholder="AWS EC2" className={inputClass} />
                          </div>
                          <div className="space-y-2">
                            <Label className={labelClass}>Categoría</Label>
                            <Select value={item.category} onValueChange={(value) => updateItem(index, "category", value)}>
                              <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                              <SelectContent className="rounded-xl border-slate-200">
                                <SelectItem value="infraestructura">Infraestructura</SelectItem>
                                <SelectItem value="licencia">Licencia</SelectItem>
                                <SelectItem value="servicio">Servicio</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className={labelClass}>Costo Mensual</Label>
                            <Input type="number" value={item.monthlyCost} onChange={(e) => updateItem(index, "monthlyCost", parseFloat(e.target.value))} className={inputClass} />
                          </div>
                          <div className="space-y-2">
                            <Label className={labelClass}>Costo Anual</Label>
                            <Input type="number" value={item.annualCost} onChange={(e) => updateItem(index, "annualCost", parseFloat(e.target.value))} className={inputClass} />
                          </div>
                          <div className="space-y-2 flex items-end gap-2">
                            <div className="flex-1 space-y-2">
                              <Label className={labelClass}>Meses</Label>
                              <Input type="number" value={item.months} onChange={(e) => updateItem(index, "months", parseInt(e.target.value))} className={inputClass} />
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(index)}
                              className="h-12 w-12 flex-shrink-0 flex items-center justify-center rounded-xl text-red-400 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab: Costos */}
          {activeTab === "costs" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">Parámetros de Costo</h2>
                <p className="text-sm text-slate-500 mt-1">Ajusta los factores de complejidad, riesgo y margen</p>
              </div>
              <div className="px-8 py-6 space-y-6">
                {/* Factor pills */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                      </div>
                      <Label className={labelClass}>Complejidad</Label>
                    </div>
                    <Select value={form.watch("complexityLevel")} onValueChange={(value) => form.setValue("complexityLevel", value as "VERY_LOW" | "LOW" | "MEDIUM" | "HIGH" | "VERY_HIGH")}>
                      <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200">
                        {complexityOptions.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label} (x{opt.factor})</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
                        <Shield className="w-4 h-4 text-amber-600" />
                      </div>
                      <Label className={labelClass}>Riesgo</Label>
                    </div>
                    <Select value={form.watch("riskLevel")} onValueChange={(value) => form.setValue("riskLevel", value as "LOW" | "MEDIUM" | "HIGH")}>
                      <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200">
                        {riskOptions.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label} (x{opt.factor})</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-rose-50 rounded-lg flex items-center justify-center">
                        <Zap className="w-4 h-4 text-rose-600" />
                      </div>
                      <Label className={labelClass}>Urgencia</Label>
                    </div>
                    <Select value={form.watch("urgencyLevel")} onValueChange={(value) => form.setValue("urgencyLevel", value as "NORMAL" | "URGENT" | "VERY_URGENT")}>
                      <SelectTrigger className={inputClass}><SelectValue /></SelectTrigger>
                      <SelectContent className="rounded-xl border-slate-200">
                        {urgencyOptions.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label} (x{opt.factor})</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator className="bg-slate-100" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label className={labelClass}>Contingencia (%)</Label>
                    <Input type="number" min={0} max={100} {...form.register("contingencyPercent", { valueAsNumber: true })} className={inputClass} />
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>Margen (%)</Label>
                    <Input type="number" min={0} max={100} {...form.register("marginPercent", { valueAsNumber: true })} className={inputClass} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab: Notas */}
          {activeTab === "notes" && (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">Notas Adicionales</h2>
                <p className="text-sm text-slate-500 mt-1">Observaciones, supuestos y exclusiones</p>
              </div>
              <div className="px-8 py-6 space-y-5">
                <div className="space-y-2">
                  <Label className={labelClass}>Observaciones</Label>
                  <Textarea {...form.register("observations")} placeholder="Notas adicionales sobre el proyecto..." rows={3} className={textareaClass} />
                </div>
                <div className="space-y-2">
                  <Label className={labelClass}>Supuestos</Label>
                  <Textarea {...form.register("assumptions")} placeholder="Supuestos considerados para esta cotización..." rows={3} className={textareaClass} />
                </div>
                <div className="space-y-2">
                  <Label className={labelClass}>Exclusiones</Label>
                  <Textarea {...form.register("exclusions")} placeholder="Qué no está incluido en esta cotización..." rows={3} className={textareaClass} />
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="h-12 px-6 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-200"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="h-12 px-6 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-slate-900/20 active:scale-[0.98]"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Guardando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Save className="w-4 h-4" />
                  Guardar Cotización
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-6 space-y-6">
            {/* Summary Card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-6 py-5 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full blur-2xl" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-indigo-500 rounded-full blur-2xl" />
                </div>
                <div className="relative z-10">
                  <p className="text-sm text-white/60 font-medium">Total Estimado</p>
                  <p className="text-3xl font-bold text-white mt-1">
                    {currencySymbol}{totals.total.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="px-6 py-5 space-y-3">
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-slate-500">Desarrollo</span>
                  <span className="text-sm font-semibold text-slate-900">{currencySymbol}{totals.development.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-slate-500">Infraestructura</span>
                  <span className="text-sm font-semibold text-slate-900">{currencySymbol}{totals.infrastructure.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-slate-500">Licencias</span>
                  <span className="text-sm font-semibold text-slate-900">{currencySymbol}{totals.licenses.toLocaleString()}</span>
                </div>
                <Separator className="bg-slate-100" />
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-slate-500">Contingencia ({watchContingencyPercent}%)</span>
                  <span className="text-sm font-semibold text-slate-900">{currencySymbol}{totals.contingency.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-sm text-slate-500">Margen ({watchMarginPercent}%)</span>
                  <span className="text-sm font-semibold text-slate-900">{currencySymbol}{totals.margin.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Status Card */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900">Estado</h3>
              </div>
              <div className="px-6 py-5">
                <Select value={form.watch("status")} onValueChange={(value) => form.setValue("status" as "status", value as "DRAFT" | "SENT" | "APPROVED" | "REJECTED")}>
                  <SelectTrigger className={inputClass}><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="DRAFT">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-400" />
                        Borrador
                      </span>
                    </SelectItem>
                    <SelectItem value="SENT">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                        Enviado
                      </span>
                    </SelectItem>
                    <SelectItem value="APPROVED">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Aprobado
                      </span>
                    </SelectItem>
                    <SelectItem value="REJECTED">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        Rechazado
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Quick Navigation */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-900">Navegación Rápida</h3>
              </div>
              <div className="p-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 ${
                        isActive
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="font-medium">{tab.label}</span>
                      <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${isActive ? "translate-x-0" : ""}`} />
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
