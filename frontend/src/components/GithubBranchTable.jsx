import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  GitBranch,
  FolderGit2,
  Plus,
  Trash2,
  X,
  Search,
  Loader2,
  Link2,
} from "lucide-react";

export default function GithubBranchTable({ tasks = [] }) {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    repo: "",
    branchName: "",
    status: "Active",
    taskId: "",
  });

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/github-branches");
      setBranches(res.data);
    } catch (error) {
      console.error("Error fetching branches:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBranch = async (e) => {
    e.preventDefault();
    if (!formData.repo.trim() || !formData.branchName.trim()) return;

    try {
      setSubmitting(true);
      await axios.post("/api/github-branches", {
        repo: formData.repo,
        branchName: formData.branchName,
        status: formData.status,
        taskId: formData.taskId || null,
      });
      setFormData({ repo: "", branchName: "", status: "Active", taskId: "" });
      setShowModal(false);
      fetchBranches();
    } catch (error) {
      console.error("Error creating branch:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBranch = async (branchId) => {
    if (!window.confirm("Delete this branch record?")) return;
    try {
      await axios.delete(`/api/github-branches/${branchId}`);
      fetchBranches();
    } catch (error) {
      console.error("Error deleting branch:", error);
    }
  };

  const filteredBranches = branches.filter(
    (b) =>
      b.repo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.branchName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case "Merged":
        return "bg-ivory text-burgundy border-ivory";
      case "Draft":
        return "bg-burgundy text-ivory border-ivory/50 border-dashed";
      default:
        return "bg-ivory/15 text-ivory border-ivory/50";
    }
  };

  return (
    <div className="space-y-6 pt-6 border-t border-ivory/25">
      {/* Table Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-ivory flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-ivory" />
            Local GitHub Branches Tracker
          </h2>
          <p className="text-ivory/75 text-xs mt-0.5">
            Log active Git branches and link them directly to specific task cards.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-ivory/60 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search branches..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-burgundy border border-ivory/35 rounded-xl pl-9 pr-3 py-2 text-xs text-ivory placeholder:text-ivory/50 focus:outline-none focus:border-ivory"
            />
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs text-burgundy bg-ivory hover:bg-ivory/90 shadow-md transition active:scale-95 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Log Branch</span>
          </button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-burgundy border border-ivory/30 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-ivory/80 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-ivory" />
            <span>Loading branch records...</span>
          </div>
        ) : filteredBranches.length === 0 ? (
          <div className="text-center py-12 text-ivory/65 text-xs">
            No local Git branches logged yet. Click "Log Branch" to add one.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-burgundy text-xs font-bold uppercase tracking-wider border-b border-ivory/25">
                <tr>
                  <th className="px-5 py-3.5">Repository</th>
                  <th className="px-5 py-3.5">Branch Name</th>
                  <th className="px-5 py-3.5">Linked Task</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory/15">
                {filteredBranches.map((branch) => (
                  <tr key={branch._id} className="hover:bg-ivory/5 transition">
                    <td className="px-5 py-4 font-semibold text-ivory flex items-center gap-2">
                      <FolderGit2 className="w-4 h-4 text-ivory shrink-0" />
                      <span>{branch.repo}</span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-ivory">
                      <span className="bg-ivory/10 px-2.5 py-1 rounded-md border border-ivory/30 inline-flex items-center gap-1.5">
                        <GitBranch className="w-3 h-3 text-ivory" />
                        {branch.branchName}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      {branch.taskId ? (
                        <span className="inline-flex items-center gap-1 text-ivory bg-ivory/15 border border-ivory/35 px-2.5 py-1 rounded-md font-medium">
                          <Link2 className="w-3 h-3 text-ivory" />
                          {typeof branch.taskId === "object" ? branch.taskId.title : "Linked Task"}
                        </span>
                      ) : (
                        <span className="text-ivory/55 text-xs italic">Unlinked</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${getStatusBadge(branch.status)}`}>
                        {branch.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-ivory/75 text-xs">
                      {new Date(branch.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => handleDeleteBranch(branch._id)}
                        className="p-1.5 rounded-lg text-ivory/70 hover:text-burgundy hover:bg-ivory transition cursor-pointer"
                        title="Delete Branch Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Log Branch Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-burgundy/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-ivory text-burgundy border-2 border-burgundy rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-burgundy/20 pb-3">
              <h3 className="font-display font-bold text-burgundy text-lg">Log Local Git Branch</h3>
              <button onClick={() => setShowModal(false)} className="text-burgundy/70 hover:text-burgundy cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateBranch} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-burgundy mb-1">
                  Repository Name *
                </label>
                <input
                  type="text"
                  value={formData.repo}
                  onChange={(e) => setFormData({ ...formData, repo: e.target.value })}
                  placeholder="e.g. Portfolio"
                  required
                  className="w-full bg-ivory border border-burgundy/40 rounded-xl px-3.5 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:outline-none focus:border-burgundy"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1">
                  Branch Name *
                </label>
                <input
                  type="text"
                  value={formData.branchName}
                  onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                  placeholder="e.g. feature/jwt-auth"
                  required
                  className="w-full bg-ivory border border-burgundy/40 rounded-xl px-3.5 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:outline-none focus:border-burgundy font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1">
                  Link to Specific Task (Dropdown Selector)
                </label>
                <select
                  value={formData.taskId}
                  onChange={(e) => setFormData({ ...formData, taskId: e.target.value })}
                  className="w-full bg-ivory border border-burgundy/40 rounded-xl px-3 py-2.5 text-sm text-burgundy focus:outline-none focus:border-burgundy"
                >
                  <option value="">-- No Linked Task (Optional) --</option>
                  {tasks.map((task) => (
                    <option key={task._id} value={task._id}>
                      {task.title} [{task.status}]
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1">
                  Branch Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full bg-ivory border border-burgundy/40 rounded-xl px-3 py-2.5 text-sm text-burgundy focus:outline-none focus:border-burgundy"
                >
                  <option value="Active">Active</option>
                  <option value="Merged">Merged</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-burgundy/20">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-burgundy bg-ivory border border-burgundy/40 hover:bg-burgundy/10 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-ivory bg-burgundy hover:bg-burgundy/90 shadow-md cursor-pointer"
                >
                  {submitting ? "Saving..." : "Log Branch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
