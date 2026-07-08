import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  numeric,
  date,
  time,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Users (authentication & roles)
// ---------------------------------------------------------------------------
export const ROLES = ["admin", "receptionist", "accountant"] as const;
export type Role = (typeof ROLES)[number];

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    username: text("username").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    passwordSalt: text("password_salt").notNull(),
    role: text("role").$type<Role>().default("receptionist").notNull(),
    active: integer("active").default(1).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    usernameIdx: uniqueIndex("users_username_idx").on(t.username),
  }),
);

// ---------------------------------------------------------------------------
// CRM Clients
// ---------------------------------------------------------------------------
export const clients = pgTable(
  "clients",
  {
    id: serial("id").primaryKey(),
    nom: text("nom").notNull(),
    prenom: text("prenom").default(""),
    societe: text("societe").default(""),
    telephone: text("telephone").default(""),
    telephone2: text("telephone2").default(""),
    email: text("email").default(""),
    adresse: text("adresse").default(""),
    ville: text("ville").default(""),
    wilaya: text("wilaya").default(""),
    pays: text("pays").default("Algérie"),
    piece: text("piece").default(""),
    commentaires: text("commentaires").default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    nomIdx: index("clients_nom_idx").on(t.nom),
    telephoneIdx: index("clients_telephone_idx").on(t.telephone),
  }),
);

// ---------------------------------------------------------------------------
// Salles (halls)
// ---------------------------------------------------------------------------
export const salles = pgTable("salles", {
  id: serial("id").primaryKey(),
  nom: text("nom").notNull(),
  capacite: integer("capacite").default(0).notNull(),
  tarif: numeric("tarif", { precision: 12, scale: 2 }).default("0").notNull(),
  equipements: text("equipements").default(""),
  couleur: text("couleur").default("#F5A623"),
  description: text("description").default(""),
});

// ---------------------------------------------------------------------------
// Prestations (services catalog)
// ---------------------------------------------------------------------------
export const prestations = pgTable(
  "prestations",
  {
    id: serial("id").primaryKey(),
    nom: text("nom").notNull(),
    categorie: text("categorie").default("Autres"),
    unite: text("unite").default("unité"),
    prix: numeric("prix", { precision: 12, scale: 2 }).default("0").notNull(),
    actif: integer("actif").default(1).notNull(),
  },
  (t) => ({
    categorieIdx: index("prestations_categorie_idx").on(t.categorie),
  }),
);

// ---------------------------------------------------------------------------
// Reservations
// ---------------------------------------------------------------------------
export const reservations = pgTable(
  "reservations",
  {
    id: serial("id").primaryKey(),
    reference: text("reference").notNull(),
    clientId: integer("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "restrict" }),
    salleId: integer("salle_id")
      .notNull()
      .references(() => salles.id, { onDelete: "restrict" }),
    typeEvenement: text("type_evenement").default("Mariage").notNull(),
    dateEvenement: date("date_evenement").notNull(),
    heureDebut: time("heure_debut").default("18:00"),
    heureFin: time("heure_fin").default("23:00"),
    invites: integer("invites").default(0).notNull(),
    statut: text("statut").default("Option").notNull(), // Confirmée | Option | Annulée | Terminée
    observations: text("observations").default(""),
    // list of { prestationId, nom, prix, qte }
    items: jsonb("items").$type<ReservationItem[]>().default([]).notNull(),
    remise: numeric("remise", { precision: 12, scale: 2 }).default("0").notNull(),
    tvaTaux: numeric("tva_taux", { precision: 5, scale: 2 }).default("19").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    referenceIdx: uniqueIndex("reservations_reference_idx").on(t.reference),
    clientIdx: index("reservations_client_idx").on(t.clientId),
    salleIdx: index("reservations_salle_idx").on(t.salleId),
    dateIdx: index("reservations_date_idx").on(t.dateEvenement),
    salleDateIdx: index("reservations_salle_date_idx").on(t.salleId, t.dateEvenement),
  }),
);

export type ReservationItem = {
  prestationId: number | null;
  nom: string;
  prix: number;
  qte: number;
};

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------
export const payments = pgTable(
  "payments",
  {
    id: serial("id").primaryKey(),
    reservationId: integer("reservation_id")
      .notNull()
      .references(() => reservations.id, { onDelete: "cascade" }),
    montant: numeric("montant", { precision: 12, scale: 2 }).default("0").notNull(),
    mode: text("mode").default("Espèces").notNull(),
    datePaiement: date("date_paiement").notNull(),
    reference: text("reference").default(""),
    note: text("note").default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    reservationIdx: index("payments_reservation_idx").on(t.reservationId),
    dateIdx: index("payments_date_idx").on(t.datePaiement),
  }),
);

// ---------------------------------------------------------------------------
// Expenses
// ---------------------------------------------------------------------------
export const expenses = pgTable(
  "expenses",
  {
    id: serial("id").primaryKey(),
    fournisseur: text("fournisseur").default(""),
    nature: text("nature").default(""),
    dateDepense: date("date_depense").notNull(),
    montant: numeric("montant", { precision: 12, scale: 2 }).default("0").notNull(),
    mode: text("mode").default("Espèces").notNull(),
    observation: text("observation").default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => ({
    dateIdx: index("expenses_date_idx").on(t.dateDepense),
  }),
);

// ---------------------------------------------------------------------------
// Relations (used for optional relational queries with db.query.*)
// ---------------------------------------------------------------------------
export const clientsRelations = relations(clients, ({ many }) => ({
  reservations: many(reservations),
}));

export const sallesRelations = relations(salles, ({ many }) => ({
  reservations: many(reservations),
}));

export const reservationsRelations = relations(reservations, ({ one, many }) => ({
  client: one(clients, { fields: [reservations.clientId], references: [clients.id] }),
  salle: one(salles, { fields: [reservations.salleId], references: [salles.id] }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  reservation: one(reservations, {
    fields: [payments.reservationId],
    references: [reservations.id],
  }),
}));

export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Salle = typeof salles.$inferSelect;
export type Prestation = typeof prestations.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
