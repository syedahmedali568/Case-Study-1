/* ============================================================
   EstateOps AI — Maintenance, Compliance, Leads, Investor
   ============================================================ */

/* ---------------- Maintenance ---------------- */
const MaintenancePage = () => {
  const [filter, setFilter] = useState("all");
  const [priority, setPriority] = useState("all");
  const [selected, setSelected] = useState(null);

  const filtered = MAINTENANCE.filter(m => {
    if (filter !== "all" && m.status.toLowerCase() !== filter) return false;
    if (priority !== "all" && m.priority.toLowerCase() !== priority) return false;
    return true;
  });

  const open = MAINTENANCE.filter(m => m.status !== "Completed");
  const urgent = MAINTENANCE.filter(m => m.priority === "Urgent");
  const overdue = MAINTENANCE.filter(m => m.dueIn.includes("Overdue"));

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Maintenance</h1>
          <p className="page-subtitle">{open.length} open · {urgent.length} urgent · {overdue.length} overdue SLA</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<I.Calendar size={14} />}>Schedule</Btn>
          <Btn variant="primary" icon={<I.Plus size={14} />}>New work order</Btn>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Open work orders" value={open.length} delta="-2" deltaDir="down" icon={<I.Wrench size={13} />} sparkData={[10,9,9,8,8,7,8]} tone="var(--warning)" />
        <KPI label="Urgent" value={urgent.length} delta="+1" deltaDir="up" icon={<I.AlertTriangle size={13} />} sparkData={[1,2,2,3,3,2,3]} tone="var(--danger)" />
        <KPI label="SLA breached" value={overdue.length} delta="0" deltaDir="neutral" icon={<I.Clock size={13} />} sparkData={[2,2,1,1,1,1,1]} tone="var(--danger)" />
        <KPI label="Monthly spend" value="$4.2k" delta="-8%" deltaDir="down" icon={<I.DollarSign size={13} />} sparkData={[5.2,4.8,4.6,4.5,4.4,4.2,4.2]} tone="var(--success)" />
      </div>

      <AICard
        title="AI urgency classification"
        subtitle="EstateOps AI re-prioritized 3 work orders in the last 24h"
        action={<Btn size="sm" variant="ghost" icon={<I.Refresh size={13} />}>Refresh</Btn>}
      >
        <div className="grid grid-cols-2" style={{ gap: 14 }}>
          <AIPoint
            tone="danger"
            icon={<I.AlertTriangle size={14} />}
            title="Mold inspection (Granite Row #418) is 6h past SLA"
            body="Health risk + potential tenant complaint exposure. AI recommends escalating to Daniel Cho."
            cta="Escalate now"
          />
          <AIPoint
            tone="warning"
            icon={<I.Sparkles size={14} />}
            title="Water heater at Westmoreland #208 likely failing"
            body="Pattern detection: 3 prior calls in 60 days. AI recommends full replacement (~$1,200) vs ongoing repairs."
            cta="View recommendation"
          />
        </div>
      </AICard>

      <div className="card">
        <div className="filter-bar">
          <div className="flex gap-1">
            {["all", "open", "assigned", "in progress", "scheduled", "completed"].map(s => (
              <button key={s} className={`filter-chip ${filter === s ? "active" : ""}`} onClick={() => setFilter(s)} style={{ textTransform: "capitalize" }}>{s}</button>
            ))}
          </div>
          <div className="divider-y" style={{ height: 18 }} />
          <div className="flex gap-1">
            {["all", "urgent", "medium", "low"].map(p => (
              <button key={p} className={`filter-chip ${priority === p ? "active" : ""}`} onClick={() => setPriority(p)} style={{ textTransform: "capitalize" }}>{p === "all" ? "All priority" : p}</button>
            ))}
          </div>
          <div style={{ marginLeft: "auto" }} className="text-xs text-muted">{filtered.length} of {MAINTENANCE.length}</div>
        </div>

        <div className="table-wrap">
          <table className="table table-clickable">
            <thead>
              <tr>
                <th>Work order</th>
                <th>Property</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Assigned</th>
                <th>Due</th>
                <th className="col-right">Cost</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => (
                <tr key={m.id} onClick={() => setSelected(m)} className={selected?.id === m.id ? "selected" : ""}>
                  <td>
                    <div>
                      <div className="cell-strong">{m.title}</div>
                      <div className="cell-sub">#{m.id.toUpperCase()} · {m.created}</div>
                    </div>
                  </td>
                  <td className="text-sub" style={{ fontSize: 12.5 }}>{m.property}</td>
                  <td>
                    <Badge tone="neutral">{m.category}</Badge>
                  </td>
                  <td><Badge tone={priorityTone(m.priority)} dot>{m.priority}</Badge></td>
                  <td className="text-sub" style={{ fontSize: 12.5 }}>{m.assigned === "Unassigned" ? <span className="text-muted">Unassigned</span> : m.assigned}</td>
                  <td>
                    {m.dueIn.includes("Overdue") ? <Badge tone="danger" dot>{m.dueIn}</Badge> :
                     m.dueIn === "Done" ? <Badge tone="success">Completed</Badge> :
                     <span className="text-sub tnum" style={{ fontSize: 12.5 }}>{m.dueIn}</span>}
                  </td>
                  <td className="col-right tnum cell-strong">{m.cost ? fmtMoney(m.cost) : "—"}</td>
                  <td><StatusBadge status={m.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer open={!!selected} onClose={() => setSelected(null)}>
        {selected && <MaintenanceDrawer m={selected} onClose={() => setSelected(null)} />}
      </Drawer>
    </div>
  );
};

const MaintenanceDrawer = ({ m, onClose }) => (
  <>
    <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)" }} className="flex items-center justify-between">
      <div>
        <div className="text-xs text-muted">Work order #{m.id.toUpperCase()}</div>
        <div className="text-strong" style={{ fontSize: 15, marginTop: 2 }}>{m.title}</div>
      </div>
      <button className="icon-btn" onClick={onClose}><I.X size={14} /></button>
    </div>
    <div style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="flex items-center gap-2">
        <Badge tone={priorityTone(m.priority)} dot>{m.priority}</Badge>
        <StatusBadge status={m.status} />
        <Badge tone="neutral">{m.category}</Badge>
      </div>

      <AICard title="AI urgency analysis" subtitle="Auto-classified on submission">
        <div className="text-sub" style={{ fontSize: 13, lineHeight: 1.6 }}>{m.aiUrgency}</div>
        <div className="mt-3 flex gap-2">
          <Btn size="sm" variant="ghost" icon={<I.Sparkles size={12} />}>Ask follow-up</Btn>
          <Btn size="sm" variant="ghost">Override priority</Btn>
        </div>
      </AICard>

      <div className="card">
        <div className="card-h"><h3>Details</h3></div>
        <div className="card-b flex-col" style={{ gap: 10 }}>
          <KVRow label="Property" value={m.property} />
          <KVRow label="Assigned to" value={m.assigned} />
          <KVRow label="Vendor" value={m.vendor} />
          <KVRow label="Created" value={m.created} />
          <KVRow label="SLA" value={`${m.sla} (${m.dueIn})`} />
          <KVRow label="Estimated cost" value={m.cost ? fmtMoney(m.cost) : "—"} strong />
        </div>
      </div>

      <div className="card">
        <div className="card-h"><h3>Activity</h3></div>
        <div className="card-b flex-col" style={{ gap: 12 }}>
          {[
            { time: m.created, text: `Work order created by tenant`, by: "Tenant report" },
            { time: "1h later", text: `AI classified priority as ${m.priority}`, by: "EstateOps AI" },
            ...(m.status !== "Open" ? [{ time: "2h later", text: `Assigned to ${m.assigned}`, by: "Anita Reyes" }] : []),
            ...(m.status === "Completed" ? [{ time: "Today", text: `Marked completed`, by: m.vendor }] : []),
          ].map((a, i, arr) => (
            <div key={i} className="flex gap-3">
              <div style={{ width: 8, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: i === arr.length - 1 ? "var(--accent)" : "var(--border-strong)" }} />
                {i < arr.length - 1 && <div style={{ flex: 1, width: 1, background: "var(--border)" }} />}
              </div>
              <div style={{ paddingBottom: i < arr.length - 1 ? 4 : 0 }}>
                <div className="text-strong" style={{ fontSize: 12.5 }}>{a.text}</div>
                <div className="text-xs text-muted">{a.by} · {a.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div style={{ padding: "12px 20px", borderTop: "1px solid var(--border)" }} className="flex gap-2 justify-end">
      <Btn variant="ghost">Cancel order</Btn>
      <Btn variant="secondary" icon={<I.Mail size={13} />}>Message vendor</Btn>
      <Btn variant="primary" icon={<I.Check size={13} />}>Mark complete</Btn>
    </div>
  </>
);

const KVRow = ({ label, value, strong }) => (
  <div className="flex justify-between" style={{ fontSize: 13 }}>
    <span className="text-sub">{label}</span>
    <span className={strong ? "text-strong tnum" : "text-sub"}>{value}</span>
  </div>
);

/* ---------------- Compliance ---------------- */
const CompliancePage = () => {
  const [risk, setRisk] = useState("all");
  const filtered = COMPLIANCE.filter(c => risk === "all" || c.risk === risk);

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Compliance</h1>
          <p className="page-subtitle">{COMPLIANCE.length} active items · {COMPLIANCE.filter(c => c.risk === "high").length} high risk · next deadline in 2 days</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<I.Calendar size={14} />}>Calendar view</Btn>
          <Btn variant="primary" icon={<I.Plus size={14} />}>New compliance item</Btn>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Total items" value={COMPLIANCE.length} delta="+2" deltaDir="up" icon={<I.Shield size={13} />} />
        <KPI label="High risk" value={COMPLIANCE.filter(c => c.risk === "high").length} delta="+1" deltaDir="up" icon={<I.AlertTriangle size={13} />} tone="var(--danger)" />
        <KPI label="Due this week" value={COMPLIANCE.filter(c => parseInt(c.dueIn) <= 7).length} delta="+1" deltaDir="up" icon={<I.Clock size={13} />} />
        <KPI label="Documents outstanding" value={COMPLIANCE.reduce((s, c) => s + c.docs, 0)} delta="-3" deltaDir="down" icon={<I.FileText size={13} />} tone="var(--success)" />
      </div>

      <AICard
        title="AI compliance summary"
        subtitle="Identified risks across your portfolio"
        action={<Btn size="sm" variant="ghost" icon={<I.Download size={13} />}>Export report</Btn>}
      >
        <p className="text-sub" style={{ fontSize: 13.5, lineHeight: 1.65, marginBottom: 14 }}>
          <strong style={{ color: "var(--danger)" }}>3 high-risk items</strong> require attention in the next 7 days: Smoke Alarm Audit at Granite Row (2 days), ADA Audit at Briarwood Lofts (4 days), and Annual Fire Safety at Westmoreland (7 days). The ADA audit is the highest exposure — 5 documents outstanding and prior findings unresolved. AI recommends prioritizing this today.
        </p>
        <div className="flex gap-2" style={{ flexWrap: "wrap" }}>
          <Btn size="sm" variant="secondary" icon={<I.Mail size={12} />}>Draft chase emails (9 docs)</Btn>
          <Btn size="sm" variant="ghost" icon={<I.Calendar size={12} />}>Add to calendar</Btn>
        </div>
      </AICard>

      <div className="grid" style={{ gridTemplateColumns: "1.5fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="card-h">
            <div><h3>Compliance items</h3></div>
            <div className="flex gap-1">
              {["all", "high", "medium", "low"].map(r => (
                <button key={r} className={`filter-chip ${risk === r ? "active" : ""}`} onClick={() => setRisk(r)} style={{ textTransform: "capitalize" }}>{r === "all" ? "All" : `${r} risk`}</button>
              ))}
            </div>
          </div>
          <div className="card-b-flush">
            {filtered.map(c => (
              <div key={c.id} style={{ padding: "14px 18px", borderBottom: "1px solid var(--border)" }} className="flex items-center gap-3">
                <div style={{
                  width: 42, height: 42, borderRadius: 10,
                  background: c.risk === "high" ? "var(--danger-soft)" : c.risk === "medium" ? "var(--warning-soft)" : "var(--success-soft)",
                  color: c.risk === "high" ? "var(--danger)" : c.risk === "medium" ? "var(--warning)" : "var(--success)",
                  display: "grid", placeItems: "center", flexShrink: 0,
                }}>
                  <I.Shield size={18} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="cell-strong">{c.title}</span>
                    <Badge tone={riskTone(c.risk)}>{c.risk}</Badge>
                  </div>
                  <div className="cell-sub">{c.property} · {c.type} · {c.docs} doc{c.docs !== 1 ? "s" : ""} required</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="text-strong tnum" style={{ fontSize: 13 }}>{c.dueDate}</div>
                  <div className="text-xs" style={{ color: parseInt(c.dueIn) <= 7 ? "var(--danger)" : "var(--text-3)" }}>
                    in {c.dueIn}
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-h"><div><h3>Upcoming · May 2026</h3></div></div>
          <div className="card-b">
            <ComplianceCalendar />
          </div>
        </div>
      </div>
    </div>
  );
};

const ComplianceCalendar = () => {
  // build a mini calendar (28 days from today)
  const start = new Date(2026, 4, 21);
  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(start); d.setDate(d.getDate() + i);
    return d;
  });
  const events = {
    "5/23": { tone: "high", count: 1 },
    "5/25": { tone: "high", count: 1 },
    "5/28": { tone: "high", count: 1 },
    "6/4": { tone: "high", count: 1 },
    "6/12": { tone: "medium", count: 1 },
    "6/15": { tone: "medium", count: 1 },
  };
  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
        {dayLabels.map((d, i) => (
          <div key={i} className="text-xs text-muted" style={{ textAlign: "center", padding: 4, fontWeight: 600 }}>{d}</div>
        ))}
        {days.map((d, i) => {
          const key = `${d.getMonth() + 1}/${d.getDate()}`;
          const ev = events[key];
          const isToday = i === 0;
          return (
            <div key={i} style={{
              aspectRatio: "1",
              border: "1px solid var(--border)",
              borderRadius: 6,
              padding: 4,
              display: "flex", flexDirection: "column",
              background: isToday ? "var(--accent-soft)" : "var(--card)",
              position: "relative",
            }}>
              <div className="text-xs" style={{ color: isToday ? "var(--accent-text)" : "var(--text-2)", fontWeight: isToday ? 600 : 500 }}>{d.getDate()}</div>
              {ev && (
                <div style={{
                  marginTop: "auto",
                  width: "100%",
                  height: 4,
                  borderRadius: 2,
                  background: ev.tone === "high" ? "var(--danger)" : ev.tone === "medium" ? "var(--warning)" : "var(--success)",
                }} />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex gap-3 mt-3 text-xs">
        <span className="flex items-center gap-1"><span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--danger)" }} />High risk</span>
        <span className="flex items-center gap-1"><span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--warning)" }} />Medium</span>
        <span className="flex items-center gap-1"><span style={{ width: 8, height: 8, borderRadius: 2, background: "var(--success)" }} />Low</span>
      </div>
    </div>
  );
};

/* ---------------- Leads & Leasing ---------------- */
const LeadsPage = () => {
  const [stage, setStage] = useState("all");
  const filtered = LEADS.filter(l => stage === "all" || l.stage === stage);

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leads & Leasing</h1>
          <p className="page-subtitle">{LEADS.length} active leads · {fmtMoney(LEADS.reduce((s, l) => s + l.commission, 0), { compact: true })} commission pipeline</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<I.Mail size={14} />}>Bulk email</Btn>
          <Btn variant="primary" icon={<I.Plus size={14} />}>New lead</Btn>
        </div>
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Active leads" value={LEADS.filter(l => l.stage !== "Cold").length} delta="+5" deltaDir="up" icon={<I.Target size={13} />} />
        <KPI label="Tours scheduled" value={LEADS.filter(l => l.stage === "Tour scheduled").length} delta="+1" deltaDir="up" icon={<I.Calendar size={13} />} />
        <KPI label="Apps in flight" value={LEADS.filter(l => l.stage === "Application sent").length} delta="+2" deltaDir="up" icon={<I.FileText size={13} />} />
        <KPI label="Commission pipeline" value={fmtMoney(LEADS.reduce((s, l) => s + l.commission, 0), { compact: true })} delta="+12%" deltaDir="up" icon={<I.DollarSign size={13} />} sparkData={[12,13,14,14,15,15.2,15.4]} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="filter-bar">
            <div className="flex gap-1">
              <button className={`filter-chip ${stage === "all" ? "active" : ""}`} onClick={() => setStage("all")}>All</button>
              {LEAD_STAGES.map(s => (
                <button key={s} className={`filter-chip ${stage === s ? "active" : ""}`} onClick={() => setStage(s)}>{s}</button>
              ))}
            </div>
            <div style={{ marginLeft: "auto" }} className="text-xs text-muted">{filtered.length} of {LEADS.length}</div>
          </div>
          <div className="table-wrap">
            <table className="table table-clickable">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Interest</th>
                  <th>Source</th>
                  <th>Score</th>
                  <th>Agent</th>
                  <th>Follow-up</th>
                  <th className="col-right">Commission</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(l => (
                  <tr key={l.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <Avatar initials={initialsOf(l.name)} size={30} />
                        <div>
                          <div className="cell-strong">{l.name}</div>
                          <div className="cell-sub">{l.stage}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="text-sub" style={{ fontSize: 12.5 }}>{l.interest}</div>
                      <div className="cell-sub tnum">Budget {fmtMoney(l.budget)}</div>
                    </td>
                    <td><Badge tone="neutral">{l.source}</Badge></td>
                    <td><AIScore score={l.score} /></td>
                    <td className="text-sub" style={{ fontSize: 12.5 }}>{l.agent}</td>
                    <td>
                      <span className="text-strong" style={{ fontSize: 12.5 }}>{l.followup}</span>
                    </td>
                    <td className="col-right tnum cell-strong">{fmtMoney(l.commission)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <AICard
          title="AI recommended next actions"
          subtitle="Per lead, based on signal and stage"
        >
          <div className="flex-col" style={{ display: "flex", gap: 10 }}>
            {LEADS.slice(0, 5).map(l => (
              <div key={l.id} className="flex items-start gap-3" style={{ padding: 10, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }}>
                <Avatar initials={initialsOf(l.name)} size={28} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-2">
                    <span className="cell-strong" style={{ fontSize: 12.5 }}>{l.name}</span>
                    <AIScore score={l.score} />
                  </div>
                  <div className="text-xs text-sub mt-1">{l.action}</div>
                </div>
                <button className="btn btn-ghost btn-sm" style={{ padding: 4 }} title="Do it"><I.ArrowRight size={13} /></button>
              </div>
            ))}
          </div>
        </AICard>
      </div>
    </div>
  );
};

/* ---------------- Investor Reports ---------------- */
const InvestorPage = () => {
  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Investor Reports</h1>
          <p className="page-subtitle">Monthly performance, NOI, occupancy & maintenance cost insights</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<I.Download size={14} />}>Export PDF</Btn>
          <Btn variant="accent" icon={<I.Sparkles size={14} />}>Generate AI report</Btn>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4">
        <KPI label="Net Operating Income" value="$716.8k" delta="+3.4%" deltaDir="up" icon={<I.TrendingUp size={13} />} sparkData={[640,660,672,690,705,712,716]} tone="var(--success)" />
        <KPI label="Cap Rate" value="6.42%" delta="+0.12pp" deltaDir="up" icon={<I.PieChart size={13} />} />
        <KPI label="Avg Occupancy YTD" value="92.7%" delta="+1.1pp" deltaDir="up" icon={<I.Door size={13} />} />
        <KPI label="Maintenance variance" value="-8.2%" delta="-8%" deltaDir="down" icon={<I.Wrench size={13} />} tone="var(--success)" />
      </div>

      <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div className="card">
          <div className="card-h">
            <div><h3>Revenue, Expense & NOI</h3><div className="card-h-sub">Trailing 6 months · portfolio-wide</div></div>
            <div className="flex items-center gap-3 text-xs">
              <LegendDot color="var(--accent)" label="Revenue" />
              <LegendDot color="var(--warning)" label="Expense" />
              <LegendDot color="var(--primary-700)" label="NOI" />
            </div>
          </div>
          <div className="card-b">
            <div className="chart-wrap" style={{ height: 280 }}>
              <ResponsiveContainer>
                <ComposedChart data={REVENUE_TREND.map(r => ({ ...r, noi: r.revenue - r.expense }))} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => "$" + (v / 1000).toFixed(0) + "k"} />
                  <Tooltip content={<ChartTooltip formatter={(v) => fmtMoney(v)} />} />
                  <Bar dataKey="revenue" name="Revenue" fill="var(--accent)" radius={[4,4,0,0]} barSize={18} />
                  <Bar dataKey="expense" name="Expense" fill="var(--warning)" radius={[4,4,0,0]} barSize={18} />
                  <Line type="monotone" dataKey="noi" name="NOI" stroke="var(--primary-700)" strokeWidth={2.4} dot={{ r: 3, fill: "var(--primary-700)" }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-h"><div><h3>Occupancy trend</h3></div></div>
          <div className="card-b">
            <div className="chart-wrap" style={{ height: 200 }}>
              <ResponsiveContainer>
                <LineChart data={OCCUPANCY_TREND} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis domain={[88, 96]} axisLine={false} tickLine={false} tickFormatter={(v) => v + "%"} />
                  <Tooltip content={<ChartTooltip formatter={(v) => v + "%"} />} />
                  <Line type="monotone" dataKey="rate" name="Occupancy" stroke="var(--success)" strokeWidth={2.4} dot={{ r: 3, fill: "var(--success)" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 mt-3 text-xs">
              <div>
                <div className="text-muted">Current</div>
                <div className="text-strong tnum" style={{ fontSize: 18 }}>93.9%</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="text-muted">6mo change</div>
                <div className="text-strong tnum" style={{ fontSize: 18, color: "var(--success)" }}>+2.7pp</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report list */}
      <div className="card">
        <div className="card-h">
          <div><h3>Generated reports</h3><div className="card-h-sub">AI-generated and manually created</div></div>
          <Btn size="sm" variant="ghost">Filter</Btn>
        </div>
        <div style={{ padding: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {[
            { name: "May 2026 Monthly Summary", date: "Generated 4 hours ago", pages: 12, ai: true, status: "draft" },
            { name: "Q1 2026 Performance Review", date: "Apr 4, 2026", pages: 28, ai: true, status: "sent" },
            { name: "March 2026 Monthly Summary", date: "Apr 2, 2026", pages: 14, ai: true, status: "sent" },
            { name: "Annual Operating Report 2025", date: "Jan 18, 2026", pages: 64, ai: false, status: "sent" },
            { name: "February 2026 Monthly Summary", date: "Mar 1, 2026", pages: 13, ai: true, status: "sent" },
            { name: "Granite Row Acquisition Memo", date: "Feb 8, 2026", pages: 22, ai: false, status: "sent" },
          ].map((r, i) => (
            <div key={i} className="card" style={{ padding: 14 }}>
              <div className="flex items-start justify-between mb-2">
                <FileBadge type="PDF" size={32} />
                {r.ai && <AIMark>AI</AIMark>}
              </div>
              <div className="cell-strong" style={{ fontSize: 13, marginTop: 4 }}>{r.name}</div>
              <div className="cell-sub mt-1">{r.date} · {r.pages} pages</div>
              <div className="flex justify-between items-center mt-3">
                <StatusBadge status={r.status === "draft" ? "Draft" : "Sent"} />
                <button className="btn btn-ghost btn-sm" style={{ padding: 5 }}><I.Download size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { MaintenancePage, MaintenanceDrawer, CompliancePage, ComplianceCalendar, LeadsPage, InvestorPage, KVRow });
