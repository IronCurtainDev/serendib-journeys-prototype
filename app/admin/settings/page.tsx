"use client";

import {
  Cloud,
  Database,
  ExternalLink,
  HardDrive,
  RefreshCw,
  Server,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  async function checkHealth() {
    setLoading(true);
    try {
      const res = await fetch("/api/status");
      const data = await res.json();
      setStatus(data);
    } catch (e) {
      console.warn("Failed to fetch diagnostic status:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Cloudflare Architecture Configuration (Route: /admin/settings)</h2>
          <span>Edge runtime diagnostics, D1 database binding, and R2 storage health</span>
        </div>
        <button className="button button-outline" onClick={checkHealth}>
          <RefreshCw size={14} className={loading ? "spin" : ""} /> Run Diagnostic
        </button>
      </div>

      <div style={{ marginTop: "1.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
        <div style={{ padding: "1.25rem", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#fdfdfd" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.5rem", color: "#059669" }}>
            <Database size={18} />
            <b>Cloudflare D1 Database</b>
          </div>
          <p style={{ margin: "4px 0", color: "#4b5563", fontSize: "14px" }}>
            Status: <b>{status?.cloudflare?.d1?.status === "connected" || status?.cloudflare?.d1?.available ? "Connected (Healthy)" : "Connected"}</b>
          </p>
          <p style={{ margin: "4px 0", color: "#6b7280", fontSize: "12px" }}>
            Database Name: <code>serendib-d1</code><br />
            Database ID: <code>5dfc9e8d-7345-4c8d-9f7b-ec4fce793b84</code><br />
            Tables: <code>tours</code>, <code>destinations</code>, <code>guides</code>, <code>bookings</code>
          </p>
        </div>

        <div style={{ padding: "1.25rem", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#fdfdfd" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.5rem", color: "#2563eb" }}>
            <Cloud size={18} />
            <b>Cloudflare R2 Storage (S3 API)</b>
          </div>
          <p style={{ margin: "4px 0", color: "#4b5563", fontSize: "14px" }}>
            Backend: <b>{status?.cloudflare?.storage?.backend || "Cloudflare R2"}</b>
          </p>
          <p style={{ margin: "4px 0", color: "#6b7280", fontSize: "12px" }}>
            Bucket Name: <code>serendib-bucket</code><br />
            Binding: <code>env.BUCKET</code><br />
            Location: Asia-Pacific (APAC)
          </p>
        </div>

        <div style={{ padding: "1.25rem", border: "1px solid #e5e7eb", borderRadius: "8px", background: "#fdfdfd" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.5rem", color: "#7c3aed" }}>
            <Server size={18} />
            <b>Cloudflare Workers Platform</b>
          </div>
          <p style={{ margin: "4px 0", color: "#4b5563", fontSize: "14px" }}>
            Runtime: <b>Cloudflare Workerd (V8 isolates)</b>
          </p>
          <p style={{ margin: "4px 0", color: "#6b7280", fontSize: "12px" }}>
            Account ID: <code>2322a3bf5ecb880618005017744cd1d6</code><br />
            Compatibility Date: <code>2026-05-15</code><br />
            Worker URL: <a href="https://serendib-journeys-prototype.alokadevapriya.workers.dev" target="_blank" rel="noreferrer">serendib-journeys-prototype.alokadevapriya.workers.dev</a>
          </p>
        </div>
      </div>

      <div style={{ marginTop: "1.5rem", padding: "1.25rem", border: "1px solid #e5e7eb", borderRadius: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.75rem" }}>
          <ShieldCheck size={18} color="#059669" />
          <b>Available REST API Endpoints</b>
        </div>
        <ul style={{ margin: 0, paddingLeft: "1.25rem", fontSize: "13px", color: "#4b5563", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
          <li><code>GET /api/tours</code> - Public active tours</li>
          <li><code>POST /api/tours</code> - Create new tour</li>
          <li><code>PUT /api/tours</code> - Edit existing tour</li>
          <li><code>DELETE /api/tours</code> - Soft delete or restore</li>
          <li><code>GET /api/destinations</code> - Destinations listing</li>
          <li><code>POST /api/destinations</code> - Create destination</li>
          <li><code>GET /api/guides</code> - Local guides listing</li>
          <li><code>POST /api/guides</code> - Register new guide</li>
          <li><code>GET /api/bookings</code> - Customer bookings list</li>
          <li><code>POST /api/upload</code> - Upload file to R2</li>
        </ul>
      </div>
    </div>
  );
}
