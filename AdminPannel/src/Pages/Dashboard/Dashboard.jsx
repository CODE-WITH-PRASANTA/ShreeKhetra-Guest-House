import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BedDouble,
  Users,
  IndianRupee,
  Mail,
  Star,
} from "lucide-react";
import DashboardOne from "../../Components/DashboardOne/DashboardOne";
import DashboardTwo from "../../Components/DashboardTwo/DashboardTwo";
import DashboardThree from "../../Components/DashboardThree/DashboardThree";
import { API_BASE } from "../../config/api";
import { getStoredAdmin } from "../../utils/auth";

const buildSparkline = (values = []) => {
  const pts = values.length ? values : [0, 0, 0, 0, 0, 0, 0];
  const max = Math.max(1, ...pts);
  return pts
    .map((val, idx) => {
      const x = 10 + (idx / Math.max(pts.length - 1, 1)) * 90;
      const y = 48 - (val / max) * 40;
      return `${Math.round(x)},${Math.round(y)}`;
    })
    .join(" ");
};

const toDateKey = (input) => {
  if (!input) return "";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return String(input).slice(0, 10);
  return d.toLocaleDateString("en-CA");
};

const normalizeStatusLabel = (status = "") => {
  const s = String(status).toLowerCase().trim();
  if (s === "checked-in" || s === "check-in") return "Check-In";
  if (s === "checked-out" || s === "check-out" || s === "completed") return "Completed";
  if (s === "confirmed") return "Confirmed";
  if (s === "cancelled" || s === "canceled") return "Cancelled";
  return "Pending";
};

const Dashboard = () => {
  const navigate = useNavigate();
  const admin = getStoredAdmin();

  const [selectedDate, setSelectedDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const [range, setRange] = useState("7d");

  const [rawData, setRawData] = useState({
    bookings: [],
    dailyBookings: [],
    enquiries: [],
    reviews: [],
    rooms: [],
    blogs: [],
    coupons: [],
  });
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);

      const endpoints = [
        "bookings",
        "daily-bookings",
        "enquiries",
        "reviews",
        "rooms",
        "blogs",
        "coupons",
      ];

      const responses = await Promise.allSettled(
        endpoints.map((ep) =>
          fetch(`${API_BASE}/api/${ep}`, {
            headers: { Accept: "application/json" },
            cache: "no-store",
          }).then(async (res) => {
            if (!res.ok) throw new Error(`${ep}: ${res.status}`);
            return res.json();
          })
        )
      );

      const getList = (idx, key) => {
        const res = responses[idx];
        if (res.status !== "fulfilled") return [];
        const val = res.value;
        return Array.isArray(val?.[key]) ? val[key] : Array.isArray(val) ? val : [];
      };

      const anySuccess = responses.some((r) => r.status === "fulfilled");

      setRawData({
        bookings: getList(0, "bookings"),
        dailyBookings: getList(1, "bookings"),
        enquiries: getList(2, "enquiries"),
        reviews: getList(3, "reviews"),
        rooms: getList(4, "rooms"),
        blogs: getList(5, "blogs"),
        coupons: getList(6, "coupons"),
      });

      setConnected(anySuccess);
      setError(anySuccess ? "" : "Unable to connect to backend API.");
    } catch (err) {
      setConnected(false);
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(true);

    const interval = setInterval(() => fetchDashboard(false), 10000);
    const handleFocus = () => fetchDashboard(false);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchDashboard(false);
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [fetchDashboard]);

  const allBookings = useMemo(() => {
    const merged = [
      ...rawData.bookings.map((b) => ({
        ...b,
        _sourceType: "hotel",
        _displayId: b.code || String(b._id || "").slice(-6).toUpperCase(),
      })),
      ...rawData.dailyBookings.map((b) => ({
        ...b,
        _sourceType: "daily",
        _displayId: b.code || String(b._id || "").slice(-6).toUpperCase(),
      })),
    ];

    return merged.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [rawData.bookings, rawData.dailyBookings]);

  const stats = useMemo(() => {
    const activeBookings = allBookings.filter(
      (b) => String(b.status || "").toLowerCase() !== "cancelled"
    );
    const totalBookingsCount = activeBookings.length;
    const totalGuestsCount = activeBookings.reduce(
      (sum, b) => sum + (Number(b.guests) || 1),
      0
    );
    const totalRevenue = activeBookings.reduce(
      (sum, b) => sum + (Number(b.paid) > 0 ? Number(b.paid) : Number(b.amount) || 0),
      0
    );
    const totalEnquiriesCount = rawData.enquiries.length;

    const reviewsCount = rawData.reviews.length;
    const avgRating =
      reviewsCount > 0
        ? rawData.reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          reviewsCount
        : 0;

    // 7-day trend buckets ending at selectedDate
    const baseDate = selectedDate ? new Date(`${selectedDate}T00:00:00`) : new Date();
    const dayKeys = Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - (6 - idx));
      return d.toLocaleDateString("en-CA");
    });

    const bookingSeries = dayKeys.map(
      (dk) =>
        activeBookings.filter(
          (b) => toDateKey(b.createdAt) === dk || toDateKey(b.checkIn) === dk
        ).length
    );
    const guestSeries = dayKeys.map((dk) =>
      activeBookings
        .filter((b) => toDateKey(b.createdAt) === dk || toDateKey(b.checkIn) === dk)
        .reduce((s, b) => s + (Number(b.guests) || 1), 0)
    );
    const revenueSeries = dayKeys.map((dk) =>
      activeBookings
        .filter((b) => toDateKey(b.createdAt) === dk || toDateKey(b.checkIn) === dk)
        .reduce((s, b) => s + (Number(b.amount) || 0), 0)
    );
    const enquirySeries = dayKeys.map(
      (dk) => rawData.enquiries.filter((e) => toDateKey(e.createdAt) === dk).length
    );
    const ratingSeries = dayKeys.map((dk) => {
      const items = rawData.reviews.filter((r) => toDateKey(r.createdAt) === dk);
      if (!items.length) return avgRating || 0;
      return items.reduce((s, r) => s + (Number(r.rating) || 0), 0) / items.length;
    });

    return [
      {
        id: 1,
        title: "Total Bookings",
        value: totalBookingsCount,
        growth: `${rawData.rooms.length} Rooms`,
        icon: BedDouble,
        color: "blue",
        chart: buildSparkline(bookingSeries),
        description: "Online & walk-in bookings",
        route: "/admin/booking-management",
      },
      {
        id: 2,
        title: "Total Guests",
        value: totalGuestsCount,
        growth: `${rawData.dailyBookings.length} Walk-in`,
        icon: Users,
        color: "green",
        chart: buildSparkline(guestSeries),
        description: "Guests across active stays",
        route: "/admin/daily-booking",
      },
      {
        id: 3,
        title: "Total Revenue",
        value: totalRevenue,
        prefix: "₹",
        growth: `${rawData.coupons.filter((c) => c.status === "Active").length} Coupons`,
        icon: IndianRupee,
        color: "orange",
        chart: buildSparkline(revenueSeries),
        description: "Total booking value",
        route: "/admin/wallet",
      },
      {
        id: 4,
        title: "New Enquiries",
        value: totalEnquiriesCount,
        growth: `${rawData.blogs.length} Blogs`,
        icon: Mail,
        color: "purple",
        chart: buildSparkline(enquirySeries),
        description: "Guest enquiries received",
        route: "/admin/enquiry",
      },
      {
        id: 5,
        title: "Guest Rating",
        value: Number(avgRating.toFixed(1)),
        growth: `${reviewsCount} Reviews`,
        icon: Star,
        color: "pink",
        chart: buildSparkline(ratingSeries),
        description: `${reviewsCount} Total Reviews`,
        decimals: 1,
        route: "/admin/reviews",
      },
    ];
  }, [allBookings, rawData, selectedDate]);

  const dashboardTwoData = useMemo(() => {
    const daysCount = range === "30d" ? 30 : 7;
    const baseDate = selectedDate ? new Date(`${selectedDate}T00:00:00`) : new Date();

    const overview = Array.from({ length: daysCount }, (_, idx) => {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - (daysCount - 1 - idx));
      const key = d.toLocaleDateString("en-CA");
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      const count = allBookings.filter(
        (b) =>
          String(b.status || "").toLowerCase() !== "cancelled" &&
          (toDateKey(b.createdAt) === key || toDateKey(b.checkIn) === key)
      ).length;

      return { label, value: count };
    });

    const bookingStatus = {
      confirmed: 0,
      pending: 0,
      checkIn: 0,
      checkOut: 0,
    };

    allBookings.forEach((b) => {
      const s = String(b.status || "").toLowerCase().trim();
      if (s === "confirmed") bookingStatus.confirmed += 1;
      else if (s === "pending") bookingStatus.pending += 1;
      else if (s === "checked-in" || s === "check-in") bookingStatus.checkIn += 1;
      else if (s === "checked-out" || s === "check-out" || s === "completed")
        bookingStatus.checkOut += 1;
    });

    return { overview, bookingStatus };
  }, [allBookings, range, selectedDate]);

  const recentBookings = useMemo(
    () =>
      allBookings.map((b) => ({
        id: b._displayId,
        guestName: b.name || b.guestName || "Guest",
        room: b.room || "Room",
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        status: normalizeStatusLabel(b.status),
        amount: b.amount || 0,
      })),
    [allBookings]
  );

  const recentEnquiries = useMemo(
    () =>
      [...rawData.enquiries]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .map((e) => ({
          id: e._id || e.id,
          guestName: e.name || e.guestName || "Guest",
          message: e.message || e.subject || "Enquiry",
          createdAt: e.createdAt,
        })),
    [rawData.enquiries]
  );

  return (
    <div>
      <DashboardOne
        stats={stats}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        adminName={admin?.username || "Admin"}
        onCardClick={(route) => route && navigate(route)}
      />

      <DashboardTwo
        liveData={dashboardTwoData}
        range={range}
        onRangeChange={setRange}
        isConnected={connected}
        onAddBooking={() => navigate("/admin/daily-booking")}
        onAddGuest={() => navigate("/admin/booking-management")}
        onUploadGallery={() => navigate("/admin/gallery")}
        onViewEnquiries={() => navigate("/admin/enquiry")}
      />

      <DashboardThree
        externalBookings={recentBookings}
        externalEnquiries={recentEnquiries}
        externalLoading={loading}
        externalError={error}
        externalConnected={connected}
        onViewAllBookings={() => navigate("/admin/booking-management")}
        onViewAllEnquiries={() => navigate("/admin/enquiry")}
      />
    </div>
  );
};

export default Dashboard;
