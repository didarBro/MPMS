"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, Save, Copy, Check, Eye, EyeOff, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { userService, type CreateUserPayload, type UpdateUserPayload } from "@/src/services/user.service";
import type { User } from "@/src/types";
import { cn } from "@/lib/utils";

interface MemberDrawerProps {
  open: boolean;
  user?: User | null;
  onClose: () => void;
  onSaved: (user: User) => void;
  onDeleted?: (id: string) => void;
}

interface Credentials { email: string; password: string }

export default function MemberDrawer({
  open,
  user,
  onClose,
  onSaved,
  onDeleted,
}: MemberDrawerProps) {
  const isNew = !user;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"ADMIN" | "USER">("USER");
  const [department, setDepartment] = useState("");
  const [skillsInput, setSkillsInput] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [showPwSection, setShowPwSection] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [credentials, setCredentials] = useState<Credentials | null>(null);
  const [copied, setCopied] = useState<"email" | "password" | null>(null);

  useEffect(() => {
    if (!open) { setCredentials(null); setShowPwSection(false); setNewPw(""); return; }
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setPassword("");
      setRole(user.role);
      setDepartment(user.department ?? "");
      setSkillsInput(user.skills.join(", "));
      setIsActive(user.isActive);
    } else {
      setName(""); setEmail(""); setPassword(""); setRole("USER");
      setDepartment(""); setSkillsInput(""); setIsActive(true);
    }
  }, [open, user]);

  const skillsArray = skillsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSave = async () => {
    if (!name.trim()) { toast.error("Name is required"); return; }
    if (!email.trim()) { toast.error("Email is required"); return; }
    if (isNew && !password) { toast.error("Password is required for new members"); return; }

    setSaving(true);
    try {
      if (isNew) {
        const payload: CreateUserPayload = {
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          department: department || undefined,
          skills: skillsArray,
        };
        const created = await userService.create(payload);
        setCredentials({ email: created.email, password });
        toast.success("Member created");
        onSaved(created);
      } else {
        const payload: UpdateUserPayload = {
          name: name.trim(),
          email: email.trim(),
          role,
          department: department || null,
          skills: skillsArray,
          isActive,
        };
        const updated = await userService.update(user!.id, payload);
        toast.success("Member updated");
        onSaved(updated);
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg ?? "Failed to save member");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !confirm(`Remove ${user.name}? This will delete the account permanently.`)) return;
    setDeleting(true);
    try {
      await userService.remove(user.id);
      toast.success("Member removed");
      onDeleted?.(user.id);
      onClose();
    } catch {
      toast.error("Failed to remove member");
    } finally {
      setDeleting(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPw || newPw.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setChangingPw(true);
    try {
      await userService.changePassword(user!.id, newPw);
      toast.success("Password updated");
      setShowPwSection(false);
      setNewPw("");
    } catch {
      toast.error("Failed to update password");
    } finally {
      setChangingPw(false);
    }
  };

  const copyToClipboard = (text: string, type: "email" | "password") => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30" onClick={onClose} />
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            {isNew ? "New Member" : "Edit Member"}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X size={16} />
          </button>
        </div>

        {/* Credentials panel (shown after creating) */}
        {credentials && (
          <div className="m-5 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
            <p className="text-sm font-semibold text-green-800 dark:text-green-300 mb-3">
              Account created! Share these credentials:
            </p>
            <div className="space-y-2">
              {[
                { label: "Email", value: credentials.email, type: "email" as const },
                { label: "Password", value: credentials.password, type: "password" as const },
              ].map(({ label, value, type }) => (
                <div key={type} className="flex items-center gap-2 bg-white dark:bg-slate-800 rounded-lg px-3 py-2 border border-green-200 dark:border-green-700">
                  <span className="text-xs text-slate-500 w-16 shrink-0">{label}</span>
                  <span className="text-sm font-mono flex-1 text-slate-800 dark:text-slate-200 truncate">{value}</span>
                  <button
                    onClick={() => copyToClipboard(value, type)}
                    className="p-1 rounded text-slate-400 hover:text-green-600 transition-colors"
                  >
                    {copied === type ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 p-5 space-y-5">
          {/* Name + Email */}
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Smith" disabled={saving} />
            </div>
            <div className="space-y-1.5">
              <Label>Email *</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@company.com" disabled={saving} />
            </div>
          </div>

          {/* Password (new only) */}
          {isNew && (
            <div className="space-y-1.5">
              <Label>Password *</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  disabled={saving}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          )}

          {/* System Role + Active */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>System Role</Label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as "ADMIN" | "USER")}
                disabled={saving}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="USER">User</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            {!isNew && (
              <div className="space-y-1.5">
                <Label>Status</Label>
                <select
                  value={isActive ? "active" : "inactive"}
                  onChange={(e) => setIsActive(e.target.value === "active")}
                  disabled={saving}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            )}
          </div>

          {/* Department */}
          <div className="space-y-1.5">
            <Label>Department</Label>
            <Input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Engineering, Design, QA…"
              disabled={saving}
            />
          </div>

          {/* Skills */}
          <div className="space-y-1.5">
            <Label>Skills</Label>
            <Input
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="React, TypeScript, Node.js (comma-separated)"
              disabled={saving}
            />
            {skillsArray.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skillsArray.map((s) => (
                  <Badge key={s} variant="info" className="text-xs">{s}</Badge>
                ))}
              </div>
            )}
          </div>

          {/* Change password section (edit mode) */}
          {!isNew && (
            <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
              {showPwSection ? (
                <div className="space-y-3">
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    placeholder="Min. 8 characters"
                    disabled={changingPw}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleChangePassword} disabled={changingPw || !newPw}>
                      <KeyRound size={13} className="mr-1" />
                      {changingPw ? "Updating…" : "Update Password"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => { setShowPwSection(false); setNewPw(""); }}>
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowPwSection(true)}
                  className="text-sm text-primary hover:underline flex items-center gap-1"
                >
                  <KeyRound size={13} />
                  Change password
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 sticky bottom-0 bg-white dark:bg-slate-900">
          <Button onClick={handleSave} disabled={saving} className="flex-1">
            <Save size={14} className="mr-1.5" />
            {saving ? "Saving…" : isNew ? "Create Member" : "Save Changes"}
          </Button>
          {!isNew && (
            <Button variant="destructive" size="sm" disabled={deleting} onClick={handleDelete}>
              {deleting ? "Removing…" : "Remove"}
            </Button>
          )}
          <Button variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}
