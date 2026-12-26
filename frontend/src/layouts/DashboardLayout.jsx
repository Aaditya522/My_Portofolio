import React, { useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { useWorkspace } from "../context/WorkspaceContext";
import {
  Briefcase,
  Globe,
  LogOut,
  Menu,
  X,
  Code2,
  ChevronRight,
  KeyRound,
  Copy,
  Check,
  Lock,
} from "lucide-react";

export default function DashboardLayout() {
  const { workspaceId, leaveWorkspace, lockWorkspace } = useWorkspace();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSwitchWorkspace = () => {
    leaveWorkspace();
    navigate("/workspace");
  };

  const handleCopyId = () => {
    if (workspaceId) {
      navigator.clipboard.writeText(workspaceId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const navItems = [
    {
      name: "Work Workspace",
      path: "/dashboard/work",
      icon: Briefcase,
      description: "Tasks & GitHub Branches",
    },
  ];

  const activePath = location.pathname === "/dashboard" ? "/dashboard/work" : location.pathname;

  return (
    <div className="h-screen w-screen bg-burgundy text-ivory flex flex-col md:flex-row overflow-hidden">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-burgundy border-b border-ivory/25 shrink-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-ivory flex items-center justify-center text-burgundy">
            <Code2 className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-ivory text-base">DevWorkspace</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 rounded-lg bg-ivory/10 border border-ivory/30 text-ivory"
        >
          {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-burgundy/80 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Fixed Non-Scrolling Sidebar Component */}
      <aside
        className={`fixed md:sticky top-0 h-screen w-72 shrink-0 z-40 bg-burgundy border-r border-ivory/25 flex flex-col justify-between transition-transform duration-300 ${
          mobileSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="flex-1 overflow-y-auto">
          {/* Sidebar Header Brand */}
          <div className="p-6 border-b border-ivory/25 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-ivory flex items-center justify-center shadow-lg">
              <Code2 className="w-5 h-5 text-burgundy" />
            </div>
            <div>
              <h2 className="font-display font-bold text-ivory tracking-tight">DevWorkspace</h2>
              <p className="text-[11px] text-ivory/75 font-medium">Developer Suite</p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="p-4 space-y-1.5">
            <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ivory/60">
              Workspaces
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePath === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? "bg-ivory text-burgundy shadow-md font-bold"
                      : "text-ivory/80 hover:text-ivory hover:bg-ivory/10 border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        isActive
                          ? "bg-burgundy text-ivory"
                          : "bg-ivory/15 text-ivory"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm">{item.name}</div>
                      <div className={`text-[11px] font-normal ${isActive ? "text-burgundy/75" : "text-ivory/65"}`}>
                        {item.description}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${
                      isActive ? "text-burgundy opacity-100" : "opacity-0 group-hover:opacity-70"
                    }`}
                  />
                </Link>
              );
            })}

            <div className="pt-4 border-t border-ivory/20 my-2">
              <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-ivory/60">
                Navigation
              </div>
              <Link
                to="/"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-ivory/85 hover:text-ivory hover:bg-ivory/10 text-sm font-medium transition"
              >
                <Globe className="w-4 h-4 text-ivory" />
                <span>Public Portfolio Site</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Sidebar Footer Workspace Info & Switch */}
        <div className="p-4 border-t border-ivory/25 bg-ivory/5 shrink-0">
          <div className="p-3 rounded-xl bg-burgundy border border-ivory/30 mb-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="w-7 h-7 rounded-lg bg-ivory flex items-center justify-center text-burgundy shrink-0">
                  <KeyRound className="w-3.5 h-3.5" />
                </div>
                <div className="truncate">
                  <div className="text-[10px] text-ivory/70 uppercase font-semibold">Workspace ID</div>
                  <div className="text-xs font-mono font-bold text-ivory truncate">{workspaceId}</div>
                </div>
              </div>
              <button
                onClick={handleCopyId}
                title="Copy Workspace ID"
                className="p-1.5 rounded-lg bg-ivory/15 hover:bg-ivory text-ivory hover:text-burgundy text-xs transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={lockWorkspace}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-burgundy bg-ivory hover:bg-ivory/90 transition active:scale-95 cursor-pointer"
              title="Lock workspace immediately"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock</span>
            </button>

            <button
              onClick={handleSwitchWorkspace}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-ivory bg-burgundy hover:bg-ivory/15 border border-ivory/40 transition active:scale-95 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Switch</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport - Only Right Content Scrolls */}
      <main className="flex-1 h-screen overflow-y-auto p-4 sm:p-8 min-w-0 bg-burgundy">
        <Outlet />
      </main>
    </div>
  );
}
