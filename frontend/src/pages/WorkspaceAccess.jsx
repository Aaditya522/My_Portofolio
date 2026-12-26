import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../context/WorkspaceContext";
import {
  KeyRound,
  RefreshCw,
  ArrowRight,
  Code2,
  ShieldCheck,
  PlusCircle,
  FolderKey,
  Trash2,
  Check,
  Copy,
  Lock,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";

export default function WorkspaceAccess() {
  const [activeTab, setActiveTab] = useState("create");
  const [customIdInput, setCustomIdInput] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCreatePassword, setShowCreatePassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [enterIdInput, setEnterIdInput] = useState("");
  const [enterPassword, setEnterPassword] = useState("");
  const [showEnterPassword, setShowEnterPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const enterPasswordInputRef = useRef(null);

  const {
    createWorkspace,
    unlockWorkspace,
    generateNewWorkspaceId,
    workspaceId,
    isUnlocked,
    lockWorkspace,
    savedWorkspaces,
    removeSavedWorkspace,
  } = useWorkspace();

  const navigate = useNavigate();

  const handleCreateCustomWorkspace = async (e) => {
    e.preventDefault();
    setError("");

    const targetId = customIdInput.trim().toLowerCase();
    if (!targetId) {
      setError("Please enter a custom Workspace ID or click 'Auto-Generate'");
      return;
    }

    if (targetId.length < 3) {
      setError("Workspace ID must be at least 3 characters long");
      return;
    }

    if (!createPassword) {
      setError("Please enter a secure password for this workspace");
      return;
    }

    if (createPassword.length < 4) {
      setError("Password must be at least 4 characters long");
      return;
    }

    if (!confirmPassword) {
      setError("Please confirm your workspace password");
      return;
    }

    if (createPassword !== confirmPassword) {
      setError("Passwords do not match. Please verify both password fields.");
      return;
    }

    setLoading(true);
    const res = await createWorkspace(targetId, createPassword, confirmPassword);
    setLoading(false);

    if (res.success) {
      navigate("/dashboard");
    } else {
      setError(res.error || "Failed to create workspace");
    }
  };

  const handleEnterWorkspace = async (e) => {
    e.preventDefault();
    setError("");

    const targetId = enterIdInput.trim().toLowerCase();
    if (!targetId) {
      setError("Please enter your existing Workspace ID");
      return;
    }

    if (!enterPassword) {
      setError("Please enter the workspace password");
      return;
    }

    setLoading(true);
    const res = await unlockWorkspace(targetId, enterPassword);
    setLoading(false);

    if (res.success) {
      navigate("/dashboard");
    } else {
      setError(res.error || "Incorrect password or workspace error");
    }
  };

  const handleQuickSelectWorkspace = (id) => {
    setActiveTab("enter");
    setEnterIdInput(id);
    setEnterPassword("");
    setError("");
    setTimeout(() => {
      enterPasswordInputRef.current?.focus();
    }, 100);
  };

  const handleGenerateRandomId = () => {
    const generated = generateNewWorkspaceId();
    setCustomIdInput(generated);
    setError("");
  };

  const handleCopy = (text) => {
    if (text) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-burgundy text-ivory flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle Ambient Light */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-ivory/[0.06] blur-[150px] rounded-full pointer-events-none" />

      <div className="w-full max-w-xl relative z-10">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-ivory text-burgundy shadow-xl mb-4">
            <Code2 className="w-7 h-7" />
          </div>
          <h1 className="font-display text-3xl font-bold text-ivory tracking-tight sm:text-4xl">
            Application <span className="italic font-semibold">Workspace</span>
          </h1>
          <p className="mt-2 text-sm text-ivory/75 max-w-md mx-auto">
            Secure, password-protected developer workspaces. Create or unlock your workspace with your unique credentials.
          </p>
        </div>

        {/* Card Container (Warm Ivory Cream) */}
        <div className="bg-ivory text-burgundy border-2 border-ivory rounded-2xl p-6 sm:p-8 shadow-2xl">
          {/* Active Workspace Banner */}
          {workspaceId && (
            <div className="mb-6 p-4 rounded-xl border border-burgundy/30 bg-burgundy/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-burgundy">
                    Active Workspace ID
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-burgundy text-ivory">
                    {isUnlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <div className="text-sm font-mono text-burgundy font-bold truncate">{workspaceId}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isUnlocked ? (
                  <>
                    <button
                      type="button"
                      onClick={lockWorkspace}
                      className="px-3 py-2 rounded-xl bg-ivory border border-burgundy/35 hover:bg-burgundy/10 text-burgundy text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      title="Lock workspace"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Lock</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/dashboard")}
                      className="px-4 py-2 rounded-xl bg-burgundy text-ivory text-xs font-bold hover:bg-burgundy/90 transition shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Open Dashboard</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleQuickSelectWorkspace(workspaceId)}
                    className="px-4 py-2 rounded-xl bg-burgundy text-ivory text-xs font-bold hover:bg-burgundy/90 transition shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Enter Password</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-burgundy/10 border border-burgundy/25 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab("create");
                setError("");
              }}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "create"
                  ? "bg-burgundy text-ivory shadow-md"
                  : "text-burgundy/75 hover:text-burgundy"
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Workspace</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("enter");
                setError("");
              }}
              className={`py-2.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "enter"
                  ? "bg-burgundy text-ivory shadow-md"
                  : "text-burgundy/75 hover:text-burgundy"
              }`}
            >
              <FolderKey className="w-4 h-4" />
              <span>Unlock Existing ID</span>
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-ivory border-2 border-dashed border-burgundy text-burgundy text-xs font-semibold flex items-center gap-2">
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: Create Manual Password-Protected Workspace */}
          {activeTab === "create" && (
            <form onSubmit={handleCreateCustomWorkspace} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-burgundy mb-2 uppercase tracking-wider flex items-center justify-between">
                  <span>Unique Workspace ID</span>
                  <span className="text-burgundy/65 text-[11px] normal-case font-normal">
                    lowercase, numbers, dashes
                  </span>
                </label>

                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-burgundy pointer-events-none">
                    <KeyRound className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    value={customIdInput}
                    onChange={(e) => {
                      setCustomIdInput(e.target.value);
                      setError("");
                    }}
                    placeholder="e.g. dev_workspace_alpha"
                    className="w-full bg-ivory border border-burgundy/40 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 rounded-xl pl-11 pr-24 py-3 text-burgundy text-sm font-mono placeholder:text-burgundy/45 focus:outline-none transition"
                  />
                  {customIdInput && (
                    <button
                      type="button"
                      onClick={() => handleCopy(customIdInput)}
                      className="absolute right-2 px-2.5 py-1 rounded-lg bg-burgundy text-ivory hover:bg-burgundy/90 text-xs font-medium flex items-center gap-1 transition cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-bold text-burgundy mb-2 uppercase tracking-wider flex items-center justify-between">
                  <span>Workspace Password</span>
                  <span className="text-burgundy/65 text-[11px] normal-case font-normal">
                    min. 4 characters
                  </span>
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-burgundy pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showCreatePassword ? "text" : "password"}
                    value={createPassword}
                    onChange={(e) => {
                      setCreatePassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Create a strong password"
                    className="w-full bg-ivory border border-burgundy/40 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 rounded-xl pl-11 pr-11 py-3 text-burgundy text-sm placeholder:text-burgundy/45 focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePassword(!showCreatePassword)}
                    className="absolute right-3 p-1 text-burgundy/70 hover:text-burgundy transition cursor-pointer"
                  >
                    {showCreatePassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-xs font-bold text-burgundy mb-2 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-burgundy pointer-events-none">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Re-enter password to verify"
                    className="w-full bg-ivory border border-burgundy/40 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 rounded-xl pl-11 pr-11 py-3 text-burgundy text-sm placeholder:text-burgundy/45 focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 p-1 text-burgundy/70 hover:text-burgundy transition cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-burgundy hover:bg-burgundy/90 disabled:opacity-50 text-ivory font-bold text-sm transition shadow-lg flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating & Protecting...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" />
                      <span>Create & Unlock Workspace</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleGenerateRandomId}
                  className="w-full sm:w-auto py-3 px-4 rounded-xl bg-ivory hover:bg-burgundy/10 border border-burgundy/40 text-burgundy font-bold text-xs transition flex items-center justify-center gap-2 active:scale-95 shrink-0 cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Auto-Generate</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: Enter & Unlock Existing Workspace */}
          {activeTab === "enter" && (
            <form onSubmit={handleEnterWorkspace} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-burgundy mb-2 uppercase tracking-wider">
                  Workspace ID
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-burgundy pointer-events-none">
                    <FolderKey className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    value={enterIdInput}
                    onChange={(e) => {
                      setEnterIdInput(e.target.value);
                      setError("");
                    }}
                    placeholder="Type your existing Workspace ID"
                    className="w-full bg-ivory border border-burgundy/40 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 rounded-xl pl-11 pr-4 py-3 text-burgundy text-sm font-mono placeholder:text-burgundy/45 focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-2 uppercase tracking-wider">
                  Workspace Password
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3.5 text-burgundy pointer-events-none">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    ref={enterPasswordInputRef}
                    type={showEnterPassword ? "text" : "password"}
                    value={enterPassword}
                    onChange={(e) => {
                      setEnterPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter workspace password"
                    className="w-full bg-ivory border border-burgundy/40 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 rounded-xl pl-11 pr-11 py-3 text-burgundy text-sm placeholder:text-burgundy/45 focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEnterPassword(!showEnterPassword)}
                    className="absolute right-3 p-1 text-burgundy/70 hover:text-burgundy transition cursor-pointer"
                  >
                    {showEnterPassword ? (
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
                    <Lock className="w-4 h-4" />
                    <span>Unlock & Open Workspace</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Saved Workspaces History List */}
          {savedWorkspaces.length > 0 && (
            <div className="mt-8 pt-6 border-t border-burgundy/20">
              <div className="text-xs font-bold text-burgundy/75 uppercase tracking-wider mb-3">
                Your Recent / Saved Workspaces
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {savedWorkspaces.map((savedId) => (
                  <div
                    key={savedId}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-burgundy/5 border border-burgundy/25 hover:border-burgundy transition group"
                  >
                    <button
                      type="button"
                      onClick={() => handleQuickSelectWorkspace(savedId)}
                      className="flex items-center gap-2.5 text-left font-mono text-xs font-bold text-burgundy transition flex-1 truncate cursor-pointer"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-burgundy/75" />
                      <span className="truncate">{savedId}</span>
                      {savedId === workspaceId && isUnlocked && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-sans font-bold bg-burgundy text-ivory">
                          Active
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleQuickSelectWorkspace(savedId)}
                        className="px-2.5 py-1 rounded-lg bg-burgundy text-ivory hover:bg-burgundy/90 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                      >
                        <Lock className="w-3 h-3" />
                        <span>Unlock</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSavedWorkspace(savedId)}
                        className="p-1 rounded-lg text-burgundy/65 hover:text-burgundy hover:bg-burgundy/10 transition cursor-pointer"
                        title="Remove from saved history"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Helper info footer */}
          <div className="mt-6 pt-5 border-t border-burgundy/20 flex items-start gap-3 text-burgundy/80 text-xs">
            <ShieldCheck className="w-5 h-5 text-burgundy shrink-0 mt-0.5" />
            <p>
              Each workspace is protected with bcrypt password encryption. You must enter your workspace password each time to unlock your tasks, expenses, and GitHub branches.
            </p>
          </div>
        </div>

        {/* Link back to public portfolio */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/")}
            className="text-xs font-semibold text-ivory/80 hover:text-ivory transition underline underline-offset-4 cursor-pointer"
          >
            ← Back to Public Portfolio
          </button>
        </div>
      </div>
    </div>
  );
}
