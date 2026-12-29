"use client";
import { LoaderCircle } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Contect = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot field (hidden from users)
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const clearStatus = () => {
    if (status) setStatus(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanSubject || !cleanMessage) {
      const errorMessage = "Please fill in all fields.";
      toast.error(errorMessage);
      setStatus({ type: "error", message: errorMessage });
      return;
    }

    if (cleanName.length < 2) {
      const errorMessage = "Name must be at least 2 characters.";
      toast.error(errorMessage);
      setStatus({ type: "error", message: errorMessage });
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      const errorMessage = "Please enter a valid email address.";
      toast.error(errorMessage);
      setStatus({ type: "error", message: errorMessage });
      return;
    }

    if (cleanSubject.length < 2) {
      const errorMessage = "Subject must be at least 2 characters.";
      toast.error(errorMessage);
      setStatus({ type: "error", message: errorMessage });
      return;
    }

    if (cleanMessage.length < 10) {
      const errorMessage = "Message must be at least 10 characters.";
      toast.error(errorMessage);
      setStatus({ type: "error", message: errorMessage });
      return;
    }

    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          subject: cleanSubject,
          message: cleanMessage,
          website,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errorMessage = data.error || "Failed to send message. Please try again.";
        toast.error(errorMessage);
        setStatus({ type: "error", message: errorMessage });
        return;
      }

      toast.success("Message sent successfully!");
      setStatus({
        type: "success",
        message: "Thanks! Your message has been sent. We'll get back to you soon.",
      });
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      const errorMessage = "Network error. Please check your connection.";
      toast.error(errorMessage);
      setStatus({ type: "error", message: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto text-center">
      <h2 className="text-4xl font-bold text-gray-800">Get In Touch</h2>
      <p className="mt-4 text-lg text-gray-600">
        Have any questions? Reach out to us and we&apos;ll get back to you as
        soon as possible.
      </p>
      <div className="mt-8">
        <form
          onSubmit={onSubmit}
          className="relative max-w-xl mx-auto flex flex-col gap-4 text-left"
          noValidate
        >
          <div className="flex flex-col gap-1">
            <Label htmlFor="contact-name">Your Name</Label>
            <Input
              id="contact-name"
              type="text"
              placeholder="Jane Smith"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearStatus();
              }}
              maxLength={100}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="contact-email">Your Email</Label>
            <Input
              id="contact-email"
              type="email"
              placeholder="jane@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearStatus();
              }}
              maxLength={200}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="contact-subject">Subject</Label>
            <Input
              id="contact-subject"
              type="text"
              placeholder="How can we help you?"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                clearStatus();
              }}
              maxLength={150}
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="contact-message">Your Message</Label>
            <Textarea
              id="contact-message"
              placeholder="How can we help you?"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearStatus();
              }}
              rows={4}
              maxLength={2000}
              required
            />
          </div>

          {/* Honeypot field to catch automated spam submissions */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
          >
            <Label htmlFor="contact-website">Website</Label>
            <Input
              id="contact-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          {status && (
            <p
              role={status.type === "error" ? "alert" : "status"}
              className={`text-sm font-medium ${
                status.type === "success" ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {status.message}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? (
              <>
                <LoaderCircle className="animate-spin mr-2 h-4 w-4" />
                Sending...
              </>
            ) : (
              "Send Message"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Contect;
