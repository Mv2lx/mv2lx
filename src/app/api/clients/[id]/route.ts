import { db } from "@/db";
import { clients } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/api-guard";

export const dynamic = "force-dynamic";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAuth(req, { module: "clients", write: true });
  if (!guard.ok) return guard.response;

  const { id } = await params;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }
  if (!body.nom || String(body.nom).trim() === "") {
    return Response.json({ error: "Le nom est obligatoire." }, { status: 400 });
  }
  const [row] = await db
    .update(clients)
    .set({
      nom: String(body.nom),
      prenom: String(body.prenom ?? ""),
      societe: String(body.societe ?? ""),
      telephone: String(body.telephone ?? ""),
      telephone2: String(body.telephone2 ?? ""),
      email: String(body.email ?? ""),
      adresse: String(body.adresse ?? ""),
      ville: String(body.ville ?? ""),
      wilaya: String(body.wilaya ?? ""),
      pays: String(body.pays ?? "Algérie"),
      piece: String(body.piece ?? ""),
      commentaires: String(body.commentaires ?? ""),
    })
    .where(eq(clients.id, Number(id)))
    .returning();

  if (!row) {
    return Response.json({ error: "Client introuvable." }, { status: 404 });
  }
  return Response.json(row);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await requireAuth(req, { module: "clients", write: true });
  if (!guard.ok) return guard.response;

  const { id } = await params;
  try {
    await db.delete(clients).where(eq(clients.id, Number(id)));
    return Response.json({ ok: true });
  } catch (err) {
    if (isForeignKeyViolation(err)) {
      return Response.json(
        { error: "Impossible de supprimer ce client : des réservations lui sont liées." },
        { status: 409 },
      );
    }
    console.error("[clients:DELETE]", err);
    return Response.json({ error: "Erreur lors de la suppression." }, { status: 500 });
  }
}

function isForeignKeyViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "23503";
}
