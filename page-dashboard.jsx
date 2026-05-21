/* ============================================================
   EstateOps AI — Dashboard
   ============================================================ */

const { AreaChart, Area, BarChart, Bar, LineChart, Line, ComposedChart, PieChart: RPie, Pie, Cell,
        XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } = Recharts;

const DashboardPage = ({ onNavigate }) => {
  const totalUnits = PROPERTIES.reduce((s, p) => s + p.units, 0);
  const occupied = PROPERTIES.reduce((s, p) => s + p.occupied, 0);
  const monthly = PROPERTIES.reduce((s, p) => s + p.monthly, 0);
  const occRate = (occupied / totalUnits) * 100;
  const pending = APPLICATIONS.filter(a => a.stage === "New" || a.stage === "Screening" || a.stage === "Review").length;
  const open = MAINTENANCE.filter(m => m.status !== "Completed").length;
  const alerts = COMPLIANCE.filter(c => c.risk === "high").length;

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 18 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Good morning, Anita</h1>
          <p className="page-subtitle">Your portfolio at a glance · {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p>
        </div>
        <div className="flex gap-2">
          <Btn variant="secondary" icon={<I.Download size={14} />}>Export</Btn>
          <Btn variant="secondary" icon={<I.Calendar size={14} />}>Last 30 days <I.ChevronDown size={13} /></Btn>
          <Btn variant="primary" icon={<I.Plus size={14} />}>New property</Btn>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-4">
        <KPI label="Total Properties" value={PROPERTIES.length} delta="+1" deltaDir="up" icon={<I.Building size={13} />} sparkData={[7, 7, 8, 9, 9, 10, 10]} />
        <KPI label="Total Units" value={totalUnits.toLocaleString()} delta="+12" deltaDir="up" icon={<I.Door size={13} />} sparkData={[336, 340, 344, 346, 348, 350, 350]} />
        <KPI label="Occupancy Rate" value={fmtPct(occRate)} delta="+0.4%" deltaDir="up" icon={<I.PieChart size={13} />} sparkData={[91.2, 91.8, 92.4, 93.1, 93.6, 93.9, 93.9]} tone="var(--success)" />
        <KPI label="Monthly Rent Potential" value={fmtMoney(monthly, { compact: true })} delta="+2.4%" deltaDir="up" icon={<I.DollarSign size={13} />} sparkData={REVENUE_TREND.map(r => r.revenue)} />
      </div>

      <div className="grid grid-cols-4">
        <KPI label="Pending Applications" value={pending} delta="+3" deltaDir="up" icon={<I.Users size={13} />} sparkData={[2, 3, 4, 3, 5, 4, 5]} />
        <KPI label="Open Work Orders" value={open} delta="-2" deltaDir="down" icon={<I.Wrench size={13} />} sparkData={[12, 11, 10, 8, 9, 8, 7]} tone="var(--warning)" />
        <KPI label="Compliance Alerts" value={alerts} delta="+1" deltaDir="up" icon={<I.Shield size={13} />} sparkData={[2, 2, 3, 3, 3, 3, 3]} tone="var(--danger)" />
        <KPI label="Active Leads" value={LEADS.filter(l => l.stage !== "Cold").length} delta="+5" deltaDir="up" icon={<I.Target size={13} />} sparkData={[3, 4, 4, 5, 6, 6, 7]} />
      </div>

      {/* AI insights row */}
      <AICard
        title="AI operations summary — May 21"
        subtitle="Updated 4 minutes ago · grounded in your live data"
        action={<Btn size="sm" variant="ghost" icon={<I.Refresh size={13} />}>Refresh</Btn>}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginTop: 4 }}>
          <AIPoint
            tone="danger"
            icon={<I.AlertTriangle size={14} />}
            title="Granite Row needs attention"
            body="Occupancy dropped to 79.7%. 3 vacancies opened in past 14 days. Suggest re-pricing units #418 and #506."
            cta="View property"
            onClick={() => onNavigate("propertyDetail", "p6")}
          />
          <AIPoint
            tone="warning"
            icon={<I.Clock size={14} />}
            title="3 compliance items due this week"
            body="Smoke Alarm Audit (2d), ADA Audit (4d) and Fire Safety (7d). Outstanding docs: 9 total."
            cta="Review compliance"
            onClick={() => onNavigate("compliance")}
          />
          <AIPoint
            tone="success"
            icon={<I.TrendingUp size={14} />}
            title="Revenue trending +2.4% MoM"
            body="May tracking $1.16M. Westmoreland and Fenway Outlook are driving 64% of gains."
            cta="View report"
            onClick={() => onNavigate("investor")}
          />
        </div>
      </AICard>

      {/* Charts row */}
      <div className="grid grid-cols-3">
        <div className="card span-2">
          <div className="card-h">
            <div>
              <h3>Revenue & Expense Trend</h3>
              <div className="card-h-sub">Last 6 months · all properties</div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <LegendDot color="var(--accent)" label="Revenue" />
              <LegendDot color="var(--warning)" label="Expense" />
            </div>
          </div>
          <div className="card-b">
            <div className="chart-wrap">
              <ResponsiveContainer>
                <AreaChart data={REVENUE_TREND} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="grad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--warning)" stopOpacity={0.20} />
                      <stop offset="100%" stopColor="var(--warning)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => "$" + (v / 1000).toFixed(0) + "k"} />
                  <Tooltip content={<ChartTooltip formatter={(v) => fmtMoney(v)} />} />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="var(--accent)" strokeWidth={2} fill="url(#grad1)" />
                  <Area type="monotone" dataKey="expense" name="Expense" stroke="var(--warning)" strokeWidth={2} fill="url(#grad2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <h3>Unit Breakdown</h3>
              <div className="card-h-sub">{totalUnits} units total</div>
            </div>
          </div>
          <div className="card-b" style={{ position: "relative" }}>
            <div className="chart-wrap" style={{ height: 196 }}>
              <ResponsiveContainer>
                <RPie>
                  <Pie data={UNIT_BREAKDOWN} dataKey="value" innerRadius={56} outerRadius={86} paddingAngle={2} stroke="var(--card)" strokeWidth={2}>
                    {UNIT_BREAKDOWN.map((e, i) => <Cell key={i} fill={["#16a34a","#2563eb","#f59e0b","#94a3b8"][i]} />)}
                  </Pie>
                  <Tooltip content={<ChartTooltip />} />
                </RPie>
              </ResponsiveContainer>
            </div>
            <div style={{ position: "absolute", top: 96, left: 0, right: 0, pointerEvents: "none", textAlign: "center" }}>
              <div className="donut-value tnum">{fmtPct(occRate, 1)}</div>
              <div className="donut-label">occupied</div>
            </div>
            <div className="mt-2 flex-col" style={{ gap: 6 }}>
              {UNIT_BREAKDOWN.map((b, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: ["#16a34a","#2563eb","#f59e0b","#94a3b8"][i] }} />
                    <span className="text-sub">{b.name}</span>
                  </div>
                  <span className="text-strong tnum">{b.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row: maintenance + applications + compliance */}
      <div className="grid grid-cols-3">
        <div className="card">
          <div className="card-h">
            <div>
              <h3>Maintenance priorities</h3>
              <div className="card-h-sub">Top urgent items</div>
            </div>
            <Btn variant="ghost" size="sm" onClick={() => onNavigate("maintenance")} iconRight={<I.ChevronRight size={13} />}>View all</Btn>
          </div>
          <div className="card-b-flush">
            {MAINTENANCE.filter(m => m.status !== "Completed").slice(0, 4).map(m => (
              <div key={m.id} style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)" }} className="flex items-start justify-between gap-3">
                <div style={{ minWidth: 0 }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Badge tone={priorityTone(m.priority)} dot>{m.priority}</Badge>
                    <span className="text-xs text-muted">{m.dueIn}</span>
                  </div>
                  <div className="text-strong" style={{ fontSize: 13, marginBottom: 2 }}>{m.title}</div>
                  <div className="text-xs text-muted">{m.property} · {m.vendor}</div>
                </div>
                <I.ChevronRight size={14} style={{ color: "var(--text-3)", flexShrink: 0, marginTop: 2 }} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <h3>Recent applications</h3>
              <div className="card-h-sub">Latest submissions</div>
            </div>
            <Btn variant="ghost" size="sm" onClick={() => onNavigate("applications")} iconRight={<I.ChevronRight size={13} />}>View all</Btn>
          </div>
          <div className="card-b-flush">
            {APPLICATIONS.slice(0, 4).map(a => (
              <div key={a.id} style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)" }} className="flex items-center gap-3">
                <Avatar initials={a.avatar} size={32} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="text-strong" style={{ fontSize: 13 }}>{a.applicant}</div>
                  <div className="text-xs text-muted">{a.unit}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="flex items-center gap-1 mb-1" style={{ justifyContent: "flex-end" }}>
                    <AIScore score={a.aiScore} />
                  </div>
                  <StatusBadge status={a.stage} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-h">
            <div>
              <h3>Compliance deadlines</h3>
              <div className="card-h-sub">Next 30 days</div>
            </div>
            <Btn variant="ghost" size="sm" onClick={() => onNavigate("compliance")} iconRight={<I.ChevronRight size={13} />}>View all</Btn>
          </div>
          <div className="card-b-flush">
            {COMPLIANCE.slice(0, 4).map(c => (
              <div key={c.id} style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)" }} className="flex items-start gap-3">
                <div style={{
                  width: 38, height: 38, borderRadius: 8,
                  background: c.risk === "high" ? "var(--danger-soft)" : c.risk === "medium" ? "var(--warning-soft)" : "var(--success-soft)",
                  color: c.risk === "high" ? "var(--danger)" : c.risk === "medium" ? "var(--warning)" : "var(--success)",
                  display: "grid", placeItems: "center", flexShrink: 0,
                }}>
                  <I.Shield size={16} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="text-strong" style={{ fontSize: 13 }}>{c.title}</div>
                  <div className="text-xs text-muted">{c.property}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Badge tone={riskTone(c.risk)}>{c.dueIn}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity */}
      <div className="card">
        <div className="card-h">
          <div>
            <h3>Recent activity</h3>
            <div className="card-h-sub">Across all properties</div>
          </div>
          <Btn variant="ghost" size="sm">View timeline</Btn>
        </div>
        <div className="card-b" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {ACTIVITY.map(a => {
            const IconC = I[a.icon];
            return (
              <div key={a.id} className="flex items-center gap-3">
                <div style={{
                  width: 30, height: 30, borderRadius: 8,
                  background: "var(--bg-2)",
                  color: a.color,
                  display: "grid", placeItems: "center", flexShrink: 0,
                }}>
                  <IconC size={14} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13 }}>{a.text}</div>
                </div>
                <div className="text-xs text-muted">{a.time}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const AIPoint = ({ tone, icon, title, body, cta, onClick }) => (
  <div style={{
    background: "var(--card)",
    border: "1px solid var(--border)",
    borderRadius: 10,
    padding: 14,
  }}>
    <div className="flex items-center gap-2 mb-2">
      <div style={{
        width: 26, height: 26, borderRadius: 6,
        background: `var(--${tone}-soft)`,
        color: `var(--${tone})`,
        display: "grid", placeItems: "center",
      }}>{icon}</div>
      <div className="text-strong" style={{ fontSize: 13 }}>{title}</div>
    </div>
    <div className="text-sub" style={{ fontSize: 12.5, lineHeight: 1.55, marginBottom: 8 }}>{body}</div>
    <button className="btn btn-ghost btn-sm" style={{ padding: "3px 0", color: "var(--accent-text)" }} onClick={onClick}>
      {cta} <I.ChevronRight size={12} />
    </button>
  </div>
);

const LegendDot = ({ color, label }) => (
  <span className="flex items-center gap-2 text-xs text-sub">
    <span style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
    {label}
  </span>
);

const AIScore = ({ score }) => {
  if (score === 0) return <span className="badge neutral" style={{ fontSize: 10.5 }}><I.Sparkles size={9} /> N/A</span>;
  const tone = score >= 85 ? "success" : score >= 70 ? "info" : score >= 55 ? "warning" : "danger";
  return (
    <span className={`badge ${tone}`} style={{ fontSize: 10.5, paddingLeft: 5 }}>
      <I.Sparkles size={9} />
      <span className="tnum">{score}</span>
    </span>
  );
};

Object.assign(window, { DashboardPage, AIPoint, LegendDot, AIScore });
