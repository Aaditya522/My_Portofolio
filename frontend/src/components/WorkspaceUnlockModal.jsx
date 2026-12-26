import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../context/WorkspaceContext";
import { Lock, KeyRound, Eye, EyeOff, ArrowRight, Loader2, RefreshCw } from "lucide-react";

export default function WorkspaceUnlockModal() {
  const { workspaceId, unlockWorkspace, leaveWorkspace } = useWorkspace();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!password) {
      setError("Please enter the workspace password");
      return;
    }

    setLoading(true);
    setError("");

    const res = await unlockWorkspace(workspaceId, password);
    setLoading(false);

    if (!res.success) {
      setError(res.error || "Incorrect password. Access denied.");
    }
  };

  const handleSwitch = () => {
    leaveWorkspace();
    navigate("/workspace");
  };

  return (
    <div className="min-h-screen w-full bg-burgundy text-ivory flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle Ambient Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-ivory/[0.06] blur-[140px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-card-fade-in">
        <div className="bg-ivory text-burgundy border-2 border-ivory rounded-2xl p-6 sm:p-8 shadow-2xl">
          {/* Header Icon */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-burgundy text-ivory mb-4 shadow-lg">
              <Lock className="w-7 h-7 animate-pulse" />
            </div>
            <h2 className="font-display text-2xl font-bold text-burgundy tracking-tight">
              Workspace Locked
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-burgundy/75">
              Enter the password to access this secure workspace
            </p>
          </div>

          {/* Locked Workspace ID Banner */}
          <div className="mb-6 p-3.5 rounded-xl bg-burgundy/10 border border-burgundy/25 flex items-center justify-between">
            <div className="min-w-0 pr-2">
              <div className="text-[10px] font-bold text-burgundy/70 uppercase tracking-wider">
                Target Workspace ID
              </div>
              <div className="text-sm font-mono text-burgundy font-bold truncate">
                {workspaceId}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-burgundy text-ivory shrink-0">
              Locked
            </span>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-ivory border-2 border-dashed border-burgundy text-burgundy text-xs font-semibold flex items-center gap-2">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-burgundy mb-2 uppercase tracking-wider">
                Workspace Password
              </label>

              <div className="relative flex items-center">
                <div className="absolute left-3.5 text-burgundy pointer-events-none">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  autoFocus
                  placeholder="Enter workspace password"
                  className="w-full bg-ivory border border-burgundy/40 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 rounded-xl pl-10 pr-11 py-3 text-burgundy text-sm placeholder:text-burgundy/45 focus:outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 p-1 text-burgundy/70 hover:text-burgundy transition cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-burgundy hover:bg-burgundy/90 disabled:opacity-50 text-ivory font-bold text-sm transition shadow-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Password...</span>
                </>
              ) : (
                <>
                  <span>Unlock Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch Workspace option */}
          <div className="mt-6 pt-5 border-t border-burgundy/20 text-center">
            <button
              type="button"
              onClick={handleSwitch}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy/75 hover:text-burgundy transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Switch or create another workspace</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
