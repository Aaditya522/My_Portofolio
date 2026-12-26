import React, { useState, useEffect, useRef } from "react";
import { FileText, Github, Linkedin, ArrowUpRight, GraduationCap, Briefcase, Code, Terminal } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import SectionFluidGlow from "./SectionFluidGlow";
import ThreeDCard from "./ThreeDCard";

export default function HeroSection() {
  const { profile } = usePortfolio();
  const heroRef = useRef(null);
  const roles = profile?.roles && profile.roles.length > 0 ? profile.roles : [
    "Software Engineering Intern",
    "4th Year B.Tech CSE Student",
    "MERN Stack & LLM Developer",
  ];

  const [currentRoleIndex, setCurrentRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Reset index if roles array changes
  useEffect(() => {
    setCurrentRoleIndex(0);
    setDisplayText("");
  }, [profile?.roles]);

  // Typewriter effect for roles
  useEffect(() => {
    const currentFullRole = roles[currentRoleIndex] || roles[0] || "";
    let typingSpeed = isDeleting ? 40 : 80;

    if (!isDeleting && displayText === currentFullRole) {
      typingSpeed = 2200;
    } else if (isDeleting && displayText === "") {
      setIsDeleting(false);
      setCurrentRoleIndex((prev) => (prev + 1) % roles.length);
      typingSpeed = 400;
    }

    const timer = setTimeout(() => {
      if (!isDeleting && displayText !== currentFullRole) {
        setDisplayText(currentFullRole.slice(0, displayText.length + 1));
      } else if (isDeleting && displayText !== "") {
        setDisplayText(currentFullRole.slice(0, displayText.length - 1));
      } else if (!isDeleting && displayText === currentFullRole) {
        setIsDeleting(true);
      }
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, currentRoleIndex, roles]);

  const getAvatarSrc = (url) => {
    if (!url) return "/profile-avatar.png";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
      return url;
    }
    const apiBase = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "" : "http://localhost:5000");
    if (!apiBase) {
      return url.startsWith("/") ? url : `/${url}`;
    }
    return url.startsWith("/") ? `${apiBase}${url}` : `${apiBase}/${url}`;
  };

  const [imgSrc, setImgSrc] = useState(() => getAvatarSrc(profile?.avatarUrl) || "/profile-avatar.png");
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const resolved = getAvatarSrc(profile?.avatarUrl);
    setImgSrc(resolved || "/profile-avatar.png");
    setImgFailed(false);
  }, [profile?.avatarUrl]);

  const handleImgError = () => {
    if (imgSrc !== "/profile-avatar.png") {
      setImgSrc("/profile-avatar.png");
    } else {
      setImgFailed(true);
    }
  };

  return (
    <section ref={heroRef} id="hero" className="relative min-h-screen pt-36 pb-24 flex items-center justify-center overflow-hidden">
      {/* Scoped Fluid Glow Animation */}
      <SectionFluidGlow containerRef={heroRef} />

      {/* Subtle Warm Ivory Ambient Aura */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] bg-ivory/[0.06] rounded-full blur-[160px]" />
        <div className="absolute bottom-10 right-10 w-[460px] h-[460px] bg-ivory/[0.04] rounded-full blur-[140px]" />
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-10 relative z-10 text-center max-w-6xl mx-auto">
        {/* Active Working Status Badge */}
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-ivory/10 border border-ivory/35 text-xs font-semibold tracking-wide text-ivory mb-8 backdrop-blur-md">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-ivory opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-ivory"></span>
          </span>
          <span>{profile?.tagline || "Software Engineering Intern & Full Stack Developer"}</span>
        </div>

        {/* Editorial Hero Heading */}
        <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-ivory tracking-tight leading-[1.12] mb-8">
          {profile?.heading || "Crafting Software As A"} <br />
          <span className="italic font-semibold underline decoration-ivory/35 decoration-2 underline-offset-8">
            {displayText}
          </span>
          <span className="animate-pulse text-ivory font-light ml-1">|</span>
        </h1>

        {/* Central 3D Interactive Profile & Bio Card (Inverted Warm Ivory Statement Card) */}
        <div className="max-w-4xl mx-auto mb-14">
          <ThreeDCard maxTilt={10} scaleOnHover={1.02} glareOpacity={0.18} className="w-full">
            <div className="p-7 sm:p-9 rounded-3xl bg-ivory text-burgundy border border-ivory shadow-2xl flex flex-col sm:flex-row items-center gap-7 text-left overflow-hidden preserve-3d">
              {/* Hairline inner framing line */}
              <div className="absolute inset-2 rounded-[20px] border border-burgundy/15 pointer-events-none" />

              {/* Profile Avatar Container (Pops translateZ 40px) */}
              <div className="relative shrink-0 group preserve-3d translate-z-40">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-burgundy shadow-lg bg-burgundy flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                  {!imgFailed ? (
                    <img
                      src={imgSrc}
                      alt={profile?.fullName || "Profile Picture"}
                      className="w-full h-full object-cover"
                      onError={handleImgError}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-ivory font-display font-bold text-3xl bg-burgundy">
                      {profile?.fullName ? profile.fullName.split(" ").map((n) => n[0]).join("") : "AB"}
                    </div>
                  )}
                </div>
              </div>

              {/* Bio Details (Pops translateZ 20px) */}
              <div className="flex-1 text-center sm:text-left preserve-3d translate-z-20">
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-burgundy mb-2 tracking-tight">
                  Hi, I'm <span className="italic underline decoration-burgundy/35 decoration-2 underline-offset-4">{profile?.fullName || "Aaditya Bansal"}</span>
                </h3>
                <div className="w-12 h-[1.5px] bg-burgundy/40 mb-3 mx-auto sm:mx-0" />
                <p className="text-base sm:text-lg text-burgundy/85 font-normal leading-relaxed">
                  {profile?.bio || "4th Year B.Tech CSE Student passionate about building scalable web apps, MERN stack solutions, and AI-powered developer workflows."}
                </p>
              </div>
            </div>
          </ThreeDCard>
        </div>

        {/* Action Magnetic CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-5 mb-16">
          <a
            href={profile?.resumeUrl || "#"}
            target={profile?.resumeUrl?.startsWith("http") ? "_blank" : "_self"}
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-3 w-60 py-4 rounded-2xl font-bold text-sm text-burgundy bg-ivory hover:bg-ivory/90 border border-ivory shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-95"
          >
            <FileText className="w-4 h-4 text-burgundy group-hover:rotate-12 transition-transform" />
            <span>Download Resume</span>
          </a>

          <a
            href={profile?.githubUrl || "https://github.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 w-60 py-4 rounded-2xl font-semibold text-sm text-ivory bg-burgundy/90 hover:bg-ivory/10 border border-ivory/40 hover:border-ivory shadow-lg backdrop-blur-xl transition-all duration-300 hover:scale-[1.03] active:scale-95"
          >
            <Github className="w-4 h-4 text-ivory" />
            <span>GitHub Profile</span>
            <ArrowUpRight className="w-4 h-4 text-ivory/75" />
          </a>

          <a
            href={profile?.linkedinUrl || "https://linkedin.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 w-60 py-4 rounded-2xl font-semibold text-sm text-ivory bg-burgundy/90 hover:bg-ivory/10 border border-ivory/40 hover:border-ivory shadow-lg backdrop-blur-xl transition-all duration-300 hover:scale-[1.03] active:scale-95"
          >
            <Linkedin className="w-4 h-4 text-ivory" />
            <span>LinkedIn</span>
            <ArrowUpRight className="w-4 h-4 text-ivory/75" />
          </a>
        </div>

        {/* Levitating 3D Feature Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 max-w-4xl mx-auto">
          <div className="animate-float-3d p-5 rounded-2xl bg-burgundy/90 border border-ivory/30 hover:border-ivory shadow-xl backdrop-blur-xl text-left transition duration-300">
            <div className="font-display text-xl sm:text-2xl font-bold text-ivory flex items-center gap-2 whitespace-nowrap mb-1.5">
              <GraduationCap className="w-6 h-6 text-ivory shrink-0" />
              <span className="whitespace-nowrap">4th Year</span>
            </div>
            <div className="text-xs text-ivory/75 font-medium flex items-center justify-between gap-1">
              <span className="truncate">B.Tech CSE</span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-ivory text-burgundy whitespace-nowrap">
                CGPA 9.18
              </span>
            </div>
          </div>

          <div className="animate-float-reverse-3d p-5 rounded-2xl bg-burgundy/90 border border-ivory/30 hover:border-ivory shadow-xl backdrop-blur-xl text-left transition duration-300">
            <div className="font-display text-2xl font-bold text-ivory flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-ivory shrink-0" />
              <span>SE Intern</span>
            </div>
            <div className="text-xs text-ivory/75 mt-1.5 font-medium">Software Engineering</div>
          </div>

          <div className="animate-float-3d p-5 rounded-2xl bg-burgundy/90 border border-ivory/30 hover:border-ivory shadow-xl backdrop-blur-xl text-left transition duration-300">
            <div className="font-display text-2xl font-bold text-ivory flex items-center gap-2">
              <Code className="w-6 h-6 text-ivory shrink-0" />
              <span>DSA & OOP</span>
            </div>
            <div className="text-xs text-ivory/75 mt-1.5 font-medium">C++ & Java Solvers</div>
          </div>

          <div className="animate-float-reverse-3d p-5 rounded-2xl bg-burgundy/90 border border-ivory/30 hover:border-ivory shadow-xl backdrop-blur-xl text-left transition duration-300">
            <div className="font-display text-2xl font-bold text-ivory flex items-center gap-2">
              <Terminal className="w-6 h-6 text-ivory shrink-0" />
              <span>MERN & PHP</span>
            </div>
            <div className="text-xs text-ivory/75 mt-1.5 font-medium">Full Stack & Backend</div>
          </div>
        </div>
      </div>
    </section>
  );
}
