import { renderOnServer } from "@/lib/mathjax-server";
import { NextResponse } from "next/server";

const dialects = new Set(["tex", "ascii"]);

export async function POST(request: Request) {
  let body: { source?: unknown; dialect?: unknown; display?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Send the formula as JSON." }, { status: 400 });
  }

  const source = typeof body.source === "string" ? body.source.trim() : "";
  const dialect = body.dialect === "ascii" ? "ascii" : "tex";
  const display = body.display !== false;
  if (!source || source.length > 20000 || !dialects.has(dialect)) {
    return NextResponse.json({ error: "Write a formula first." }, { status: 400 });
  }

  try {
    const rendered = await renderOnServer(source, dialect, display);
    return NextResponse.json(rendered);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The typesetter failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
