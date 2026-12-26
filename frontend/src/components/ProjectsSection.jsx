import React, { useState } from "react";
import { Github, ArrowUpRight, FolderGit2, Trash2, Pencil, Code2, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";
import ScrollReveal from "./ScrollReveal";
import ThreeDCard from "./ThreeDCard";

export default function ProjectsSection() {
  const { profile, openAddProjectModal, openEditProjectModal, deleteProject, verifiedPin, openPinModal } = usePortfolio();
  const projects = profile?.projects || [];
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleDelete = async (projectId, projectTitle) => {
    if (!verifiedPin) {
      openPinModal("add_project");
      return;
    }

    if (window.confirm(`Are you sure you want to delete "${projectTitle}" from your portfolio?`)) {
      await deleteProject(projectId);
    }
  };

  return (
    <section id="projects" className="py-28 relative z-10 overflow-hidden bg-ivory text-burgundy border-y border-ivory/25">
      <div className="w-full px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto">
        {/* Section Header */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-16">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-burgundy/10 border border-burgundy/25 text-burgundy text-xs font-bold uppercase tracking-wider">
              <FolderGit2 className="w-4 h-4 text-burgundy" />
              <span>Interactive Portfolio</span>
            </div>

            <button
              type="button"
              onClick={openAddProjectModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-burgundy hover:bg-burgundy/90 text-ivory text-xs font-bold transition shadow-md active:scale-95 cursor-pointer"
              title="Add New Project (PIN Required)"
            >
              <Plus className="w-4 h-4 text-ivory" />
              <span>Add Project</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 bg-ivory border border-burgundy/35 hover:border-burgundy text-burgundy active:scale-95 cursor-pointer"
              title={isCollapsed ? "Expand Projects Section" : "Collapse Projects Section"}
            >
              {isCollapsed ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5 text-burgundy" />
                  <span>Expand</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5 text-burgundy" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl font-bold text-burgundy tracking-tight">
            Featured <span className="italic font-semibold">Projects & Engineering</span>
          </h2>
          <p className="text-burgundy/80 mt-4 text-base sm:text-lg leading-relaxed">
            Full-stack web applications featuring dynamic state management, custom database schemas, and responsive UI design.
          </p>
        </ScrollReveal>

        {/* Projects Cards Grid — Deep Crimson Burgundy Cards on Warm Ivory Cream Canvas */}
        {!isCollapsed && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <ScrollReveal
                key={project.id || index}
                delay={((index % 3) + 1) * 120}
              >
                <ThreeDCard
                  className="w-full h-full"
                  horizontalOnly={true}
                  maxHorizontalShift={14}
                  scaleOnHover={1.02}
                  glareOpacity={0.18}
                >
                  <div className="group relative w-full h-full bg-burgundy text-ivory border-2 border-burgundy rounded-2xl p-7 flex flex-col justify-between transition-all duration-300 shadow-2xl overflow-hidden">
                    {/* Fine editorial inner border */}
                    <div className="absolute inset-2 rounded-xl border border-ivory/15 pointer-events-none" />

                    <div className="relative z-10">
                      {/* Top Category Badge & Action Buttons */}
                      <div className="flex items-center justify-between mb-5 gap-2">
                        <div className="p-3 rounded-xl bg-ivory text-burgundy shadow-md">
                          <Code2 className="w-6 h-6" />
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          <span className="text-[11px] font-bold px-3 py-1.5 rounded-full bg-ivory/15 text-ivory border border-ivory/30">
                            {project.category || "Full Stack"}
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditProjectModal(project)}
                            className="p-2 text-ivory/80 hover:text-burgundy hover:bg-ivory rounded-lg border border-transparent hover:border-ivory transition cursor-pointer"
                            title="Edit Project Details"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(project.id, project.title)}
                            className="p-2 text-ivory/80 hover:text-burgundy hover:bg-ivory rounded-lg border border-transparent hover:border-ivory transition cursor-pointer"
                            title="Delete Project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Project Title */}
                      <h3 className="font-display text-2xl font-bold text-ivory mb-3 tracking-tight">
                        {project.title}
                      </h3>

                      <div className="w-10 h-[1.5px] bg-ivory/40 mb-4" />

                      {/* Description */}
                      <p className="text-ivory/85 text-sm leading-relaxed mb-6 font-normal">
                        {project.description}
                      </p>

                      {/* Features List */}
                      {project.features && project.features.length > 0 && (
                        <div className="mb-6 space-y-2">
                          {project.features.map((feature, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-ivory/85 font-medium">
                              <span className="text-ivory font-bold mt-0.5">•</span>
                              <span>{feature}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Tech Stack & Links Footer */}
                    <div className="relative z-10">
                      {project.techStack && project.techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-6 pt-4 border-t border-ivory/20">
                          {project.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-ivory/10 text-ivory border border-ivory/25"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <a
                          href={project.demoUrl || "/login"}
                          target={project.demoUrl?.startsWith("http") ? "_blank" : undefined}
                          rel={project.demoUrl?.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold text-xs text-burgundy bg-ivory hover:bg-ivory/90 shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-95"
                        >
                          <span>{project.demoUrl?.startsWith("http") ? "View Project" : "Try Workspace"}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                        <a
                          href={project.githubUrl || "https://github.com"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3 rounded-xl bg-ivory/10 hover:bg-ivory border border-ivory/35 text-ivory hover:text-burgundy transition-colors"
                          title="View GitHub Code"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </ThreeDCard>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
