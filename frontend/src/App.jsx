import React from "react";
import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import Landing from "./pages/Landing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";

import Dashboard from "./pages/Dashboard";
import PasswordChecker from "./pages/PasswordChecker";
import FileEncryptor from "./pages/FileEncryptor";
import SSLChecker from "./pages/SSLChecker";
import HeaderChecker from "./pages/HeaderChecker";
import PortScanner from "./pages/PortScanner";
import VulnerabilityScanner from "./pages/VulnerabilityScanner";
import PhishingDetector from "./pages/PhishingDetector";
import Reports from "./pages/Reports";
import Profile from "./pages/Profile";

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#1E2620",
            color: "#F1DEC4",
            borderRadius: "12px",
            fontSize: "14px",
            fontFamily: "Inter, sans-serif",
          },
          success: { iconTheme: { primary: "#73976A", secondary: "#F1DEC4" } },
          error: { iconTheme: { primary: "#BD4444", secondary: "#F1DEC4" } },
        }}
      />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/password-checker" element={<PasswordChecker />} />
          <Route path="/dashboard/file-encryptor" element={<FileEncryptor />} />
          <Route path="/dashboard/ssl-checker" element={<SSLChecker />} />
          <Route path="/dashboard/header-checker" element={<HeaderChecker />} />
          <Route path="/dashboard/port-scanner" element={<PortScanner />} />
          <Route path="/dashboard/vulnerability-scanner" element={<VulnerabilityScanner />} />
          <Route path="/dashboard/phishing-detector" element={<PhishingDetector />} />
          <Route path="/dashboard/reports" element={<Reports />} />
          <Route path="/dashboard/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
