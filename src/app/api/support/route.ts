import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const status = searchParams.get("status") as "open" | "closed" | null;

  const tickets = db.getTickets({
    userId: userId || undefined,
    status: status || undefined,
  });
  return NextResponse.json(tickets);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { userId, userName, subject, message } = body;

  if (!userId || !message) {
    return NextResponse.json({ error: "userId and message are required" }, { status: 400 });
  }

  const ticket = db.createTicket({
    userId,
    userName: userName || "User",
    subject: subject || "Support Request",
    message,
  });
  return NextResponse.json(ticket, { status: 201 });
}
