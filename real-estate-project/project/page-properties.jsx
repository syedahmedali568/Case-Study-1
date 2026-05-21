/* ============================================================
   EstateOps AI — Properties list + Property detail
   ============================================================ */

const PropertiesPage = ({ onNavigate, onNewProperty }) => {
  const [view, setView] = useState("table"); // table | cards
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [risk, setRisk] = useState("all");

  const filtered = PROPERTIES.filter(p => {
    if (status !== "all" && p.status.toLowerCase() !== status) return false;
    if (risk !== "all" && p.risk !== risk) return false;
    if (search && !(p.name.toLowerCase().includes(search.toLowerCase()) || p.address.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  });

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Properties</h1>
          <p className="page-subtitle">{PROPERTIES.length} properties · {PROPERTIES.reduce((s, p) => s + p.units, 0)} total units · {fmtPct(PROPERTIES.reduce((s, p) => s + p.occupied, 0) / PROPERTIES.reduce((s, p) => s + p.units, 0) * 100)} occupancy</p>
        </div>
        <div className="flex gap-2">
          <div className="flex" style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, padding: 2 }}>
            <button className={`btn btn-sm ${view === "table" ? "btn-secondary" : "btn-ghost"}`} style={{ borderColor: "transparent", boxShadow: "none" }} onClick={() => setView("table")}>Table</button>
            <button className={`btn btn-sm ${view === "cards" ? "btn-secondary" : "btn-ghost"}`} style={{ borderColor: "transparent", boxShadow: "none" }} onClick={() => setView("cards")}>Cards</button>
          </div>
          <Btn variant="secondary" icon={<I.Download size={14} />}>Export</Btn>
          <Btn variant="primary" icon={<I.Plus size={14} />} onClick={onNewProperty}>New property</Btn>
        </div>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="search-input" style={{ width: 280 }}>
            <I.Search size={14} />
            <input placeholder="Search properties…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex items-center gap-1" style={{ marginLeft: 4 }}>
            <I.Filter size={13} style={{ color: "var(--text-3)" }} />
            <span className="text-xs text-muted" style={{ marginRight: 4 }}>Filter:</span>
          </div>
          <select className="filter-chip" value={status} onChange={(e) => setStatus(e.target.value)} style={{ padding: "5px 28px 5px 10px", appearance: "none", background: "var(--card) url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><polyline points='6 9 12 15 18 9'/></svg>\") no-repeat right 8px center / 12px" }}>
            <option value="all">Status: All</option>
            <option value="active">Active</option>
            <option value="lease-up">Lease-up</option>
          </select>
          <select className="filter-chip" value={risk} onChange={(e) => setRisk(e.target.value)} style={{ padding: "5px 28px 5px 10px", appearance: "none", background: "var(--card) url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><polyline points='6 9 12 15 18 9'/></svg>\") no-repeat right 8px center / 12px" }}>
            <option value="all">Risk: All</option>
            <option value="low">Low risk</option>
            <option value="medium">Medium risk</option>
            <option value="high">High risk</option>
          </select>
          <FilterChip label="Manager" icon={<I.ChevronDown size={13} />} />
          <FilterChip label="Type" icon={<I.ChevronDown size={13} />} />
          <div style={{ marginLeft: "auto" }} className="flex items-center gap-1">
            <span className="text-xs text-muted">{filtered.length} of {PROPERTIES.length}</span>
          </div>
        </div>

        {view === "table" ? (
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
                  <th style={{ width: 40 }}></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} onClick={() => onNavigate("propertyDetail", p.id)}>
                    <td>
                      <div className="flex items-center gap-3">
                        <PropertyThumb code={p.code} size={36} />
                        <div>
                          <div className="cell-strong">{p.name}</div>
                          <div className="cell-sub">{p.address}</div>
                        </div>
                      </div>
                    </td>
                    <td className="text-sub">{p.type}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Avatar initials={initialsOf(p.mgr)} size={22} />
                        <span className="text-sub" style={{ fontSize: 12.5 }}>{p.mgr}</span>
                      </div>
                    </td>
                    <td style={{ minWidth: 160 }}>
                      <div className="flex items-center gap-2">
                        <div style={{ flex: 1 }}>
                          <Progress value={p.occupied} max={p.units} tone={p.occupied / p.units >= 0.95 ? "success" : p.occupied / p.units >= 0.85 ? "" : "warning"} />
                        </div>
                        <span className="tnum text-strong" style={{ fontSize: 12.5, minWidth: 38 }}>{fmtPct(p.occupied / p.units * 100, 0)}</span>
                      </div>
                    </td>
                    <td className="col-right tnum text-sub">{p.occupied}/{p.units}</td>
                    <td className="col-right tnum cell-strong">{fmtMoney(p.monthly, { compact: true })}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td><Badge tone={riskTone(p.risk)}>{p.risk}</Badge></td>
                    <td><button className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()} style={{ padding: 5 }}><I.MoreH size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card-b" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {filtered.map(p => (
              <button key={p.id} onClick={() => onNavigate("propertyDetail", p.id)} style={{ all: "unset", cursor: "pointer" }}>
                <PropertyCard p={p} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const PropertyThumb = ({ code, size = 40 }) => {
  // hash code to a gradient
  const colors = [
    ["#1e3a8a", "#1d4ed8"], ["#134e4a", "#0f766e"], ["#78350f", "#b45309"],
    ["#1e293b", "#475569"], ["#0c4a6e", "#0369a1"], ["#3f6212", "#65a30d"],
  ];
  const idx = Math.abs(code.split("").reduce((s, c) => s + c.charCodeAt(0), 0)) % colors.length;
  const [c1, c2] = colors[idx];
  return (
    <div style={{
      width: size, height: size, borderRadius: 8,
      background: `linear-gradient(135deg, ${c1}, ${c2})`,
      color: "white", display: "grid", placeItems: "center",
      fontSize: size * 0.28, fontWeight: 600, letterSpacing: "0.02em",
      flexShrink: 0,
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
    }}>{code.split("-")[0]}</div>
  );
};

const PropertyCard = ({ p }) => (
  <div className="card" style={{ overflow: "hidden", height: "100%" }}>
    <div style={{
      height: 110,
      background: "linear-gradient(135deg, var(--primary-700), var(--primary-500))",
      position: "relative",
      color: "white",
      padding: "12px 14px",
      display: "flex", flexDirection: "column", justifyContent: "space-between",
    }}>
      <div className="flex items-center justify-between">
        <span className="badge" style={{ background: "rgba(255,255,255,0.18)", color: "white", border: "1px solid rgba(255,255,255,0.2)" }}>
          {p.code}
        </span>
        <Badge tone={riskTone(p.risk)}>{p.risk} risk</Badge>
      </div>
      <div>
        <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em" }}>{p.name}</div>
        <div style={{ fontSize: 11.5, opacity: 0.75 }}>{p.address}</div>
      </div>
    </div>
    <div style={{ padding: "14px 16px" }}>
      <div className="flex justify-between text-xs text-muted mb-2">
        <span>Occupancy</span>
        <span className="text-strong tnum">{p.occupied}/{p.units} · {fmtPct(p.occupied / p.units * 100, 0)}</span>
      </div>
      <Progress value={p.occupied} max={p.units} tone={p.occupied / p.units >= 0.95 ? "success" : ""} />
      <div className="flex justify-between mt-3">
        <div>
          <div className="text-xs text-muted">Monthly rent</div>
          <div className="text-strong tnum" style={{ fontSize: 14 }}>{fmtMoney(p.monthly, { compact: true })}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="text-xs text-muted">Type</div>
          <div className="text-strong" style={{ fontSize: 13 }}>{p.type}</div>
        </div>
      </div>
    </div>
  </div>
);

/* ============================================================
   Property Detail
   ============================================================ */
const PropertyDetailPage = ({ propertyId, onNavigate, onAskAI }) => {
  const p = PROPERTIES.find(x => x.id === propertyId) || PROPERTIES[0];
  const [tab, setTab] = useState("overview");

  // Generate fake units
  const units = useMemo(() => {
    const out = [];
    for (let i = 1; i <= p.units; i++) {
      const num = (i < 10 ? "10" : "") + i;
      const floor = Math.ceil(i / 8);
      const occupied = i <= p.occupied;
      const bed = ["Studio", "1BR", "2BR", "3BR"][i % 4];
      const rent = 1800 + (i % 4) * 320 + Math.floor(Math.random() * 200);
      out.push({
        id: "u" + i, num: `${floor}${i % 10}` + (i % 7 === 0 ? "A" : ""),
        bed, sqft: 600 + (i % 4) * 180,
        tenant: occupied ? ["Sarah Chen", "Marcus Bell", "Aisha Karim", "Henry Osei", "Leila Hassan", "Daniel Voss"][i % 6] : null,
        rent, occupied,
        leaseEnd: occupied ? `${["Jan", "Mar", "Jul", "Sep", "Dec"][i % 5]} ${i % 2 ? "2026" : "2027"}` : "—",
      });
    }
    return out;
  }, [p.id]);

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <button className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start", padding: "4px 8px" }} onClick={() => onNavigate("properties")}>
        <I.ChevronLeft size={13} /> Back to Properties
      </button>

      {/* Hero */}
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{
          height: 160,
          background: "linear-gradient(135deg, var(--primary-800), var(--primary-500))",
          position: "relative",
        }}>
          <image-slot id={`property-hero-${p.id}`}
            placeholder="Drop a hero photo of the property"
            shape="rect"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
          ></image-slot>
        </div>
        <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge tone="neutral">{p.code}</Badge>
              <StatusBadge status={p.status} />
              <Badge tone={riskTone(p.risk)}>{p.risk} risk</Badge>
            </div>
            <h1 className="page-title">{p.name}</h1>
            <div className="flex items-center gap-3 mt-2 text-sub" style={{ fontSize: 13 }}>
              <span className="flex items-center gap-1"><I.MapPin size={13} /> {p.address}</span>
              <span className="text-muted">·</span>
              <span>{p.type}</span>
              <span className="text-muted">·</span>
              <span>Built {p.year}</span>
              <span className="text-muted">·</span>
              <span>{p.sqft.toLocaleString()} sqft</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn variant="ghost" icon={<I.Edit size={13} />}>Edit</Btn>
            <Btn variant="secondary" icon={<I.Download size={13} />}>Export</Btn>
            <Btn variant="primary" icon={<I.Plus size={13} />}>New work order</Btn>
          </div>
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-4">
        <KPI label="Occupancy" value={fmtPct(p.occupied / p.units * 100, 1)} delta={p.occupied / p.units >= 0.95 ? "+1.2%" : "-0.6%"} deltaDir={p.occupied / p.units >= 0.95 ? "up" : "down"} icon={<I.PieChart size={13} />} />
        <KPI label="Monthly rent" value={fmtMoney(p.monthly, { compact: true })} delta="+0.8%" deltaDir="up" icon={<I.DollarSign size={13} />} />
        <KPI label="Open work orders" value={MAINTENANCE.filter(m => m.property.startsWith(p.name.split(" ")[0])).length || 2} delta="+1" deltaDir="up" icon={<I.Wrench size={13} />} />
        <KPI label="Compliance items" value={COMPLIANCE.filter(c => c.property.includes(p.name.split(" ")[0])).length || 1} delta="0" deltaDir="neutral" icon={<I.Shield size={13} />} />
      </div>

      {/* AI summary */}
      <AICard
        title={`AI summary — ${p.name}`}
        subtitle="Generated 12 minutes ago · click any insight to take action"
        action={<Btn size="sm" variant="ghost" icon={<I.Refresh size={13} />}>Regenerate</Btn>}
      >
        <p className="text-sub" style={{ fontSize: 13.5, lineHeight: 1.65, margin: "4px 0 12px" }}>
          {p.name} is operating at {fmtPct(p.occupied / p.units * 100, 1)} occupancy, {p.occupied / p.units >= 0.95 ? "above" : "below"} portfolio average. Current rent collection is on track at $142.4k for May. {p.risk === "high" ? <strong style={{ color: "var(--danger)" }}>Risk is elevated — 3 compliance items overdue and 2 work orders past SLA.</strong> : "Compliance is current and maintenance backlog is under SLA."} Two leases expire in the next 60 days; AI recommends initiating renewal outreach this week.
        </p>
        <div className="flex gap-2" style={{ flexWrap: "wrap" }}>
          <Btn size="sm" variant="secondary" icon={<I.Sparkles size={12} />} onClick={onAskAI}>Ask follow-up</Btn>
          <Btn size="sm" variant="ghost" icon={<I.FileText size={12} />}>Generate report</Btn>
          <Btn size="sm" variant="ghost" icon={<I.Mail size={12} />}>Draft renewal emails</Btn>
        </div>
      </AICard>

      {/* Tabs */}
      <div>
        <div className="tabs">
          {["overview", "units", "leases", "maintenance", "compliance", "financials", "documents"].map(t => (
            <button key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === "overview" && <OverviewTab p={p} units={units} />}
        {tab === "units" && <UnitsTab units={units} />}
        {tab !== "overview" && tab !== "units" && (
          <div className="card">
            <Empty
              icon={<I.FileText size={20} />}
              title={`${tab.charAt(0).toUpperCase() + tab.slice(1)} tab`}
              body="Detailed view for this section. Switch tabs to explore other property data."
            />
          </div>
        )}
      </div>
    </div>
  );
};

const OverviewTab = ({ p, units }) => {
  const occRate = (p.occupied / p.units) * 100;
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="card span-2">
        <div className="card-h">
          <div><h3>Financial snapshot</h3><div className="card-h-sub">Trailing 6 months</div></div>
        </div>
        <div className="card-b">
          <div className="chart-wrap" style={{ height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={REVENUE_TREND} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => "$" + (v / 1000).toFixed(0) + "k"} />
                <Tooltip content={<ChartTooltip formatter={(v) => fmtMoney(v)} />} />
                <Bar dataKey="revenue" name="Revenue" fill="var(--accent)" radius={[4, 4, 0, 0]} barSize={28} />
                <Bar dataKey="expense" name="Expense" fill="var(--warning)" radius={[4, 4, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-h"><div><h3>Occupancy summary</h3></div></div>
        <div className="card-b flex-col" style={{ gap: 12 }}>
          <div>
            <div className="flex justify-between text-sub" style={{ fontSize: 13 }}>
              <span>Occupied</span>
              <span className="tnum text-strong">{p.occupied}</span>
            </div>
            <Progress value={p.occupied} max={p.units} tone="success" />
          </div>
          <div>
            <div className="flex justify-between text-sub" style={{ fontSize: 13 }}>
              <span>Vacant</span>
              <span className="tnum text-strong">{p.units - p.occupied}</span>
            </div>
            <Progress value={p.units - p.occupied} max={p.units} tone="warning" />
          </div>
          <div className="divider" />
          <div className="flex justify-between">
            <span className="text-sub text-base">Occupancy rate</span>
            <span className="tnum text-strong" style={{ fontSize: 16 }}>{fmtPct(occRate, 1)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sub text-base">Avg rent / unit</span>
            <span className="tnum text-strong" style={{ fontSize: 16 }}>{fmtMoney(p.monthly / p.occupied)}</span>
          </div>
        </div>
      </div>

      {/* Snapshots */}
      <div className="card">
        <div className="card-h"><div><h3>Maintenance</h3></div><Badge tone="warning">2 open</Badge></div>
        <div className="card-b flex-col" style={{ gap: 10 }}>
          {MAINTENANCE.slice(0, 3).map(m => (
            <div key={m.id} className="flex items-start gap-2">
              <Badge tone={priorityTone(m.priority)} dot>{m.priority}</Badge>
              <div style={{ flex: 1 }}>
                <div className="text-strong" style={{ fontSize: 12.5 }}>{m.title}</div>
                <div className="text-xs text-muted">{m.vendor} · {m.dueIn}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-h"><div><h3>Compliance</h3></div><Badge tone="danger">1 high risk</Badge></div>
        <div className="card-b flex-col" style={{ gap: 10 }}>
          {COMPLIANCE.slice(0, 3).map(c => (
            <div key={c.id} className="flex items-start gap-2">
              <Badge tone={riskTone(c.risk)}>{c.dueIn}</Badge>
              <div style={{ flex: 1 }}>
                <div className="text-strong" style={{ fontSize: 12.5 }}>{c.title}</div>
                <div className="text-xs text-muted">{c.type}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-h"><div><h3>Recent activity</h3></div></div>
        <div className="card-b flex-col" style={{ gap: 10 }}>
          {ACTIVITY.slice(0, 3).map(a => {
            const IconC = I[a.icon];
            return (
              <div key={a.id} className="flex items-start gap-2">
                <div style={{ width: 22, height: 22, borderRadius: 6, background: "var(--bg-2)", color: a.color, display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <IconC size={11} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12.5 }}>{a.text}</div>
                  <div className="text-xs text-muted">{a.time}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const UnitsTab = ({ units }) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const filtered = units.filter(u => {
    if (status === "occupied" && !u.occupied) return false;
    if (status === "vacant" && u.occupied) return false;
    if (search && !(u.num.includes(search) || (u.tenant || "").toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  });
  return (
    <div className="card">
      <div className="filter-bar">
        <div className="search-input" style={{ width: 260 }}>
          <I.Search size={14} />
          <input placeholder="Search units…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1">
          {["all", "occupied", "vacant"].map(s => (
            <button key={s} className={`filter-chip ${status === s ? "active" : ""}`} onClick={() => setStatus(s)} style={{ textTransform: "capitalize" }}>{s}</button>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }} className="text-xs text-muted">{filtered.length} of {units.length}</div>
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
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, 14).map(u => (
              <tr key={u.id}>
                <td className="cell-strong">{u.num}</td>
                <td className="text-sub">{u.bed}</td>
                <td>{u.tenant ? <div className="flex items-center gap-2"><Avatar initials={initialsOf(u.tenant)} size={22} /><span style={{ fontSize: 12.5 }}>{u.tenant}</span></div> : <span className="text-muted">—</span>}</td>
                <td><Badge tone={u.occupied ? "success" : "warning"} dot>{u.occupied ? "Occupied" : "Vacant"}</Badge></td>
                <td className="text-sub">{u.leaseEnd}</td>
                <td className="col-right tnum cell-strong">{fmtMoney(u.rent)}</td>
                <td className="col-right tnum text-sub">{u.sqft}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

Object.assign(window, { PropertiesPage, PropertyDetailPage, PropertyThumb, PropertyCard });
