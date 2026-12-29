import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "@/utils/db";
import { MockInterview } from "@/utils/schema";
import { sendMessageWithRetry } from "@/utils/GeminiAIModal";
import { rateLimit } from "@/utils/rateLimit";
import { v4 as uuidv4 } from "uuid";
import { awardPoints } from "@/utils/points";
import { DIFFICULTY_LEVELS, buildInterviewPrompt } from "@/utils/interviewPrompt";

// POST /api/interviews — generate questions via Gemini and save interview
export async function POST(request) {
  try {
    const { userId } = await auth();
    const user = await currentUser();
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Rate limit: 5 new interviews per minute per user
    const rl = rateLimit(`create-interview:${userId}`, { limit: 5, windowMs: 60_000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: "Too many requests. Please wait before creating another interview." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
      );
    }

    const body = await request.json();
    const { jobPosition, jobDesc, jobExperience, branch, interviewType, difficulty } = body;

    // Validate
    if (!jobPosition?.trim() || !jobDesc?.trim() || !jobExperience?.trim()) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    const expNum = parseInt(jobExperience);
    if (isNaN(expNum) || expNum < 0 || expNum > 50) {
      return NextResponse.json(
        { error: "Years of experience must be between 0 and 50" },
        { status: 400 }
      );
    }

    const requestedDifficulty = (difficulty || "").trim();
    if (requestedDifficulty && !DIFFICULTY_LEVELS.includes(requestedDifficulty)) {
      return NextResponse.json(
        { error: "Difficulty must be Beginner, Intermediate, or Advanced" },
        { status: 400 }
      );
    }
    const selectedDifficulty = requestedDifficulty || "Intermediate";

    // Sanitize
    const sanitize = (str) =>
      str.replace(/[<>{}]/g, "").trim().substring(0, 500);
    const position = sanitize(jobPosition);
    const description = sanitize(jobDesc);
    const experience = sanitize(jobExperience);
    const selectedBranch = (branch || "").trim().substring(0, 50);
    const selectedType = (interviewType || "").trim().substring(0, 50);

    // Build a context-aware prompt based on branch, interview type, and difficulty
    const prompt = buildInterviewPrompt({
      position,
      description,
      experience,
      branch: selectedBranch,
      type: selectedType,
      difficulty: selectedDifficulty,
    });

    const aiResult = await sendMessageWithRetry(prompt);
    let responseText = aiResult.response.text();

    // Clean and validate JSON
    const cleanedResponse = responseText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .replace(/^\s*[\r\n]/gm, "")
      .trim();

    let parsedQuestions;
    try {
      parsedQuestions = JSON.parse(cleanedResponse);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse AI response. Please try again." },
        { status: 502 }
      );
    }

    if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
      return NextResponse.json(
        { error: "Invalid AI response format. Please try again." },
        { status: 502 }
      );
    }

    for (const item of parsedQuestions) {
      if (!item.Question || !item.Answer) {
        return NextResponse.json(
          { error: "Invalid question format from AI. Please try again." },
          { status: 502 }
        );
      }
    }

    // Save to DB
    const userEmail = user.primaryEmailAddress?.emailAddress ?? "";
    const mockId = uuidv4();
    const createdAt = new Date().toISOString().split("T")[0];

    await db.insert(MockInterview).values({
      mockId,
      jsonMockResp: cleanedResponse,
      jobPosition: position,
      jobDesc: description,
      jobExperience: experience,
      createdBy: userEmail,
      createdAt,
      branch: selectedBranch || null,
      interviewType: selectedType || null,
      difficulty: selectedDifficulty,
    });

    const userName =
      user.firstName ||
      user.fullName ||
      user.username ||
      userEmail.split("@")[0] ||
      "User";

    await awardPoints(userId, userName, "mock_interview", mockId);

    return NextResponse.json({ mockId }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/interviews]", error);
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
    return NextResponse.json(
      { error: "Failed to create interview. Please try again." },
      { status: 500 }
    );
  }
}
