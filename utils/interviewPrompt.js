export const DIFFICULTY_LEVELS = ["Beginner", "Intermediate", "Advanced"];

// Build the subject focus area based on the selected branch and interview type.
export function buildFocusArea(branch, type) {
  const b = (branch || "").toLowerCase();
  const t = (type || "").toLowerCase();

  if (t === "hr" || t === "behavioral") {
    return "Focus the questions on general professional competencies, soft skills, and the candidate's fit for the job role rather than deep technical details.";
  }

  if (b.includes("ece")) {
    return "Focus on Electronics and Communication Engineering topics: Digital Electronics, Analog Electronics, Communication Systems, Microprocessors, Embedded Systems, Signals and Systems, and the selected job role if provided.";
  }

  if (b.includes("mech")) {
    return "Focus on Mechanical Engineering topics: Thermodynamics, Manufacturing, Machine Design, Fluid Mechanics, Strength of Materials, and the selected job role if provided.";
  }

  // Default: Computer Science / Software Engineering
  return "Focus on Computer Science topics: Programming, Data Structures, Algorithms, DBMS, Operating Systems, Computer Networks, and the selected job role and tech stack.";
}

export function buildDifficultyGuidance(difficulty) {
  switch (difficulty) {
    case "Beginner":
      return "Generate basic, fundamental questions that test core concepts and simple understanding, suitable for freshers and beginners. Avoid complex scenarios and deep technical edge cases.";
    case "Advanced":
      return "Generate challenging, in-depth questions requiring advanced concepts, complex problem-solving, and real-world scenarios. Expect detailed, expert-level answers.";
    default:
      return "Generate moderate questions requiring practical knowledge, applied understanding, and problem-solving scenarios. Balance fundamentals with practical depth.";
  }
}

export function buildTone(type) {
  switch (type) {
    case "HR":
      return "Generate HR interview questions focused on the candidate's background, skills, experience, communication, teamwork, and culture fit for the selected branch and job role.";
    case "Behavioral":
      return "Generate behavioral interview questions (STAR-format style) focused on past experiences, problem solving, leadership, teamwork, adaptability, and soft skills relevant to the selected branch and job role.";
    case "Coding":
      return "Generate coding interview questions that present practical programming problems, algorithms, data structures, debugging scenarios, and optimization challenges relevant to the selected branch and job role. Include a clear model solution in the Answer field.";
    default:
      return "Generate technical interview questions.";
  }
}

// Build the full question-generation prompt used by POST /api/interviews.
export function buildInterviewPrompt({
  position,
  description,
  experience,
  branch,
  type,
  difficulty,
}) {
  const selectedDifficulty = DIFFICULTY_LEVELS.includes(difficulty) ? difficulty : "Intermediate";
  const focusArea = buildFocusArea(branch, type);
  const tone = buildTone(type || "Technical");
  const difficultyGuidance = buildDifficultyGuidance(selectedDifficulty);

  return `Generate 5 interview questions and answers for:
Job Position: ${position}
Job Description: ${description}
Years of Experience: ${experience}
Selected Branch: ${branch || "Not specified"}
Interview Type: ${type || "Technical"}
Question Difficulty Level: ${selectedDifficulty}

${focusArea}

${tone}

${difficultyGuidance}

Please provide a valid JSON array with this exact format:
[
  {
    "Question": "Your interview question here?",
    "Answer": "Your detailed answer here."
  }
]

Keep questions professional and relevant to the selected branch, interview type, difficulty level, and job requirements.`;
}
