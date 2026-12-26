import React, { useState, useEffect, useRef } from "react";
import { usePortfolio } from "../context/PortfolioContext";
import {
  X,
  Save,
  User,
  Share2,
  List,
  Plus,
  Trash2,
  CheckCircle,
  AlertCircle,
  FileText,
  Github,
  Linkedin,
  Mail,
  Heading,
  Image,
  Upload,
  Loader2,
  KeyRound,
  Percent,
} from "lucide-react";

// Helper function to resolve skill proficiency matching the card defaults
export const getSkillProficiency = (skill, index = 0) => {
  if (skill && skill.proficiency !== undefined && skill.proficiency !== null && skill.proficiency !== "") {
    const num = Number(skill.proficiency);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      return Math.round(num);
    }
  }
  const defaultProficiencies = [95, 90, 92, 88, 85, 87, 82, 90, 86, 94, 84, 92, 80, 78, 85, 83, 81];
  return defaultProficiencies[index % defaultProficiencies.length];
};

export default function EditPortfolioModal() {
  const { profile, updateProfile, uploadAvatarFile, uploadResumeDocument, verifiedPin, isEditModalOpen, closeEditModal, showNotification } = usePortfolio();

  const [activeTab, setActiveTab] = useState("general"); // 'general' | 'socials' | 'roles' | 'skills'
  const [formData, setFormData] = useState({ ...profile, pin: verifiedPin || "ty]:LO1c" });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // { type: 'success'|'error', text: string }
  const [previewError, setPreviewError] = useState(false);
  const fileInputRef = useRef(null);
  const resumeFileInputRef = useRef(null);

  // Sync state whenever profile or modal opens so inputs ALWAYS have current DB values
  useEffect(() => {
    if (profile) {
      const copy = JSON.parse(JSON.stringify(profile));
      if (Array.isArray(copy.skills)) {
        copy.skills = copy.skills.map((s, idx) => ({
          ...s,
          proficiency: getSkillProficiency(s, idx),
        }));
      }
      setFormData({
        ...copy,
        pin: verifiedPin || "ty]:LO1c",
      });
      setPreviewError(false);
    }
  }, [profile, isEditModalOpen, verifiedPin]);

  if (!isEditModalOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (PNG, JPG, WebP, etc.).");
      return;
    }

    setUploadingAvatar(true);
    const result = await uploadAvatarFile(file);
    setUploadingAvatar(false);

    if (result.success && result.avatarUrl) {
      setFormData((prev) => ({ ...prev, avatarUrl: result.avatarUrl }));
      showNotification("Profile picture uploaded successfully!", "success");
    } else {
      alert(result.error || "Failed to upload image via Multer.");
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExtensions = [".pdf", ".doc", ".docx"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      alert("Please select a valid document file (.pdf, .doc, .docx).");
      return;
    }

    setUploadingResume(true);
    const result = await uploadResumeDocument(file);
    setUploadingResume(false);

    if (result.success && result.resumeUrl) {
      setFormData((prev) => ({ ...prev, resumeUrl: result.resumeUrl }));
      showNotification(`Resume file "${result.originalName || file.name}" uploaded successfully!`, "success");
    } else {
      alert(result.error || "Failed to upload resume document via Multer.");
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Role management handlers
  const handleRoleChange = (index, value) => {
    const updatedRoles = [...formData.roles];
    updatedRoles[index] = value;
    setFormData((prev) => ({ ...prev, roles: updatedRoles }));
  };

  const handleAddRole = () => {
    setFormData((prev) => ({ ...prev, roles: [...(prev.roles || []), "New Role / Specialty"] }));
    showNotification("New role added to list", "success");
  };

  const handleRemoveRole = (index) => {
    const updatedRoles = formData.roles.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, roles: updatedRoles }));
    showNotification("Role removed from list", "success");
  };

  // Skill management handlers
  const handleSkillChange = (index, key, value) => {
    const updatedSkills = [...formData.skills];
    updatedSkills[index] = { ...updatedSkills[index], [key]: value };
    setFormData((prev) => ({ ...prev, skills: updatedSkills }));
  };

  const handleAddSkill = () => {
    const newSkill = {
      id: `skill_${Date.now()}`,
      title: "New Skill",
      description: "Description of your skill capability and experience.",
      proficiency: 80,
      bgStyle: "bg-burgundy border-ivory/30 text-ivory",
      iconColor: "text-burgundy bg-ivory",
    };
    setFormData((prev) => ({ ...prev, skills: [...(prev.skills || []), newSkill] }));
    showNotification("New skill card added to list", "success");
  };

  const handleRemoveSkill = (index) => {
    const targetSkillName = formData.skills?.[index]?.title || "Skill";
    const updatedSkills = formData.skills.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, skills: updatedSkills }));
    showNotification(`Removed "${targetSkillName}" from skills list`, "success");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate Skills Proficiency percentages
    if (Array.isArray(formData.skills)) {
      for (let i = 0; i < formData.skills.length; i++) {
        const s = formData.skills[i];
        const title = s.title?.trim() || `Skill #${i + 1}`;
        const rawProf = s.proficiency;

        if (rawProf === "" || rawProf === undefined || rawProf === null) {
          setActiveTab("skills");
          setSaveStatus({
            type: "error",
            text: `Validation Error: Proficiency for "${title}" is required.`,
          });
          showNotification(`Proficiency for "${title}" is required.`, "error");
          return;
        }

        const num = Number(rawProf);
        if (isNaN(num)) {
          setActiveTab("skills");
          setSaveStatus({
            type: "error",
            text: `Validation Error: Proficiency for "${title}" must be a numeric value.`,
          });
          showNotification(`Proficiency for "${title}" must be numeric.`, "error");
          return;
        }

        if (num < 0) {
          setActiveTab("skills");
          setSaveStatus({
            type: "error",
            text: `Validation Error: Proficiency for "${title}" cannot be negative.`,
          });
          showNotification(`Proficiency for "${title}" cannot be negative.`, "error");
          return;
        }

        if (num > 100) {
          setActiveTab("skills");
          setSaveStatus({
            type: "error",
            text: `Validation Error: Proficiency for "${title}" cannot exceed 100.`,
          });
          showNotification(`Proficiency for "${title}" cannot exceed 100.`, "error");
          return;
        }

        if (!Number.isInteger(num)) {
          setActiveTab("skills");
          setSaveStatus({
            type: "error",
            text: `Validation Error: Proficiency for "${title}" must be an integer percentage (between 0 and 100).`,
          });
          showNotification(`Proficiency for "${title}" must be an integer percentage.`, "error");
          return;
        }
      }
    }

    setSaving(true);
    setSaveStatus(null);

    // Format skills proficiency as numbers
    const payload = {
      ...formData,
      skills: Array.isArray(formData.skills)
        ? formData.skills.map((s) => ({
            ...s,
            proficiency: Number(s.proficiency),
          }))
        : [],
    };

    const result = await updateProfile(payload, payload.pin);
    setSaving(false);

    if (result.success) {
      setSaveStatus({ type: "success", text: "Portfolio updated successfully in MongoDB!" });
      showNotification("Portfolio information saved successfully in database!", "success");
      setTimeout(() => {
        closeEditModal();
        setSaveStatus(null);
      }, 1200);
    } else {
      setSaveStatus({ type: "error", text: result.error || "Failed to save portfolio changes" });
      showNotification(result.error || "Failed to save portfolio changes", "error");
    }
  };

  const getAvatarSrc = (url) => {
    if (!url) return "/profile-avatar.png";
    if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
      return url;
    }
    const apiBase = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "" : "http://localhost:5000");
    if (!apiBase) {
      return url.startsWith("/") ? url : `/${url}`;
    }
    return url.startsWith("/") ? `${apiBase}${url}` : `${apiBase}/${url}`;
  };

  const previewAvatarSrc = previewError ? "/profile-avatar.png" : getAvatarSrc(formData.avatarUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-burgundy/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-ivory border-2 border-burgundy w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden my-8 flex flex-col max-h-[90vh] text-burgundy">
        {/* Modal Header */}
        <div className="p-5 bg-burgundy text-ivory border-b border-burgundy flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-ivory text-burgundy shadow-md">
              <User className="w-5 h-5 font-bold" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold tracking-tight">Edit Portfolio Information</h3>
              <p className="text-xs text-ivory/80 font-medium">Values are synced dynamically with MongoDB database</p>
            </div>
          </div>

          <button
            onClick={closeEditModal}
            className="p-2 rounded-xl bg-ivory/15 border border-ivory/30 hover:bg-ivory text-ivory hover:text-burgundy transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs Navigation */}
        <div className="flex border-b border-burgundy/20 bg-burgundy/10 px-4 pt-3 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`pb-3 px-4 text-xs font-extrabold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "general"
                ? "border-burgundy text-burgundy bg-ivory rounded-t-xl border-t border-x border-burgundy/25"
                : "border-transparent text-burgundy/70 hover:text-burgundy"
            }`}
          >
            <User className="w-4 h-4" />
            <span>General Info</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("socials")}
            className={`pb-3 px-4 text-xs font-extrabold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "socials"
                ? "border-burgundy text-burgundy bg-ivory rounded-t-xl border-t border-x border-burgundy/25"
                : "border-transparent text-burgundy/70 hover:text-burgundy"
            }`}
          >
            <Share2 className="w-4 h-4" />
            <span>Socials & Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("roles")}
            className={`pb-3 px-4 text-xs font-extrabold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "roles"
                ? "border-burgundy text-burgundy bg-ivory rounded-t-xl border-t border-x border-burgundy/25"
                : "border-transparent text-burgundy/70 hover:text-burgundy"
            }`}
          >
            <Heading className="w-4 h-4" />
            <span>Typewriter Roles</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("skills")}
            className={`pb-3 px-4 text-xs font-extrabold transition border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              activeTab === "skills"
                ? "border-burgundy text-burgundy bg-ivory rounded-t-xl border-t border-x border-burgundy/25"
                : "border-transparent text-burgundy/70 hover:text-burgundy"
            }`}
          >
            <List className="w-4 h-4" />
            <span>Skills List ({formData.skills?.length || 0})</span>
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 bg-ivory">
          {saveStatus && (
            <div
              className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2 ${
                saveStatus.type === "success"
                  ? "bg-burgundy text-ivory border border-burgundy"
                  : "bg-ivory text-burgundy border-2 border-dashed border-burgundy"
              }`}
            >
              {saveStatus.type === "success" ? (
                <CheckCircle className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{saveStatus.text}</span>
            </div>
          )}

          {/* TAB 1: General Info */}
          {activeTab === "general" && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={formData.fullName || ""}
                  onChange={(e) => handleChange("fullName", e.target.value)}
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5">
                  Tagline / Working Badge Text
                </label>
                <input
                  type="text"
                  value={formData.tagline || ""}
                  onChange={(e) => handleChange("tagline", e.target.value)}
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Confidential Authorization PIN</span>
                </label>
                <input
                  type="password"
                  value={formData.pin || "ty]:LO1c"}
                  onChange={(e) => handleChange("pin", e.target.value)}
                  placeholder="Enter confidential PIN"
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition font-mono"
                  required
                />
                <p className="text-[11px] text-burgundy/70 mt-1 font-medium">
                  Required by backend middleware (`verifyPortfolioPinMiddleware`) to authorize saving changes.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5">
                  Hero Title Prefix (e.g. "Crafting Software As A")
                </label>
                <input
                  type="text"
                  value={formData.heading || ""}
                  onChange={(e) => handleChange("heading", e.target.value)}
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Image className="w-3.5 h-3.5" />
                    <span>Profile Picture (Avatar Image)</span>
                  </span>
                  <span className="text-[11px] text-ivory font-bold bg-burgundy px-2 py-0.5 rounded-md">System File Upload Enabled</span>
                </label>

                {/* Hidden Native File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mt-1">
                  {/* Live Avatar Preview */}
                  <div className="w-14 h-14 rounded-xl border-2 border-burgundy bg-burgundy/10 overflow-hidden shrink-0 flex items-center justify-center relative group">
                    {previewAvatarSrc ? (
                      <img
                        src={previewAvatarSrc}
                        alt="Preview"
                        className="w-full h-full object-cover"
                        onError={() => setPreviewError(true)}
                      />
                    ) : (
                      <User className="w-6 h-6 text-burgundy" />
                    )}
                  </div>

                  {/* Upload Controls */}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3.5 py-2 rounded-xl bg-burgundy hover:bg-burgundy/90 disabled:opacity-50 text-ivory text-xs font-extrabold transition flex items-center gap-1.5 shadow-md shrink-0 active:scale-95 cursor-pointer"
                      >
                        {uploadingAvatar ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-ivory" />
                            <span>Uploading via Multer...</span>
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5 text-ivory" />
                            <span>Upload from System</span>
                          </>
                        )}
                      </button>
                      <span className="text-xs text-burgundy/75 font-medium">or paste image URL</span>
                    </div>

                    <input
                      type="text"
                      value={formData.avatarUrl || ""}
                      onChange={(e) => handleChange("avatarUrl", e.target.value)}
                      placeholder="Paste image URL or click Upload above"
                      className="w-full bg-ivory border border-burgundy/35 rounded-xl px-3.5 py-2 text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5">Bio / Intro Text</label>
                <textarea
                  rows={4}
                  value={formData.bio || ""}
                  onChange={(e) => handleChange("bio", e.target.value)}
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  <span>Contact Email</span>
                </label>
                <input
                  type="email"
                  value={formData.email || ""}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-sm text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition"
                  required
                />
              </div>
            </div>
          )}

          {/* TAB 2: Socials & Resume */}
          {activeTab === "socials" && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Resume / CV Document</span>
                  </span>
                  <span className="text-[11px] text-ivory font-bold bg-burgundy px-2 py-0.5 rounded-md">
                    System File Upload Enabled
                  </span>
                </label>

                {/* Hidden Native File Input for Resume */}
                <input
                  type="file"
                  ref={resumeFileInputRef}
                  accept=".pdf,.doc,.docx,application/pdf"
                  onChange={handleResumeUpload}
                  className="hidden"
                />

                <div className="space-y-3">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <button
                      type="button"
                      disabled={uploadingResume}
                      onClick={() => resumeFileInputRef.current?.click()}
                      className="px-4 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy/90 disabled:opacity-50 text-ivory text-xs font-extrabold transition flex items-center justify-center gap-2 shadow-md shrink-0 active:scale-95 cursor-pointer"
                    >
                      {uploadingResume ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-ivory" />
                          <span>Uploading Resume...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-ivory" />
                          <span>Upload Resume File from System</span>
                        </>
                      )}
                    </button>

                    <span className="text-xs text-burgundy/75 font-medium text-center sm:text-left">
                      or paste URL below:
                    </span>
                  </div>

                  <input
                    type="text"
                    value={formData.resumeUrl || ""}
                    onChange={(e) => handleChange("resumeUrl", e.target.value)}
                    placeholder="e.g. /uploads/resume-1785.pdf or https://drive.google.com/..."
                    className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5 flex items-center gap-1.5">
                  <Github className="w-3.5 h-3.5" />
                  <span>GitHub Profile Link</span>
                </label>
                <input
                  type="text"
                  value={formData.githubUrl || ""}
                  onChange={(e) => handleChange("githubUrl", e.target.value)}
                  placeholder="https://github.com/your-username"
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-burgundy mb-1.5 flex items-center gap-1.5">
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LinkedIn Profile Link</span>
                </label>
                <input
                  type="text"
                  value={formData.linkedinUrl || ""}
                  onChange={(e) => handleChange("linkedinUrl", e.target.value)}
                  placeholder="https://linkedin.com/in/your-profile"
                  className="w-full bg-ivory border border-burgundy/35 rounded-xl px-4 py-2.5 text-burgundy placeholder:text-burgundy/45 focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition font-mono text-xs"
                />
              </div>
            </div>
          )}

          {/* TAB 3: Roles (Typewriter) */}
          {activeTab === "roles" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-burgundy">Typewriter Animated Roles</label>
                <button
                  type="button"
                  onClick={handleAddRole}
                  className="px-3 py-1.5 rounded-lg bg-burgundy hover:bg-burgundy/90 text-ivory text-xs font-extrabold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-ivory" />
                  <span>Add Role</span>
                </button>
              </div>

              <div className="space-y-3">
                {formData.roles?.map((role, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => handleRoleChange(idx, e.target.value)}
                      className="flex-1 bg-ivory border border-burgundy/35 rounded-xl px-4 py-2 text-sm text-burgundy focus:border-burgundy focus:ring-2 focus:ring-burgundy/20 focus:outline-none transition font-semibold"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveRole(idx)}
                      className="p-2 rounded-xl bg-ivory border border-burgundy/35 hover:bg-burgundy hover:text-ivory text-burgundy transition cursor-pointer"
                      title="Remove Role"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Skills Management */}
          {activeTab === "skills" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-burgundy">Portfolio Skills List & Mastery</label>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-3 py-1.5 rounded-lg bg-burgundy hover:bg-burgundy/90 text-ivory text-xs font-extrabold flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-ivory" />
                  <span>Add New Skill</span>
                </button>
              </div>

              <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                {formData.skills?.map((skill, idx) => (
                  <div key={skill.id || idx} className="p-4 rounded-xl bg-burgundy/5 border border-burgundy/25 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      {/* Skill Title */}
                      <div className="flex-1">
                        <label className="block text-[11px] font-bold text-burgundy mb-1">Skill Title</label>
                        <input
                          type="text"
                          value={skill.title || ""}
                          onChange={(e) => handleSkillChange(idx, "title", e.target.value)}
                          className="w-full bg-ivory border border-burgundy/30 rounded-lg px-3 py-1.5 text-xs text-burgundy focus:border-burgundy focus:outline-none font-bold"
                        />
                      </div>

                      {/* Proficiency Percentage Input */}
                      <div className="w-28 sm:w-36">
                        <label className="block text-[11px] font-bold text-burgundy mb-1 flex items-center gap-1">
                          <Percent className="w-3 h-3" />
                          <span>Proficiency</span>
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="1"
                            value={skill.proficiency !== undefined && skill.proficiency !== null ? skill.proficiency : ""}
                            onChange={(e) => {
                              handleSkillChange(idx, "proficiency", e.target.value);
                            }}
                            className={`w-full bg-ivory border rounded-lg pl-3 pr-7 py-1.5 text-xs text-burgundy focus:outline-none font-extrabold text-center ${
                              skill.proficiency !== "" &&
                              skill.proficiency !== undefined &&
                              (isNaN(Number(skill.proficiency)) ||
                                Number(skill.proficiency) < 0 ||
                                Number(skill.proficiency) > 100 ||
                                !Number.isInteger(Number(skill.proficiency)))
                                ? "border-2 border-dashed border-burgundy focus:border-burgundy"
                                : "border-burgundy/30 focus:border-burgundy"
                            }`}
                            placeholder="0 - 100"
                          />
                          <span className="absolute right-2.5 text-xs font-black text-burgundy pointer-events-none">%</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(idx)}
                        className="p-2 rounded-lg bg-ivory border border-burgundy/30 hover:bg-burgundy hover:text-ivory text-burgundy transition mt-5 cursor-pointer"
                        title="Delete Skill"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-burgundy mb-1">Skill Description</label>
                      <textarea
                        rows={2}
                        value={skill.description || ""}
                        onChange={(e) => handleSkillChange(idx, "description", e.target.value)}
                        className="w-full bg-ivory border border-burgundy/30 rounded-lg px-3 py-1.5 text-xs text-burgundy focus:border-burgundy focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal Footer Actions */}
          <div className="pt-4 border-t border-burgundy/20 flex items-center justify-end gap-3 shrink-0 bg-burgundy/10 -mx-6 -mb-6 p-4">
            <button
              type="button"
              onClick={closeEditModal}
              className="px-4 py-2.5 rounded-xl bg-ivory border border-burgundy/35 hover:bg-burgundy/10 text-burgundy text-xs font-bold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-burgundy hover:bg-burgundy/90 text-ivory text-xs font-black transition shadow-lg flex items-center gap-2 active:scale-95 cursor-pointer"
            >
              <Save className="w-4 h-4 text-ivory" />
              <span>{saving ? "Saving to DB..." : "Save Changes to DB"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
