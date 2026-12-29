"use client";

import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import Webcam from "react-webcam";
import { Mic, MicOff, Video, VideoOff, LoaderCircle, Send, PenLine, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { WebCamContext } from "@/app/dashboard/_components/WebCamContext";

const MIN_ANSWER_LENGTH = 10;

const getRatingBadgeClass = (rating) => {
  const r = Number(rating);
  if (r >= 7) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300";
  if (r >= 4) return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300";
  return "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300";
};

const RecordAnswerSection = ({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
}) => {
  const [userAnswer, setUserAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [error, setError] = useState("");
  const { webCamEnabled, setWebCamEnabled } = useContext(WebCamContext);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    setUserAnswer("");
    setEvaluation(null);
    setError("");
  }, [activeQuestionIndex]);

  const saveAnswer = useCallback(async (answer) => {
    const trimmedAnswer = (answer || "").trim();
    if (trimmedAnswer.length < MIN_ANSWER_LENGTH) {
      setError(`Please write at least ${MIN_ANSWER_LENGTH} characters before submitting.`);
      return null;
    }
    if (!interviewData?.mockId || !mockInterviewQuestion?.[activeQuestionIndex]) {
      setError("Unable to submit your answer right now. Please try again.");
      return null;
    }

    try {
      setLoading(true);
      setError("");
      const res = await fetch(`/api/interviews/${interviewData.mockId}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: mockInterviewQuestion[activeQuestionIndex].Question,
          correctAns: mockInterviewQuestion[activeQuestionIndex].Answer,
          userAns: trimmedAnswer,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save answer");
      }

      setEvaluation({
        rating: data.rating,
        feedback: data.feedback,
      });
      toast.success("Answer submitted successfully!");
      setUserAnswer("");
      return data;
    } catch (err) {
      const message = err.message || "An error occurred while saving your answer.";
      setError(message);
      toast.error(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [activeQuestionIndex, interviewData, mockInterviewQuestion]);

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (loading || isRecording) return;
    await saveAnswer(userAnswer);
  };

  const transcribeAudio = useCallback(async (audioBlob) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Transcription failed");

      const { transcription } = await res.json();
      const updatedAnswer = (userAnswer + " " + transcription).trim();
      setUserAnswer(updatedAnswer);
      await saveAnswer(updatedAnswer);
    } catch {
      toast.error("Error transcribing audio. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [userAnswer, saveAnswer]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((t) => t.stop());
        await transcribeAudio(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch {
      toast.error("Could not access microphone. Please check permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
      <div className="relative overflow-hidden rounded-xl bg-slate-900">
        {webCamEnabled ? (
          <Webcam
            mirrored={true}
            style={{ height: 280, width: "100%", zIndex: 10 }}
            className="rounded-xl"
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-[280px] text-center">
            <VideoOff className="w-12 h-12 text-slate-600 mb-3" />
            <p className="text-sm text-slate-500">Camera is off</p>
          </div>
        )}

        {isRecording && (
          <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/90 backdrop-blur-sm text-white text-xs font-bold z-20">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
            REC
          </div>
        )}
      </div>

      {/* Text-based answer mode */}
      <form onSubmit={handleSubmitAnswer} className="space-y-3">
        <div className="flex items-center justify-between">
          <label
            htmlFor="typed-answer"
            className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider"
          >
            <PenLine className="w-4 h-4 text-indigo-500" />
            Type Your Answer
          </label>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {userAnswer.trim().length} characters
          </span>
        </div>
        <textarea
          id="typed-answer"
          value={userAnswer}
          onChange={(e) => {
            setUserAnswer(e.target.value);
            if (error) setError("");
          }}
          placeholder="Type your answer here... You can edit it before submitting."
          rows={7}
          maxLength={5000}
          disabled={loading || isRecording}
          className="w-full min-h-[170px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:opacity-60"
        />
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Minimum {MIN_ANSWER_LENGTH} characters. You can edit your answer before submitting.
        </p>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || isRecording}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold gradient-bg text-white shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {loading ? (
            <>
              <LoaderCircle className="w-4 h-4 animate-spin" />
              Evaluating...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Submit Answer
            </>
          )}
        </button>
      </form>

      {evaluation && (
        <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              Evaluation Result
            </p>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${getRatingBadgeClass(
                evaluation.rating
              )}`}
            >
              {evaluation.rating}/10
            </span>
          </div>
          <p className="text-sm text-indigo-700 dark:text-indigo-300 leading-relaxed whitespace-pre-line">
            {evaluation.feedback}
          </p>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-3 py-3 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl">
          <LoaderCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-spin" />
          <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
            Processing...
          </span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={() => setWebCamEnabled((prev) => !prev)}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
            webCamEnabled
              ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              : "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-500/20"
          }`}
        >
          {webCamEnabled ? (
            <VideoOff className="w-4 h-4" />
          ) : (
            <Video className="w-4 h-4" />
          )}
          {webCamEnabled ? "Cam Off" : "Cam On"}
        </button>

        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={loading}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 disabled:opacity-50 ${
            isRecording
              ? "bg-red-500 text-white shadow-lg shadow-red-500/30 animate-pulse"
              : "gradient-bg text-white shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 hover:scale-[1.02]"
          }`}
        >
          {isRecording ? (
            <>
              <MicOff className="w-4 h-4" />
              Stop Recording
            </>
          ) : loading ? (
            "Saving..."
          ) : (
            <>
              <Mic className="w-4 h-4" />
              Record Answer
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default RecordAnswerSection;
