import { useEffect, useMemo, useState } from "react"
import { DoorOpen, RefreshCw, Search } from "lucide-react"
import { Avatar, Badge, Btn, Empty, KPI, fmtMoney, initialsOf } from "@/components/ui/primitives"
import { listAllUnits } from "./api"
import type { UnitStatus, UnitWithProperty } from "./types"

const STATUS_LABELS: Record<UnitStatus, string> = {
  vacant: "Vacant",
  occupied: "Occupied",
  maintenance: "Maintenance",
}

const STATUS_TONE: Record<UnitStatus, "success" | "warning" | "danger" | "info" | "neutral"> = {
  vacant: "warning",
  occupied: "success",
  maintenance: "danger",
}

export function UnitsPage() {
  const [units, setUnits] = useState<UnitWithProperty[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | UnitStatus>("all")

  async function refresh() {
    setError(null)
    setLoading(true)
    try {
      setUnits(await listAllUnits())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load units")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return units.filter((unit) => {
      if (statusFilter !== "all" && unit.status !== statusFilter) return false
      if (!q) return true
      return (
        unit.unit_number.toLowerCase().includes(q) ||
        (unit.tenant_name ?? "").toLowerCase().includes(q) ||
        (unit.property_name ?? "").toLowerCase().includes(q)
      )
    })
  }, [units, search, statusFilter])

  const counts = useMemo(
    () => ({
      total: units.length,
      vacant: units.filter((u) => u.status === "vacant").length,
      occupied: units.filter((u) => u.status === "occupied").length,
      maintenance: units.filter((u) => u.status === "maintenance").length,
      potential: units.reduce((sum, unit) => sum + Number(unit.rent_amount ?? 0), 0),
    }),
    [units],
  )

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Units</h1>
          <p className="page-subtitle">Track unit status, rent, tenant assignment, and lease timing.</p>
        </div>
        <Btn variant="secondary" icon={<RefreshCw size={14} />} onClick={() => void refresh()}>
          Refresh
        </Btn>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Total units" value={counts.total.toString()} icon={<DoorOpen size={13} />} />
        <KPI label="Occupied" value={counts.occupied.toString()} icon={<DoorOpen size={13} />} tone="var(--success)" />
        <KPI label="Vacant" value={counts.vacant.toString()} icon={<DoorOpen size={13} />} tone="var(--warning)" />
        <KPI
          label="Monthly rent potential"
          value={fmtMoney(counts.potential, { compact: true })}
          icon={<DoorOpen size={13} />}
        />
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-input" style={{ width: 280 }}>
            <Search size={14} />
            <input
              placeholder="Search unit, tenant, property"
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
          <div style={{ marginLeft: "auto" }} className="text-xs text-muted">
            {filtered.length} of {units.length}
          </div>
        </div>

        {error ? <div className="card-b" style={{ color: "var(--danger)" }}>{error}</div> : null}
        {loading ? (
          <div className="card-b" style={{ color: "var(--text-3)", fontSize: 13 }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <Empty icon={<DoorOpen size={20} />} title="No units match this filter" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Property</th>
                  <th>Unit</th>
                  <th>Status</th>
                  <th className="col-right">Rent</th>
                  <th>Tenant</th>
                  <th>Lease end</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((unit) => (
                  <tr key={unit.id}>
                    <td className="text-sub">{unit.property_name ?? "—"}</td>
                    <td>
                      <strong>#{unit.unit_number}</strong>
                      {unit.floor ? <span className="text-muted" style={{ marginLeft: 8 }}>Floor {unit.floor}</span> : null}
                    </td>
                    <td>
                      <Badge tone={STATUS_TONE[unit.status]} dot>
                        {STATUS_LABELS[unit.status]}
                      </Badge>
                    </td>
                    <td className="col-right tnum cell-strong">
                      {unit.rent_amount ? fmtMoney(Number(unit.rent_amount)) : "—"}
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
                    <td className="text-sub" style={{ fontSize: 12.5 }}>
                      {unit.lease_end_date ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
