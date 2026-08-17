import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { FileLock2, Upload, Lock, Unlock, Download, X, Eye, EyeOff, FileIcon } from "lucide-react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ToolHeader from "../components/ToolHeader";
import { Spinner } from "../components/Skeletons";

function formatBytes(bytes) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

export default function FileEncryptor() {
  const [file, setFile] = useState(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [action, setAction] = useState("encrypt");
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (f.size > 45 * 1024 * 1024) {
      toast.error("File exceeds the 45 MB limit.");
      return;
    }
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmit = async () => {
    if (!file) return toast.error("Please select a file first.");
    if (password.length < 6) return toast.error("Password must be at least 6 characters.");

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("password", password);
      formData.append("action", action);

      const response = await api.post("/encrypt/file", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        responseType: "blob",
      });

      const disposition = response.headers["content-disposition"] || "";
      const match = disposition.match(/filename="?([^"]+)"?/);
      const outputName = match ? match[1] : (action === "encrypt" ? `${file.name}.cshld` : `decrypted_${file.name}`);

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement("a");
      a.href = url;
      a.download = outputName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`File ${action === "encrypt" ? "encrypted" : "decrypted"} successfully!`);
      setFile(null);
      setPassword("");
    } catch (err) {
      if (err.response?.data instanceof Blob) {
        const text = await err.response.data.text();
        try {
          const parsed = JSON.parse(text);
          toast.error(parsed.error || "Operation failed.");
        } catch {
          toast.error("Operation failed. Please try again.");
        }
      } else {
        toast.error(err.response?.data?.error || "Operation failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <ToolHeader icon={FileLock2} title="AES File Encryptor" description="Encrypt or decrypt any file locally with AES-256-CBC and a password you control." />

      <div className="glass-card p-6 sm:p-8">
        <div className="flex gap-2 mb-6 bg-primary/5 p-1.5 rounded-xl w-fit">
          <button
            onClick={() => setAction("encrypt")}
            className={`px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all ${action === "encrypt" ? "bg-primary text-white shadow-md" : "text-ink/60 dark:text-cream/60"}`}
          >
            <Lock className="w-4 h-4" /> Encrypt
          </button>
          <button
            onClick={() => setAction("decrypt")}
            className={`px-5 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all ${action === "decrypt" ? "bg-primary text-white shadow-md" : "text-ink/60 dark:text-cream/60"}`}
          >
            <Unlock className="w-4 h-4" /> Decrypt
          </button>
        </div>

        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
            dragActive ? "border-primary bg-primary/10" : "border-primary/30 hover:border-primary/60"
          }`}
        >
          <input ref={inputRef} type="file" className="hidden" onChange={(e) => handleFile(e.target.files?.[0])} />
          {file ? (
            <div className="flex items-center justify-center gap-3">
              <FileIcon className="w-8 h-8 text-primary" />
              <div className="text-left">
                <p className="text-sm font-semibold text-ink dark:text-cream">{file.name}</p>
                <p className="text-xs text-ink/50 dark:text-cream/50">{formatBytes(file.size)}</p>
              </div>
              <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="text-accent hover:text-accent-dark">
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <>
              <Upload className="w-10 h-10 text-primary mx-auto mb-3" />
              <p className="text-sm font-medium text-ink dark:text-cream">Click to upload or drag & drop</p>
              <p className="text-xs text-ink/40 dark:text-cream/40 mt-1">Any file type, up to 45 MB</p>
            </>
          )}
        </div>

        <div className="mt-6">
          <label className="text-sm font-medium text-ink/80 dark:text-cream/80 mb-2 block">
            {action === "encrypt" ? "Set an encryption password" : "Enter the decryption password"}
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="input-field pr-12"
            />
            <button onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/40 dark:text-cream/40">
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {action === "decrypt" && (
            <p className="text-xs text-accent-dark dark:text-accent-light mt-2">
              This must exactly match the password used to encrypt the file, or decryption will fail.
            </p>
          )}
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleSubmit}
          disabled={loading || !file}
          className="btn-primary w-full mt-6"
        >
          {loading ? <Spinner size={18} /> : (action === "encrypt" ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />)}
          {loading ? "Processing..." : (action === "encrypt" ? "Encrypt & Download" : "Decrypt & Download")}
        </motion.button>

        <div className="mt-6 bg-primary/5 rounded-xl p-4 flex gap-3">
          <Download className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <p className="text-xs text-ink/60 dark:text-cream/60 leading-relaxed">
            Your file is encrypted with AES-256 in CBC mode using a key derived from your password via PBKDF2
            (200,000 iterations). The download starts automatically once processing completes — nothing is stored on our servers.
          </p>
        </div>
      </div>
    </div>
  );
}
