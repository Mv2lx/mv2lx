"use client";

import { useMemo, useState } from "react";
import type { Reservation, ReservationItem } from "@/db/schema";
import type { ErpData } from "@/lib/store";
import { apiSend } from "@/lib/store";
import { fmtMoney, fmtDate, fmtTime, num, todayISO } from "@/lib/format";
import { computeTotals, STATUTS, TYPES_EVENEMENT, statutColor } from "@/lib/compute";
import { resFinance } from "@/lib/finance";
import { Modal, Field, PageHeader, EmptyState } from "../ui";
import { IconPlus, IconSearch, IconEdit, IconTrash, IconAlert } from "../icons";

type FormState = {
  id?: number;
  clientId: number | "";
  salleId: number | "";
  typeEvenement: string;
  dateEvenement: string;
  heureDebut: string;
  heureFin: string;
  invites: number;
  statut: string;
  observations: string;
  items: ReservationItem[];
  remise: string;
  tvaTaux: string;
};

function newForm(): FormState {
  return {
    clientId: "",
    salleId: "",
    typeEvenement: "Mariage",
    dateEvenement: todayISO(),
    heureDebut: "18:00",
    heureFin: "23:59",
    invites: 100,
    statut: "Option",
    observations: "",
    items: [],
    remise: "0",
    tvaTaux: "19",
  };
}

export default function Reservations({
  data,
  refresh,
}: {
  data: ErpData;
  refresh: () => Promise<void>;
}) {
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const clientName = (id: number) => {
    const c = data.clients.find((x) => x.id === id);
    return c ? `${c.nom} ${c.prenom ?? ""}`.trim() : "—";
  };
  const salleName = (id: number) => data.salles.find((s) => s.id === id)?.nom ?? "—";

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return data.reservations.filter((r) => {
      if (statusFilter !== "Tous" && r.statut !== statusFilter) return false;
      if (!s) return true;
      return [r.reference, clientName(r.clientId), r.typeEvenement, salleName(r.salleId)]
        .join(" ")
        .toLowerCase()
        .includes(s);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, statusFilter, data.reservations, data.clients, data.salles]);

  function openEdit(r: Reservation) {
    setForm({
      id: r.id,
      clientId: r.clientId,
      salleId: r.salleId,
      typeEvenement: r.typeEvenement,
      dateEvenement: r.dateEvenement,
      heureDebut: fmtTime(r.heureDebut) || "18:00",
      heureFin: fmtTime(r.heureFin) || "23:59",
      invites: r.invites,
      statut: r.statut,
      observations: r.observations ?? "",
      items: (r.items ?? []).map((i) => ({ ...i })),
      remise: String(r.remise),
      tvaTaux: String(r.tvaTaux),
    });
    setError("");
  }

  const totals = form ? computeTotals(form.items, form.remise, form.tvaTaux) : null;

  function addItem(prestationId: number) {
    const p = data.prestations.find((x) => x.id === prestationId);
    if (!p || !form) return;
    setForm({
      ...form,
      items: [
        ...form.items,
        { prestationId: p.id, nom: p.nom, prix: num(p.prix), qte: 1 },
      ],
    });
  }
  function updateItem(idx: number, k: "prix" | "qte" | "nom", v: string) {
    if (!form) return;
    const items = form.items.map((it, i) =>
      i === idx ? { ...it, [k]: k === "nom" ? v : num(v) } : it,
    );
    setForm({ ...form, items });
  }
  function removeItem(idx: number) {
    if (!form) return;
    setForm({ ...form, items: form.items.filter((_, i) => i !== idx) });
  }

  async function save() {
    if (!form) return;
    if (!form.clientId || !form.salleId || !form.dateEvenement) {
      setError("Client, salle et date sont obligatoires.");
      return;
    }
    setSaving(true);
    setError("");
    const res = await apiSend("/api/reservations", form.id ? "PUT" : "POST", form);
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? "Erreur lors de l'enregistrement.");
      return;
    }
    await refresh();
    setForm(null);
  }

  async function remove(id: number) {
    if (!confirm("Supprimer cette réservation ?")) return;
    const res = await apiSend(`/api/reservations?id=${id}`, "DELETE");
    if (!res.ok) {
      alert(res.error ?? "Erreur lors de la suppression.");
      return;
    }
    await refresh();
  }

  return (
    <div className="ef-fade">
      <PageHeader
        title="Réservations"
        subtitle={`${data.reservations.length} réservation(s)`}
        action={
          <button
            className="ef-btn ef-btn-primary"
            onClick={() => {
              setForm(newForm());
              setError("");
            }}
          >
            <IconPlus className="h-4 w-4" /> Nouvelle réservation
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="ef-input pl-9" placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="ef-input max-w-[160px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>Tous</option>
          {STATUTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState text="Aucune réservation." />
      ) : (
        <div className="ef-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs uppercase text-slate-400">
                  <th className="px-4 py-3">Réf.</th>
                  <th>Client</th>
                  <th>Salle</th>
                  <th>Événement</th>
                  <th>Date / Heure</th>
                  <th className="text-right">Total TTC</th>
                  <th className="text-right">Solde</th>
                  <th>Statut</th>
                  <th className="px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const f = resFinance(r, data.payments);
                  const c = statutColor(r.statut);
                  return (
                    <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{r.reference}</td>
                      <td className="font-medium text-slate-700">{clientName(r.clientId)}</td>
                      <td className="text-slate-600">{salleName(r.salleId)}</td>
                      <td className="text-slate-600">{r.typeEvenement}</td>
                      <td className="text-slate-500">
                        {fmtDate(r.dateEvenement)}
                        <span className="block text-xs text-slate-400">{fmtTime(r.heureDebut)}–{fmtTime(r.heureFin)}</span>
                      </td>
                      <td className="text-right text-slate-700">{fmtMoney(f.totalTTC)}</td>
                      <td className="text-right font-semibold" style={{ color: f.solde > 0.5 ? "#dc2626" : "#16a34a" }}>
                        {fmtMoney(f.solde)}
                      </td>
                      <td>
                        <span className="ef-badge" style={{ background: c.bg, color: c.fg }}>
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.dot }} />
                          {r.statut}
                        </span>
                      </td>
                      <td className="px-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openEdit(r)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                            <IconEdit className="h-4 w-4" />
                          </button>
                          <button onClick={() => remove(r.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                            <IconTrash className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "Modifier la réservation" : "Nouvelle réservation"} wide extraWide>
        {form && (
          <div className="space-y-3">
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <IconAlert className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Field label="Client *">
                <select className="ef-input" value={form.clientId} onChange={(e) => setForm({ ...form, clientId: Number(e.target.value) })}>
                  <option value="">— Choisir —</option>
                  {data.clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.nom} {c.prenom}</option>
                  ))}
                </select>
              </Field>
              <Field label="Salle *">
                <select className="ef-input" value={form.salleId} onChange={(e) => setForm({ ...form, salleId: Number(e.target.value) })}>
                  <option value="">— Choisir —</option>
                  {data.salles.map((s) => (
                    <option key={s.id} value={s.id}>{s.nom}</option>
                  ))}
                </select>
              </Field>
              <Field label="Type d'événement">
                <select className="ef-input" value={form.typeEvenement} onChange={(e) => setForm({ ...form, typeEvenement: e.target.value })}>
                  {TYPES_EVENEMENT.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Statut">
                <select className="ef-input" value={form.statut} onChange={(e) => setForm({ ...form, statut: e.target.value })}>
                  {STATUTS.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
              <Field label="Date de l'événement *">
                <input type="date" className="ef-input" value={form.dateEvenement} onChange={(e) => setForm({ ...form, dateEvenement: e.target.value })} />
              </Field>
              <Field label="Nombre d'invités">
                <input type="number" className="ef-input" value={form.invites} onChange={(e) => setForm({ ...form, invites: Number(e.target.value) })} />
              </Field>
              <Field label="Heure début">
                <input type="time" className="ef-input" value={form.heureDebut} onChange={(e) => setForm({ ...form, heureDebut: e.target.value })} />
              </Field>
              <Field label="Heure fin">
                <input type="time" className="ef-input" value={form.heureFin} onChange={(e) => setForm({ ...form, heureFin: e.target.value })} />
              </Field>
            </div>

            {/* Items */}
            <div className="rounded-xl border border-slate-200 p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-700">Prestations</h4>
                <select
                  className="ef-input max-w-[220px] text-xs"
                  value=""
                  onChange={(e) => e.target.value && addItem(Number(e.target.value))}
                >
                  <option value="">+ Ajouter une prestation…</option>
                  {data.prestations.map((p) => (
                    <option key={p.id} value={p.id}>{p.nom} — {fmtMoney(p.prix)}</option>
                  ))}
                </select>
              </div>
              {form.items.length === 0 ? (
                <p className="py-2 text-center text-xs text-slate-400">Aucune prestation ajoutée.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase text-slate-400">
                      <th className="py-1">Désignation</th>
                      <th className="w-24">P.U.</th>
                      <th className="w-20">Qté</th>
                      <th className="w-28 text-right">Total</th>
                      <th className="w-8" />
                    </tr>
                  </thead>
                  <tbody>
                    {form.items.map((it, idx) => (
                      <tr key={idx} className="border-t border-slate-100">
                        <td className="py-1.5 pr-2">
                          <input className="ef-input py-1 text-sm" value={it.nom} onChange={(e) => updateItem(idx, "nom", e.target.value)} />
                        </td>
                        <td className="pr-2">
                          <input type="number" className="ef-input py-1 text-sm" value={it.prix} onChange={(e) => updateItem(idx, "prix", e.target.value)} />
                        </td>
                        <td className="pr-2">
                          <input type="number" className="ef-input py-1 text-sm" value={it.qte} onChange={(e) => updateItem(idx, "qte", e.target.value)} />
                        </td>
                        <td className="text-right font-medium text-slate-700">{fmtMoney(it.prix * it.qte)}</td>
                        <td>
                          <button onClick={() => removeItem(idx)} className="rounded p-1 text-slate-400 hover:text-red-600">
                            <IconTrash className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Observations">
                <textarea className="ef-input" rows={2} value={form.observations} onChange={(e) => setForm({ ...form, observations: e.target.value })} />
              </Field>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Remise (DA)">
                    <input type="number" className="ef-input" value={form.remise} onChange={(e) => setForm({ ...form, remise: e.target.value })} />
                  </Field>
                  <Field label="TVA (%)">
                    <input type="number" className="ef-input" value={form.tvaTaux} onChange={(e) => setForm({ ...form, tvaTaux: e.target.value })} />
                  </Field>
                </div>
                {totals && (
                  <div className="rounded-lg bg-slate-50 p-3 text-sm">
                    <Row label="Sous-total" value={fmtMoney(totals.sousTotal)} />
                    <Row label="Remise" value={`- ${fmtMoney(totals.remise)}`} />
                    <Row label="Total HT" value={fmtMoney(totals.totalHT)} />
                    <Row label={`TVA (${form.tvaTaux}%)`} value={fmtMoney(totals.tva)} />
                    <div className="mt-1 flex justify-between border-t border-slate-200 pt-1 font-bold text-slate-800">
                      <span>Total TTC</span>
                      <span>{fmtMoney(totals.totalTTC)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button className="ef-btn ef-btn-ghost" onClick={() => setForm(null)}>Annuler</button>
              <button className="ef-btn ef-btn-primary" disabled={saving} onClick={save}>
                {saving ? "Vérification…" : "Enregistrer"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-slate-600">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}