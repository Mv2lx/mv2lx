import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOTEL EL FARES — ERP Réception & Événements",
  description:
    "ERP complet de gestion des salles de réception de HOTEL EL FARES : réservations, CRM, facturation, paiements et rapports.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="antialiased">{children}</body>
    </html>
  );
}
