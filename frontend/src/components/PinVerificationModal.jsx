import React, { useState } from "react";
import { usePortfolio } from "../context/PortfolioContext";
import { ShieldCheck, Lock, X, Eye, EyeOff, KeyRound, AlertCircle, ArrowRight, Loader2 } from "lucide-react";

export default function PinVerificationModal() {
  const { isPinModalOpen, closePinModal, verifyPin } = usePortfolio();
  const [pinInput, setPinInput] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isPinModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pinInput.trim()) return;

    setVerifying(true);
    setErrorMsg("");

    const result = await verifyPin(pinInput.trim());
    setVerifying(false);

    if (!result.success) {
      setErrorMsg(result.message || "Invalid confidential PIN. Access Denied.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy/85 backdrop-blur-md">
      <div className="bg-ivory text-burgundy border-2 border-burgundy w-full max-w-md rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-7 relative animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={closePinModal}
          className="absolute top-4 right-4 p-2 rounded-xl bg-burgundy/10 hover:bg-burgundy hover:text-ivory text-burgundy transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Lock Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-burgundy text-ivory mb-4 shadow-lg">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="font-display text-xl font-bold text-burgundy tracking-tight">Confidential Access Required</h3>
          <p className="text-xs text-burgundy/75 mt-1 max-w-xs mx-auto">
            Please enter your unique confidential PIN to unlock and edit portfolio information.
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-5 p-3 rounded-xl bg-burgundy/10 border-2 border-dashed border-burgundy text-burgundy text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* PIN Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-burgundy mb-1.5 uppercase tracking-wider">
              Confidential PIN
            </label>
            <div className="relative flex items-center">
              <div className="absolute left-3.5 text-burgundy pointer-events-none">
                <KeyRound className="w-5 h-5" />
              </div>
              <input
                type={showPin ? "text" : "password"}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setErrorMsg("");
                }}
                placeholder="Enter confidential PIN"
                autoFocus
                required
                className="w-full bg-ivory border border-burgundy/40 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 rounded-xl pl-11 pr-11 py-3 text-burgundy text-sm font-mono placeholder:text-burgundy/45 focus:outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3.5 text-burgundy/70 hover:text-burgundy transition cursor-pointer"
              >
                {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={verifying || !pinInput.trim()}
            className="w-full py-3 px-4 rounded-xl bg-burgundy hover:bg-burgundy/90 disabled:opacity-50 text-ivory font-bold text-sm transition shadow-lg flex items-center justify-center gap-2 active:scale-95 mt-2 cursor-pointer"
          >
            {verifying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying PIN...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Unlock & Edit Portfolio</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
