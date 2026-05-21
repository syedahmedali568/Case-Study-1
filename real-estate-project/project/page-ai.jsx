/* ============================================================
   EstateOps AI — AI Assistant full-page chat + Units + Settings
   ============================================================ */

const AIAssistantPage = () => {
  const [msgs, setMsgs] = useState([
    { role: "bot", text: "Hi Anita 👋 I'm your EstateOps AI assistant. I have access to your properties, tenants, leases, work orders, compliance items and financials. What would you like to know or do?", refs: [] },
  ]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs, thinking]);

  const send = (text) => {
    if (!text.trim()) return;
    setMsgs(m => [...m, { role: "user", text }]);
    setInput("");
    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      setMsgs(m => [...m, scriptedFullReply(text)]);
    }, 1100 + Math.random() * 600);
  };

  const conversations = [
    { id: 1, title: "Vacancy strategy for Granite Row", time: "Today", active: true },
    { id: 2, title: "May investor summary draft", time: "Today" },
    { id: 3, title: "Lease renewal pipeline Q3", time: "Yesterday" },
    { id: 4, title: "Compliance audit prep — Briarwood", time: "Yesterday" },
    { id: 5, title: "Maintenance vendor performance", time: "May 18" },
    { id: 6, title: "Rent comp analysis — Cambridge", time: "May 16" },
  ];

  const suggestions = [
    { q: "Which units are vacant right now?", icon: "Door" },
    { q: "Which applications are missing documents?", icon: "Users" },
    { q: "Show high-risk compliance items for this month", icon: "Shield" },
    { q: "Generate a draft of the May investor summary", icon: "FileText" },
    { q: "Which maintenance requests are urgent or overdue?", icon: "Wrench" },
    { q: "How is Granite Row performing vs other properties?", icon: "Building" },
  ];

  return (
    <div className="page-narrow" style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 16, height: "calc(100vh - var(--header-h) - 56px)" }}>
      {/* Side: conversations */}
      <div className="card flex-col" style={{ overflow: "hidden", height: "100%" }}>
        <div style={{ padding: 14, borderBottom: "1px solid var(--border)" }}>
          <Btn variant="primary" icon={<I.Plus size={14} />} style={{ width: "100%", justifyContent: "center" }} onClick={() => setMsgs([msgs[0]])}>New chat</Btn>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: 6 }}>
          {["Today", "Yesterday", "Earlier"].map(group => (
            <div key={group}>
              <div style={{ padding: "10px 10px 4px", fontSize: 10.5, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{group}</div>
              {conversations.filter(c => {
                if (group === "Today") return c.time === "Today";
                if (group === "Yesterday") return c.time === "Yesterday";
                return c.time !== "Today" && c.time !== "Yesterday";
              }).map(c => (
                <button key={c.id} className="nav-item" style={{ padding: "7px 10px", fontSize: 12.5, background: c.active ? "var(--accent-tint)" : "transparent", color: c.active ? "var(--accent-text)" : "var(--text-2)" }}>
                  <I.Sparkles size={13} className="nav-icon" />
                  <span className="nav-label" style={{ fontSize: 12.5 }}>{c.title}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main chat */}
      <div className="card flex-col" style={{ overflow: "hidden", height: "100%" }}>
        <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)" }} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="ai-avatar" style={{ width: 34, height: 34 }}><I.Sparkles size={16} /></div>
            <div>
              <div className="text-strong" style={{ fontSize: 14 }}>EstateOps AI Assistant</div>
              <div className="text-xs text-muted" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)" }} />
                Grounded in your live portfolio data · {PROPERTIES.length} properties, {PROPERTIES.reduce((s, p) => s + p.units, 0)} units
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Btn variant="ghost" size="sm" icon={<I.Download size={13} />}>Export chat</Btn>
            <Btn variant="ghost" size="sm" icon={<I.Settings size={13} />}>Settings</Btn>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "24px 32px" }}>
          <div style={{ maxWidth: 740, margin: "0 auto", display: "flex", flexDirection: "column", gap: 16 }}>
            {msgs.map((m, i) => (
              <FullMsg key={i} m={m} />
            ))}
            {thinking && (
              <div className="ai-msg">
                <div className="ai-avatar"><I.Sparkles size={14} /></div>
                <div className="ai-bubble bot">
                  <span className="thinking-dots"><span/><span/><span/></span>
                </div>
              </div>
            )}
            {msgs.length <= 1 && (
              <div className="mt-4">
                <div className="text-xs text-muted mb-3" style={{ textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>Suggested questions</div>
                <div className="grid grid-cols-2" style={{ gap: 10 }}>
                  {suggestions.map((s, i) => {
                    const IconC = I[s.icon];
                    return (
                      <button key={i} className="suggestion" style={{ display: "flex", alignItems: "center", gap: 10, padding: 14 }} onClick={() => send(s.q)}>
                        <div style={{ width: 28, height: 28, borderRadius: 7, background: "var(--accent-soft)", color: "var(--accent-text)", display: "grid", placeItems: "center", flexShrink: 0 }}>
                          <IconC size={14} />
                        </div>
                        <span style={{ fontSize: 13 }}>{s.q}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div style={{ padding: 16, borderTop: "1px solid var(--border)", background: "var(--card)" }}>
          <div style={{ maxWidth: 740, margin: "0 auto" }}>
            <div className="search-input" style={{ width: "100%", padding: "10px 14px", background: "var(--card)", border: "1px solid var(--border-strong)" }}>
              <I.Sparkles size={15} style={{ color: "var(--accent-text)" }} />
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), send(input))}
                placeholder="Ask anything about your portfolio…"
                style={{ fontSize: 14 }}
              />
              <button className="icon-btn" onClick={() => send(input)} disabled={!input.trim()} style={{ width: 32, height: 32, background: input.trim() ? "var(--accent)" : "var(--border)", color: "white", border: "none", opacity: input.trim() ? 1 : 0.5 }}>
                <I.Send size={14} />
              </button>
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted">
              <span>EstateOps AI may produce inaccurate information. Always verify financial outputs.</span>
              <span>Powered by claude-haiku-4-5</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const FullMsg = ({ m }) => {
  if (m.role === "user") {
    return (
      <div className="ai-msg user">
        <div className="ai-bubble user">{m.text}</div>
        <Avatar initials="AR" size={28} />
      </div>
    );
  }
  return (
    <div className="ai-msg">
      <div className="ai-avatar"><I.Sparkles size={14} /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="ai-bubble bot" style={{ maxWidth: "100%" }}>
          <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
          {m.table && <ResultTable rows={m.table} />}
          {m.chart && <ResultChart data={m.chart} />}
        </div>
        {(m.refs?.length > 0 || m.actions?.length > 0) && (
          <div className="flex items-center gap-2 mt-2" style={{ flexWrap: "wrap" }}>
            {m.refs?.map((r, j) => (
              <span key={j} className="badge outline" style={{ fontSize: 11 }}>
                <I.PaperClip size={10} />{r}
              </span>
            ))}
            {m.actions?.map((a, j) => (
              <button key={j} className="btn btn-secondary btn-sm">{a}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ResultTable = ({ rows }) => (
  <div className="card mt-3" style={{ marginTop: 12, marginBottom: 4 }}>
    <table className="table" style={{ fontSize: 12.5 }}>
      <thead>
        <tr>{Object.keys(rows[0]).map(k => <th key={k}>{k}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {Object.entries(r).map(([k, v], j) => (
              <td key={j} className={typeof v === "number" ? "col-right tnum" : ""}>{v}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ResultChart = ({ data }) => (
  <div className="chart-wrap" style={{ height: 180, marginTop: 12 }}>
    <ResponsiveContainer>
      <AreaChart data={data} margin={{ top: 6, right: 6, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="reschat" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={10} />
        <YAxis axisLine={false} tickLine={false} fontSize={10} />
        <Tooltip content={<ChartTooltip />} />
        <Area type="monotone" dataKey="value" stroke="var(--accent)" strokeWidth={2} fill="url(#reschat)" />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

const scriptedFullReply = (q) => {
  const ql = q.toLowerCase();
  if (ql.includes("vacant")) {
    return {
      role: "bot",
      text: "You have 28 vacant units across 10 properties. Here's the breakdown:",
      table: [
        { Property: "Granite Row", Vacant: 13, "% Vacant": "20.3%" },
        { Property: "Briarwood Lofts", Vacant: 4, "% Vacant": "22.2%" },
        { Property: "Marlowe Row", Vacant: 5, "% Vacant": "13.9%" },
        { Property: "Elmwood Brook", Vacant: 5, "% Vacant": "20.8%" },
        { Property: "Fenway Outlook", Vacant: 6, "% Vacant": "6.8%" },
      ],
      refs: ["units.csv", "properties.json"],
      actions: ["Open Properties", "Draft re-pricing memo"],
    };
  }
  if (ql.includes("missing")) {
    return {
      role: "bot",
      text: "5 applications are missing documents. Highest impact is Jordan Liu (4 docs missing on a $3,200 unit). I drafted chase emails for each — want me to send them?",
      table: APPLICATIONS.filter(a => a.missing.length > 0).slice(0, 5).map(a => ({ Applicant: a.applicant, Unit: a.unit.split("·")[0].trim(), Missing: a.missing.length, "AI Score": a.aiScore })),
      refs: ["applications.json"],
      actions: ["Send all chase emails", "Open Applications"],
    };
  }
  if (ql.includes("compliance") || ql.includes("risk")) {
    return {
      role: "bot",
      text: "3 high-risk compliance items are due in the next 7 days. The ADA Audit at Briarwood Lofts has the most exposure (5 docs outstanding, prior unresolved findings).",
      table: COMPLIANCE.filter(c => c.risk === "high").map(c => ({ Item: c.title, Property: c.property, Due: c.dueDate, "In days": c.dueIn })),
      refs: ["compliance.json", "calendar"],
      actions: ["Open Compliance", "Schedule audit prep"],
    };
  }
  if (ql.includes("maintenance") || ql.includes("urgent") || ql.includes("overdue")) {
    return {
      role: "bot",
      text: "2 work orders are urgent and 1 is overdue. The mold inspection at Granite Row #418 is 6h past SLA — I recommend escalating to Daniel Cho. Want me to message him?",
      table: MAINTENANCE.filter(m => m.priority === "Urgent" || m.dueIn.includes("Overdue")).map(m => ({ Title: m.title, Property: m.property.split("·")[0].trim(), Priority: m.priority, SLA: m.dueIn })),
      refs: ["work-orders.json"],
      actions: ["Escalate to Daniel Cho", "Open Maintenance"],
    };
  }
  if (ql.includes("investor") || ql.includes("summary") || ql.includes("monthly")) {
    return {
      role: "bot",
      text: "I can draft the May 2026 investor summary now. Estimated 12 pages, covering:\n\n• NOI: $716.8k (+3.4% MoM)\n• Avg occupancy: 93.9% (+0.3pp)\n• Maintenance variance: -8.2% vs plan\n• Lease renewals forecast: 14 of 22 expected to renew\n• 2 high-risk compliance items resolved this month\n\nApprove to draft, or refine the scope first.",
      chart: REVENUE_TREND.map(r => ({ month: r.month, value: r.revenue - r.expense })),
      refs: ["financials.xlsx", "occupancy.json", "compliance.json"],
      actions: ["Approve & draft", "Refine scope", "Open Investor Reports"],
    };
  }
  if (ql.includes("granite")) {
    return {
      role: "bot",
      text: "Granite Row is the weakest performer in your portfolio. Occupancy dropped from 92% to 79.7% over the past 90 days, driven by 3 turnovers in larger units (2BR/3BR). Two work orders are overdue SLA which may be impacting prospect tours. My recommendation: re-price units #418 and #506 down 4% and accelerate the mold remediation timeline.",
      chart: [{ month: "Feb", value: 92 }, { month: "Mar", value: 88 }, { month: "Apr", value: 84 }, { month: "May", value: 79.7 }],
      refs: ["granite-row.json", "work-orders.json"],
      actions: ["View property", "Draft re-pricing memo"],
    };
  }
  return {
    role: "bot",
    text: "I checked your portfolio data. Based on current metrics, I'd suggest focusing on occupancy at Granite Row (79.7%) and reducing maintenance SLA breaches. Want me to drill into any specific area?",
    refs: ["portfolio.json"],
  };
};

/* ---------------- Units (simple list) ---------------- */
const UnitsPage = () => {
  const allUnits = useMemo(() => {
    const out = [];
    PROPERTIES.forEach(p => {
      for (let i = 1; i <= Math.min(p.units, 6); i++) {
        const occupied = i <= Math.min(p.occupied, 6);
        const bed = ["Studio", "1BR", "2BR", "3BR"][i % 4];
        out.push({
          id: `${p.id}-u${i}`,
          property: p.name,
          num: `${i < 10 ? "10" : ""}${i}${i % 7 === 0 ? "A" : ""}`,
          bed,
          sqft: 600 + (i % 4) * 180,
          rent: 1800 + (i % 4) * 320,
          occupied,
          tenant: occupied ? ["Sarah Chen", "Marcus Bell", "Aisha Karim", "Henry Osei", "Leila Hassan"][i % 5] : null,
        });
      }
    });
    return out;
  }, []);

  const [status, setStatus] = useState("all");
  const filtered = allUnits.filter(u => status === "all" || (status === "occupied" && u.occupied) || (status === "vacant" && !u.occupied));

  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Units</h1>
          <p className="page-subtitle">All units across portfolio · {allUnits.filter(u => u.occupied).length} occupied · {allUnits.filter(u => !u.occupied).length} vacant</p>
        </div>
      </div>
      <div className="card">
        <div className="filter-bar">
          <div className="flex gap-1">
            {["all", "occupied", "vacant"].map(s => (
              <button key={s} className={`filter-chip ${status === s ? "active" : ""}`} onClick={() => setStatus(s)} style={{ textTransform: "capitalize" }}>{s}</button>
            ))}
          </div>
          <div style={{ marginLeft: "auto" }} className="text-xs text-muted">{filtered.length} units</div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Unit</th>
                <th>Property</th>
                <th>Type</th>
                <th>Tenant</th>
                <th className="col-right">Rent</th>
                <th className="col-right">Sqft</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td className="cell-strong">#{u.num}</td>
                  <td className="text-sub" style={{ fontSize: 12.5 }}>{u.property}</td>
                  <td className="text-sub" style={{ fontSize: 12.5 }}>{u.bed}</td>
                  <td>{u.tenant ? <div className="flex items-center gap-2"><Avatar initials={initialsOf(u.tenant)} size={22} /><span style={{ fontSize: 12.5 }}>{u.tenant}</span></div> : <span className="text-muted">—</span>}</td>
                  <td className="col-right tnum cell-strong">{fmtMoney(u.rent)}</td>
                  <td className="col-right tnum text-sub">{u.sqft}</td>
                  <td><Badge tone={u.occupied ? "success" : "warning"} dot>{u.occupied ? "Occupied" : "Vacant"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ---------------- Settings ---------------- */
const SettingsPage = () => {
  return (
    <div className="page-narrow flex-col" style={{ display: "flex", gap: 16, maxWidth: 880 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage your workspace, AI preferences, and integrations</p>
        </div>
      </div>

      <div className="card">
        <div className="card-h"><h3>Workspace</h3></div>
        <div className="card-b flex-col" style={{ gap: 14 }}>
          <Field label="Workspace name"><input className="input" defaultValue="Reyes Real Estate Holdings" /></Field>
          <Field label="Region"><select className="input" defaultValue="east"><option value="east">US East · Boston</option><option value="west">US West · LA</option></select></Field>
          <Field label="Currency"><select className="input"><option>USD ($)</option><option>EUR (€)</option></select></Field>
        </div>
      </div>

      <div className="card">
        <div className="card-h"><h3>AI preferences</h3></div>
        <div className="card-b flex-col" style={{ gap: 14 }}>
          <ToggleRow label="Auto-classify maintenance urgency" desc="EstateOps AI re-prioritizes new work orders within 5 minutes of submission." defaultOn />
          <ToggleRow label="AI document extraction" desc="Auto-extract fields from uploaded leases, IDs and financial statements." defaultOn />
          <ToggleRow label="Daily AI digest email" desc="Receive a morning summary of portfolio health and recommended actions." defaultOn />
          <ToggleRow label="AI investor reports" desc="Allow AI to draft monthly investor summaries on the 1st of each month." />
        </div>
      </div>

      <div className="card">
        <div className="card-h"><h3>Team</h3></div>
        <div className="card-b-flush">
          {[
            { name: "Anita Reyes", role: "Ops Manager", you: true },
            { name: "Daniel Cho", role: "Property Manager" },
            { name: "Priya Mehta", role: "Compliance Lead" },
            { name: "James Wong", role: "Leasing Agent" },
          ].map((u, i) => (
            <div key={i} className="flex items-center gap-3" style={{ padding: "12px 18px", borderBottom: "1px solid var(--border)" }}>
              <Avatar initials={initialsOf(u.name)} size={32} />
              <div style={{ flex: 1 }}>
                <div className="cell-strong">{u.name} {u.you && <span className="text-muted" style={{ fontWeight: 400 }}>(you)</span>}</div>
                <div className="cell-sub">{u.role}</div>
              </div>
              <Btn variant="ghost" size="sm">Manage</Btn>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, children }) => (
  <div>
    <div className="field-label">{label}</div>
    {children}
  </div>
);

const ToggleRow = ({ label, desc, defaultOn }) => {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="text-strong" style={{ fontSize: 13 }}>{label}</div>
        <div className="text-xs text-muted mt-1">{desc}</div>
      </div>
      <button className={`toggle ${on ? "on" : ""}`} onClick={() => setOn(!on)} />
    </div>
  );
};

Object.assign(window, { AIAssistantPage, UnitsPage, SettingsPage, Field, ToggleRow, FullMsg });
