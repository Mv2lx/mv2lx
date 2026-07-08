import { db } from "@/db";
import {
  clients,
  salles,
  prestations,
  reservations,
  payments,
  expenses,
  users,
} from "@/db/schema";
import { hashPassword } from "@/lib/password";

export const dynamic = "force-dynamic";

const PRESTATIONS_CATALOG: {
  nom: string;
  categorie: string;
  unite: string;
  prix: number;
}[] = [
  { nom: "Location de salle", categorie: "Location de salle", unite: "journée", prix: 180000 },
  { nom: "Buffet", categorie: "Restauration", unite: "personne", prix: 2500 },
  { nom: "Repas servi à table", categorie: "Restauration", unite: "personne", prix: 3200 },
  { nom: "Boissons", categorie: "Restauration", unite: "personne", prix: 600 },
  { nom: "Décoration florale", categorie: "Services", unite: "forfait", prix: 90000 },
  { nom: "DJ", categorie: "Animation", unite: "soirée", prix: 60000 },
  { nom: "Orchestre", categorie: "Animation", unite: "soirée", prix: 150000 },
  { nom: "Photographe", categorie: "Média", unite: "forfait", prix: 45000 },
  { nom: "Vidéaste", categorie: "Média", unite: "forfait", prix: 55000 },
  { nom: "Sonorisation", categorie: "Technique", unite: "forfait", prix: 35000 },
  { nom: "Éclairage scénique", categorie: "Technique", unite: "forfait", prix: 40000 },
  { nom: "Climatisation", categorie: "Confort", unite: "journée", prix: 20000 },
  { nom: "Sécurité", categorie: "Services", unite: "agent", prix: 8000 },
  { nom: "Parking gardé", categorie: "Services", unite: "forfait", prix: 15000 },
  { nom: "Hébergement hôtel", categorie: "Services", unite: "chambre", prix: 12000 },
  { nom: "Nettoyage", categorie: "Services", unite: "forfait", prix: 18000 },
];

export async function POST() {
  const existingUsers = await db.select().from(users);
  if (existingUsers.length === 0) {
    const defaultPassword = process.env.SEED_DEFAULT_PASSWORD ?? "ElFares#2026";
    const demoAccounts: { username: string; name: string; role: "admin" | "receptionist" | "accountant" }[] = [
      { username: "admin", name: "Administrateur", role: "admin" },
      { username: "reception", name: "Réception", role: "receptionist" },
      { username: "comptable", name: "Comptabilité", role: "accountant" },
    ];
    await db.insert(users).values(
      demoAccounts.map((a) => {
        const { hash, salt } = hashPassword(defaultPassword);
        return {
          username: a.username,
          name: a.name,
          role: a.role,
          passwordHash: hash,
          passwordSalt: salt,
          active: 1,
        };
      }),
    );
  }

  const existingSalles = await db.select().from(salles);
  if (existingSalles.length === 0) {
    await db.insert(salles).values([
      {
        nom: "Salle 1 — Grand Salon El Fares",
        capacite: 500,
        tarif: "220000",
        equipements: "Scène, écran géant, climatisation, cuisine, parking",
        couleur: "#F5A623",
        description: "Grande salle prestige pour mariages et grandes réceptions.",
      },
      {
        nom: "Salle 2 — Salon Andalous",
        capacite: 250,
        tarif: "150000",
        equipements: "Sonorisation, éclairage, climatisation, terrasse",
        couleur: "#2560c9",
        description: "Salle élégante pour événements intermédiaires et séminaires.",
      },
    ]);
  }

  const existingPrest = await db.select().from(prestations);
  if (existingPrest.length === 0) {
    await db.insert(prestations).values(
      PRESTATIONS_CATALOG.map((p) => ({
        nom: p.nom,
        categorie: p.categorie,
        unite: p.unite,
        prix: String(p.prix),
        actif: 1,
      })),
    );
  }

  const existingClients = await db.select().from(clients);
  const existingRes = await db.select().from(reservations);
  if (existingClients.length === 0 && existingRes.length === 0) {
    const insertedClients = await db
      .insert(clients)
      .values([
        {
          nom: "Benali",
          prenom: "Karim",
          societe: "",
          telephone: "0550 12 34 56",
          email: "karim.benali@email.dz",
          ville: "Alger",
          wilaya: "Alger",
          pays: "Algérie",
          piece: "AL-1122334",
        },
        {
          nom: "Haddad",
          prenom: "Amina",
          societe: "Groupe Nour",
          telephone: "0661 98 76 54",
          email: "a.haddad@nour.dz",
          ville: "Blida",
          wilaya: "Blida",
          pays: "Algérie",
          piece: "BL-9988776",
        },
        {
          nom: "Cherif",
          prenom: "Sofiane",
          telephone: "0770 45 67 89",
          email: "sofiane.cherif@email.dz",
          ville: "Boumerdès",
          wilaya: "Boumerdès",
          pays: "Algérie",
        },
      ])
      .returning();

    const sallesRows = await db.select().from(salles);
    const s1 = sallesRows[0].id;
    const s2 = sallesRows[1].id;
    const year = new Date().getFullYear();
    const d = (offset: number) => {
      const dt = new Date();
      dt.setDate(dt.getDate() + offset);
      return dt.toISOString().slice(0, 10);
    };

    const locationItem = { prestationId: null, nom: "Location de salle", prix: 220000, qte: 1 };
    const insertedRes = await db
      .insert(reservations)
      .values([
        {
          reference: `RES-${year}-0001`,
          clientId: insertedClients[0].id,
          salleId: s1,
          typeEvenement: "Mariage",
          dateEvenement: d(3),
          heureDebut: "18:00",
          heureFin: "23:59",
          invites: 420,
          statut: "Confirmée",
          observations: "Mariage prestige — buffet complet.",
          items: [
            locationItem,
            { prestationId: null, nom: "Buffet", prix: 2500, qte: 420 },
            { prestationId: null, nom: "DJ", prix: 60000, qte: 1 },
            { prestationId: null, nom: "Décoration florale", prix: 90000, qte: 1 },
          ],
          remise: "0",
          tvaTaux: "19",
        },
        {
          reference: `RES-${year}-0002`,
          clientId: insertedClients[1].id,
          salleId: s2,
          typeEvenement: "Séminaire",
          dateEvenement: d(0),
          heureDebut: "09:00",
          heureFin: "17:00",
          invites: 120,
          statut: "Confirmée",
          observations: "Séminaire d'entreprise.",
          items: [
            { prestationId: null, nom: "Location de salle", prix: 150000, qte: 1 },
            { prestationId: null, nom: "Repas servi à table", prix: 3200, qte: 120 },
            { prestationId: null, nom: "Sonorisation", prix: 35000, qte: 1 },
          ],
          remise: "20000",
          tvaTaux: "19",
        },
        {
          reference: `RES-${year}-0003`,
          clientId: insertedClients[2].id,
          salleId: s1,
          typeEvenement: "Fiançailles",
          dateEvenement: d(12),
          heureDebut: "19:00",
          heureFin: "23:59",
          invites: 180,
          statut: "Option",
          observations: "En attente de confirmation.",
          items: [locationItem, { prestationId: null, nom: "Buffet", prix: 2500, qte: 180 }],
          remise: "0",
          tvaTaux: "19",
        },
      ])
      .returning();

    await db.insert(payments).values([
      {
        reservationId: insertedRes[0].id,
        montant: "500000",
        mode: "Virement",
        datePaiement: d(-5),
        reference: "VIR-8891",
        note: "Acompte mariage",
      },
      {
        reservationId: insertedRes[1].id,
        montant: "200000",
        mode: "Chèque",
        datePaiement: d(-2),
        reference: "CHQ-2201",
        note: "Acompte séminaire",
      },
    ]);

    await db.insert(expenses).values([
      {
        fournisseur: "Fleuriste Jardin d'Alger",
        nature: "Décoration",
        dateDepense: d(-3),
        montant: "45000",
        mode: "Espèces",
        observation: "Compositions florales",
      },
      {
        fournisseur: "SonorPro",
        nature: "Maintenance sono",
        dateDepense: d(-8),
        montant: "22000",
        mode: "Virement",
        observation: "Révision matériel",
      },
    ]);
  }

  return Response.json({ ok: true });
}
