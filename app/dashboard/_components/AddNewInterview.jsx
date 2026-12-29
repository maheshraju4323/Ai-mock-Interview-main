"use client";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  LoaderCircle,
  Plus,
  Bot,
  Briefcase,
  FileText,
  Clock,
  Code2,
  CircuitBoard,
  Settings,
  UserCheck,
  Users2,
  Cpu,
  Terminal,
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Sprout,
  Gauge,
  Flame,
} from "lucide-react";
import { useRouter } from "next/navigation";

const BRANCHES = [
  {
    id: "CSE",
    title: "CSE",
    subtitle: "Computer Science Engineering",
    icon: Code2,
    desc: "Programming, Data Structures, Algorithms, DBMS, OS & Networks",
  },
  {
    id: "ECE",
    title: "ECE",
    subtitle: "Electronics & Communication Engineering",
    icon: CircuitBoard,
    desc: "Digital & Analog Electronics, Communication Systems, Embedded",
  },
  {
    id: "Mechanical",
    title: "Mechanical",
    subtitle: "Mechanical Engineering",
    icon: Settings,
    desc: "Thermodynamics, Manufacturing, Machine Design, Fluid Mechanics",
  },
];

const INTERVIEW_TYPES = [
  { id: "Technical", title: "Technical Interview", icon: Cpu, desc: "Role-specific technical and subject questions" },
  { id: "HR", title: "HR Interview", icon: UserCheck, desc: "Skills, background, communication and culture fit" },
  { id: "Behavioral", title: "Behavioral Interview", icon: Users2, desc: "Past experiences, problem solving and teamwork" },
  { id: "Coding", title: "Coding Interview", icon: Terminal, desc: "Coding challenges, algorithms, debugging and optimization" },
];

const STEPS = ["Branch", "Interview Type", "Details"];

const DIFFICULTY_LEVELS = [
  {
    id: "Beginner",
    title: "Beginner",
    icon: Sprout,
    desc: "Basic concepts and fundamental questions for freshers and beginners",
    color: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-50 dark:bg-emerald-500/10",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "Intermediate",
    title: "Intermediate",
    icon: Gauge,
    desc: "Moderate questions requiring practical knowledge and problem-solving",
    color: "from-indigo-500 to-purple-600",
    bg: "bg-indigo-50 dark:bg-indigo-500/10",
    text: "text-indigo-600 dark:text-indigo-400",
  },
  {
    id: "Advanced",
    title: "Advanced",
    icon: Flame,
    desc: "Challenging questions with advanced concepts and complex problem-solving",
    color: "from-purple-500 to-pink-600",
    bg: "bg-purple-50 dark:bg-purple-500/10",
    text: "text-purple-600 dark:text-purple-400",
  },
];

// Suggested job roles shown for the selected branch. Users can still type any role.
const JOB_ROLES = {
  CSE: [
    "Software Engineer",
    "Full Stack Developer",
    "Frontend Developer",
    "Backend Developer",
    "Data Analyst",
    "Data Scientist",
    "DevOps Engineer",
    "QA Engineer",
  ],
  ECE: [
    "Electronics Engineer",
    "Embedded Systems Engineer",
    "VLSI Design Engineer",
    "Communication Engineer",
    "IoT Engineer",
    "RF Engineer",
  ],
  Mechanical: [
    "Mechanical Design Engineer",
    "Manufacturing Engineer",
    "Production Engineer",
    "Thermal Engineer",
    "Automotive Engineer",
    "CAD Engineer",
  ],
};

const AddNewInterview = () => {
  const [openDialog, setOpenDialog] = useState(false);
  const [step, setStep] = useState(0);
  const [branch, setBranch] = useState("");
  const [interviewType, setInterviewType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [jobPosition, setJobPosition] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const clearForm = () => {
    setStep(0);
    setBranch("");
    setInterviewType("");
    setDifficulty("");
    setJobPosition("");
    setJobDesc("");
    setJobExperience("");
    setError("");
  };

  const openDialogHandler = () => {
    clearForm();
    setOpenDialog(true);
  };

  const canContinue = () => {
    if (step === 0) return branch !== "";
    if (step === 1) return interviewType !== "";
    return jobPosition.trim() !== "" && jobDesc.trim() !== "" && jobExperience.trim() !== "" && difficulty !== "";
  };

  const goBack = () => {
    setError("");
    if (step > 0) setStep(step - 1);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobPosition, jobDesc, jobExperience, branch, interviewType, difficulty }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create interview. Please try again.");
        return;
      }

      setOpenDialog(false);
      clearForm();
      router.push("/dashboard/interview/" + data.mockId);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    // STEP 1: Branch selection
    if (step === 0) {
      return (
        <div className="space-y-4">
          <div className="text-center space-y-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Choose Your Branch</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Select the branch for your mock interview</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {BRANCHES.map((b) => {
              const Icon = b.icon;
              const selected = branch === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBranch(b.id)}
                  className={`relative text-left p-5 rounded-2xl border-2 transition-all duration-200 group ${
                    selected
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 shadow-lg shadow-indigo-500/10"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-500/40"
                  }`}
                >
                  {selected && (
                    <div className="absolute top-3 right-3 w-6 h-6 rounded-full gradient-bg flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3 transition-transform group-hover:scale-110 ${selected ? "gradient-bg text-white shadow-lg shadow-indigo-500/20" : "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{b.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{b.subtitle}</p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 leading-snug">{b.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // STEP 2: Interview type selection
    if (step === 1) {
      return (
        <div className="space-y-4">
          <div className="text-center space-y-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Choose Your Interview Type</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">Select the type of interview you want to practice</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {INTERVIEW_TYPES.map((t) => {
              const Icon = t.icon;
              const selected = interviewType === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInterviewType(t.id)}
                  className={`relative text-left p-5 rounded-2xl border-2 transition-all duration-200 group ${
                    selected
                      ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 shadow-lg shadow-indigo-500/10"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300 dark:hover:border-indigo-500/40"
                  }`}
                >
                  {selected && (
                    <div className="absolute top-3 right-3 w-6 h-6 rounded-full gradient-bg flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-3 transition-transform group-hover:scale-110 ${selected ? "gradient-bg text-white shadow-lg shadow-indigo-500/20" : "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{t.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // STEP 3: Details form
    return (
      <div className="space-y-4">
        {/* Selected branch / interview type summary */}
        <div className="flex flex-wrap gap-2">
          {branch && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-semibold border border-indigo-200 dark:border-indigo-500/20">
              <GraduationCap className="w-3.5 h-3.5" />
              Branch: {branch}
            </span>
          )}
          {interviewType && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-semibold border border-purple-200 dark:border-purple-500/20">
              <Bot className="w-3.5 h-3.5" />
              Type: {interviewType}
            </span>
          )}
          {difficulty && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400 text-xs font-semibold border border-pink-200 dark:border-pink-500/20">
              <Gauge className="w-3.5 h-3.5" />
              Difficulty: {difficulty}
            </span>
          )}
        </div>

        {/* Question Difficulty Level */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            <Gauge className="w-4 h-4 text-slate-400" />
            Question Difficulty Level
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {DIFFICULTY_LEVELS.map((level) => {
              const Icon = level.icon;
              const selected = difficulty === level.id;
              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => {
                    setDifficulty(level.id);
                    setError("");
                  }}
                  className={`relative text-left p-4 rounded-2xl border-2 transition-all duration-200 group ${
                    selected
                      ? "border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-500/15 dark:to-pink-500/10 shadow-lg shadow-purple-500/10"
                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-purple-300 dark:hover:border-purple-500/40"
                  }`}
                >
                  {selected && (
                    <div className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full gradient-bg flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                  <div
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-3 transition-transform group-hover:scale-110 ${
                      selected
                        ? `bg-gradient-to-br ${level.color} text-white shadow-lg`
                        : `${level.bg} ${level.text}`
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{level.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    {level.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            <Briefcase className="w-4 h-4 text-slate-400" />
            Job Role / Position
          </label>
          <Input
            placeholder="e.g. Full Stack Developer"
            list="role-suggestions"
            className="h-11 rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={jobPosition}
            required
            onChange={(e) => {
              setJobPosition(e.target.value);
              setError("");
            }}
          />
          <datalist id="role-suggestions">
            {(JOB_ROLES[branch] || []).map((role) => (
              <option key={role} value={role} />
            ))}
          </datalist>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Choose a suggested {branch || "branch"} role or type your own.
          </p>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            <FileText className="w-4 h-4 text-slate-400" />
            Job Description / Tech Stack
          </label>
          <Textarea
            placeholder="e.g. React, Node.js, Python, MySQL, AWS"
            className="min-h-[100px] rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={jobDesc}
            required
            onChange={(e) => {
              setJobDesc(e.target.value);
              setError("");
            }}
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
            <Clock className="w-4 h-4 text-slate-400" />
            Years of Experience
          </label>
          <Input
            placeholder="e.g. 5"
            type="number"
            min="0"
            max="50"
            className="h-11 rounded-xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={jobExperience}
            required
            onChange={(e) => {
              setJobExperience(e.target.value);
              setError("");
            }}
          />
        </div>
      </div>
    );
  };

  // Footer navigation buttons (Back + Continue/Start)
  const renderFooter = () => {
    return (
      <div className="flex gap-3 justify-between pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0}
          className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl transition-colors ${
            step === 0
              ? "text-slate-300 dark:text-slate-600 cursor-not-allowed"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenDialog(false);
              clearForm();
            }}
            className="px-5 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          >
            Cancel
          </button>

          {step < 2 ? (
            <button
              type="button"
              disabled={!canContinue()}
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white gradient-bg rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 transition-all duration-200"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={loading || !canContinue()}
              className="flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white gradient-bg rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 transition-all duration-200"
            >
              {loading ? (
                <>
                  <LoaderCircle className="animate-spin w-4 h-4" />
                  Generating...
                </>
              ) : (
                <>
                  <Bot className="w-4 h-4" />
                  Start Interview
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <div
        className="group relative bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-indigo-200 dark:border-indigo-500/30 p-8 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
        onClick={openDialogHandler}
      >
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 mb-4 group-hover:scale-110 transition-transform">
            <Plus className="w-7 h-7 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Add New Interview
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Create a new AI-powered mock interview
          </p>
        </div>
      </div>

      <Dialog open={openDialog} onOpenChange={(v) => { setOpenDialog(v); if (!v) clearForm(); }}>
        <DialogContent className="max-w-2xl bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-xl gradient-bg shadow-lg shadow-indigo-500/20">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
                  Create Mock Interview
                </DialogTitle>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {step === 0 && "Pick your branch to get started"}
                  {step === 1 && "Choose the interview type"}
                  {step === 2 && "Choose difficulty and tell us about your target role"}
                </p>
              </div>
            </div>

            {/* Progress indicator */}
            <div className="flex items-center gap-2 w-full mt-4">
              {STEPS.map((label, i) => (
                <React.Fragment key={label}>
                  <div className="flex items-center gap-2 flex-1">
                    <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold shrink-0 transition-all duration-300 ${
                      i < step
                        ? "bg-emerald-500 text-white"
                        : i === step
                        ? "gradient-bg text-white shadow-md shadow-indigo-500/30 scale-110"
                        : "bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400"
                    }`}>
                      {i < step ? <Check className="w-4 h-4" /> : i + 1}
                    </div>
                    <span className={`text-xs font-semibold whitespace-nowrap ${
                      i === step ? "text-slate-900 dark:text-white" : "text-slate-400 dark:text-slate-500"
                    }`}>
                      {label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`h-0.5 flex-1 rounded ${i < step ? "bg-emerald-400" : "bg-slate-200 dark:bg-slate-700"}`} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </DialogHeader>

          <form onSubmit={onSubmit} className="mt-4 space-y-5">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-sm">
                {error}
              </div>
            )}

            {renderStepContent()}
            {renderFooter()}
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AddNewInterview;
