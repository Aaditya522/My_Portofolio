import React, { useState } from "react";
import {
  Code,
  Box,
  FileCode,
  Atom,
  Server,
  Layers,
  UserCheck,
  Database,
  Binary,
  Coffee,
  GitBranch,
  Scale,
  Shield,
  Terminal,
  Wrench,
  Lock,
  Globe,
  CheckCircle2,
  Cpu,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import ScrollReveal from "./ScrollReveal";
import ThreeDCard from "./ThreeDCard";
import { getSkillProficiency } from "./EditPortfolioModal";

const getSkillIcon = (title) => {
  const lower = (title || "").toLowerCase();
  if (lower.includes("html")) return Code;
  if (lower.includes("css") || lower.includes("bootstrap") || lower.includes("tailwind")) return Box;
  if (lower.includes("javascript") || lower === "js") return FileCode;
  if (lower.includes("react")) return Atom;
  if (lower.includes("node")) return Server;
  if (lower.includes("express")) return Layers;
  if (lower.includes("php")) return Globe;
  if (lower.includes("auth") || lower.includes("jwt")) return UserCheck;
  if (lower.includes("mongo") || lower.includes("db") || lower.includes("sql")) return Database;
  if (lower.includes("c/c++") || lower.includes("cpp")) return Binary;
  if (lower.includes("java")) return Coffee;
  if (lower.includes("git")) return GitBranch;
  if (lower.includes("compliance") || lower.includes("info")) return Scale;
  if (lower.includes("network")) return Shield;
  if (lower.includes("kali") || lower.includes("linux")) return Terminal;
  if (lower.includes("tools") || lower.includes("burp")) return Wrench;
  if (lower.includes("crypto") || lower.includes("lock")) return Lock;
  return CheckCircle2;
};

const getCategoryForSkill = (title) => {
  const lower = (title || "").toLowerCase();

  if (
    lower.includes("node") ||
    lower.includes("express") ||
    lower.includes("php") ||
    lower.includes("mongo") ||
    lower.includes("db") ||
    lower.includes("sql") ||
    lower.includes("auth") ||
    lower.includes("jwt")
  ) {
    return "Backend";
  }

  if (
    lower.includes("html") ||
    lower.includes("css") ||
    lower.includes("react") ||
    lower.includes("bootstrap") ||
    lower.includes("tailwind") ||
    lower.includes("javascript") ||
    lower.includes("js")
  ) {
    return "Frontend";
  }

  if (
    lower.includes("c/c++") ||
    lower.includes("cpp") ||
    lower.includes("java") ||
    lower.includes("git")
  ) {
    return "Core & Languages";
  }

  return "Security & Tools";
};

export default function SkillsSection() {
  const { profile } = usePortfolio();
  const skills = profile?.skills && profile.skills.length > 0 ? profile.skills : [];
  const [activeCategory, setActiveCategory] = useState("All");
  const [isCollapsed, setIsCollapsed] = useState(false);

  const categories = ["All", "Frontend", "Backend", "Core & Languages", "Security & Tools"];

  const filteredSkills = skills.filter((skill) => {
    if (activeCategory === "All") return true;
    return getCategoryForSkill(skill.title) === activeCategory;
  });

  return (
    <section id="skills" className="py-28 relative z-10 overflow-hidden">
      {/* Subtle ivory ambient aura */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[820px] bg-ivory/[0.04] rounded-full blur-[160px] pointer-events-none" />

      <div className="w-full px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-ivory/10 border border-ivory/35 text-ivory text-xs font-bold uppercase tracking-wider mb-5 backdrop-blur-md">
            <span>Interactive 3D Stack & Capabilities</span>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-ivory tracking-tight">
            Technical <span className="italic font-semibold">Proficiency & Skillset</span>
          </h2>
          <p className="text-ivory/75 mt-4 text-base sm:text-lg leading-relaxed">
            Hover over skill cards to experience full 3D tilt perspective, depth layering, and live technical breakdown.
          </p>

          {/* Filter Category Tabs & Collapse Toggle */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mt-8">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  if (isCollapsed) setIsCollapsed(false);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer ${
                  activeCategory === cat
                    ? "bg-ivory text-burgundy shadow-lg scale-105 border border-ivory"
                    : "bg-burgundy/80 text-ivory/80 border border-ivory/30 hover:border-ivory hover:text-ivory"
                }`}
              >
                {cat}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-300 bg-burgundy/80 border border-ivory/30 hover:border-ivory text-ivory backdrop-blur-md active:scale-95 cursor-pointer ml-1 sm:ml-2"
              title={isCollapsed ? "Expand Skills Section" : "Collapse Skills Section"}
            >
              {isCollapsed ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-ivory" />
                  <span>Expand</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-ivory" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          </div>
        </ScrollReveal>

        {/* Skills Cards 3D Grid */}
        {!isCollapsed && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredSkills.map((skill, index) => {
              const IconComponent = getSkillIcon(skill.title);
              const category = getCategoryForSkill(skill.title);
              const proficiencyValue = getSkillProficiency(skill, index);

              return (
                <ScrollReveal
                  key={skill._id || skill.id || index}
                  delay={((index % 4) + 1) * 80}
                >
                  <ThreeDCard
                    className="w-full h-full"
                    maxTilt={15}
                    scaleOnHover={1.03}
                    glareOpacity={0.22}
                  >
                    <div className="group relative w-full h-full rounded-2xl p-6 bg-burgundy border border-ivory/30 hover:border-ivory hover:bg-ivory hover:text-burgundy shadow-2xl transition-all duration-300 flex flex-col justify-between overflow-hidden preserve-3d">
                      <div>
                        {/* Top Skill Category & Badge */}
                        <div className="flex items-center justify-between mb-4 preserve-3d translate-z-20">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-ivory/15 text-ivory border border-ivory/30 group-hover:bg-burgundy group-hover:text-ivory group-hover:border-burgundy transition-colors">
                            {category}
                          </span>
                          <div className="flex items-center gap-1 text-[11px] font-semibold text-ivory/80 group-hover:text-burgundy/80 transition-colors">
                            <Cpu className="w-3.5 h-3.5" />
                            <span>Active</span>
                          </div>
                        </div>

                        {/* 3D Floating Icon Container */}
                        <div className="flex items-center gap-4 mb-4 preserve-3d translate-z-40">
                          <div className="p-3.5 rounded-xl bg-ivory text-burgundy border border-ivory group-hover:bg-burgundy group-hover:text-ivory group-hover:border-burgundy transition-all duration-300 shadow-md">
                            <IconComponent className="w-7 h-7" />
                          </div>
                          <div>
                            <h3 className="font-display text-lg font-bold text-ivory group-hover:text-burgundy transition-colors tracking-tight">
                              {skill.title}
                            </h3>
                          </div>
                        </div>

                        {/* Description Text */}
                        <p className="text-xs text-ivory/80 group-hover:text-burgundy/85 font-normal leading-relaxed text-justify mb-4 preserve-3d translate-z-20 transition-colors">
                          {skill.description}
                        </p>
                      </div>

                      {/* Skill Level Progress Indicator Bar */}
                      <div className="pt-3 border-t border-ivory/20 group-hover:border-burgundy/20 preserve-3d translate-z-10 transition-colors">
                        <div className="flex items-center justify-between text-[11px] font-bold text-ivory/75 group-hover:text-burgundy/80 mb-1.5 transition-colors">
                          <span>Proficiency</span>
                          <span className="text-ivory group-hover:text-burgundy font-mono font-extrabold transition-colors">{proficiencyValue}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-ivory/20 group-hover:bg-burgundy/20 overflow-hidden transition-colors">
                          <div
                            className="h-full rounded-full bg-ivory group-hover:bg-burgundy transition-all duration-500"
                            style={{ width: `${proficiencyValue}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </ThreeDCard>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
