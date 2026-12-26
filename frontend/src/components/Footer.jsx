import React from "react";
import { Code2, Github, Linkedin } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";

export default function Footer() {
  const { profile } = usePortfolio();

  return (
    <footer className="bg-burgundy border-t border-ivory/25 py-10 relative z-10 backdrop-blur-xl">
      <div className="w-full px-4 sm:px-6 lg:px-10 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-ivory flex items-center justify-center">
            <Code2 className="w-4 h-4 text-burgundy" />
          </div>
          <span className="font-display font-bold text-ivory text-sm">
            {profile?.fullName || "Aaditya Bansal"} Portfolio &copy; {new Date().getFullYear()}
          </span>
        </div>

        <p className="text-xs text-ivory/75 font-medium flex items-center gap-1.5">
          <span>Interactive 3D UI • Built with React, Node & MongoDB</span>
        </p>

        <div className="flex items-center gap-3">
          <a
            href={profile?.githubUrl || "https://github.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ivory hover:text-burgundy hover:bg-ivory transition-colors p-2 rounded-lg bg-burgundy border border-ivory/35 hover:border-ivory"
            aria-label="GitHub"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href={profile?.linkedinUrl || "https://linkedin.com"}
            target="_blank"
            rel="noopener noreferrer"
            className="text-ivory hover:text-burgundy hover:bg-ivory transition-colors p-2 rounded-lg bg-burgundy border border-ivory/35 hover:border-ivory"
            aria-label="LinkedIn"
          >
            <Linkedin className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
