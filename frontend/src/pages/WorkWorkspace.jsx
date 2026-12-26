import React, { useState, useEffect } from "react";
import axios from "axios";
import TaskKanban from "../components/TaskKanban";
import GithubActivityTracker from "../components/GithubActivityTracker";
import { Briefcase, FolderGit2, ListTodo } from "lucide-react";

export default function WorkWorkspace() {
  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState("github-activity");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await axios.get("/api/tasks");
      setTasks(res.data || []);
    } catch (error) {
      console.error("Error fetching tasks for workspace summary:", error);
    }
  };

  const pendingCount = tasks.filter((t) => t.status === "Pending").length;
  const inProgressCount = tasks.filter((t) => t.status === "In Progress").length;
  const completedCount = tasks.filter((t) => t.status === "Completed").length;

  return (
    <div className="space-y-8 pb-16 animate-card-fade-in">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-burgundy border border-ivory/35 rounded-2xl p-6 shadow-xl transition-all hover:border-ivory/70">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ivory/15 border border-ivory/30 text-ivory text-xs font-semibold uppercase tracking-wider mb-2">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Developer Productivity Suite</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ivory">Work Workspace</h1>
          <p className="text-ivory/75 text-sm mt-1">
            Track GitHub commits, branch activity, and manage sprint Kanban workflows.
          </p>
        </div>

        {/* Task Counters Banner */}
        <div className="flex items-center gap-3">
          <div className="bg-ivory text-burgundy border border-ivory rounded-xl px-3.5 py-2 text-center transition-transform duration-200 hover:scale-105">
            <div className="text-xs text-burgundy/75 font-semibold">Pending</div>
            <div className="text-lg font-extrabold">{pendingCount}</div>
          </div>
          <div className="bg-burgundy text-ivory border border-ivory/50 rounded-xl px-3.5 py-2 text-center transition-transform duration-200 hover:scale-105">
            <div className="text-xs text-ivory/75 font-semibold">In Progress</div>
            <div className="text-lg font-extrabold">{inProgressCount}</div>
          </div>
          <div className="bg-ivory/15 text-ivory border border-ivory/40 rounded-xl px-3.5 py-2 text-center transition-transform duration-200 hover:scale-105">
            <div className="text-xs text-ivory/80 font-semibold">Completed</div>
            <div className="text-lg font-extrabold">{completedCount}</div>
          </div>
        </div>
      </div>

      {/* Primary Section Navigation Tabs */}
      <div className="flex items-center gap-2 bg-burgundy p-1.5 rounded-2xl border border-ivory/30 max-w-fit">
        <button
          onClick={() => setActiveTab("github-activity")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 active:scale-95 cursor-pointer ${
            activeTab === "github-activity"
              ? "bg-ivory text-burgundy shadow-lg scale-[1.02]"
              : "text-ivory/80 hover:text-ivory hover:bg-ivory/10"
          }`}
        >
          <FolderGit2 className="w-4 h-4" />
          <span>GitHub Activity Tracker</span>
        </button>

        <button
          onClick={() => setActiveTab("kanban")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 active:scale-95 cursor-pointer ${
            activeTab === "kanban"
              ? "bg-ivory text-burgundy shadow-lg scale-[1.02]"
              : "text-ivory/80 hover:text-ivory hover:bg-ivory/10"
          }`}
        >
          <ListTodo className="w-4 h-4" />
          <span>Task Board & Kanban</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "github-activity" && (
        <div className="animate-card-fade-in">
          <GithubActivityTracker />
        </div>
      )}

      {activeTab === "kanban" && (
        <div className="animate-card-fade-in">
          <TaskKanban onTasksUpdated={(updatedTasks) => setTasks(updatedTasks)} />
        </div>
      )}
    </div>
  );
}
