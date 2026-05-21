/* ============================================================
   EstateOps AI — Shared UI components
   ============================================================ */

const { useState, useEffect, useMemo, useRef, useCallback } = React;

/* ---------------- Buttons ---------------- */
const Btn = ({ variant = "secondary", size = "md", icon, iconRight, children, ...rest }) => {
  const cls = ["btn", variant === "primary" ? "btn-primary" :
                variant === "secondary" ? "btn-secondary" :
                variant === "ghost" ? "btn-ghost" :
                variant === "accent" ? "btn-accent" : ""];
  if (size === "sm") cls.push("btn-sm");
  if (size === "lg") cls.push("btn-lg");
  return (
    <button className={cls.join(" ")} {...rest}>
      {icon && <span className="btn-icon-left">{icon}</span>}
      {children}
      {iconRight && <span style={{ marginLeft: -2 }}>{iconRight}</span>}
    </button>
  );
};

/* ---------------- Badges ---------------- */
const Badge = ({ tone = "neutral", dot, children }) => (
  <span className={`badge ${tone}`}>
    {dot && <span className="dot" />}
    {children}
  </span>
);

/* Status palette mapping */
const statusTone = (s) => {
  s = String(s).toLowerCase();
  if (["active","approved","completed","occupied","healthy","done","paid"].includes(s)) return "success";
  if (["screening","review","in review","in progress","scheduled","assigned","tour scheduled","application sent","lease-up"].includes(s)) return "info";
  if (["pending","warning","documents needed","new","initial contact","nurture","open"].includes(s)) return "warning";
  if (["urgent","overdue","risk","declined","cold","high"].includes(s)) return "danger";
  return "neutral";
};
const riskTone = (r) => r === "high" ? "danger" : r === "medium" ? "warning" : "success";
const priorityTone = (p) => {
  p = String(p).toLowerCase();
  if (p === "urgent" || p === "high") return "danger";
  if (p === "medium") return "warning";
  return "neutral";
};

/* ---------------- Status Badge ---------------- */
const StatusBadge = ({ status }) => <Badge tone={statusTone(status)} dot>{status}</Badge>;

/* ---------------- Progress ---------------- */
const Progress = ({ value, max = 100, tone }) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`progress ${tone || ""}`}>
      <div style={{ width: pct + "%" }} />
    </div>
  );
};

/* ---------------- AI Mark / Card ---------------- */
const AIMark = ({ children = "AI" }) => (
  <span className="ai-mark"><span>{children}</span></span>
);

const AICard = ({ title = "AI insights", subtitle, children, action }) => (
  <div className="ai-card">
    <div className="flex items-start justify-between mb-3" style={{ gap: 12 }}>
      <div className="flex items-start gap-3" style={{ minWidth: 0 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: "linear-gradient(135deg, var(--accent), var(--accent-deep))",
          display: "grid", placeItems: "center", color: "white", flexShrink: 0,
        }}>
          <I.Sparkles size={15} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="flex items-center gap-2" style={{ flexWrap: "wrap" }}>
            <strong style={{ fontSize: 14, letterSpacing: "-0.005em" }}>{title}</strong>
            <AIMark>AI generated</AIMark>
          </div>
          {subtitle && <div className="text-xs text-muted mt-1">{subtitle}</div>}
        </div>
      </div>
      {action}
    </div>
    {children}
  </div>
);

/* ---------------- KPI Card ---------------- */
const KPI = ({ label, value, delta, deltaDir = "up", icon, sparkData, tone }) => {
  const arrow = deltaDir === "up" ? <I.ArrowUp size={11} stroke={2.2} /> : deltaDir === "down" ? <I.ArrowDown size={11} stroke={2.2} /> : null;
  return (
    <div className="kpi">
      <div className="kpi-label">
        {icon && <span className="kpi-icon">{icon}</span>}
        <span>{label}</span>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-meta">
        {delta != null && (
          <span className={`kpi-delta ${deltaDir}`}>
            {arrow}
            {delta}
          </span>
        )}
        {delta != null && <span className="text-muted">vs last month</span>}
      </div>
      {sparkData && <Spark data={sparkData} tone={tone} />}
    </div>
  );
};

const Spark = ({ data, tone = "var(--accent)" }) => {
  const w = 88, h = 28;
  const min = Math.min(...data), max = Math.max(...data);
  const r = max - min || 1;
  const pts = data.map((v, i) => [
    (i / (data.length - 1)) * w,
    h - ((v - min) / r) * (h - 4) - 2,
  ]);
  const d = pts.map((p, i) => (i === 0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const area = d + ` L${w} ${h} L0 ${h} Z`;
  return (
    <svg width={w} height={h} className="kpi-spark" viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id="sparkG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone} stopOpacity="0.22" />
          <stop offset="100%" stopColor={tone} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#sparkG)" />
      <path d={d} fill="none" stroke={tone} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/* ---------------- Filter Chip ---------------- */
const FilterChip = ({ active, label, value, onClick, icon = <I.ChevronDown size={13} /> }) => (
  <button className={`filter-chip ${active ? "active" : ""}`} onClick={onClick}>
    {label}
    {value && <span className="text-strong">: {value}</span>}
    {icon}
  </button>
);

/* ---------------- Empty State ---------------- */
const Empty = ({ icon, title, body, action }) => (
  <div className="empty">
    <div className="empty-icon">{icon}</div>
    <h4>{title}</h4>
    <p>{body}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

/* ---------------- Modal ---------------- */
const Modal = ({ open, onClose, title, subtitle, children, footer, size = "md" }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") onClose && onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose && onClose(); }}>
      <div className={"modal " + (size === "lg" ? "lg" : "")}>
        <div className="modal-h">
          <h3>{title}</h3>
          {subtitle && <div className="modal-sub">{subtitle}</div>}
        </div>
        <div className="modal-b">{children}</div>
        {footer && <div className="modal-f">{footer}</div>}
      </div>
    </div>
  );
};

/* ---------------- Drawer ---------------- */
const Drawer = ({ open, onClose, children }) => {
  if (!open) return null;
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="drawer">{children}</div>
    </>
  );
};

/* ---------------- Toast (very simple) ---------------- */
const useToast = () => {
  const [t, setT] = useState(null);
  const show = useCallback((text, icon) => {
    setT({ text, icon, id: Date.now() });
    setTimeout(() => setT(null), 2400);
  }, []);
  const ui = t && (
    <div className="toast" key={t.id}>
      {t.icon || <I.CheckCircle size={15} />}
      {t.text}
    </div>
  );
  return [ui, show];
};

/* ---------------- Avatar ---------------- */
const Avatar = ({ initials, size = 28, tone }) => (
  <div style={{
    width: size, height: size, borderRadius: "50%",
    background: tone || `linear-gradient(135deg, var(--accent), var(--accent-deep))`,
    color: "white",
    display: "grid", placeItems: "center",
    fontSize: size * 0.42, fontWeight: 600,
    flexShrink: 0,
    border: "1px solid var(--border)",
  }}>{initials}</div>
);

const initialsOf = (name) => name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();

/* ---------------- Chart tooltip ---------------- */
const ChartTooltip = ({ active, payload, label, formatter = (v) => v }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tt">
      {label && <div className="tt-label">{label}</div>}
      {payload.map((p, i) => (
        <div className="tt-row" key={i}>
          <span className="tt-dot" style={{ background: p.color || p.fill }} />
          <span>{p.name}:</span>
          <span className="text-strong tnum">{formatter(p.value, p.name)}</span>
        </div>
      ))}
    </div>
  );
};

/* ---------------- Money / number formatters ---------------- */
const fmtMoney = (n, opts = {}) => {
  const { compact = false, sign = false } = opts;
  if (compact && Math.abs(n) >= 1000) {
    if (Math.abs(n) >= 1_000_000) return "$" + (n / 1_000_000).toFixed(1) + "M";
    return "$" + (n / 1000).toFixed(1) + "k";
  }
  const s = "$" + Math.round(n).toLocaleString();
  return sign && n > 0 ? "+" + s : s;
};
const fmtPct = (n, dp = 1) => n.toFixed(dp) + "%";

/* ---------------- Confirm Modal ---------------- */
const ConfirmModal = ({ open, title, body, confirmLabel = "Confirm", tone = "danger", onConfirm, onClose }) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    subtitle={body}
    footer={<>
      <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
      <Btn variant={tone === "danger" ? "primary" : "primary"} style={tone === "danger" ? { background: "var(--danger)", borderColor: "var(--danger)" } : {}} onClick={() => { onConfirm && onConfirm(); onClose && onClose(); }}>{confirmLabel}</Btn>
    </>}
  />
);

Object.assign(window, {
  Btn, Badge, StatusBadge, Progress,
  AIMark, AICard, KPI, Spark,
  FilterChip, Empty, Modal, Drawer, ConfirmModal,
  useToast, Avatar, initialsOf,
  ChartTooltip, fmtMoney, fmtPct,
  statusTone, riskTone, priorityTone,
});
