"use client";

import {
  CheckCircle2,
  Cloud,
  FolderUp,
  Image as ImageIcon,
  Library,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

interface R2ImageUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  aspectRatioHint?: string;
}

export function R2ImageUploader({
  label,
  value,
  onChange,
  aspectRatioHint = "Recommended: Landscape or Portrait high-res photo",
}: R2ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libraryFiles, setLibraryFiles] = useState<any[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [showCustomUrl, setShowCustomUrl] = useState(false);

  async function loadLibrary() {
    setLoadingLibrary(true);
    try {
      const res = await fetch("/api/upload");
      const data = await res.json();
      if (Array.isArray(data.files)) {
        // Filter image files
        const images = data.files.filter(
          (f: any) =>
            f.contentType?.startsWith("image/") ||
            /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(f.filename || f.key)
        );
        setLibraryFiles(images);
      }
    } catch (e) {
      console.warn("Failed to load bucket files:", e);
    } finally {
      setLoadingLibrary(false);
    }
  }

  async function handleFileUpload(file: File) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.file?.url) {
        onChange(data.file.url);
      } else {
        setUploadError(data.error || "Failed to upload to Cloudflare R2 bucket.");
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload error");
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      handleFileUpload(file);
    }
  }

  return (
    <div className="admin-form-group" style={{ marginBottom: "1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
        <label style={{ margin: 0 }}>{label}</label>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "3px",
              fontSize: "11px",
              color: "#059669",
              background: "rgba(16, 185, 129, 0.1)",
              padding: "2px 6px",
              borderRadius: "4px",
              fontWeight: 500,
            }}
          >
            <Cloud size={12} /> S3 Bucket: serendib-bucket
          </span>
        </div>
      </div>

      {/* Preview Area if Image is already selected */}
      {value ? (
        <div
          style={{
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "0.75rem",
            background: "#f8fafc",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            position: "relative",
          }}
        >
          <img
            src={value}
            alt="Selected preview"
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "6px",
              objectFit: "cover",
              border: "1px solid #cbd5e1",
              background: "#fff",
            }}
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://images.unsplash.com/photo-1546708973-b339540b5162?w=200&q=80";
            }}
          />

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "4px", color: "#059669", fontSize: "12px", fontWeight: 600 }}>
              <CheckCircle2 size={14} /> Ready & Stored
            </div>
            <p
              style={{
                margin: "3px 0 6px",
                fontSize: "12px",
                color: "#475569",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "320px",
              }}
              title={value}
            >
              {value.startsWith("/api/files") ? `Cloudflare R2: ${value.split("/").pop()}` : value}
            </p>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <label
                className="button button-outline"
                style={{
                  padding: "4px 10px",
                  fontSize: "12px",
                  cursor: uploading ? "wait" : "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <FolderUp size={13} /> {uploading ? "Uploading..." : "Upload New File"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading}
                  style={{ display: "none" }}
                />
              </label>

              <button
                type="button"
                className="button button-outline"
                style={{ padding: "4px 10px", fontSize: "12px", display: "inline-flex", alignItems: "center", gap: "4px" }}
                onClick={() => {
                  loadLibrary();
                  setShowLibrary(true);
                }}
              >
                <Library size={13} /> S3 Library
              </button>

              <button
                type="button"
                className="button button-outline"
                style={{ padding: "4px 8px", fontSize: "12px", color: "#dc2626", borderColor: "rgba(220, 38, 38, 0.2)" }}
                onClick={() => onChange("")}
                title="Remove image"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Upload Dropzone Area when no image */
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          style={{
            border: "2px dashed #cbd5e1",
            borderRadius: "8px",
            padding: "1.5rem 1rem",
            textAlign: "center",
            background: "#fcfdfd",
            transition: "all 0.15s ease",
            cursor: "pointer",
          }}
        >
          {uploading ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
              <Loader2 size={28} className="spin" color="#0d382b" />
              <b style={{ fontSize: "14px", color: "#0d382b" }}>Uploading directly to Cloudflare S3 bucket...</b>
              <small style={{ color: "#6b7280" }}>Saving to serendib-bucket at edge</small>
            </div>
          ) : (
            <div>
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "50%",
                  background: "rgba(13, 56, 43, 0.08)",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#0d382b",
                  marginBottom: "8px",
                }}
              >
                <UploadCloud size={22} />
              </div>

              <div style={{ marginBottom: "6px" }}>
                <b style={{ fontSize: "14px", color: "#1e293b" }}>Upload image from your computer</b>
                <p style={{ margin: "2px 0 10px", fontSize: "12px", color: "#64748b" }}>
                  File will be stored in Cloudflare R2 bucket (`serendib-bucket`)
                </p>
              </div>

              <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
                <label
                  className="button button-dark"
                  style={{
                    padding: "6px 14px",
                    fontSize: "13px",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <FolderUp size={14} /> Select Local File
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                  />
                </label>

                <button
                  type="button"
                  className="button button-outline"
                  style={{
                    padding: "6px 14px",
                    fontSize: "13px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                  onClick={() => {
                    loadLibrary();
                    setShowLibrary(true);
                  }}
                >
                  <Library size={14} /> Choose from S3 Bucket
                </button>
              </div>

              <small style={{ display: "block", marginTop: "10px", color: "#94a3b8", fontSize: "11px" }}>
                {aspectRatioHint} (JPG, PNG, WebP)
              </small>
            </div>
          )}
        </div>
      )}

      {/* Upload Error Banner */}
      {uploadError && (
        <div style={{ marginTop: "6px", fontSize: "12px", color: "#dc2626", fontWeight: 500 }}>
          {uploadError}
        </div>
      )}

      {/* Small Optional Manual Fallback Toggle */}
      <div style={{ marginTop: "6px", textAlign: "right" }}>
        <button
          type="button"
          onClick={() => setShowCustomUrl(!showCustomUrl)}
          style={{ background: "none", border: "none", color: "#64748b", fontSize: "11px", cursor: "pointer", textDecoration: "underline" }}
        >
          {showCustomUrl ? "Hide manual URL input" : "Or enter external URL manually"}
        </button>
      </div>

      {showCustomUrl && (
        <div style={{ marginTop: "6px" }}>
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            style={{ fontSize: "12px", padding: "6px 8px" }}
          />
        </div>
      )}

      {/* S3 Library Modal */}
      {showLibrary && (
        <div
          className="admin-modal-backdrop"
          style={{ zIndex: 10001 }}
          onClick={() => setShowLibrary(false)}
        >
          <div
            className="admin-modal-content"
            style={{ maxWidth: "600px", maxHeight: "80vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <div>
                <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Cloudflare R2 Bucket Library</h3>
                <small style={{ color: "#64748b" }}>Select an image previously uploaded to `serendib-bucket`</small>
              </div>
              <button
                type="button"
                onClick={() => setShowLibrary(false)}
                style={{ background: "none", border: "none", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            </div>

            {loadingLibrary ? (
              <div style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                <RefreshCw size={24} className="spin" style={{ margin: "0 auto 8px" }} />
                <p>Loading files from Cloudflare R2...</p>
              </div>
            ) : libraryFiles.length === 0 ? (
              <div style={{ textAlign: "center", padding: "2.5rem", color: "#64748b" }}>
                <ImageIcon size={32} style={{ margin: "0 auto 8px", opacity: 0.5 }} />
                <p>No images found in the bucket yet. Upload a local file from your computer!</p>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
                  gap: "10px",
                  maxHeight: "360px",
                  overflowY: "auto",
                  padding: "4px",
                }}
              >
                {libraryFiles.map((file) => (
                  <div
                    key={file.key}
                    onClick={() => {
                      onChange(file.url);
                      setShowLibrary(false);
                    }}
                    style={{
                      border: value === file.url ? "2px solid #059669" : "1px solid #e2e8f0",
                      borderRadius: "6px",
                      overflow: "hidden",
                      cursor: "pointer",
                      background: "#fff",
                      transition: "transform 0.1s, box-shadow 0.1s",
                      position: "relative",
                    }}
                  >
                    <img
                      src={file.url}
                      alt={file.filename}
                      style={{ width: "100%", height: "90px", objectFit: "cover" }}
                    />
                    <div style={{ padding: "4px 6px", fontSize: "11px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {file.filename}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "1rem" }}>
              <button
                type="button"
                className="button button-outline"
                onClick={() => setShowLibrary(false)}
              >
                Close Library
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
