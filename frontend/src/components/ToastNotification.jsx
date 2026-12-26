import React from "react";
import { usePortfolio } from "../context/PortfolioContext";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export default function ToastNotification() {
  const { notification, closeNotification } = usePortfolio();

  if (!notification) return null;

  const isSuccess = notification.type === "success";

  return (
    <div className="fixed top-5 right-5 z-50 max-w-md w-full px-4 animate-in slide-in-from-top-4 fade-in duration-300 pointer-events-auto">
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 ${
          isSuccess
            ? "bg-ivory text-burgundy border-2 border-burgundy"
            : "bg-burgundy text-ivory border-2 border-dashed border-ivory"
        }`}
      >
        {/* Icon */}
        <div
          className={`p-2 rounded-xl shrink-0 ${
            isSuccess ? "bg-burgundy text-ivory" : "bg-ivory text-burgundy"
          }`}
        >
          {isSuccess ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
        </div>

        {/* Message Content */}
        <div className="flex-1 pt-0.5">
          <h4
            className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 mb-0.5 ${
              isSuccess ? "text-burgundy/75" : "text-ivory/75"
            }`}
          >
            <span>{isSuccess ? "Success Notification" : "Action Alert"}</span>
          </h4>
          <p className="text-sm font-semibold leading-snug">
            {notification.message}
          </p>
        </div>

        {/* Close Button */}
        <button
          onClick={closeNotification}
          className={`p-1 rounded-lg transition shrink-0 cursor-pointer ${
            isSuccess
              ? "hover:bg-burgundy/10 text-burgundy/70 hover:text-burgundy"
              : "hover:bg-ivory/15 text-ivory/70 hover:text-ivory"
          }`}
          title="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
