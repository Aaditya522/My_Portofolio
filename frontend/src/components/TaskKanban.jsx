import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Plus,
  Trash2,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Calendar,
  X,
  Loader2,
  Tag,
  GitBranch,
  Pencil,
  FileCode,
  Database,
  Upload,
  Copy,
  Download,
  Check,
  RotateCw,
} from "lucide-react";

export default function TaskKanban({ onTasksUpdated }) {
  const [tasks, setTasks] = useState([]);
  const [availableBranches, setAvailableBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // SQL Preview Modal State
  const [previewSql, setPreviewSql] = useState(null); // { taskTitle, file }
  const [copiedSql, setCopiedSql] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    priority: "Medium",
    status: "Pending",
    dueDate: "",
    branchName: "",
    sqlAttachments: [],
  });

  // State for raw SQL input inside modal
  const [rawSqlFilename, setRawSqlFilename] = useState("");
  const [rawSqlContent, setRawSqlContent] = useState("");
  const [showRawSqlInput, setShowRawSqlInput] = useState(false);

  useEffect(() => {
    fetchTasks();
    fetchAvailableBranches();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/tasks");
      setTasks(res.data);
      if (onTasksUpdated) onTasksUpdated(res.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableBranches = async () => {
    try {
      const res = await axios.get("/api/github-activity/branches");
      setAvailableBranches(res.data || []);
    } catch (error) {
      console.error("Error fetching activity branches for selector:", error);
    }
  };

  const handleOpenCreateModal = () => {
    setEditingTaskId(null);
    setFormData({
      title: "",
      priority: "Medium",
      status: "Pending",
      dueDate: "",
      branchName: "",
      sqlAttachments: [],
    });
    setRawSqlFilename("");
    setRawSqlContent("");
    setShowRawSqlInput(false);
    setShowModal(true);
  };

  const handleOpenEditModal = (task) => {
    setEditingTaskId(task._id);
    setFormData({
      title: task.title || "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "",
      branchName: task.branchName || "",
      sqlAttachments: Array.isArray(task.sqlAttachments) ? task.sqlAttachments : [],
    });
    setRawSqlFilename("");
    setRawSqlContent("");
    setShowRawSqlInput(false);
    setShowModal(true);
  };

  // Handle uploading local .sql files via file picker
  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files || files.length === 0) return;

    const validFiles = files.filter(
      (file) => file.name.endsWith(".sql") || file.name.endsWith(".txt") || file.name.endsWith(".queries")
    );

    if (validFiles.length === 0) {
      alert("Please select valid .sql files.");
      return;
    }

    const readPromises = validFiles.map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            filename: file.name,
            content: event.target.result || "",
            uploadedAt: new Date(),
          });
        };
        reader.readAsText(file);
      });
    });

    const newAttachments = await Promise.all(readPromises);

    setFormData((prev) => {
      const existingMap = new Map();
      (prev.sqlAttachments || []).forEach((att) => existingMap.set(att.filename, att));
      newAttachments.forEach((att) => existingMap.set(att.filename, att));

      return {
        ...prev,
        sqlAttachments: Array.from(existingMap.values()),
      };
    });

    e.target.value = null;
  };

  // Add raw pasted SQL snippet
  const handleAddRawSql = () => {
    if (!rawSqlFilename.trim()) {
      alert("Please enter a SQL filename (e.g. migration.sql)");
      return;
    }
    const fname = rawSqlFilename.trim().endsWith(".sql") ? rawSqlFilename.trim() : `${rawSqlFilename.trim()}.sql`;

    setFormData((prev) => {
      const existingMap = new Map();
      (prev.sqlAttachments || []).forEach((att) => existingMap.set(att.filename, att));
      existingMap.set(fname, {
        filename: fname,
        content: rawSqlContent || "",
        uploadedAt: new Date(),
      });

      return {
        ...prev,
        sqlAttachments: Array.from(existingMap.values()),
      };
    });

    setRawSqlFilename("");
    setRawSqlContent("");
    setShowRawSqlInput(false);
  };

  const handleRemoveSqlAttachment = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      sqlAttachments: prev.sqlAttachments.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      setSubmitting(true);
      if (editingTaskId) {
        const res = await axios.put(`/api/tasks/${editingTaskId}`, formData);
        setTasks((prev) => prev.map((t) => (t._id === editingTaskId ? res.data : t)));
      } else {
        const res = await axios.post("/api/tasks", formData);
        setTasks((prev) => [res.data, ...prev]);
      }
      setShowModal(false);
      setEditingTaskId(null);
      await fetchTasks();
    } catch (error) {
      console.error("Error saving task:", error);
      alert("Failed to save task: " + (error.response?.data?.message || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    try {
      await axios.put(`/api/tasks/${taskId}`, { status: newStatus });
      fetchTasks();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await axios.delete(`/api/tasks/${taskId}`);
      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  };

  const handleCopySqlToClipboard = (content) => {
    navigator.clipboard.writeText(content || "");
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleDownloadSqlFile = (filename, content) => {
    const element = document.createElement("a");
    const file = new Blob([content || ""], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = filename || "database_changes.sql";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const columns = [
    {
      id: "Pending",
      title: "Pending",
      color: "border-ivory/50 text-ivory bg-ivory/10",
      badge: "bg-ivory text-burgundy",
    },
    {
      id: "In Progress",
      title: "In Progress",
      color: "border-ivory/70 text-ivory bg-ivory/15",
      badge: "bg-ivory/20 text-ivory border border-ivory/40",
    },
    {
      id: "Completed",
      title: "Completed",
      color: "border-ivory text-burgundy bg-ivory",
      badge: "bg-ivory/15 text-ivory border border-ivory/70",
    },
  ];

  const formatDDMMYYYY = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case "High":
        return "bg-ivory text-burgundy border-ivory";
      case "Medium":
        return "bg-ivory/15 text-ivory border-ivory/60";
      default:
        return "bg-burgundy text-ivory border-ivory/35";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Create Task Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-ivory/25">
        <div>
          <h2 className="text-xl font-bold text-ivory flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-ivory" />
            Task Management Kanban
          </h2>
          <p className="text-ivory/75 text-xs mt-0.5">
            Organize developer tasks by status, priority, due dates, Git branches, and attached SQL DB migration files.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs text-burgundy bg-ivory hover:bg-ivory/90 shadow-md transition active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Task</span>
        </button>
      </div>

      {/* Kanban Board Columns */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-ivory/75 gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-ivory" />
          <span>Loading tasks board...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className="bg-burgundy/90 border border-ivory/30 rounded-2xl p-4 flex flex-col min-h-[420px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-ivory/25">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.badge}`} />
                    <h3 className="font-bold text-ivory text-sm">{col.title}</h3>
                  </div>
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${col.badge}`}>
                    {colTasks.length}
                  </span>
                </div>

                {/* Column Task Cards */}
                <div className="space-y-3 flex-1 overflow-y-auto pr-1">
                  {colTasks.length === 0 ? (
                    <div className="text-center py-10 border border-dashed border-ivory/30 rounded-xl text-ivory/60 text-xs">
                      No tasks in {col.title}
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task._id}
                        className="group perspective-1000 min-h-[175px] w-full cursor-pointer"
                      >
                        <div className="relative w-full h-full min-h-[175px] duration-500 preserve-3d transition-transform group-hover:[transform:rotateY(180deg)] rounded-2xl">
                          {/* FRONT SIDE: Shows ONLY Task Name, Date, and Priority */}
                          <div className="absolute inset-0 w-full h-full backface-hidden bg-burgundy border border-ivory/35 hover:border-ivory rounded-2xl p-4 flex flex-col justify-between shadow-lg transition-colors">
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-bold text-ivory text-sm leading-snug">
                                  {task.title}
                                </h4>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${getPriorityBadge(
                                    task.priority
                                  )}`}
                                >
                                  {task.priority}
                                </span>
                              </div>

                              <div className="space-y-1.5 text-xs text-ivory/75">
                                <div className="flex items-center gap-1.5 text-ivory/75">
                                  <Clock className="w-3.5 h-3.5 text-ivory shrink-0" />
                                  <span>Added: {task.createdAt ? formatDDMMYYYY(task.createdAt) : "Recently"}</span>
                                </div>
                                {task.dueDate && (
                                  <div className="flex items-center gap-1.5 text-ivory/75">
                                    <Calendar className="w-3.5 h-3.5 text-ivory/60 shrink-0" />
                                    <span>Due: {formatDDMMYYYY(task.dueDate)}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="pt-3 border-t border-ivory/15 flex items-center justify-between text-[11px] text-ivory font-medium">
                              <span className="flex items-center gap-1">
                                <RotateCw className="w-3 h-3 text-ivory animate-spin" style={{ animationDuration: "4s" }} />
                                Hover to flip details
                              </span>
                              <span className="text-[10px] bg-ivory text-burgundy px-2 py-0.5 rounded-full font-bold">
                                3D Info
                              </span>
                            </div>
                          </div>

                          {/* BACK SIDE: Detailed info, Branch name, Attached SQL files, & Actions */}
                          <div className="absolute inset-0 w-full h-full backface-hidden [transform:rotateY(180deg)] bg-burgundy border-2 border-ivory rounded-2xl p-3.5 flex flex-col justify-between shadow-2xl overflow-y-auto pr-1">
                            <div className="space-y-2">
                              {/* Header Title & Priority */}
                              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-ivory/25">
                                <div>
                                  <h5 className="font-bold text-ivory text-xs truncate max-w-[140px]">
                                    {task.title}
                                  </h5>
                                  <div className="text-[10px] text-ivory/75">
                                    Added: {task.createdAt ? formatDDMMYYYY(task.createdAt) : "Recently"}
                                  </div>
                                </div>
                                <span
                                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${getPriorityBadge(
                                    task.priority
                                  )}`}
                                >
                                  {task.priority}
                                </span>
                              </div>

                              {/* Git Branch Badge */}
                              {task.branchName && (
                                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-ivory/15 border border-ivory/35 text-ivory text-[11px] font-mono font-medium max-w-full">
                                  <GitBranch className="w-3 h-3 text-ivory shrink-0" />
                                  <span className="truncate">{task.branchName}</span>
                                </div>
                              )}

                              {/* Attached SQL DB Files Block */}
                              <div className="bg-ivory/10 border border-ivory/35 rounded-lg p-2 space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-[9px] font-bold uppercase tracking-wider text-ivory flex items-center gap-1">
                                    <Database className="w-3 h-3 text-ivory shrink-0" />
                                    DB Changes (.sql)
                                  </span>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenEditModal(task);
                                    }}
                                    className="text-[9px] font-semibold text-ivory hover:underline flex items-center gap-0.5"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                    <span>{Array.isArray(task.sqlAttachments) && task.sqlAttachments.length > 0 ? "More" : "Attach"}</span>
                                  </button>
                                </div>

                                {Array.isArray(task.sqlAttachments) && task.sqlAttachments.length > 0 ? (
                                  <div className="flex flex-wrap gap-1 pt-0.5">
                                    {task.sqlAttachments.map((sqlFile, idx) => (
                                      <button
                                        key={idx}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setPreviewSql({ taskTitle: task.title, file: sqlFile });
                                        }}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-ivory text-burgundy border border-ivory text-[10px] font-mono font-bold hover:bg-ivory/90 transition"
                                        title="Click to view SQL code diff"
                                      >
                                        <FileCode className="w-3 h-3 text-burgundy shrink-0" />
                                        <span className="truncate max-w-[120px]">{sqlFile.filename}</span>
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="text-[10px] text-ivory/60 italic">
                                    No .sql migration attached
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Card Actions Footer */}
                            <div className="flex items-center justify-between pt-2 border-t border-ivory/25">
                              <div className="flex items-center gap-1">
                                {col.id === "In Progress" && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUpdateStatus(task._id, "Pending");
                                    }}
                                    className="p-1 rounded bg-ivory/15 text-ivory hover:bg-ivory hover:text-burgundy transition"
                                    title="Move to Pending"
                                  >
                                    <ArrowLeft className="w-3 h-3" />
                                  </button>
                                )}
                                {col.id === "Completed" && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUpdateStatus(task._id, "In Progress");
                                    }}
                                    className="p-1 rounded bg-ivory/15 text-ivory hover:bg-ivory hover:text-burgundy transition"
                                    title="Move to In Progress"
                                  >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                {col.id === "Pending" && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUpdateStatus(task._id, "In Progress");
                                    }}
                                    className="px-2 py-0.5 rounded bg-ivory text-burgundy text-[10px] font-bold flex items-center gap-1 hover:bg-ivory/90 transition"
                                  >
                                    <span>Start</span>
                                    <ArrowRight className="w-2.5 h-2.5" />
                                  </button>
                                )}
                                {col.id === "In Progress" && (
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleUpdateStatus(task._id, "Completed");
                                    }}
                                    className="px-2 py-0.5 rounded bg-ivory text-burgundy text-[10px] font-bold flex items-center gap-1 hover:bg-ivory/90 transition"
                                  >
                                    <span>Complete</span>
                                    <ArrowRight className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenEditModal(task);
                                  }}
                                  className="p-1 rounded text-ivory/75 hover:text-ivory transition"
                                  title="Attach / Edit .sql files"
                                >
                                  <Database className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenEditModal(task);
                                  }}
                                  className="p-1 rounded text-ivory/75 hover:text-ivory transition"
                                  title="Edit Task & Branch"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTask(task._id);
                                  }}
                                  className="p-1 rounded text-ivory/75 hover:text-ivory transition"
                                  title="Delete Task"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Task Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-burgundy/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-burgundy border-2 border-ivory/40 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-ivory/25 pb-3">
              <h3 className="font-bold text-ivory text-lg">
                {editingTaskId ? "Edit Task" : "Create New Task"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-ivory/75 hover:text-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitTask} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ivory/85 mb-1">
                  Task Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Implement Store Delivery DB migration"
                  required
                  className="w-full bg-burgundy border border-ivory/35 rounded-xl px-3.5 py-2.5 text-sm text-ivory placeholder:text-ivory/45 focus:outline-none focus:border-ivory"
                />
              </div>

              {/* Git Branch Name Selector & Custom Input */}
              <div>
                <label className="block text-xs font-semibold text-ivory/85 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <GitBranch className="w-3.5 h-3.5 text-ivory" />
                    Git Branch Name (Optional)
                  </span>
                  <span className="text-[10px] text-ivory/75 font-normal">Select or type custom</span>
                </label>

                {availableBranches.length > 0 && (
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        setFormData({ ...formData, branchName: e.target.value });
                      }
                    }}
                    className="w-full bg-burgundy border border-ivory/35 rounded-xl px-3 py-2 text-xs text-ivory font-mono mb-2 focus:outline-none focus:border-ivory cursor-pointer"
                  >
                    <option value="">-- Quick Select Synced Branch --</option>
                    {availableBranches.map((b) => (
                      <option key={b._id || b.branchName} value={b.branchName}>
                        {b.branchName} [{b.status}]
                      </option>
                    ))}
                  </select>
                )}

                <input
                  type="text"
                  value={formData.branchName}
                  onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                  placeholder="e.g. feature/aaditya_str_dlvry_staging"
                  className="w-full bg-burgundy border border-ivory/35 rounded-xl px-3.5 py-2 text-xs font-mono text-ivory placeholder:text-ivory/45 focus:outline-none focus:border-ivory"
                />
              </div>

              {/* Database Changes (.sql Files) Section */}
              <div className="bg-ivory/5 border border-ivory/25 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ivory flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-ivory" />
                    Attach Database Changes (.sql)
                  </span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-burgundy bg-ivory border border-ivory hover:bg-ivory/90 font-bold transition cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload .sql</span>
                    <input
                      type="file"
                      accept=".sql,.txt"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Attached SQL Files List */}
                {formData.sqlAttachments.length > 0 ? (
                  <div className="space-y-2">
                    {formData.sqlAttachments.map((sqlFile, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between bg-burgundy border-2 border-ivory/40 px-3 py-2 rounded-lg text-xs font-mono text-ivory"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <FileCode className="w-4 h-4 text-ivory shrink-0" />
                          <span className="truncate">{sqlFile.filename}</span>
                          <span className="text-[10px] text-ivory/60">
                            ({(sqlFile.content || "").split("\n").length} lines)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSqlAttachment(idx)}
                          className="text-ivory/75 hover:text-ivory p-1 rounded transition cursor-pointer"
                          title="Remove attachment"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-ivory/60 text-[11px] italic text-center py-2 border border-dashed border-ivory/30 rounded-lg">
                    No SQL migration files attached yet.
                  </div>
                )}

                {/* Toggle Raw SQL Input */}
                {!showRawSqlInput ? (
                  <button
                    type="button"
                    onClick={() => setShowRawSqlInput(true)}
                    className="text-[11px] text-ivory hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Or paste raw SQL queries manually</span>
                  </button>
                ) : (
                  <div className="space-y-2 pt-2 border-t border-ivory/25">
                    <input
                      type="text"
                      placeholder="SQL Filename (e.g. 2026_08_15_schema.sql)"
                      value={rawSqlFilename}
                      onChange={(e) => setRawSqlFilename(e.target.value)}
                      className="w-full bg-burgundy border-2 border-ivory/40 rounded-lg px-3 py-1.5 text-xs text-ivory placeholder:text-ivory/45 focus:outline-none focus:border-ivory"
                    />
                    <textarea
                      rows={3}
                      placeholder="Paste SQL statements (CREATE TABLE, ALTER TABLE...)"
                      value={rawSqlContent}
                      onChange={(e) => setRawSqlContent(e.target.value)}
                      className="w-full bg-burgundy border-2 border-ivory/40 rounded-lg p-3 text-xs font-mono text-ivory placeholder:text-ivory/45 focus:outline-none focus:border-ivory"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRawSqlInput(false)}
                        className="px-2.5 py-1 text-xs text-ivory/75 hover:text-ivory"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleAddRawSql}
                        className="px-3 py-1 bg-ivory hover:bg-ivory/90 text-xs font-bold text-burgundy rounded-lg"
                      >
                        Add SQL Query
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ivory/85 mb-1">
                    Priority
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full bg-burgundy border border-ivory/35 rounded-xl px-3 py-2 text-sm text-ivory focus:outline-none focus:border-ivory cursor-pointer"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ivory/85 mb-1">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-burgundy border border-ivory/35 rounded-xl px-3 py-2 text-sm text-ivory focus:outline-none focus:border-ivory cursor-pointer"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ivory/85 mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full bg-burgundy border border-ivory/35 rounded-xl px-3.5 py-2 text-sm text-ivory focus:outline-none focus:border-ivory"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-ivory/25">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-ivory/75 hover:text-ivory bg-ivory/15 text-ivory hover:bg-ivory/25 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-burgundy bg-ivory hover:bg-ivory/90 shadow-md cursor-pointer"
                >
                  {submitting ? "Saving..." : editingTaskId ? "Update Task" : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Interactive SQL Migration File Code Viewer Modal */}
      {previewSql && (
        <div className="fixed inset-0 z-50 bg-burgundy/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-burgundy border-2 border-ivory/40 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-ivory/25 pb-3">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-ivory shrink-0" />
                <div>
                  <h3 className="font-mono font-bold text-ivory text-sm">
                    {previewSql.file?.filename || "database_changes.sql"}
                  </h3>
                  <p className="text-ivory/75 text-[11px]">
                    Attached to task: <span className="text-ivory">{previewSql.taskTitle}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setPreviewSql(null)}
                className="text-ivory/75 hover:text-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Actions Bar */}
            <div className="flex items-center justify-between bg-burgundy px-4 py-2 rounded-xl border border-slate-800">
              <span className="text-xs text-ivory/75 font-mono">
                {(previewSql.file?.content || "").split("\n").length} Lines • SQL Migration Query
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopySqlToClipboard(previewSql.file?.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-ivory/15 hover:bg-ivory text-ivory hover:text-burgundy transition cursor-pointer"
                >
                  {copiedSql ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 opacity-80" />
                      <span>Copy SQL</span>
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDownloadSqlFile(previewSql.file?.filename, previewSql.file?.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-ivory hover:bg-ivory/90 text-burgundy transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .sql</span>
                </button>
              </div>
            </div>

            {/* SQL Content Box */}
            <div className="flex-1 overflow-y-auto bg-burgundy border border-ivory/35 rounded-xl p-4 font-mono text-xs text-ivory leading-relaxed whitespace-pre-wrap selection:bg-ivory selection:text-burgundy">
              {previewSql.file?.content || "-- Empty SQL file"}
            </div>

            {/* Close Footer */}
            <div className="flex items-center justify-end pt-2 border-t border-ivory/25">
              <button
                onClick={() => setPreviewSql(null)}
                className="px-4 py-2 bg-ivory hover:bg-ivory/90 text-burgundy text-xs font-medium rounded-xl"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
