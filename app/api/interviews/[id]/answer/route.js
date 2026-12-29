import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { UserAnswer } from "@/utils/schema";
import { sendMessageWithRetry } from "@/utils/GeminiAIModal";
import { rateLimit } from "@/utils/rateLimit";
import { awardPoints } from "@/utils/points";

// POST /api/interviews/[id]/answer — evaluate answer with Gemini and save to DB
export async function POST(request, { params }) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 30 answers per 5 minutes per user
    const rl = rateLimit(`record-answer:${userId}`, { limit: 30, windowMs: 5 * 60_000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { question, correctAns, userAns } = body;

    if (!question || !userAns) {
      return NextResponse.json({ error: "question and userAns are required" }, { status: 400 });
    }

    // Build Gemini feedback prompt
    const feedbackPrompt = `Question: ${question}
User Answer: ${userAns}

Evaluate the user's answer for the given interview question.
Provide a rating out of 10 and feedback (3-5 lines) for improvement.
Respond in this exact JSON format:
{
  "rating": 7,
  "feedback": "Your feedback here."
}`;

    const aiResult = await sendMessageWithRetry(feedbackPrompt);
    let responseText = aiResult.response.text();

    const cleanedResponse = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    let feedbackJson;
    try {
      feedbackJson = JSON.parse(cleanedResponse);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI feedback. Please try again." },
        { status: 502 }
      );
    }

    const userEmail = user.primaryEmailAddress?.emailAddress ?? "";
    const createdAt = new Date().toISOString().split("T")[0];

    await db.insert(UserAnswer).values({
      mockIdRef: id,
      question,
      correctAns: correctAns ?? "",
      userAns,
      feedback: feedbackJson?.feedback ?? "",
      rating: String(feedbackJson?.rating ?? "0"),
      userEmail,
      createdAt,
    });

    const userName =
      user.firstName ||
      user.fullName ||
      user.username ||
      userEmail.split("@")[0] ||
      "User";

    await awardPoints(userId, userName, "question_completed", question.substring(0, 50));

    if (Number(feedbackJson?.rating || 0) >= 5) {
      await awardPoints(userId, userName, "correct_answer", question.substring(0, 50));
    }

    return NextResponse.json({
      feedback: feedbackJson.feedback,
      rating: feedbackJson.rating,
    });
  } catch (error) {
    console.error("[POST /api/interviews/[id]/answer]", error);
    const status = Number(error?.status ?? error?.statusCode);
    if (
      [429, 502, 503, 504].includes(status) ||
      /Service Unavailable|high demand|overloaded/i.test(error?.message || "")
    ) {
      return NextResponse.json(
        { error: "The AI service is temporarily busy. Please try again in a moment." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
