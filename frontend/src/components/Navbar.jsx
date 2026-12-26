import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, Menu, X, Code2, ArrowRight, Pencil } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext";
import { usePortfolio } from "../context/PortfolioContext";

export default function Navbar() {
  const { hasWorkspace, workspaceId } = useWorkspace();
  const { openEditModal } = usePortfolio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "About", href: "#hero" },
    { name: "Skills", href: "#skills" },
    { name: "Projects", href: "#projects" },
    { name: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-burgundy/95 backdrop-blur-xl border-b border-ivory/20 py-3.5 shadow-xl shadow-burgundy/40"
          : "bg-transparent py-5"
      }`}
    >
      <div className="w-full px-4 sm:px-6 lg:px-10 flex items-center justify-between max-w-7xl mx-auto">
        {/* Brand Logo */}
        <a href="#hero" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-ivory flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Code2 className="w-5 h-5 text-burgundy group-hover:rotate-12 transition-transform" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-ivory">
            My <span className="italic font-semibold">Portfolio</span>
          </span>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-ivory/80 hover:text-ivory relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-ivory hover:after:w-full after:transition-all after:duration-200 transition-colors"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={openEditModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-ivory bg-burgundy hover:bg-ivory/10 border border-ivory/35 hover:border-ivory transition active:scale-95 cursor-pointer"
            title="Edit Portfolio Information in DB"
          >
            <Pencil className="w-4 h-4 text-ivory" />
            <span>Edit Portfolio</span>
          </button>

          <Link
            to={hasWorkspace ? "/dashboard" : "/workspace"}
            className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-burgundy bg-ivory hover:bg-ivory/90 shadow-lg shadow-burgundy/30 transition-all duration-200 active:scale-95"
          >
            <LayoutDashboard className="w-4 h-4 text-burgundy" />
            <span>{hasWorkspace ? `Workspace (${workspaceId})` : "Enter / Create Workspace"}</span>
            <ArrowRight className="w-3.5 h-3.5 text-burgundy group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-ivory hover:bg-ivory/10 p-2 rounded-lg bg-burgundy border border-ivory/30 transition"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-burgundy/98 backdrop-blur-2xl border-b border-ivory/25 px-4 py-6 space-y-4 shadow-2xl">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-base font-semibold text-ivory/85 hover:text-ivory transition-colors py-1"
              >
                {link.name}
              </a>
            ))}
            <div className="pt-3 border-t border-ivory/20 space-y-2.5">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openEditModal();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-ivory bg-burgundy border border-ivory/35 hover:bg-ivory/10 transition"
              >
                <Pencil className="w-4 h-4 text-ivory" />
                <span>Edit Portfolio</span>
              </button>

              <Link
                to={hasWorkspace ? "/dashboard" : "/workspace"}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-burgundy bg-ivory hover:bg-ivory/90 shadow-md transition"
              >
                <LayoutDashboard className="w-4 h-4 text-burgundy" />
                <span>{hasWorkspace ? `Workspace (${workspaceId})` : "Enter / Create Workspace"}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
