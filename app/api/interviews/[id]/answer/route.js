import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { MockInterview, UserAnswer } from "@/utils/schema";
import { sendMessageWithRetry } from "@/utils/GeminiAIModal";
import { rateLimit } from "@/utils/rateLimit";
import { awardPoints } from "@/utils/points";
import { eq } from "drizzle-orm";

// POST /api/interviews/[id]/answer — evaluate answer with Gemini and save to DB
export async function POST(request, { params }) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userEmail = user.primaryEmailAddress?.emailAddress ?? "";
    if (!userEmail) {
      return NextResponse.json({ error: "User email not found" }, { status: 400 });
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
    if (!id) {
      return NextResponse.json({ error: "Interview ID is required" }, { status: 400 });
    }

    const body = await request.json();
    const { question, correctAns, userAns } = body;

    if (!question || typeof userAns !== "string" || !userAns.trim()) {
      return NextResponse.json({ error: "question and userAns are required" }, { status: 400 });
    }

    // Ensure the interview exists and belongs to the signed-in user.
    const interview = await db
      .select()
      .from(MockInterview)
      .where(eq(MockInterview.mockId, id));

    if (!interview || interview.length === 0) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }
    if (interview[0].createdBy !== userEmail) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const writtenAnswer = userAns.trim();

    // Build Gemini feedback prompt
    const feedbackPrompt = `Question: ${question}
User Answer: ${writtenAnswer}

Evaluate the user's answer for the given interview question.
Provide a rating out of 10 and 3-5 lines of constructive feedback for improvement.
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

    const parsedRating = parseFloat(String(feedbackJson?.rating ?? ""));
    const rating = Number.isFinite(parsedRating)
      ? Math.min(10, Math.max(0, parsedRating))
      : 0;
    const feedbackText = String(feedbackJson?.feedback ?? "").trim();

    const createdAt = new Date().toISOString().split("T")[0];

    await db.insert(UserAnswer).values({
      mockIdRef: id,
      question,
      correctAns: correctAns ?? "",
      userAns: writtenAnswer,
      feedback: feedbackText,
      rating: String(rating),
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

    if (rating >= 5) {
      await awardPoints(userId, userName, "correct_answer", question.substring(0, 50));
    }

    return NextResponse.json({
      feedback: feedbackText,
      rating,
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
