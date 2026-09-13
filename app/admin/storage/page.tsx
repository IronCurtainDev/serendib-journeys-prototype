"use client";

import {
  ExternalLink,
  FolderUp,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";

export default function AdminStoragePage() {
  const [files, setFiles] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [backend, setBackend] = useState("Cloudflare R2");
  const [loading, setLoading] = useState(true);

  async function loadFiles() {
    setLoading(true);
    try {
      const res = await fetch("/api/upload");
      const data = await res.json();
      if (Array.isArray(data.files)) {
        setFiles(data.files);
      }
      if (data.storage?.backend) {
        setBackend(data.storage.backend);
      }
    } catch (e) {
      console.warn("Failed to list files:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFiles();
  }, []);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus("Uploading to Cloudflare R2 / S3...");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.file) {
        setUploadStatus(`Successfully stored: ${data.file.filename} (${(data.file.size / 1024).toFixed(1)} KB)`);
        loadFiles();
      } else {
        setUploadStatus(`Error: ${data.error || "Upload failed"}`);
      }
    } catch (err) {
      setUploadStatus(`Error: ${err instanceof Error ? err.message : "Upload error"}`);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDelete(key: string) {
    try {
      const res = await fetch(`/api/files/${encodeURIComponent(key)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        loadFiles();
      }
    } catch (e) {
      console.error("Delete failed:", e);
    }
  }

  return (
    <div className="admin-card">
      <div className="results-head">
        <div>
          <h2>Cloudflare R2 & S3 Object Storage (Route: /admin/storage)</h2>
          <span>
            Active Backend: <b>{backend}</b> · {files.length} objects stored in <code>serendib-bucket</code>
          </span>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button className="button button-outline" onClick={loadFiles}>
            <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
          </button>
          <label className="button button-dark" style={{ cursor: isUploading ? "wait" : "pointer" }}>
            <FolderUp size={16} /> {isUploading ? "Uploading..." : "Upload Media to Bucket"}
            <input
              type="file"
              onChange={handleFileUpload}
              disabled={isUploading}
              style={{ display: "none" }}
            />
          </label>
        </div>
      </div>

      {uploadStatus && (
        <div
          style={{
            margin: "1rem 0",
            padding: "0.75rem 1rem",
            borderRadius: "8px",
            background: uploadStatus.startsWith("Error") ? "rgba(239, 68, 68, 0.1)" : "rgba(16, 185, 129, 0.1)",
            color: uploadStatus.startsWith("Error") ? "#dc2626" : "#059669",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          {uploadStatus}
        </div>
      )}

      <div className="booking-table-wrap" style={{ marginTop: "1rem" }}>
        <table className="booking-table">
          <thead>
            <tr>
              <th>Filename</th>
              <th>Storage Key</th>
              <th>Size</th>
              <th>Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
                  {loading
                    ? "Listing files in storage..."
                    : "No files uploaded yet. Click Upload Media to Bucket above to store files in Cloudflare R2."}
                </td>
              </tr>
            ) : (
              files.map((f) => (
                <tr key={f.key}>
                  <td>
                    <b>{f.filename}</b>
                  </td>
                  <td>
                    <code style={{ fontSize: "12px", background: "rgba(0,0,0,0.05)", padding: "2px 4px", borderRadius: "4px" }}>
                      {f.key}
                    </code>
                  </td>
                  <td>{(f.size / 1024).toFixed(1)} KB</td>
                  <td>{f.contentType}</td>
                  <td>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <a
                        href={f.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="button button-outline"
                        style={{ padding: "4px 8px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                      >
                        <ExternalLink size={13} /> View
                      </a>
                      <button
                        onClick={() => handleDelete(f.key)}
                        className="button button-outline"
                        style={{ padding: "4px 8px", fontSize: "12px", color: "#dc2626", borderColor: "rgba(220, 38, 38, 0.2)" }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
