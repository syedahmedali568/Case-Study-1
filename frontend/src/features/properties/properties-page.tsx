import { useEffect, useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  Building2,
  ChevronLeft,
  DollarSign,
  Download,
  Edit3,
  Filter,
  MapPin,
  MoreHorizontal,
  PieChart as PieChartIcon,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
} from "lucide-react"
import {
  Avatar,
  Badge,
  Btn,
  Empty,
  Field,
  FilterChip,
  KPI,
  Modal,
  Progress,
  StatusBadge,
  fmtMoney,
  fmtPct,
  initialsOf,
  riskTone,
  useToast,
} from "@/components/ui/primitives"
import {
  createProperty,
  createUnit,
  deleteProperty,
  deleteUnit,
  getProperty,
  listProperties,
  updateProperty,
  updateUnit,
} from "./api"
import type { Property, PropertyDetail, PropertyInput, Unit, UnitInput, UnitStatus } from "./types"

const emptyProperty: PropertyInput = {
  name: "",
  type: "",
  address: "",
  city: "",
  state: "",
  zip_code: "",
  owner_name: "",
  manager_name: "",
  total_floors: null,
  notes: "",
}

const emptyUnit: UnitInput = {
  unit_number: "",
  floor: null,
  bedrooms: null,
  bathrooms: null,
  square_feet: null,
  rent_amount: null,
  status: "vacant",
  tenant_name: "",
  lease_start_date: "",
  lease_end_date: "",
}

type ViewMode = "table" | "cards"

function occupancyOf(units: Unit[] | undefined): { occupied: number; total: number; rent: number; pct: number } {
  const list = units ?? []
  const total = list.length
  const occupied = list.filter((u) => u.status === "occupied").length
  const rent = list.reduce((sum, u) => sum + Number(u.rent_amount ?? 0), 0)
  const pct = total ? (occupied / total) * 100 : 0
  return { occupied, total, rent, pct }
}

function deriveRisk(occPct: number): string {
  if (occPct >= 95) return "low"
  if (occPct >= 85) return "medium"
  return "high"
}

export function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([])
  const [unitsByProperty, setUnitsByProperty] = useState<Record<string, Unit[]>>({})
  const [detail, setDetail] = useState<PropertyDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<ViewMode>("table")
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [riskFilter, setRiskFilter] = useState<string>("all")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<PropertyInput>(emptyProperty)
  const [saving, setSaving] = useState(false)
  const [toastUI, showToast] = useToast()
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  async function refresh(preferredId?: string) {
    setError(null)
    setLoading(true)
    try {
      const list = await listProperties(search.trim() || undefined)
      setProperties(list)
      const nested = await Promise.all(list.map(async (p) => [p.id, await loadUnitsFor(p.id)] as const))
      const map: Record<string, Unit[]> = {}
      nested.forEach(([id, units]) => (map[id] = units))
      setUnitsByProperty(map)
      if (preferredId) {
        await openDetail(preferredId)
      } else if (detail) {
        await openDetail(detail.id)
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load properties")
    } finally {
      setLoading(false)
    }
  }

  async function loadUnitsFor(id: string): Promise<Unit[]> {
    try {
      const property = await getProperty(id)
      return property.units
    } catch {
      return []
    }
  }

  async function openDetail(id: string) {
    try {
      setDetail(await getProperty(id))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load property")
    }
  }

  useEffect(() => {
    void refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return properties.filter((property) => {
      const occ = occupancyOf(unitsByProperty[property.id])
      const risk = deriveRisk(occ.pct)
      if (statusFilter !== "all" && (property.type ?? "").toLowerCase() !== statusFilter) {
        // status filter reused for type since DB has no separate status
      }
      if (riskFilter !== "all" && risk !== riskFilter) return false
      if (!q) return true
      return (
        property.name.toLowerCase().includes(q) ||
        (property.address ?? "").toLowerCase().includes(q) ||
        (property.city ?? "").toLowerCase().includes(q)
      )
    })
  }, [properties, unitsByProperty, search, statusFilter, riskFilter])

  const totals = useMemo(() => {
    let total = 0
    let occupied = 0
    let rent = 0
    properties.forEach((p) => {
      const o = occupancyOf(unitsByProperty[p.id])
      total += o.total
      occupied += o.occupied
      rent += o.rent
    })
    return { count: properties.length, total, occupied, rent, pct: total ? (occupied / total) * 100 : 0 }
  }, [properties, unitsByProperty])

  function openNew() {
    setForm(emptyProperty)
    setEditingId(null)
    setModalOpen(true)
  }

  function openEdit(property: Property) {
    setForm({
      name: property.name,
      type: property.type ?? "",
      address: property.address ?? "",
      city: property.city ?? "",
      state: property.state ?? "",
      zip_code: property.zip_code ?? "",
      owner_name: property.owner_name ?? "",
      manager_name: property.manager_name ?? "",
      total_floors: property.total_floors ?? null,
      notes: property.notes ?? "",
    })
    setEditingId(property.id)
    setModalOpen(true)
  }

  async function handleSave() {
    if (!form.name.trim()) {
      setError("Property name is required")
      return
    }
    setSaving(true)
    setError(null)
    try {
      if (editingId) {
        await updateProperty(editingId, form)
        showToast("Property updated")
      } else {
        const created = await createProperty(form)
        showToast("Property created")
        await refresh(created.id)
        setModalOpen(false)
        setSaving(false)
        return
      }
      await refresh(editingId)
      setModalOpen(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProperty(id)
      setProperties((current) => current.filter((p) => p.id !== id))
      if (detail?.id === id) setDetail(null)
      showToast("Property deleted")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed")
    } finally {
      setConfirmDelete(null)
    }
  }

  if (detail) {
    return (
      <>
        <PropertyDetailView
          detail={detail}
          onBack={() => setDetail(null)}
          onEdit={() => openEdit(detail)}
          onDelete={() => setConfirmDelete(detail.id)}
          onUnitsChanged={async () => {
            await openDetail(detail.id)
            await refresh(detail.id)
          }}
        />
        {toastUI}
        <PropertyForm
          open={modalOpen}
          form={form}
          editing={Boolean(editingId)}
          saving={saving}
          error={error}
          onChange={setForm}
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
        <ConfirmDelete
          open={Boolean(confirmDelete)}
          onClose={() => setConfirmDelete(null)}
          onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
          name={detail.name}
        />
      </>
    )
  }

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Properties</h1>
          <p className="page-subtitle">
            {totals.count} properties · {totals.total} total units · {fmtPct(totals.pct, 1)} occupancy
          </p>
        </div>
        <div className="flex gap-2">
          <div
            className="flex"
            style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: 2 }}
          >
            <button
              className={`btn btn-sm ${view === "table" ? "btn-secondary" : "btn-ghost"}`}
              style={{ borderColor: "transparent", boxShadow: "none" }}
              onClick={() => setView("table")}
            >
              Table
            </button>
            <button
              className={`btn btn-sm ${view === "cards" ? "btn-secondary" : "btn-ghost"}`}
              style={{ borderColor: "transparent", boxShadow: "none" }}
              onClick={() => setView("cards")}
            >
              Cards
            </button>
          </div>
          <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
            Refresh
          </Btn>
          <Btn variant="secondary" icon={<Download size={14} />}>
            Export
          </Btn>
          <Btn variant="primary" icon={<Plus size={14} />} onClick={openNew}>
            New property
          </Btn>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-input" style={{ width: 280 }}>
            <Search size={14} />
            <input
              placeholder="Search properties…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void refresh()
              }}
            />
          </div>
          <div className="flex items-center gap-1" style={{ marginLeft: 4 }}>
            <Filter size={13} style={{ color: "var(--text-3)" }} />
            <span className="text-xs text-muted" style={{ marginRight: 4 }}>
              Filter:
            </span>
          </div>
          <select
            className="filter-chip"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="all">Type: All</option>
            <option value="multi-family">Multi-family</option>
            <option value="mid-rise">Mid-rise</option>
            <option value="high-rise">High-rise</option>
            <option value="townhome">Townhome</option>
            <option value="garden">Garden</option>
            <option value="loft">Loft</option>
          </select>
          <select className="filter-chip" value={riskFilter} onChange={(event) => setRiskFilter(event.target.value)}>
            <option value="all">Risk: All</option>
            <option value="low">Low risk</option>
            <option value="medium">Medium risk</option>
            <option value="high">High risk</option>
          </select>
          <FilterChip label="Manager" />
          <FilterChip label="Type" />
          <div style={{ marginLeft: "auto" }} className="flex items-center gap-1">
            <span className="text-xs text-muted">
              {filtered.length} of {properties.length}
            </span>
          </div>
        </div>

        {error ? (
          <div className="card-b" style={{ color: "var(--danger)" }}>
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="card-b" style={{ color: "var(--text-3)", fontSize: 13 }}>
            Loading properties…
          </div>
        ) : filtered.length === 0 ? (
          <Empty
            icon={<Building2 size={20} />}
            title="No properties match this filter"
            body="Adjust the filters or add a new property."
            action={
              <Btn variant="primary" icon={<Plus size={14} />} onClick={openNew}>
                New property
              </Btn>
            }
          />
        ) : view === "table" ? (
          <div className="table-wrap">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Type</th>
                  <th>Manager</th>
                  <th>Occupancy</th>
                  <th className="col-right">Units</th>
                  <th className="col-right">Monthly rent</th>
                  <th>Status</th>
                  <th>Risk</th>
                  <th style={{ width: 40 }} />
                </tr>
              </thead>
              <tbody>
                {filtered.map((property) => {
                  const occ = occupancyOf(unitsByProperty[property.id])
                  const risk = deriveRisk(occ.pct)
                  return (
                    <tr key={property.id} onClick={() => void openDetail(property.id)}>
                      <td>
                        <div className="flex items-center gap-3">
                          <PropertyThumb code={property.name} size={36} />
                          <div>
                            <div className="cell-strong">{property.name}</div>
                            <div className="cell-sub">{property.address ?? "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-sub">{property.type ?? "—"}</td>
                      <td>
                        {property.manager_name ? (
                          <div className="flex items-center gap-2">
                            <Avatar initials={initialsOf(property.manager_name)} size={22} />
                            <span className="text-sub" style={{ fontSize: 12.5 }}>
                              {property.manager_name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td style={{ minWidth: 160 }}>
                        <div className="flex items-center gap-2">
                          <div style={{ flex: 1 }}>
                            <Progress
                              value={occ.occupied}
                              max={occ.total || 1}
                              tone={occ.pct >= 95 ? "success" : occ.pct >= 85 ? "" : "warning"}
                            />
                          </div>
                          <span className="tnum text-strong" style={{ fontSize: 12.5, minWidth: 38 }}>
                            {fmtPct(occ.pct, 0)}
                          </span>
                        </div>
                      </td>
                      <td className="col-right tnum text-sub">
                        {occ.occupied}/{occ.total}
                      </td>
                      <td className="col-right tnum cell-strong">{fmtMoney(occ.rent, { compact: true })}</td>
                      <td>
                        <StatusBadge status="Active" />
                      </td>
                      <td>
                        <Badge tone={riskTone(risk)}>{risk}</Badge>
                      </td>
                      <td>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={(event) => {
                            event.stopPropagation()
                            openEdit(property)
                          }}
                          style={{ padding: 5 }}
                        >
                          <MoreHorizontal size={14} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-b" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {filtered.map((property) => {
              const occ = occupancyOf(unitsByProperty[property.id])
              const risk = deriveRisk(occ.pct)
              return (
                <button
                  key={property.id}
                  onClick={() => void openDetail(property.id)}
                  style={{ all: "unset", cursor: "pointer" }}
                >
                  <PropertyCard property={property} occupancy={occ} risk={risk} />
                </button>
              )
            })}
          </div>
        )}
      </div>

      <PropertyForm
        open={modalOpen}
        form={form}
        editing={Boolean(editingId)}
        saving={saving}
        error={error}
        onChange={setForm}
        onSave={handleSave}
        onClose={() => setModalOpen(false)}
      />

      <ConfirmDelete
        open={Boolean(confirmDelete)}
        name={properties.find((p) => p.id === confirmDelete)?.name ?? ""}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
      />

      {toastUI}
    </div>
  )
}

function PropertyThumb({ code, size = 40 }: { code: string; size?: number }) {
  const colors: [string, string][] = [
    ["#1e3a8a", "#1d4ed8"],
    ["#134e4a", "#0f766e"],
    ["#78350f", "#b45309"],
    ["#1e293b", "#475569"],
    ["#0c4a6e", "#0369a1"],
    ["#3f6212", "#65a30d"],
  ]
  const idx = Math.abs(code.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0)) % colors.length
  const [c1, c2] = colors[idx]
  const initials = code
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        background: `linear-gradient(135deg, ${c1}, ${c2})`,
        color: "white",
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.32,
        fontWeight: 600,
        letterSpacing: "0.02em",
        flexShrink: 0,
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
      }}
    >
      {initials}
    </div>
  )
}

function PropertyCard({
  property,
  occupancy,
  risk,
}: {
  property: Property
  occupancy: ReturnType<typeof occupancyOf>
  risk: string
}) {
  return (
    <div className="card" style={{ overflow: "hidden", height: "100%" }}>
      <div
        style={{
          height: 110,
          background: "linear-gradient(135deg, var(--primary-700), var(--primary-500))",
          position: "relative",
          color: "white",
          padding: "12px 14px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div className="flex items-center justify-between">
          <span
            className="badge"
            style={{
              background: "rgba(255,255,255,0.18)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            {property.type ?? "Property"}
          </span>
          <Badge tone={riskTone(risk)}>{risk} risk</Badge>
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>{property.name}</div>
          <div style={{ fontSize: 11.5, opacity: 0.75 }}>{property.address ?? ""}</div>
        </div>
      </div>
      <div style={{ padding: "14px 16px" }}>
        <div className="flex justify-between text-xs text-muted mb-2">
          <span>Occupancy</span>
          <span className="text-strong tnum">
            {occupancy.occupied}/{occupancy.total} · {fmtPct(occupancy.pct, 0)}
          </span>
        </div>
        <Progress value={occupancy.occupied} max={occupancy.total || 1} tone={occupancy.pct >= 95 ? "success" : ""} />
        <div className="flex justify-between mt-3">
          <div>
            <div className="text-xs text-muted">Monthly rent</div>
            <div className="text-strong tnum" style={{ fontSize: 14 }}>
              {fmtMoney(occupancy.rent, { compact: true })}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div className="text-xs text-muted">Manager</div>
            <div className="text-strong" style={{ fontSize: 13 }}>
              {property.manager_name ?? "—"}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function PropertyDetailView({
  detail,
  onBack,
  onEdit,
  onDelete,
  onUnitsChanged,
}: {
  detail: PropertyDetail
  onBack: () => void
  onEdit: () => void
  onDelete: () => void
  onUnitsChanged: () => Promise<void>
}) {
  const [tab, setTab] = useState<"overview" | "units">("overview")
  const occ = occupancyOf(detail.units)
  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <button
        className="btn btn-ghost btn-sm"
        style={{ alignSelf: "flex-start", padding: "4px 8px" }}
        onClick={onBack}
      >
        <ChevronLeft size={13} /> Back to Properties
      </button>

      <div className="card" style={{ overflow: "hidden" }}>
        <div
          style={{
            height: 160,
            background: "linear-gradient(135deg, var(--primary-800), var(--primary-500))",
            position: "relative",
          }}
        />
        <div
          style={{
            padding: "16px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge tone="neutral">{detail.type ?? "Property"}</Badge>
              <StatusBadge status="Active" />
              <Badge tone={riskTone(deriveRisk(occ.pct))}>{deriveRisk(occ.pct)} risk</Badge>
            </div>
            <h1 className="page-title">{detail.name}</h1>
            <div className="flex items-center gap-3 mt-2 text-sub" style={{ fontSize: 13 }}>
              {detail.address ? (
                <span className="flex items-center gap-1">
                  <MapPin size={13} /> {detail.address}
                </span>
              ) : null}
              {detail.city ? (
                <>
                  <span className="text-muted">·</span>
                  <span>{detail.city}</span>
                </>
              ) : null}
              {detail.manager_name ? (
                <>
                  <span className="text-muted">·</span>
                  <span>Managed by {detail.manager_name}</span>
                </>
              ) : null}
            </div>
          </div>
          <div className="flex gap-2">
            <Btn variant="ghost" icon={<Edit3 size={13} />} onClick={onEdit}>
              Edit
            </Btn>
            <Btn
              variant="secondary"
              icon={<Trash2 size={13} />}
              onClick={onDelete}
              style={{ color: "var(--danger)" }}
            >
              Delete
            </Btn>
            <Btn variant="primary" icon={<Plus size={13} />}>
              New work order
            </Btn>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Occupancy" value={fmtPct(occ.pct, 1)} delta={`${occ.occupied}/${occ.total}`} deltaDir="up" icon={<PieChartIcon size={13} />} />
        <KPI label="Monthly rent" value={fmtMoney(occ.rent, { compact: true })} delta="+0.8%" deltaDir="up" icon={<DollarSign size={13} />} />
        <KPI label="Open work orders" value="—" icon={<Wrench size={13} />} />
        <KPI label="Compliance items" value="—" icon={<ShieldCheck size={13} />} />
      </div>

      <div>
        <div className="tabs">
          {(["overview", "units"] as const).map((value) => (
            <button key={value} className={`tab ${tab === value ? "active" : ""}`} onClick={() => setTab(value)}>
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </button>
          ))}
        </div>

        {tab === "overview" ? <OverviewTab detail={detail} occ={occ} /> : <UnitsTab detail={detail} onUnitsChanged={onUnitsChanged} />}
      </div>
    </div>
  )
}

function OverviewTab({ detail, occ }: { detail: PropertyDetail; occ: ReturnType<typeof occupancyOf> }) {
  const dummyTrend = [
    { month: "Dec", revenue: occ.rent * 0.95, expense: occ.rent * 0.4 },
    { month: "Jan", revenue: occ.rent * 0.97, expense: occ.rent * 0.41 },
    { month: "Feb", revenue: occ.rent * 0.99, expense: occ.rent * 0.39 },
    { month: "Mar", revenue: occ.rent, expense: occ.rent * 0.42 },
    { month: "Apr", revenue: occ.rent * 1.01, expense: occ.rent * 0.4 },
    { month: "May", revenue: occ.rent * 1.03, expense: occ.rent * 0.41 },
  ]
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="card span-2">
        <div className="card-h">
          <div>
            <h3>Financial snapshot</h3>
            <div className="card-h-sub">Trailing 6 months (estimated)</div>
          </div>
        </div>
        <div className="card-b">
          <div className="chart-wrap" style={{ height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={dummyTrend} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(v: number) => "$" + (v / 1000).toFixed(0) + "k"} />
                <Tooltip formatter={(value) => fmtMoney(Number(value))} />
                <Bar dataKey="revenue" name="Revenue" fill="var(--accent)" radius={[4, 4, 0, 0]} barSize={28} />
                <Bar dataKey="expense" name="Expense" fill="var(--warning)" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">
          <div>
            <h3>Occupancy summary</h3>
          </div>
        </div>
        <div className="card-b flex-col" style={{ gap: 12 }}>
          <div>
            <div className="flex justify-between text-sub" style={{ fontSize: 13 }}>
              <span>Occupied</span>
              <span className="tnum text-strong">{occ.occupied}</span>
            </div>
            <Progress value={occ.occupied} max={occ.total || 1} tone="success" />
          </div>
          <div>
            <div className="flex justify-between text-sub" style={{ fontSize: 13 }}>
              <span>Vacant</span>
              <span className="tnum text-strong">{occ.total - occ.occupied}</span>
            </div>
            <Progress value={occ.total - occ.occupied} max={occ.total || 1} tone="warning" />
          </div>
          <div className="divider" />
          <div className="flex justify-between">
            <span className="text-sub text-base">Occupancy rate</span>
            <span className="tnum text-strong" style={{ fontSize: 16 }}>
              {fmtPct(occ.pct, 1)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sub text-base">Avg rent / unit</span>
            <span className="tnum text-strong" style={{ fontSize: 16 }}>
              {occ.occupied ? fmtMoney(occ.rent / occ.occupied) : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h">
          <div>
            <h3>Notes</h3>
          </div>
        </div>
        <div className="card-b">
          <p className="text-sub" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
            {detail.notes ?? "No notes recorded for this property yet."}
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-h">
          <div>
            <h3>Sparkles</h3>
            <div className="card-h-sub">Quick AI insights</div>
          </div>
          <Sparkles size={14} style={{ color: "var(--accent-text)" }} />
        </div>
        <div className="card-b">
          <p className="text-sub" style={{ fontSize: 13.5, lineHeight: 1.6 }}>
            {detail.name} currently runs at {fmtPct(occ.pct, 1)} occupancy with {fmtMoney(occ.rent, { compact: true })}{" "}
            monthly potential.
            {occ.pct < 85
              ? " Occupancy is below the 85% threshold — consider re-pricing vacant units."
              : " Occupancy is healthy. Consider initiating renewals on leases ending in the next 60 days."}
          </p>
        </div>
      </div>
    </div>
  )
}

function UnitsTab({
  detail,
  onUnitsChanged,
}: {
  detail: PropertyDetail
  onUnitsChanged: () => Promise<void>
}) {
  const [unitForm, setUnitForm] = useState<UnitInput>(emptyUnit)
  const [editingUnit, setEditingUnit] = useState<string | null>(null)
  const [unitModal, setUnitModal] = useState(false)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | UnitStatus>("all")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return detail.units.filter((unit) => {
      if (statusFilter !== "all" && unit.status !== statusFilter) return false
      if (!q) return true
      return (
        unit.unit_number.toLowerCase().includes(q) || (unit.tenant_name ?? "").toLowerCase().includes(q)
      )
    })
  }, [detail.units, search, statusFilter])

  function openNew() {
    setUnitForm(emptyUnit)
    setEditingUnit(null)
    setUnitModal(true)
  }

  function openEdit(unit: Unit) {
    setUnitForm({
      unit_number: unit.unit_number,
      floor: unit.floor ?? null,
      bedrooms: unit.bedrooms ?? null,
      bathrooms: unit.bathrooms ?? null,
      square_feet: unit.square_feet ?? null,
      rent_amount: unit.rent_amount ?? null,
      status: unit.status,
      tenant_name: unit.tenant_name ?? "",
      lease_start_date: unit.lease_start_date ?? "",
      lease_end_date: unit.lease_end_date ?? "",
    })
    setEditingUnit(unit.id)
    setUnitModal(true)
  }

  async function handleSave() {
    if (!unitForm.unit_number.trim()) {
      setError("Unit number required")
      return
    }
    setSaving(true)
    setError(null)
    try {
      if (editingUnit) {
        await updateUnit(editingUnit, unitForm)
      } else {
        await createUnit(detail.id, unitForm)
      }
      setUnitModal(false)
      await onUnitsChanged()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Save failed")
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteUnit(id)
      await onUnitsChanged()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Delete failed")
    } finally {
      setConfirmDelete(null)
    }
  }

  return (
    <div className="card">
      <div className="filter-bar">
        <div className="search-input" style={{ width: 260 }}>
          <Search size={14} />
          <input
            placeholder="Search units…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="flex gap-1">
          {(["all", "occupied", "vacant", "maintenance"] as const).map((value) => (
            <button
              key={value}
              className={`filter-chip ${statusFilter === value ? "active" : ""}`}
              onClick={() => setStatusFilter(value)}
              style={{ textTransform: "capitalize" }}
            >
              {value}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }} className="flex items-center gap-2">
          <span className="text-xs text-muted">
            {filtered.length} of {detail.units.length}
          </span>
          <Btn variant="primary" size="sm" icon={<Plus size={12} />} onClick={openNew}>
            New unit
          </Btn>
        </div>
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Unit</th>
              <th>Type</th>
              <th>Tenant</th>
              <th>Status</th>
              <th>Lease end</th>
              <th className="col-right">Rent</th>
              <th className="col-right">Sqft</th>
              <th style={{ width: 80 }} />
            </tr>
          </thead>
          <tbody>
            {filtered.map((unit) => (
              <tr key={unit.id}>
                <td className="cell-strong">#{unit.unit_number}</td>
                <td className="text-sub">
                  {unit.bedrooms != null ? `${unit.bedrooms}BR` : "—"}
                  {unit.bathrooms != null ? ` · ${unit.bathrooms}BA` : ""}
                </td>
                <td>
                  {unit.tenant_name ? (
                    <div className="flex items-center gap-2">
                      <Avatar initials={initialsOf(unit.tenant_name)} size={22} />
                      <span style={{ fontSize: 12.5 }}>{unit.tenant_name}</span>
                    </div>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td>
                  <Badge tone={unit.status === "occupied" ? "success" : unit.status === "vacant" ? "warning" : "danger"} dot>
                    {unit.status}
                  </Badge>
                </td>
                <td className="text-sub">{unit.lease_end_date ?? "—"}</td>
                <td className="col-right tnum cell-strong">
                  {unit.rent_amount ? fmtMoney(Number(unit.rent_amount)) : "—"}
                </td>
                <td className="col-right tnum text-sub">{unit.square_feet ?? "—"}</td>
                <td className="flex justify-end gap-1">
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(unit)} title="Edit">
                    <Edit3 size={12} />
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ color: "var(--danger)" }}
                    onClick={() => setConfirmDelete(unit.id)}
                    title="Delete"
                  >
                    <Trash2 size={12} />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8}>
                  <Empty icon={<Building2 size={20} />} title="No units" body="Create the first unit for this property." />
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <UnitForm
        open={unitModal}
        form={unitForm}
        editing={Boolean(editingUnit)}
        saving={saving}
        error={error}
        onChange={setUnitForm}
        onSave={handleSave}
        onClose={() => setUnitModal(false)}
      />

      <ConfirmDelete
        open={Boolean(confirmDelete)}
        name={detail.units.find((u) => u.id === confirmDelete)?.unit_number ?? ""}
        label="unit"
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
      />
    </div>
  )
}

function PropertyForm({
  open,
  form,
  editing,
  saving,
  error,
  onChange,
  onSave,
  onClose,
}: {
  open: boolean
  form: PropertyInput
  editing: boolean
  saving: boolean
  error: string | null
  onChange: (form: PropertyInput) => void
  onSave: () => Promise<void>
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit property" : "Add new property"}
      subtitle={editing ? "Update property details" : "Start by giving your property a name and address"}
      size="lg"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn variant="primary" onClick={() => void onSave()} disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Create property"}
          </Btn>
        </>
      }
    >
      <div className="flex-col" style={{ gap: 12 }}>
        <Field label="Property name">
          <input
            className="input"
            placeholder="e.g. Westmoreland Place"
            value={form.name}
            onChange={(event) => onChange({ ...form, name: event.target.value })}
          />
        </Field>
        <Field label="Street address">
          <input
            className="input"
            placeholder="421 Westmoreland Ave"
            value={form.address ?? ""}
            onChange={(event) => onChange({ ...form, address: event.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2" style={{ gap: 12 }}>
          <Field label="City">
            <input
              className="input"
              placeholder="Boston"
              value={form.city ?? ""}
              onChange={(event) => onChange({ ...form, city: event.target.value })}
            />
          </Field>
          <Field label="ZIP">
            <input
              className="input"
              placeholder="02115"
              value={form.zip_code ?? ""}
              onChange={(event) => onChange({ ...form, zip_code: event.target.value })}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2" style={{ gap: 12 }}>
          <Field label="Property type">
            <select
              className="input"
              value={form.type ?? ""}
              onChange={(event) => onChange({ ...form, type: event.target.value })}
            >
              <option value="">Select…</option>
              <option>Multi-family</option>
              <option>Mid-rise</option>
              <option>High-rise</option>
              <option>Townhome</option>
              <option>Garden</option>
              <option>Loft</option>
            </select>
          </Field>
          <Field label="Total floors">
            <input
              className="input"
              type="number"
              value={form.total_floors ?? ""}
              onChange={(event) =>
                onChange({ ...form, total_floors: event.target.value === "" ? null : Number(event.target.value) })
              }
            />
          </Field>
        </div>
        <Field label="Property manager">
          <input
            className="input"
            placeholder="Anita Reyes"
            value={form.manager_name ?? ""}
            onChange={(event) => onChange({ ...form, manager_name: event.target.value })}
          />
        </Field>
        <Field label="Owner">
          <input
            className="input"
            value={form.owner_name ?? ""}
            onChange={(event) => onChange({ ...form, owner_name: event.target.value })}
          />
        </Field>
        <Field label="Notes">
          <textarea
            className="input"
            rows={2}
            value={form.notes ?? ""}
            onChange={(event) => onChange({ ...form, notes: event.target.value })}
          />
        </Field>
        {error ? <div style={{ color: "var(--danger)", fontSize: 13 }}>{error}</div> : null}
      </div>
    </Modal>
  )
}

function UnitForm({
  open,
  form,
  editing,
  saving,
  error,
  onChange,
  onSave,
  onClose,
}: {
  open: boolean
  form: UnitInput
  editing: boolean
  saving: boolean
  error: string | null
  onChange: (form: UnitInput) => void
  onSave: () => Promise<void>
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit unit" : "Add unit"}
      size="lg"
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn variant="primary" onClick={() => void onSave()} disabled={saving}>
            {saving ? "Saving…" : editing ? "Save changes" : "Create unit"}
          </Btn>
        </>
      }
    >
      <div className="flex-col" style={{ gap: 12 }}>
        <div className="grid grid-cols-2" style={{ gap: 12 }}>
          <Field label="Unit number">
            <input
              className="input"
              value={form.unit_number}
              onChange={(event) => onChange({ ...form, unit_number: event.target.value })}
            />
          </Field>
          <Field label="Status">
            <select
              className="input"
              value={form.status}
              onChange={(event) => onChange({ ...form, status: event.target.value as UnitStatus })}
            >
              <option value="vacant">Vacant</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </Field>
          <Field label="Floor">
            <input
              className="input"
              type="number"
              value={form.floor ?? ""}
              onChange={(event) => onChange({ ...form, floor: event.target.value === "" ? null : Number(event.target.value) })}
            />
          </Field>
          <Field label="Square feet">
            <input
              className="input"
              type="number"
              value={form.square_feet ?? ""}
              onChange={(event) => onChange({ ...form, square_feet: event.target.value === "" ? null : Number(event.target.value) })}
            />
          </Field>
          <Field label="Bedrooms">
            <input
              className="input"
              type="number"
              value={form.bedrooms ?? ""}
              onChange={(event) => onChange({ ...form, bedrooms: event.target.value === "" ? null : Number(event.target.value) })}
            />
          </Field>
          <Field label="Bathrooms">
            <input
              className="input"
              type="number"
              step="0.5"
              value={form.bathrooms ?? ""}
              onChange={(event) => onChange({ ...form, bathrooms: event.target.value === "" ? null : Number(event.target.value) })}
            />
          </Field>
          <Field label="Monthly rent">
            <input
              className="input"
              type="number"
              value={form.rent_amount ?? ""}
              onChange={(event) => onChange({ ...form, rent_amount: event.target.value === "" ? null : Number(event.target.value) })}
            />
          </Field>
          <Field label="Tenant">
            <input
              className="input"
              value={form.tenant_name ?? ""}
              onChange={(event) => onChange({ ...form, tenant_name: event.target.value })}
            />
          </Field>
          <Field label="Lease start">
            <input
              className="input"
              type="date"
              value={form.lease_start_date ?? ""}
              onChange={(event) => onChange({ ...form, lease_start_date: event.target.value })}
            />
          </Field>
          <Field label="Lease end">
            <input
              className="input"
              type="date"
              value={form.lease_end_date ?? ""}
              onChange={(event) => onChange({ ...form, lease_end_date: event.target.value })}
            />
          </Field>
        </div>
        {error ? <div style={{ color: "var(--danger)", fontSize: 13 }}>{error}</div> : null}
      </div>
    </Modal>
  )
}

function ConfirmDelete({
  open,
  name,
  label = "property",
  onConfirm,
  onClose,
}: {
  open: boolean
  name: string
  label?: string
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Delete ${label}?`}
      subtitle={`${name} will be permanently removed. This action cannot be undone.`}
      footer={
        <>
          <Btn variant="ghost" onClick={onClose}>
            Cancel
          </Btn>
          <Btn
            variant="primary"
            onClick={onConfirm}
            style={{ background: "var(--danger)", borderColor: "var(--danger)" }}
          >
            Delete {label}
          </Btn>
        </>
      }
    />
  )
}
