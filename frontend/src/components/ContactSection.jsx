import React, { useState } from "react";
import axios from "axios";
import { Mail, Send, CheckCircle2, AlertCircle, MapPin, Clock, MessageSquare, Loader2 } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import ScrollReveal from "./ScrollReveal";
import ThreeDCard from "./ThreeDCard";

export default function ContactSection() {
  const { profile } = usePortfolio();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: null, text: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: null, text: "" });

    if (!formData.name || !formData.email || !formData.message) {
      setStatus({ type: "error", text: "Please fill in all required fields." });
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post("/api/contact", formData);
      setLoading(false);
      setStatus({
        type: "success",
        text: response.data.message || "Message sent successfully! I will get back to you soon.",
      });
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      setLoading(false);
      const errorText = error.response?.data?.message || "Failed to send message. Please try again.";
      setStatus({ type: "error", text: errorText });
    }
  };

  return (
    <section id="contact" className="py-28 relative z-10 overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="absolute top-1/2 left-1/3 w-[600px] h-[600px] bg-ivory/[0.04] rounded-full blur-[160px] pointer-events-none" />

      <div className="w-full px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ivory/10 border border-ivory/35 text-ivory text-xs font-bold uppercase tracking-wider mb-5 backdrop-blur-md">
            <MessageSquare className="w-4 h-4 text-ivory" />
            <span>Get In Touch</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-ivory tracking-tight">
            Let's Build Something <span className="italic font-semibold">Extraordinary</span>
          </h2>
          <p className="text-ivory/75 mt-4 text-base sm:text-lg leading-relaxed">
            Have a project in mind, a job opportunity, or a technical inquiry? Send me a message and I'll respond within 24 hours.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 w-full">
          {/* Left Column - Contact Details Card */}
          <ScrollReveal delay={150} className="lg:col-span-5">
            <ThreeDCard maxTilt={10} scaleOnHover={1.01} className="w-full h-full">
              <div className="bg-burgundy/95 border border-ivory/35 rounded-3xl p-7 sm:p-8 space-y-6 shadow-2xl backdrop-blur-xl h-full flex flex-col justify-between overflow-hidden preserve-3d">
                <div className="space-y-6 preserve-3d translate-z-30">
                  <h3 className="font-display text-2xl font-bold text-ivory tracking-tight">Contact Information</h3>
                  <div className="w-12 h-[1.5px] bg-ivory/40" />
                  <p className="text-ivory/80 text-sm leading-relaxed font-normal">
                    Feel free to reach out directly via email or the form. I'm open to full-time roles, contract work, and technical collaborations.
                  </p>

                  <div className="space-y-5 pt-3">
                    <div className="flex items-start gap-4">
                      <div className="p-3.5 rounded-xl bg-ivory text-burgundy shadow-md">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs text-ivory/70 font-semibold">Email Address</div>
                        <a href={`mailto:${profile?.email || "aadityabansal522@gmail.com"}`} className="text-ivory hover:underline font-bold text-sm transition-colors">
                          {profile?.email || "aadityabansal522@gmail.com"}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-3.5 rounded-xl bg-ivory text-burgundy shadow-md">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs text-ivory/70 font-semibold">Location</div>
                        <div className="text-ivory font-bold text-sm">Remote Friendly / India</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div className="p-3.5 rounded-xl bg-ivory text-burgundy shadow-md">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs text-ivory/70 font-semibold">Response Time</div>
                        <div className="text-ivory font-bold text-sm">Within 24 Hours</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ThreeDCard>
          </ScrollReveal>

          {/* Right Column - Wired Contact Form (Inverted Warm Ivory Statement Form) */}
          <ScrollReveal delay={300} className="lg:col-span-7">
            <ThreeDCard maxTilt={6} scaleOnHover={1.01} glareOpacity={0.14} className="w-full">
              <form onSubmit={handleSubmit} className="bg-ivory text-burgundy border border-ivory rounded-3xl p-7 sm:p-8 space-y-5 shadow-2xl overflow-hidden preserve-3d">
                <h3 className="font-display text-2xl font-bold text-burgundy mb-2 preserve-3d translate-z-30 tracking-tight">Send a Message</h3>
                <div className="w-12 h-[1.5px] bg-burgundy/40 mb-2" />

                {/* Status Alert Banner */}
                {status.type === "success" && (
                  <div className="flex items-center gap-3 bg-burgundy text-ivory border border-burgundy p-4 rounded-xl text-sm font-semibold">
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-ivory" />
                    <span>{status.text}</span>
                  </div>
                )}

                {status.type === "error" && (
                  <div className="flex items-center gap-3 bg-ivory text-burgundy border-2 border-dashed border-burgundy p-4 rounded-xl text-sm font-semibold">
                    <AlertCircle className="w-5 h-5 shrink-0 text-burgundy" />
                    <span>{status.text}</span>
                  </div>
                )}

                <div className="preserve-3d translate-z-20">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy mb-2">Your Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                    className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-3 text-burgundy placeholder:text-burgundy/45 focus:outline-none focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 transition"
                  />
                </div>

                <div className="preserve-3d translate-z-20">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="john@example.com"
                    required
                    className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-3 text-burgundy placeholder:text-burgundy/45 focus:outline-none focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 transition"
                  />
                </div>

                <div className="preserve-3d translate-z-20">
                  <label className="block text-xs font-bold uppercase tracking-wider text-burgundy mb-2">Message</label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell me about your project or inquiry..."
                    required
                    className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-3 text-burgundy placeholder:text-burgundy/45 focus:outline-none focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 transition resize-none"
                  />
                </div>

                <div className="preserve-3d translate-z-30 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-sm text-ivory bg-burgundy hover:bg-burgundy/90 shadow-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-ivory" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-ivory" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </ThreeDCard>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
