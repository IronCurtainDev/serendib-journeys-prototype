import React from "react";

export function TourCardSkeleton() {
  return (
    <article className="tour-card skeleton-card" aria-hidden="true">
      <div className="tour-image-wrap skeleton-shimmer" />
      <div className="tour-card-body">
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "38%", height: "13px", marginBottom: "0.65rem" }}
        />
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "85%", height: "22px", marginBottom: "0.65rem" }}
        />
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "100%", height: "14px", marginBottom: "0.4rem" }}
        />
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "65%", height: "14px", marginBottom: "1rem" }}
        />
        <div
          className="tour-meta"
          style={{
            gap: "0.75rem",
            padding: "0.85rem 0",
            borderTop: "1px solid #e4e8e5",
            borderBottom: "1px solid #e4e8e5",
          }}
        >
          <div className="skeleton-shimmer skeleton-line" style={{ width: "68px", height: "13px" }} />
          <div className="skeleton-shimmer skeleton-line" style={{ width: "48px", height: "13px" }} />
          <div className="skeleton-shimmer skeleton-line" style={{ width: "52px", height: "13px" }} />
        </div>
        <div
          className="tour-card-footer"
          style={{
            paddingTop: "0.9rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div className="skeleton-shimmer skeleton-line" style={{ width: "75px", height: "16px" }} />
          <div className="skeleton-shimmer skeleton-line" style={{ width: "95px", height: "20px" }} />
        </div>
      </div>
    </article>
  );
}

export function DestinationCardSkeleton() {
  return (
    <div
      className="destination-card skeleton-card"
      aria-hidden="true"
      style={{ background: "#182c27" }}
    >
      <div className="skeleton-shimmer-dark" style={{ position: "absolute", inset: 0 }} />
      <div style={{ position: "relative", zIndex: 2, width: "100%" }}>
        <div
          className="skeleton-shimmer-dark skeleton-line"
          style={{ width: "75px", height: "12px", marginBottom: "0.6rem" }}
        />
        <div
          className="skeleton-shimmer-dark skeleton-line"
          style={{ width: "55%", height: "28px", marginBottom: "0.6rem" }}
        />
        <div
          className="skeleton-shimmer-dark skeleton-line"
          style={{ width: "85%", height: "14px" }}
        />
      </div>
    </div>
  );
}

export function GuideCardSkeleton() {
  return (
    <article className="guide-card skeleton-card" aria-hidden="true">
      <div
        className="avatar skeleton-shimmer"
        style={{
          width: "56px",
          height: "56px",
          borderRadius: "50%",
          marginBottom: "1rem",
        }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "40%", height: "13px", marginBottom: "0.55rem" }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "70%", height: "22px", marginBottom: "0.45rem" }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "55%", height: "14px", marginBottom: "0.8rem" }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "100%", height: "13px", marginBottom: "0.35rem" }}
      />
      <div
        className="skeleton-shimmer skeleton-line"
        style={{ width: "80%", height: "13px", marginBottom: "1.2rem" }}
      />
      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "54px", height: "22px", borderRadius: "12px" }}
        />
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "62px", height: "22px", borderRadius: "12px" }}
        />
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "48px", height: "22px", borderRadius: "12px" }}
        />
      </div>
    </article>
  );
}

export function GuideMiniSkeleton() {
  return (
    <div className="guide-mini skeleton-card" aria-hidden="true">
      <div
        className="avatar large skeleton-shimmer"
        style={{
          width: "52px",
          height: "52px",
          borderRadius: "50%",
          flexShrink: 0,
        }}
      />
      <div style={{ flex: 1 }}>
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "60%", height: "16px", marginBottom: "0.4rem" }}
        />
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "75%", height: "13px", marginBottom: "0.4rem" }}
        />
        <div
          className="skeleton-shimmer skeleton-line"
          style={{ width: "45%", height: "12px" }}
        />
      </div>
    </div>
  );
}
