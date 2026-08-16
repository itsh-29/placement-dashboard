import { useState, useEffect } from "react";
import { Plus, X, Building2, ExternalLink, Calendar, Trash2, Pencil, ChevronDown, LogOut } from "lucide-react";
import { api } from "./api";
import Login from "./Login";

const STAGES = ["Applied", "OA", "Tech 1", "Tech 2", "HR", "Offer", "Rejected"];
const STAGE_COLOR = {
  "Applied": "#64748b",
  "OA": "#7c8fd4",
  "Tech 1": "#c98a3e",
  "Tech 2": "#c98a3e",
  "HR": "#3e8e63",
  "Offer": "#2d7d4a",
  "Rejected": "#a34848",
};
const PRIORITY_LABEL = { top: "Top priority", normal: "Standard", backup: "Backup" };
const ELIGIBILITY_LABEL = { eligible: "Eligible", not_eligible: "Not eligible" };

const emptyDraft = () => ({ _id: null, company: "", source: "internal", role: "", ctc: "", priority: "normal", eligibility: "eligible", stage: "Applied", nextAction: "", nextDate: "", notes: "" });

export default function Root() {
  const [loggedIn, setLoggedIn] = useState(api.isLoggedIn());

  if (!loggedIn) return <Login onSuccess={() => setLoggedIn(true)} />;
  return <PlacementDashboard onLogout={() => { api.logout(); setLoggedIn(false); }} />;
}

function PlacementDashboard({ onLogout }) {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [draft, setDraft] = useState(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.listApps()
      .then(setApps)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const visible = apps.filter(a => filter === "all" || a.source === filter);
  const counts = {
    total: apps.length,
    internal: apps.filter(a => a.source === "internal").length,
    external: apps.filter(a => a.source === "external").length,
    active: apps.filter(a => !["Offer", "Rejected"].includes(a.stage)).length,
    offers: apps.filter(a => a.stage === "Offer").length,
  };

  const saveDraft = async () => {
    if (!draft.company.trim()) return;
    try {
      if (draft._id) {
        const updated = await api.updateApp(draft._id, draft);
        setApps(apps.map(a => a._id === updated._id ? updated : a));
      } else {
        const created = await api.createApp(draft);
        setApps([...apps, created]);
      }
      setDraft(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const removeApp = async (id) => {
    try {
      await api.deleteApp(id);
      setApps(apps.filter(a => a._id !== id));
      setExpanded(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const moveStage = async (id, stage) => {
    setApps(apps.map(a => a._id === id ? { ...a, stage } : a)); // optimistic
    try {
      await api.updateApp(id, { stage });
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f1420", color: "#8a93a6", fontFamily: "ui-sans-serif, system-ui" }}>
        Loading pipeline…
      </div>
    );
  }

  return (
    <div style={{
      fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif",
      background: "#0f1420",
      color: "#e6e9f0",
      minHeight: "100%",
      padding: "28px 24px 60px",
    }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { height: 6px; width: 6px; }
        ::-webkit-scrollbar-thumb { background: #2a3346; border-radius: 3px; }
        select { color-scheme: dark; }
      `}</style>

      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
        <div>
          <div style={{ fontSize: 12, letterSpacing: "0.12em", color: "#7c8fd4", fontWeight: 600, marginBottom: 6 }}>PLACEMENT PIPELINE</div>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Drive Tracker</h1>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setDraft(emptyDraft())}
            style={{
              display: "flex", alignItems: "center", gap: 6, background: "#7c8fd4", color: "#0f1420",
              border: "none", borderRadius: 8, padding: "10px 16px", fontWeight: 600, fontSize: 14, cursor: "pointer",
            }}
          >
            <Plus size={16} /> Add application
          </button>
          <button
            onClick={onLogout}
            title="Log out"
            style={{
              display: "flex", alignItems: "center", gap: 6, background: "transparent", color: "#8a93a6",
              border: "1px solid #232b40", borderRadius: 8, padding: "10px 12px", fontSize: 14, cursor: "pointer",
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background: "#2a1616", border: "1px solid #4a2020", color: "#e08585", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginBottom: 18 }}>
          {error}
        </div>
      )}

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 12, marginBottom: 24 }}>
        {[
          ["Total", counts.total, "#e6e9f0"],
          ["Internal (NeoPAT)", counts.internal, "#7c8fd4"],
          ["External", counts.external, "#c98a3e"],
          ["Active", counts.active, "#e6e9f0"],
          ["Offers", counts.offers, "#2d7d4a"],
        ].map(([label, val, color]) => (
          <div key={label} style={{ background: "#161c2c", border: "1px solid #232b40", borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 22, fontWeight: 700, color }}>{val}</div>
            <div style={{ fontSize: 12, color: "#8a93a6", marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
        {[["all", "All"], ["internal", "Internal · NeoPAT"], ["external", "External"]].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            style={{
              background: filter === key ? "#7c8fd4" : "transparent",
              color: filter === key ? "#0f1420" : "#8a93a6",
              border: filter === key ? "none" : "1px solid #232b40",
              borderRadius: 20, padding: "6px 14px", fontSize: 13, fontWeight: 600, cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Board */}
      <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
        {STAGES.map(stage => {
          const items = visible.filter(a => a.stage === stage);
          return (
            <div key={stage} style={{ minWidth: 230, flex: "0 0 230px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, padding: "0 2px" }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: STAGE_COLOR[stage] }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#c4cad9" }}>{stage}</span>
                <span style={{ fontSize: 12, color: "#565f75" }}>{items.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, minHeight: 40 }}>
                {items.map(app => (
                  <div
                    key={app._id}
                    style={{
                      background: "#161c2c", border: "1px solid #232b40", borderRadius: 10, padding: "12px 12px 10px",
                      cursor: "pointer", borderLeft: `3px solid ${STAGE_COLOR[stage]}`,
                    }}
                    onClick={() => setExpanded(expanded === app._id ? null : app._id)}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 6 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.3 }}>{app.company}</div>
                      {app.source === "internal"
                        ? <Building2 size={13} color="#7c8fd4" style={{ flexShrink: 0, marginTop: 2 }} />
                        : <ExternalLink size={13} color="#c98a3e" style={{ flexShrink: 0, marginTop: 2 }} />}
                    </div>
                    <div style={{ fontSize: 12, color: "#8a93a6", marginTop: 3 }}>{app.role || "—"}{app.ctc && app.ctc !== "-" ? ` · ${app.ctc} LPA` : ""}</div>
                    {app.priority === "top" && (
                      <div style={{ fontSize: 10, color: "#2d7d4a", fontWeight: 700, marginTop: 6, letterSpacing: "0.03em" }}>★ TOP PRIORITY</div>
                    )}
                    {app.eligibility === "not_eligible" && (
                      <div style={{ fontSize: 10, color: "#a34848", fontWeight: 700, marginTop: 4, letterSpacing: "0.03em" }}>NOT ELIGIBLE</div>
                    )}

                    {expanded === app._id && (
                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #232b40" }} onClick={e => e.stopPropagation()}>
                        {app.nextAction && (
                          <div style={{ fontSize: 12, color: "#c4cad9", marginBottom: 6 }}>
                            <strong style={{ color: "#8a93a6", fontWeight: 500 }}>Next: </strong>{app.nextAction}
                          </div>
                        )}
                        {app.nextDate && (
                          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#c98a3e", marginBottom: 6 }}>
                            <Calendar size={12} /> {app.nextDate}
                          </div>
                        )}
                        {app.notes && <div style={{ fontSize: 12, color: "#8a93a6", marginBottom: 8, lineHeight: 1.4 }}>{app.notes}</div>}

                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                          <div style={{ position: "relative", flex: 1 }}>
                            <select
                              value={app.stage}
                              onChange={e => moveStage(app._id, e.target.value)}
                              style={{
                                width: "100%", background: "#0f1420", color: "#e6e9f0", border: "1px solid #2a3346",
                                borderRadius: 6, padding: "5px 24px 5px 8px", fontSize: 12, appearance: "none", cursor: "pointer",
                              }}
                            >
                              {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            <ChevronDown size={12} style={{ position: "absolute", right: 7, top: 7, pointerEvents: "none", color: "#8a93a6" }} />
                          </div>
                          <button
                            onClick={() => setDraft({ ...app })}
                            style={{ background: "transparent", border: "1px solid #2a3346", borderRadius: 6, padding: 6, cursor: "pointer", color: "#8a93a6" }}
                          ><Pencil size={12} /></button>
                          <button
                            onClick={() => removeApp(app._id)}
                            style={{ background: "transparent", border: "1px solid #2a3346", borderRadius: 6, padding: 6, cursor: "pointer", color: "#a34848" }}
                          ><Trash2 size={12} /></button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {items.length === 0 && (
                  <div style={{ fontSize: 12, color: "#3a4258", padding: "8px 2px" }}>—</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit modal */}
      {draft && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(8,10,16,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50, padding: 16 }}
          onClick={() => setDraft(null)}
        >
          <div
            style={{ background: "#161c2c", border: "1px solid #232b40", borderRadius: 14, padding: 22, width: "100%", maxWidth: 420, maxHeight: "88vh", overflowY: "auto" }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{draft._id ? "Edit application" : "Add application"}</div>
              <button onClick={() => setDraft(null)} style={{ background: "transparent", border: "none", color: "#8a93a6", cursor: "pointer" }}><X size={18} /></button>
            </div>

            <Field label="Company">
              <input value={draft.company} onChange={e => setDraft({ ...draft, company: e.target.value })} placeholder="e.g. Komprise India" style={inputStyle} />
            </Field>

            <div style={{ display: "flex", gap: 10 }}>
              <Field label="Source" style={{ flex: 1 }}>
                <select value={draft.source} onChange={e => setDraft({ ...draft, source: e.target.value })} style={inputStyle}>
                  <option value="internal">Internal · NeoPAT</option>
                  <option value="external">External</option>
                </select>
              </Field>
              <Field label="Priority" style={{ flex: 1 }}>
                <select value={draft.priority} onChange={e => setDraft({ ...draft, priority: e.target.value })} style={inputStyle}>
                  {Object.entries(PRIORITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </Field>
            </div>

            <Field label="Eligibility">
              <select value={draft.eligibility} onChange={e => setDraft({ ...draft, eligibility: e.target.value })} style={inputStyle}>
                {Object.entries(ELIGIBILITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>

            <div style={{ display: "flex", gap: 10 }}>
              <Field label="Role" style={{ flex: 1 }}>
                <input value={draft.role} onChange={e => setDraft({ ...draft, role: e.target.value })} placeholder="SDE-1" style={inputStyle} />
              </Field>
              <Field label="CTC (LPA)" style={{ flex: 1 }}>
                <input value={draft.ctc} onChange={e => setDraft({ ...draft, ctc: e.target.value })} placeholder="18" style={inputStyle} />
              </Field>
            </div>

            <Field label="Stage">
              <select value={draft.stage} onChange={e => setDraft({ ...draft, stage: e.target.value })} style={inputStyle}>
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>

            <Field label="Next action">
              <input value={draft.nextAction} onChange={e => setDraft({ ...draft, nextAction: e.target.value })} placeholder="e.g. Submit aptitude prep" style={inputStyle} />
            </Field>

            <Field label="Next date">
              <input value={draft.nextDate} onChange={e => setDraft({ ...draft, nextDate: e.target.value })} placeholder="e.g. Aug 20" style={inputStyle} />
            </Field>

            <Field label="Notes">
              <textarea value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} rows={3} style={{ ...inputStyle, resize: "vertical" }} />
            </Field>

            <button
              onClick={saveDraft}
              style={{ width: "100%", background: "#7c8fd4", color: "#0f1420", border: "none", borderRadius: 8, padding: "11px 0", fontWeight: 700, fontSize: 14, cursor: "pointer", marginTop: 4 }}
            >
              {draft._id ? "Save changes" : "Add to pipeline"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  width: "100%", background: "#0f1420", color: "#e6e9f0", border: "1px solid #2a3346",
  borderRadius: 7, padding: "8px 10px", fontSize: 13, outline: "none",
};

function Field({ label, children, style }) {
  return (
    <div style={{ marginBottom: 12, ...style }}>
      <div style={{ fontSize: 11, color: "#8a93a6", marginBottom: 5, fontWeight: 500 }}>{label}</div>
      {children}
    </div>
  );
}
