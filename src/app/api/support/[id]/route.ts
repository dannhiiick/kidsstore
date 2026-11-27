import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ticket = db.getTicketById(id);
  if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  return NextResponse.json(ticket);
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const { userId, senderName, text, isSupport } = body;

  if (!text) {
    return NextResponse.json({ error: "text is required" }, { status: 400 });
  }

  const msg = db.addMessage(id, {
    userId: userId || "unknown",
    senderName: senderName || "User",
    text,
    isSupport: !!isSupport,
  });

  if (!msg) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  const ticket = db.getTicketById(id);
  return NextResponse.json(ticket);
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json();
  const { status } = body;

  if (status !== "open" && status !== "closed") {
    return NextResponse.json({ error: "status must be open or closed" }, { status: 400 });
  }

  const ticket = db.updateTicketStatus(id, status);
  if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  return NextResponse.json(ticket);
}
