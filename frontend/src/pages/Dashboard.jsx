import React from "react";
import { useWorkspace } from "../context/WorkspaceContext";

export default function Dashboard() {
  const { workspaceId, leaveWorkspace } = useWorkspace();

  return (
    <div className="min-h-screen bg-burgundy text-ivory p-6">
      <header className="flex justify-between items-center pb-6 border-b border-ivory/25">
        <div>
          <h1 className="font-display text-3xl font-bold text-ivory">Dashboard</h1>
          <p className="text-ivory/75 text-sm">Active Workspace ID: <span className="font-mono text-ivory font-bold">{workspaceId}</span></p>
        </div>
        <button
          onClick={leaveWorkspace}
          className="bg-ivory hover:bg-ivory/90 text-burgundy font-bold px-4 py-2 rounded-lg text-sm transition cursor-pointer"
        >
          Switch Workspace
        </button>
      </header>
      <main className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-burgundy border border-ivory/35 rounded-xl p-5">
          <h3 className="font-display font-bold text-ivory mb-2">Tasks Overview</h3>
          <p className="text-ivory/75 text-sm">Manage your developer tasks and priorities.</p>
        </div>
        <div className="bg-burgundy border border-ivory/35 rounded-xl p-5">
          <h3 className="font-display font-bold text-ivory mb-2">Expenses & Assets</h3>
          <p className="text-ivory/75 text-sm">Track monthly budgets and asset lifespan.</p>
        </div>
        <div className="bg-burgundy border border-ivory/35 rounded-xl p-5">
          <h3 className="font-display font-bold text-ivory mb-2">GitHub Branches</h3>
          <p className="text-ivory/75 text-sm">Link task workflows directly to Git branches.</p>
        </div>
      </main>
    </div>
  );
}
