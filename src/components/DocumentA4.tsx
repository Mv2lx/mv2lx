"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import Image from "next/image";
import type { Client, Reservation, Salle, Payment } from "@/db/schema";
import { HOTEL, DOC_LABELS } from "@/lib/hotel";
import { computeTotals } from "@/lib/compute";
import { fmtMoney, fmtDate, fmtTime } from "@/lib/format";
import { resFinance } from "@/lib/finance";

export default function DocumentA4({
  type,
  reservation,
  client,
  salle,
  payments,
}: {
  type: string;
  reservation: Reservation;
  client: Client | undefined;
  salle: Salle | undefined;
  payments: Payment[];
}) {
  const [qr, setQr] = useState("");
  const label = DOC_LABELS[type] ?? DOC_LABELS.facture;
  const totals = computeTotals(reservation.items, reservation.remise, reservation.tvaTaux);
  const fin = resFinance(reservation, payments);
  const docNo = `${label.prefix}-${new Date().getFullYear()}-${String(reservation.id).padStart(4, "0")}`;

  useEffect(() => {
    const payload = [
      HOTEL.nom,
      `Doc: ${docNo}`,
      `Réf: ${reservation.reference}`,
      `Client: ${client?.nom ?? ""} ${client?.prenom ?? ""}`.trim(),
      `TTC: ${fmtMoney(totals.totalTTC)}`,
      `Solde: ${fmtMoney(fin.solde)}`,
    ].join(" | ");
    QRCode.toDataURL(payload, { margin: 1, width: 200 }).then(setQr).catch(() => {});
  }, [docNo, reservation.reference, client, totals.totalTTC, fin.solde]);

  const isRecu = type === "recu";
  const resPayments = payments.filter((p) => p.reservationId === reservation.id);

  return (
    <div
      className="print-page mx-auto bg-white text-slate-800"
      style={{ width: "210mm", minHeight: "297mm", padding: "14mm 14mm 12mm" }}
    >
      {/* Header */}
      <div className="flex items-start justify-between border-b-2 pb-4" style={{ borderColor: HOTEL.primary }}>
        <div className="flex items-center gap-3">
          <Image src={HOTEL.logo} alt="Logo" width={92} height={92} className="h-24 w-24 object-contain" />
          <div>
            <h1 className="text-2xl font-extrabold" style={{ color: HOTEL.primary }}>{HOTEL.nom}</h1>
            <p className="text-xs text-slate-500">{HOTEL.slogan}</p>
            <p className="mt-1 text-xs text-slate-500">{HOTEL.adresse}</p>
            <p className="text-xs text-slate-500">Tél : {HOTEL.telephone} · {HOTEL.email}</p>
          </div>
        </div>
        <div className="text-right">
          <div className="inline-block rounded-lg px-4 py-2 text-white" style={{ background: HOTEL.primary }}>
            <div className="text-lg font-extrabold tracking-wide">{label.titre}</div>
          </div>
          <div className="mt-2 text-xs text-slate-600">
            <div><span className="font-semibold">N° :</span> {docNo}</div>
            <div><span className="font-semibold">Date :</span> {fmtDate(new Date())}</div>
            <div><span className="font-semibold">Réf. réservation :</span> {reservation.reference}</div>
          </div>
        </div>
      </div>

      {/* Parties */}
      <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
        <div className="rounded-lg bg-slate-50 p-3">
          <div className="mb-1 text-xs font-bold uppercase text-slate-400">Client</div>
          <div className="font-bold text-slate-800">{client?.nom} {client?.prenom}</div>
          {client?.societe && <div>{client.societe}</div>}
          {client?.telephone && <div>Tél : {client.telephone}</div>}
          {client?.email && <div>{client.email}</div>}
          {(client?.ville || client?.wilaya) && <div>{client?.ville} {client?.wilaya}</div>}
          {client?.piece && <div>Pièce : {client.piece}</div>}
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <div className="mb-1 text-xs font-bold uppercase text-slate-400">Détails de l'événement</div>
          <div><span className="font-semibold">Type :</span> {reservation.typeEvenement}</div>
          <div><span className="font-semibold">Salle :</span> {salle?.nom}</div>
          <div><span className="font-semibold">Date :</span> {fmtDate(reservation.dateEvenement)}</div>
          <div><span className="font-semibold">Horaire :</span> {fmtTime(reservation.heureDebut)} – {fmtTime(reservation.heureFin)}</div>
          <div><span className="font-semibold">Invités :</span> {reservation.invites}</div>
        </div>
      </div>

      {/* Table prestations */}
      {!isRecu && (
        <table className="mt-5 w-full text-sm">
          <thead>
            <tr className="text-white" style={{ background: HOTEL.primary }}>
              <th className="px-3 py-2 text-left">Désignation</th>
              <th className="px-3 py-2 text-right">P.U. (DA)</th>
              <th className="px-3 py-2 text-center">Qté</th>
              <th className="px-3 py-2 text-right">Total (DA)</th>
            </tr>
          </thead>
          <tbody>
            {(reservation.items ?? []).map((it, i) => (
              <tr key={i} className="border-b border-slate-100">
                <td className="px-3 py-2">{it.nom}</td>
                <td className="px-3 py-2 text-right">{fmtMoney(it.prix)}</td>
                <td className="px-3 py-2 text-center">{it.qte}</td>
                <td className="px-3 py-2 text-right">{fmtMoney(it.prix * it.qte)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Reçu paiements */}
      {isRecu && (
        <table className="mt-5 w-full text-sm">
          <thead>
            <tr className="text-white" style={{ background: HOTEL.primary }}>
              <th className="px-3 py-2 text-left">Date</th>
              <th className="px-3 py-2 text-left">Mode</th>
              <th className="px-3 py-2 text-left">Référence</th>
              <th className="px-3 py-2 text-right">Montant (DA)</th>
            </tr>
          </thead>
          <tbody>
            {resPayments.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-3 text-center text-slate-400">Aucun paiement enregistré.</td></tr>
            ) : resPayments.map((p) => (
              <tr key={p.id} className="border-b border-slate-100">
                <td className="px-3 py-2">{fmtDate(p.datePaiement)}</td>
                <td className="px-3 py-2">{p.mode}</td>
                <td className="px-3 py-2">{p.reference || "—"}</td>
                <td className="px-3 py-2 text-right">{fmtMoney(p.montant)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Totaux */}
      <div className="mt-5 flex justify-end">
        <div className="w-72 text-sm">
          <TotRow label="Sous-total" value={fmtMoney(totals.sousTotal)} />
          {totals.remise > 0 && <TotRow label="Remise" value={`- ${fmtMoney(totals.remise)}`} />}
          <TotRow label="Total HT" value={fmtMoney(totals.totalHT)} />
          <TotRow label={`TVA (${reservation.tvaTaux}%)`} value={fmtMoney(totals.tva)} />
          <div className="my-1 flex justify-between rounded-md px-2 py-1.5 font-extrabold text-white" style={{ background: HOTEL.primary }}>
            <span>TOTAL TTC</span>
            <span>{fmtMoney(totals.totalTTC)}</span>
          </div>
          <TotRow label="Montant payé" value={fmtMoney(fin.paye)} />
          <div className="flex justify-between border-t border-slate-200 pt-1 font-bold" style={{ color: fin.solde > 0.5 ? "#dc2626" : "#16a34a" }}>
            <span>Solde restant</span>
            <span>{fmtMoney(Math.max(0, fin.solde))}</span>
          </div>
        </div>
      </div>

      {/* Footer: QR + signature */}
      <div className="mt-8 flex items-end justify-between">
        <div className="flex items-center gap-3">
          {qr && <Image src={qr} alt="QR" width={92} height={92} className="h-24 w-24" unoptimized />}
          <div className="text-xs text-slate-400">
            <p>Document authentifié par QR Code.</p>
            <p>{HOTEL.rc} · {HOTEL.nif}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="mb-1 text-xs font-semibold text-slate-500">Cachet & Signature</div>
          <div className="flex h-24 w-48 items-center justify-center rounded-lg border-2 border-dashed border-slate-200 text-xs text-slate-300">
            HOTEL EL FARES
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-slate-100 pt-2 text-center text-[10px] text-slate-400">
        Merci de votre confiance — {HOTEL.nom} · {HOTEL.telephone} · {HOTEL.email} · {HOTEL.siteweb}
      </div>
    </div>
  );
}

function TotRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between px-2 py-0.5 text-slate-600">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
