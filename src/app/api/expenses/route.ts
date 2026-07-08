import { db } from "@/db";
import { expenses } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { requireAuth } from "@/lib/api-guard";
import { canRead } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const guard = await requireAuth(req);
  if (!guard.ok) return guard.response;
  if (!canRead(guard.session.role, "depenses")) {
    return Response.json({ error: "Accès refusé." }, { status: 403 });
  }
  const rows = await db.select().from(expenses).orderBy(desc(expenses.dateDepense));
  return Response.json(rows);
}

export async function POST(req: Request) {
  const guard = await requireAuth(req, { module: "depenses", write: true });
  if (!guard.ok) return guard.response;

  const body = await req.json();
  const montant = Number(body.montant);
  if (!Number.isFinite(montant) || montant <= 0) {
    return Response.json({ error: "Le montant doit être un nombre positif." }, { status: 400 });
  }
  if (!body.dateDepense || Number.isNaN(Date.parse(String(body.dateDepense)))) {
    return Response.json({ error: "La date de dépense est invalide." }, { status: 400 });
  }

  const [row] = await db
    .insert(expenses)
    .values({
      fournisseur: body.fournisseur ?? "",
      nature: body.nature ?? "",
      dateDepense: body.dateDepense,
      montant: String(montant),
      mode: body.mode ?? "Espèces",
      observation: body.observation ?? "",
    })
    .returning();
  return Response.json(row);
}

export async function DELETE(req: Request) {
  const guard = await requireAuth(req, { module: "depenses", write: true });
  if (!guard.ok) return guard.response;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json({ error: "Identifiant manquant." }, { status: 400 });
  }
  await db.delete(expenses).where(eq(expenses.id, Number(id)));
  return Response.json({ ok: true });
}
