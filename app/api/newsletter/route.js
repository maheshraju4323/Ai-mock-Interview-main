import { NextResponse } from "next/server";
import { db } from "@/utils/db";
import { Newsletter } from "@/utils/schema";
import { rateLimit } from "@/utils/rateLimit";

const EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
const RECEIVER_EMAIL = process.env.CONTACT_RECEIVER_EMAIL || "dmaheshraju8@gmail.com";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 200 },
  subject: { min: 2, max: 150 },
  message: { min: 10, max: 2000 },
};

// Send the contact form submission to the site owner via EmailJS REST API.
// Credentials are server-only environment variables (never exposed to the browser).
async function sendContactEmail({ name, email, subject, message }) {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey) {
    const err = new Error("EmailJS is not configured");
    err.code = "EMAIL_NOT_CONFIGURED";
    throw err;
  }

  const payload = {
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    template_params: {
      to_email: RECEIVER_EMAIL,
      name,
      from_name: name,
      email,
      from_email: email,
      reply_to: email,
      subject,
      message,
    },
  };

  if (privateKey) {
    payload.accessToken = privateKey;
  }

  const res = await fetch(EMAILJS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`EmailJS error (${res.status}): ${detail.slice(0, 200)}`);
  }
}

// POST /api/newsletter — validate, store, and email a contact form submission
export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const { name, email, subject, message, website } = body;

    // Honeypot field: hidden from users, so any value means a bot submitted the form.
    if (typeof website === "string" && website.trim()) {
      return NextResponse.json({ error: "Spam submission detected." }, { status: 400 });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    if (cleanName.length < LIMITS.name.min || cleanName.length > LIMITS.name.max) {
      return NextResponse.json(
        { error: `Name must be between ${LIMITS.name.min} and ${LIMITS.name.max} characters` },
        { status: 400 }
      );
    }

    if (cleanEmail.length > LIMITS.email.max || !EMAIL_REGEX.test(cleanEmail)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    if (cleanSubject.length < LIMITS.subject.min || cleanSubject.length > LIMITS.subject.max) {
      return NextResponse.json(
        { error: `Subject must be between ${LIMITS.subject.min} and ${LIMITS.subject.max} characters` },
        { status: 400 }
      );
    }

    if (cleanMessage.length < LIMITS.message.min || cleanMessage.length > LIMITS.message.max) {
      return NextResponse.json(
        { error: `Message must be between ${LIMITS.message.min} and ${LIMITS.message.max} characters` },
        { status: 400 }
      );
    }

    // Basic spam protection: limit submissions per IP address.
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const rl = rateLimit(`contact:${ip}`, { limit: 5, windowMs: 10 * 60_000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many messages sent. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) },
        }
      );
    }

    const createdAt = new Date().toISOString().split("T")[0];

    await db.insert(Newsletter).values({
      newName: cleanName,
      newEmail: cleanEmail,
      newSubject: cleanSubject,
      newMessage: cleanMessage,
      createdAt,
    });

    try {
      await sendContactEmail({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
    } catch (emailError) {
      console.error("[POST /api/newsletter] email delivery failed", emailError);
      if (emailError?.code === "EMAIL_NOT_CONFIGURED") {
        return NextResponse.json(
          { error: "Email service is not configured. Please try again later." },
          { status: 503 }
        );
      }
      return NextResponse.json(
        { error: "Failed to send message. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[POST /api/newsletter]", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
