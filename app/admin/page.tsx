"use client";

import Link from "@/components/ui/link";
import {
  BookOpen,
  CalendarDays,
  Compass,
  FolderUp,
  Map,
  MessageSquareQuote,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ListPagination } from "@/components/list-pagination";
import { PAGE_SIZES, paginate } from "@/lib/paginate";

type BookingItem = {
  id: number | string;
  reference: string;
  guest: string;
  tour: string;
  date: string;
  value: string;
  status: string;
};

function statusClass(status: string) {
  if (status === "Confirmed" || status === "Published" || status === "Active") return "confirmed";
  if (status.toLowerCase().includes("pending") || status === "Draft" || status === "Reviewing") return "pending";
  if (status.toLowerCase().includes("deleted") || status.toLowerCase().includes("archived")) return "archived";
  return "";
}

export default function AdminOverviewPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [toursCount, setToursCount] = useState<number>(0);
  const [destinationsCount, setDestinationsCount] = useState<number>(0);
  const [guidesCount, setGuidesCount] = useState<number>(0);
  const [testimonialsCount, setTestimonialsCount] = useState<number>(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      // 1. Bookings
      const bookingRes = await fetch("/api/bookings");
      const bookingData = await bookingRes.json();
      if (Array.isArray(bookingData.bookings)) {
        setBookings(
          bookingData.bookings.map((b: any) => ({
            id: b.id ?? b.reference,
            reference: b.reference ?? b.id,
            guest: b.firstName ? `${b.firstName} ${b.lastName}` : (b.guest ?? "Guest"),
            tour: b.tourTitle ?? b.tour ?? "Custom Journey",
            date: b.startDate ?? b.date ?? "Oct 2026",
            value: b.totalPrice ? `$${b.totalPrice.toLocaleString()}` : (b.value ?? "$1,000"),
            status: b.status ?? "New request",
          }))
        );
      }

      // 2. Tours
      const toursRes = await fetch("/api/tours");
      const toursData = await toursRes.json();
      if (Array.isArray(toursData.tours)) {
        setToursCount(toursData.tours.length);
      }

      // 3. Destinations
      const destRes = await fetch("/api/destinations");
      const destData = await destRes.json();
      if (Array.isArray(destData.destinations)) {
        setDestinationsCount(destData.destinations.length);
      }

      // 4. Guides
      const guidesRes = await fetch("/api/guides");
      const guidesData = await guidesRes.json();
      if (Array.isArray(guidesData.guides)) {
        setGuidesCount(guidesData.guides.length);
      }

      // 5. Testimonials
      const testRes = await fetch("/api/testimonials?includeDeleted=true");
      const testData = await testRes.json();
      if (Array.isArray(testData.testimonials)) {
        setTestimonialsCount(testData.testimonials.length);
      }
    } catch (e) {
      console.warn("Failed to load overview data:", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const pageItems = paginate(bookings, page, PAGE_SIZES.adminOverview);

  return (
    <>
      <div className="stat-grid">
        <Link href="/admin/bookings" className="stat-card" style={{ textDecoration: "none" }}>
          <span>Active Bookings (D1)</span>
          <b>{bookings.length}</b>
          <small>Stored in Cloudflare D1 →</small>
        </Link>
        <Link href="/admin/tours" className="stat-card" style={{ textDecoration: "none" }}>
          <span>Live Tours (D1)</span>
          <b>{toursCount}</b>
          <small>Manage & Soft Delete →</small>
        </Link>
        <Link href="/admin/destinations" className="stat-card" style={{ textDecoration: "none" }}>
          <span>Destinations</span>
          <b>{destinationsCount}</b>
          <small>Interactive regions →</small>
        </Link>
        <Link href="/admin/guides" className="stat-card" style={{ textDecoration: "none" }}>
          <span>Local Guides</span>
          <b>{guidesCount}</b>
          <small>Chauffeur & Specialists →</small>
        </Link>
        <Link href="/admin/testimonials" className="stat-card" style={{ textDecoration: "none" }}>
          <span>Testimonials</span>
          <b>{testimonialsCount}</b>
          <small>Reviews & Stories →</small>
        </Link>
      </div>

      <div className="admin-grid">
        <div className="admin-card">
          <div className="results-head">
            <h2>Recent Enquiries (Cloudflare D1)</h2>
            <Link href="/admin/bookings" className="filter-pill" style={{ textDecoration: "none" }}>
              Manage all ({bookings.length})
            </Link>
          </div>
          <div className="booking-table-wrap">
            <table className="booking-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Traveller</th>
                  <th>Journey</th>
                  <th>Start</th>
                  <th>Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pageItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: "2rem", color: "#666" }}>
                      {loading ? "Loading live database records..." : "No bookings recorded yet."}
                    </td>
                  </tr>
                ) : (
                  pageItems.map((b) => (
                    <tr key={b.reference}>
                      <td>
                        <b>{b.reference}</b>
                      </td>
                      <td>{b.guest}</td>
                      <td>{b.tour}</td>
                      <td>{b.date}</td>
                      <td>{b.value}</td>
                      <td>
                        <span className={`status ${statusClass(b.status)}`}>{b.status}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <ListPagination
            page={page}
            totalItems={bookings.length}
            pageSize={PAGE_SIZES.adminOverview}
            onPageChange={setPage}
            label="bookings"
          />
        </div>

        <div className="admin-card">
          <div className="results-head">
            <h2>Direct Section Routes</h2>
            <span>Database CRUD</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem" }}>
            <Link
              href="/admin/tours"
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%", textDecoration: "none" }}
            >
              <Map size={16} /> <b>Create or Edit Tours (/admin/tours)</b>
            </Link>
            <Link
              href="/admin/destinations"
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%", textDecoration: "none" }}
            >
              <Compass size={16} /> <b>Manage Destinations (/admin/destinations)</b>
            </Link>
            <Link
              href="/admin/guides"
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%", textDecoration: "none" }}
            >
              <Users size={16} /> <b>Manage Tour Guides (/admin/guides)</b>
            </Link>
            <Link
              href="/admin/testimonials"
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%", textDecoration: "none" }}
            >
              <MessageSquareQuote size={16} /> <b>Manage Testimonials (/admin/testimonials)</b>
            </Link>
            <Link
              href="/admin/bookings"
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%", textDecoration: "none" }}
            >
              <CalendarDays size={16} /> <b>Client Enquiries (/admin/bookings)</b>
            </Link>
            <Link
              href="/admin/storage"
              className="button button-outline"
              style={{ justifyContent: "flex-start", gap: "10px", width: "100%", textDecoration: "none" }}
            >
              <FolderUp size={16} /> <b>Object Storage S3/R2 (/admin/storage)</b>
            </Link>
          </div>

          <div className="empty-state" style={{ marginTop: "1.5rem", padding: "1.25rem" }}>
            <BookOpen />
            <p>Every section now has its own URL route for direct access, sharing, and bookmarking.</p>
          </div>
        </div>
      </div>
    </>
  );
}
