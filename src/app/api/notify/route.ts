import { NextRequest, NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

interface WaitlistEntry {
  name: string;
  email: string;
  college?: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const WAITLIST_FILE = path.join(DATA_DIR, "waitlist.json");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      name?: unknown;
      email?: unknown;
      college?: unknown;
    } | null;

    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
    const college = typeof body?.college === "string" ? body.college.trim().slice(0, 120) : "";

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const entry: WaitlistEntry = {
      name,
      email,
      ...(college ? { college } : {}),
      createdAt: new Date().toISOString(),
    };

    // Optional production webhook (e.g. Google Apps Script, Formspree, Slack, Discord)
    const webhookUrl = process.env.NOTIFY_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
        });
      } catch {
        // Do not fail signup if optional webhook is unreachable
      }
    }

    // Persist locally in data/waitlist.json (gitignored). Gracefully skip on read-only serverless FS.
    let duplicate = false;
    try {
      await mkdir(DATA_DIR, { recursive: true });
      let list: WaitlistEntry[] = [];
      try {
        const raw = await readFile(WAITLIST_FILE, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = [];
      }

      if (list.some((item) => item.email.toLowerCase() === email)) {
        duplicate = true;
      } else {
        list.push(entry);
        await writeFile(WAITLIST_FILE, JSON.stringify(list, null, 2), "utf8");
      }
    } catch {
      // Read-only filesystem (e.g. Vercel without webhook configured) — still confirm gracefully
    }

    return NextResponse.json({
      ok: true,
      duplicate,
      name,
      message: duplicate
        ? `${name}, you're already on the early-access list!`
        : `You're on the list, ${name}! We'll notify you as soon as Hackotsava 2027 goes live.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again in a moment." },
      { status: 500 }
    );
  }
}
