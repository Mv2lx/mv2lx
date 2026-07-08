"use client";

import { useMemo, useState } from "react";
import type { ErpData } from "@/lib/store";
import { apiSend } from "@/lib/store";
import { fmtMoney, fmtDate, todayISO } from "@/lib/format";
import { MODES_PAIEMENT } from "@/lib/compute";
import { resFinance } from "@/lib/finance";
import { Modal, Field, PageHeader, EmptyState } from "../ui";
import { IconPlus, IconTrash, IconCash, IconAlert } from "../icons";

type PForm = {
  reservationId: number | "";
  montant: string;
  mode: string;
  datePaiement: string;
  reference: string;
  note: string;
};

export default function Paiements({
  data,
  refresh,
}: {
  data: ErpData;
  refresh: () => Promise<void>;
}) {
  const [form, setForm] = useState<PForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const clientName = (id: number) => {
    const c = data.clients.find((x) => x.id === id);
    return c ? `${c.nom} ${c.prenom ?? ""}`.trim() : "—";
  };
  const resByPay = (rid: number) => data.reservations.find((r) => r.id === rid);

  const totals = useMemo(() => {
    let ttc = 0, paye = 0;
    data.reservations
      .filter((r) => r.statut !== "Annulée")
      .forEach((r) => {
        const f = resFinance(r, data.payments);
        ttc += f.totalTTC;
        paye += f.paye;
      });
    return { ttc, paye, solde: ttc - paye };
  }, [data.reservations, data.payments]);

  async function save() {
    if (!form || !form.reservationId) {
      setError("Veuillez choisir une réservation.");
      return;
    }
    const montant = Number(form.montant);
    if (!Number.isFinite(montant) || montant <= 0) {
      setError("Le montant doit être un nombre positif.");
      return;
    }
    setSaving(true);
    setError("");
    const res = await apiSend("/api/payments", "POST", form);
    setSaving(false);
    if (!res.ok) {
      setError(res.error ?? "Erreur lors de l'enregistrement.");
      return;
    }
    await refresh();
    setForm(null);
  }

  async function remove(id: number) {
    if (!confirm("Supprimer ce paiement ?")) return;
    const res = await apiSend(`/api/payments?id=${id}`, "DELETE");
    if (!res.ok) {
      alert(res.error ?? "Erreur lors de la suppression.");
      return;
    }
    await refresh();
  }

  return (
    <div className="ef-fade">
      <PageHeader
        title="Paiements"
        subtitle="Encaissements et suivi des soldes"
        action={
          <button
            className="ef-btn ef-btn-primary"
            onClick={() =>
              {
                setError("");
                setForm({
                  reservationId: "",
                  montant: "",
                  mode: "Espèces",
                  datePaiement: todayISO(),
                  reference: "",
                  note: "",
                });
              }
            }
          >
            <IconPlus className="h-4 w-4" /> Enregistrer un paiement
          </button>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Kpi label="Total à facturer (TTC)" value={fmtMoney(totals.ttc)} tint="#7c3aed" />
        <Kpi label="Total encaissé" value={fmtMoney(totals.paye)} tint="#0d9488" />
        <Kpi label="Solde à encaisser" value={fmtMoney(totals.solde)} tint="#e74c3c" />
      </div>

      {data.payments.length === 0 ? (
        <EmptyState text="Aucun paiement enregistré." />
      ) : (
        <div className="ef-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60 text-left text-xs uppercase text-slate-400">
                  <th className="px-4 py-3">Date</th>
                  <th>Réservation</th>
                  <th>Client</th>
                  <th>Mode</th>
                  <th>Référence</th>
                  <th className="text-right">Montant</th>
                  <th className="px-4" />
                </tr>
              </thead>
              <tbody>
                {data.payments.map((p) => {
                  const r = resByPay(p.reservationId);
                  return (
                    <tr key={p.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                      <td className="px-4 py-3 text-slate-500">{fmtDate(p.datePaiement)}</td>
                      <td className="font-mono text-xs text-slate-500">{r?.reference ?? "—"}</td>
                      <td className="font-medium text-slate-700">{r ? clientName(r.clientId) : "—"}</td>
                      <td>
                        <span className="ef-badge bg-emerald-50 text-emerald-700">{p.mode}</span>
                      </td>
                      <td className="text-slate-500">{p.reference || "—"}</td>
                      <td className="text-right font-bold text-slate-800">{fmtMoney(p.montant)}</td>
                      <td className="px-4">
                        <button onClick={() => remove(p.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                          <IconTrash className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title="Nouveau paiement">
        {form && (
          <div className="space-y-3">
            {error && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <IconAlert className="h-4 w-4 shrink-0" /> {error}
              </div>
            )}
            <Field label="Réservation *">
              <select
                className="ef-input"
                value={form.reservationId}
                onChange={(e) => setForm({ ...form, reservationId: Number(e.target.value) })}
              >
                <option value="">— Choisir —</option>
                {data.reservations
                  .filter((r) => r.statut !== "Annulée")
                  .map((r) => {
                    const f = resFinance(r, data.payments);
                    return (
                      <option key={r.id} value={r.id}>
                        {r.reference} · {clientName(r.clientId)} · solde {fmtMoney(f.solde)}
                      </option>
                    );
                  })}
              </select>
            </Field>
            {form.reservationId ? (
              <ResSummary res={resByPay(Number(form.reservationId))!} data={data} />
            ) : null}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Montant (DA) *">
                <input type="number" className="ef-input" value={form.montant} onChange={(e) => setForm({ ...form, montant: e.target.value })} />
              </Field>
              <Field label="Mode de paiement">
                <select className="ef-input" value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                  {MODES_PAIEMENT.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </Field>
              <Field label="Date">
                <input type="date" className="ef-input" value={form.datePaiement} onChange={(e) => setForm({ ...form, datePaiement: e.target.value })} />
              </Field>
              <Field label="Référence">
                <input className="ef-input" value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
              </Field>
            </div>
            <Field label="Note">
              <input className="ef-input" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
            </Field>
            <div className="flex justify-end gap-2 pt-1">
              <button className="ef-btn ef-btn-ghost" onClick={() => setForm(null)}>Annuler</button>
              <button className="ef-btn ef-btn-primary" disabled={saving} onClick={save}>
                {saving ? "…" : "Enregistrer"}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ResSummary({ res, data }: { res: import("@/db/schema").Reservation; data: ErpData }) {
  const f = resFinance(res, data.payments);
  return (
    <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center text-xs">
      <div>
        <div className="text-slate-400">Total TTC</div>
        <div className="font-bold text-slate-700">{fmtMoney(f.totalTTC)}</div>
      </div>
      <div>
        <div className="text-slate-400">Déjà payé</div>
        <div className="font-bold text-emerald-600">{fmtMoney(f.paye)}</div>
      </div>
      <div>
        <div className="text-slate-400">Solde</div>
        <div className="font-bold text-red-600">{fmtMoney(f.solde)}</div>
      </div>
    </div>
  );
}

function Kpi({ label, value, tint }: { label: string; value: string; tint: string }) {
  return (
    <div className="ef-card flex items-center gap-3 p-4">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ background: `${tint}1a`, color: tint }}>
        <IconCash className="h-5 w-5" />
      </div>
      <div>
        <div className="text-base font-extrabold text-slate-800">{value}</div>
        <div className="text-xs text-slate-500">{label}</div>
      </div>
    </div>
  );
}
