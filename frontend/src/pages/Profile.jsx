import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { User, Lock, Bell, Shield, LogOut, Save, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import ToolHeader from "../components/ToolHeader";

const TABS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "security", label: "Security", icon: Lock },
  { key: "notifications", label: "Notifications", icon: Bell },
];

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 ${checked ? "bg-primary" : "bg-primary/20"}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
    </button>
  );
}

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("profile");
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({ fullName: user?.fullName || "", role: user?.role || "" });
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [showPw, setShowPw] = useState({ current: false, next: false });
  const [settings, setSettings] = useState({
    emailAlerts: user?.emailAlerts ?? true,
    pushAlerts: user?.pushAlerts ?? true,
    weeklyDigest: user?.weeklyDigest ?? true,
    twoFactorEnabled: user?.twoFactorEnabled ?? false,
  });

  const initials = user?.fullName ? user.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase() : "CS";

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await api.put("/auth/profile", profileForm);
      updateUser(data.user);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    setSaving(true);
    try {
      await api.put("/auth/change-password", passwordForm);
      toast.success("Password changed successfully.");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not change password.");
    } finally {
      setSaving(false);
    }
  };

  const saveSettings = async (updated) => {
    setSettings(updated);
    try {
      const { data } = await api.put("/auth/profile", updated);
      updateUser(data.user);
    } catch {
      toast.error("Could not save settings.");
    }
  };

  return (
    <div className="max-w-4xl">
      <ToolHeader icon={User} title="Profile & Settings" description="Manage your account, security, and notification preferences." />

      <div className="flex gap-2 mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${
              tab === t.key ? "bg-primary text-white shadow-md" : "bg-white/50 dark:bg-white/5 text-ink/60 dark:text-cream/60 hover:bg-primary/10"
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "profile" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold shadow-md">
              {initials}
            </div>
            <div>
              <p className="font-heading font-semibold text-lg text-ink dark:text-cream">{user?.fullName}</p>
              <p className="text-sm text-ink/50 dark:text-cream/50">{user?.email}</p>
              <p className="text-xs text-primary font-medium mt-1">Member since {new Date(user?.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Full name</label>
              <input value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Role / Title</label>
              <input value={profileForm.role} onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })} placeholder="Security Analyst" className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Email address</label>
              <input value={user?.email} disabled className="input-field opacity-60 cursor-not-allowed" />
            </div>
          </div>

          <button onClick={saveProfile} disabled={saving} className="btn-primary mt-6">
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </motion.div>
      )}

      {tab === "security" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="glass-card p-6 sm:p-8">
            <h3 className="font-heading font-semibold text-lg text-ink dark:text-cream mb-5">Change Password</h3>
            <form onSubmit={savePassword} className="space-y-4 max-w-md">
              <div>
                <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Current password</label>
                <div className="relative">
                  <input
                    type={showPw.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                    className="input-field pr-10"
                  />
                  <button type="button" onClick={() => setShowPw({ ...showPw, current: !showPw.current })} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/40 dark:text-cream/40">
                    {showPw.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">New password</label>
                <div className="relative">
                  <input
                    type={showPw.next ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="input-field pr-10"
                  />
                  <button type="button" onClick={() => setShowPw({ ...showPw, next: !showPw.next })} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink/40 dark:text-cream/40">
                    {showPw.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-1.5 block">Confirm new password</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          </div>

          <div className="glass-card p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-ink dark:text-cream">Two-Factor Authentication</p>
                  <p className="text-xs text-ink/50 dark:text-cream/50">Add an extra layer of security to your account.</p>
                </div>
              </div>
              <Toggle checked={settings.twoFactorEnabled} onChange={(v) => saveSettings({ ...settings, twoFactorEnabled: v })} />
            </div>
          </div>

          <div className="glass-card p-6 sm:p-8">
            <h3 className="font-heading font-semibold text-lg text-ink dark:text-cream mb-1">Session</h3>
            <p className="text-sm text-ink/50 dark:text-cream/50 mb-4">Log out of CyberShield AI on this device.</p>
            <button onClick={() => { logout(); navigate("/login"); }} className="btn-accent">
              <LogOut className="w-4 h-4" /> Log Out
            </button>
          </div>
        </motion.div>
      )}

      {tab === "notifications" && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 sm:p-8 space-y-5">
          {[
            { key: "emailAlerts", label: "Email Alerts", desc: "Receive an email when a scan finds critical or high-severity issues." },
            { key: "pushAlerts", label: "Push Notifications", desc: "Get real-time alerts in-app as scans complete." },
            { key: "weeklyDigest", label: "Weekly Digest", desc: "A weekly summary of your security posture and scan activity." },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium text-ink dark:text-cream">{item.label}</p>
                <p className="text-xs text-ink/50 dark:text-cream/50">{item.desc}</p>
              </div>
              <Toggle checked={settings[item.key]} onChange={(v) => saveSettings({ ...settings, [item.key]: v })} />
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
