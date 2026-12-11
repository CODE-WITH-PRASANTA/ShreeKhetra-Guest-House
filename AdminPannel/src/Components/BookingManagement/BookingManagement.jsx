import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  CalendarCheck,
  CalendarDays,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  X,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Ban,
  BadgeCheck,
  Clock,
  IndianRupee,
  RotateCcw,
  LogIn,
  LogOut,
  Moon,
  Users,
  Phone,
  Hash,
  ArrowRight,
  Hotel,
  Wallet,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./BookingManagement.css";

const toISO = (d) => {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};
const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISO(d);
};
const TODAY = toISO(new Date());

const nightsBetween = (a, b) =>
  Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);

const STATUS = {
  pending: "Pending",
  confirmed: "Confirmed",
  "checked-in": "Checked in",
  "checked-out": "Checked out",
  cancelled: "Cancelled",
};
const SORTS = [
  { value: "latest", label: "Latest check-in" },
  { value: "earliest", label: "Earliest check-in" },
  { value: "highest", label: "Highest amount" },
  { value: "lowest", label: "Lowest amount" },
];
const PAGE_SIZE = 8;

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const fmt = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
const payState = (b) => (b.paid >= b.amount ? "paid" : b.paid > 0 ? "partial" : "unpaid");
const PAY_LABEL = { paid: "Paid", partial: "Part paid", unpaid: "Unpaid" };

/**
 * Custom dropdown (replaces the native <select>) – lives inside this file.
 * Props: value, onChange(newValue), options (["A"] or [{value,label}]),
 *        placeholder, icon, invalid, className, ariaLabel
 */
const Dropdown = ({
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  icon: Icon,
  invalid = false,
  className = "",
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);
  const panelRef = useRef(null);

  const items = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const selectedIndex = items.findIndex((o) => o.value === value);
  const selected = items[selectedIndex];
  const isOpen = open && !closing;

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 160);
  }, []);

  const openMenu = () => {
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };
  const choose = (item) => {
    onChange?.(item.value);
    close();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) close();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
    };
  }, [isOpen, close]);

  useEffect(() => {
    if (!isOpen || active < 0) return;
    panelRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, isOpen]);

  const onKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) openMenu();
        else setActive((a) => (a + 1) % items.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!isOpen) openMenu();
        else setActive((a) => (a - 1 + items.length) % items.length);
        break;
      case "Home":
        if (isOpen) { e.preventDefault(); setActive(0); }
        break;
      case "End":
        if (isOpen) { e.preventDefault(); setActive(items.length - 1); }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (!isOpen) openMenu();
        else if (active >= 0) choose(items[active]);
        break;
      case "Escape":
        if (isOpen) { e.preventDefault(); e.stopPropagation(); close(); }
        break;
      case "Tab":
        if (isOpen) close();
        break;
      default:
    }
  };

  return (
    <div ref={rootRef} className={`bm-dd ${isOpen ? "is-open" : ""} ${className}`}>
      <button
        type="button"
        className={`bm-dd-trigger ${invalid ? "is-invalid" : ""}`}
        onClick={() => (isOpen ? close() : openMenu())}
        onKeyDown={onKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        {Icon && <Icon size={18} className="bm-dd-icon" />}
        <span className={`bm-dd-value ${selected ? "" : "is-placeholder"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={18} className="bm-dd-chevron" />
      </button>

      {open && (
        <ul ref={panelRef} className={`bm-dd-panel ${closing ? "is-closing" : ""}`} role="listbox">
          {items.map((item, i) => (
            <li
              key={item.value}
              data-i={i}
              role="option"
              aria-selected={item.value === value}
              className={`bm-dd-option ${item.value === value ? "is-selected" : ""} ${i === active ? "is-active" : ""}`}
              style={{ "--i": Math.min(i, 9) }}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(item)}
            >
              <span className="bm-dd-option-label">{item.label}</span>
              {item.value === value && <Check size={16} className="bm-dd-check" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

/* ---------- Small components ---------- */

const StatCard = ({ icon: Icon, label, value, tone, index }) => (
  <div className={`bm-stat bm-stat--${tone}`} style={{ "--i": index }}>
    <div className="bm-stat-icon">
      <Icon size={20} />
    </div>
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  </div>
);

const Modal = ({ children, onClose }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="bm-overlay" onMouseDown={onClose}>
      <div className="bm-modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  );
};

const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  if (!toast) return null;
  return (
    <div className={`bm-toast bm-toast--${toast.type}`} role="status">
      {toast.type === "success" ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
      <span>{toast.message}</span>
      <button type="button" onClick={onClose} aria-label="Close">
        <X size={16} />
      </button>
    </div>
  );
};

const BookingCard = ({ b, index, onStatus, onPaid, onCancel }) => {
  const nights = nightsBetween(b.checkIn, b.checkOut);
  const pay = payState(b);
  const due = b.amount - b.paid;
  const live = b.status !== "cancelled";

  return (
    <article className={`bm-card bm-card--${b.status}`} style={{ "--i": index }}>
      <header className="bm-card-head">
        <span className="bm-avatar">{b.name.charAt(0)}</span>
        <div className="bm-who">
          <strong>{b.name}</strong>
          <div className="bm-meta">
            <span>
              <Hash size={13} /> {b.code}
            </span>
            <span>
              <Phone size={13} /> {b.phone}
            </span>
          </div>
        </div>
        <div className="bm-side">
          <span className={`bm-badge bm-badge--${b.status}`}>{STATUS[b.status]}</span>
          {live && <span className={`bm-pay bm-pay--${pay}`}>{PAY_LABEL[pay]}</span>}
        </div>
      </header>

      <div className="bm-stay">
        <div className="bm-stay-cell">
          <span>
            <LogIn size={14} /> Check-in
          </span>
          <strong>{fmt(b.checkIn)}</strong>
        </div>
        <div className="bm-stay-mid">
          <span>
            <Moon size={13} /> {nights} {nights === 1 ? "night" : "nights"}
          </span>
          <ArrowRight size={18} />
        </div>
        <div className="bm-stay-cell bm-stay-cell--end">
          <span>
            <LogOut size={14} /> Check-out
          </span>
          <strong>{fmt(b.checkOut)}</strong>
        </div>
      </div>

      <div className="bm-info">
        <span>
          <BedDouble size={14} /> {b.room}
        </span>
        <span>
          <Users size={14} /> {b.guests} {b.guests === 1 ? "guest" : "guests"}
        </span>
        {live && b.checkIn === TODAY && <span className="bm-tag">Arriving today</span>}
        {live && b.checkOut === TODAY && <span className="bm-tag bm-tag--out">Leaving today</span>}
      </div>

      <div className="bm-money">
        <div>
          <span>Total</span>
          <strong>{inr(b.amount)}</strong>
        </div>
        <div>
          <span>Paid</span>
          <strong className="is-green">{inr(b.paid)}</strong>
        </div>
        <div>
          <span>Balance due</span>
          <strong className={live && due > 0 ? "is-red" : ""}>{live ? inr(due) : "—"}</strong>
        </div>
      </div>

      <footer className="bm-actions">
        {b.status === "pending" && (
          <button type="button" className="bm-act bm-act--main" onClick={() => onStatus(b, "confirmed")}>
            <BadgeCheck size={15} /> Confirm
          </button>
        )}
        {b.status === "confirmed" && (
          <button type="button" className="bm-act bm-act--main" onClick={() => onStatus(b, "checked-in")}>
            <LogIn size={15} /> Check in
          </button>
        )}
        {b.status === "checked-in" && (
          <button type="button" className="bm-act bm-act--main" onClick={() => onStatus(b, "checked-out")}>
            <LogOut size={15} /> Check out
          </button>
        )}
        {live && due > 0 && (
          <button type="button" className="bm-act" onClick={() => onPaid(b)}>
            <Wallet size={15} /> Mark as paid
          </button>
        )}
        {b.status === "cancelled" && (
          <button type="button" className="bm-act" onClick={() => onStatus(b, "pending")}>
            <RotateCcw size={15} /> Reopen
          </button>
        )}
        {(b.status === "pending" || b.status === "confirmed") && (
          <button type="button" className="bm-act bm-act--danger bm-act--end" onClick={() => onCancel(b)}>
            <Ban size={15} /> Cancel booking
          </button>
        )}
      </footer>
    </article>
  );
};

/* ---------- Main component ---------- */

const emptyForm = (defaultRoom = "") => ({
  name: "",
  phone: "",
  room: defaultRoom,
  checkIn: TODAY,
  checkOut: addDays(1),
  guests: "2",
  advance: "",
  error: "",
});

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [dbRooms, setDbRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("paid");
  const [room, setRoom] = useState("all");
  const [quick, setQuick] = useState("all"); // all | arrivals | departures
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);
  const [animKey, setAnimKey] = useState(0);
  const [form, setForm] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [toast, setToast] = useState(null);

  const replay = () => setAnimKey((k) => k + 1);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const [bookRes, roomRes] = await Promise.all([
        fetch(`${API_BASE}/api/bookings`),
        fetch(`${API_BASE}/api/rooms`),
      ]);
      const bookData = await bookRes.json();
      const roomData = await roomRes.json();
      if (bookRes.ok && Array.isArray(bookData.bookings)) {
        setBookings(bookData.bookings);
      }
      if (roomRes.ok && Array.isArray(roomData.rooms)) {
        setDbRooms(roomData.rooms);
      }
    } catch {
      setToast({ type: "error", message: "Could not load bookings." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const scopedBookings = useMemo(() => {
    if (paymentFilter === "all") return bookings;
    return bookings.filter((b) => {
      const pState = payState(b);
      return paymentFilter === "paid"
        ? pState === "paid" || b.paymentStatus === "paid"
        : pState === paymentFilter;
    });
  }, [bookings, paymentFilter]);

  const totalRoomsCount = useMemo(
    () => dbRooms.reduce((s, r) => s + (Number(r.totalRooms) || 1), 0),
    [dbRooms]
  );

  const stats = useMemo(() => {
    const live = scopedBookings.filter((b) => b.status !== "cancelled");
    const counts = Object.keys(STATUS).reduce(
      (o, k) => ({ ...o, [k]: scopedBookings.filter((b) => b.status === k).length }),
      {}
    );
    return {
      total: scopedBookings.length,
      counts,
      inHouse: counts["checked-in"],
      pending: counts.pending,
      revenue: live.reduce((s, b) => s + b.paid, 0),
      due: live.reduce((s, b) => s + Math.max(0, b.amount - b.paid), 0),
      arrivals: live.filter((b) => b.checkIn === TODAY).length,
      departures: live.filter((b) => b.checkOut === TODAY).length,
      occupancy: totalRoomsCount ? Math.round((counts["checked-in"] / totalRoomsCount) * 100) : 0,
    };
  }, [scopedBookings, totalRoomsCount]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = bookings.filter((b) => {
      const pState = payState(b);
      const matchesPayment =
        paymentFilter === "all" ||
        (paymentFilter === "paid"
          ? pState === "paid" || b.paymentStatus === "paid"
          : pState === paymentFilter);

      return (
        matchesPayment &&
        (status === "all" || b.status === status) &&
        (room === "all" || b.room === room) &&
        (quick === "all" ||
          (b.status !== "cancelled" &&
            (quick === "arrivals" ? b.checkIn === TODAY : b.checkOut === TODAY))) &&
        (!q ||
          (b.name || "").toLowerCase().includes(q) ||
          (b.code || "").toLowerCase().includes(q) ||
          (b.phone || "").includes(q) ||
          (b.razorpayPaymentId || "").toLowerCase().includes(q))
      );
    });
    const sorters = {
      latest: (a, b) => (b.checkIn || "").localeCompare(a.checkIn || ""),
      earliest: (a, b) => (a.checkIn || "").localeCompare(b.checkIn || ""),
      highest: (a, b) => (b.amount || 0) - (a.amount || 0),
      lowest: (a, b) => (a.amount || 0) - (b.amount || 0),
    };
    return [...list].sort(sorters[sort]);
  }, [bookings, query, status, paymentFilter, room, quick, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  /* ---- filters ---- */
  const pick = (setter) => (v) => {
    setter(v);
    setPage(1);
    replay();
  };
  const goPage = (p) => {
    setPage(p);
    replay();
  };
  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setPaymentFilter("paid");
    setRoom("all");
    setQuick("all");
    setSort("latest");
    setPage(1);
    replay();
  };
  const filtersActive =
    query ||
    status !== "all" ||
    paymentFilter !== "paid" ||
    room !== "all" ||
    quick !== "all";

  /* ---- actions ---- */
  const replaceBooking = (updated) =>
    setBookings((prev) => prev.map((b) => (b._id === updated._id ? updated : b)));

  const changeStatus = async (b, to) => {
    try {
      const res = await fetch(`${API_BASE}/api/bookings/${b._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: to }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update status.");

      replaceBooking(data.booking);
      const msg = {
        confirmed: `Booking ${b.code} confirmed.`,
        "checked-in": `${b.name} checked in.`,
        "checked-out": `${b.name} checked out.`,
        pending: `Booking ${b.code} reopened as pending.`,
      };
      setToast({ type: "success", message: msg[to] || "Status updated." });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not update status." });
    }
  };

  const markPaid = async (b) => {
    try {
      const res = await fetch(`${API_BASE}/api/bookings/${b._id}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paid: b.amount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update payment.");

      replaceBooking(data.booking);
      setToast({ type: "success", message: `${inr(b.amount - b.paid)} received for ${b.code}.` });
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not update payment." });
    }
  };

  const confirmCancel = async () => {
    if (!cancelling) return;
    try {
      const res = await fetch(`${API_BASE}/api/bookings/${cancelling._id}/cancel`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to cancel booking.");

      replaceBooking(data.booking);
      setToast({ type: "success", message: `Booking ${cancelling.code} cancelled.` });
      setCancelling(null);
    } catch (err) {
      setToast({ type: "error", message: err.message || "Could not cancel booking." });
    }
  };

  /* ---- new booking ---- */
  const selectedRoomObj = dbRooms.find((r) => r.title === form?.room);
  const selectedRoomRate = Number(selectedRoomObj?.finalPrice ?? selectedRoomObj?.price ?? 0);
  const formNights = form ? nightsBetween(form.checkIn, form.checkOut) : 0;
  const formTotal = form && formNights > 0 ? formNights * selectedRoomRate : 0;

  const submitForm = async (e) => {
    e.preventDefault();
    const fail = (error) => setForm({ ...form, error });
    const phone = form.phone.replace(/\s+/g, "");
    const guests = Number(form.guests);
    const advance = Number(form.advance || 0);

    if (form.name.trim().length < 2) return fail("Enter the guest name.");
    if (!/^\d{10}$/.test(phone)) return fail("Enter a 10-digit mobile number.");
    if (!form.checkIn || !form.checkOut) return fail("Choose check-in and check-out dates.");
    if (formNights < 1) return fail("Check-out must be after check-in.");
    if (!guests || guests < 1 || guests > 6) return fail("Guests must be between 1 and 6.");
    if (advance < 0 || advance > formTotal) return fail(`Advance must be between ₹0 and ${inr(formTotal)}.`);

    try {
      const res = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone,
          room: form.room,
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests,
          status: "confirmed",
          paid: advance,
          amount: formTotal,
          source: "Admin Panel",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create booking.");

      setBookings((prev) => [data.booking, ...prev]);
      setToast({ type: "success", message: `Booking ${data.booking.code} created for ${form.name.trim()}.` });
      setForm(null);
      clearFilters();
    } catch (err) {
      fail(err.message || "Could not create booking.");
    }
  };

  const setField = (key) => (e) => setForm({ ...form, [key]: e.target.value, error: "" });

  const dynamicRoomNames = useMemo(() => {
    const set = new Set([
      ...dbRooms.map((r) => r.title).filter(Boolean),
      ...bookings.map((b) => b.room).filter(Boolean),
    ]);
    return Array.from(set);
  }, [dbRooms, bookings]);

  const roomOptions = [
    { value: "all", label: `All rooms (${scopedBookings.length})` },
    ...dynamicRoomNames.map((r) => ({
      value: r,
      label: `${r} (${scopedBookings.filter((b) => b.room === r).length})`,
    })),
  ];
  const statusOptions = [
    { value: "all", label: `All status (${scopedBookings.length})` },
    ...Object.entries(STATUS).map(([value, label]) => ({
      value,
      label: `${label} (${stats.counts[value] || 0})`,
    })),
  ];
  const paymentOptions = [
    {
      value: "paid",
      label: `Paid (${bookings.filter((b) => payState(b) === "paid" || b.paymentStatus === "paid").length})`,
    },
    { value: "all", label: `All payments (${bookings.length})` },
    {
      value: "partial",
      label: `Part paid (${bookings.filter((b) => payState(b) === "partial").length})`,
    },
    {
      value: "unpaid",
      label: `Unpaid (${bookings.filter((b) => payState(b) === "unpaid" && b.paymentStatus !== "paid").length})`,
    },
  ];
  const formRoomOptions = dbRooms.map((r) => ({
    value: r.title,
    label: `${r.title} · ${inr(r.finalPrice ?? r.price ?? 0)}/night`,
  }));

  return (
    <div className="bm-page">
      {/* Banner */}
      <div className="bm-banner">
        <div className="bm-banner-icon">
          <CalendarCheck size={26} />
        </div>
        <div className="bm-banner-text">
          <h2>Booking Management</h2>
          <p>Confirm, check in, check out and track payments for Srikhetra Guest House</p>
        </div>
        <button
          type="button"
          className="bm-btn bm-btn--white"
          onClick={() => setForm(emptyForm(dbRooms[0]?.title || ""))}
        >
          <Plus size={18} /> New booking
        </button>
      </div>

      {/* Stats */}
      <div className="bm-stats">
        <StatCard index={0} icon={CalendarCheck} label="Total bookings" value={stats.total} tone="blue" />
        <StatCard index={1} icon={Users} label="Guests in house" value={stats.inHouse} tone="green" />
        <StatCard index={2} icon={Clock} label="Waiting for confirmation" value={stats.pending} tone="violet" />
        <StatCard index={3} icon={IndianRupee} label="Payments received" value={inr(stats.revenue)} tone="amber" />
      </div>

      {/* Toolbar */}
      <div className="bm-toolbar">
        <div className="bm-search">
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => pick(setQuery)(e.target.value)}
            placeholder="Search by guest, booking ID or phone..."
          />
          {query && (
            <button type="button" onClick={() => pick(setQuery)("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
        <Dropdown className="bm-filter" icon={Wallet} value={paymentFilter} onChange={pick(setPaymentFilter)} options={paymentOptions} ariaLabel="Filter by payment" />
        <Dropdown className="bm-filter" icon={Filter} value={status} onChange={pick(setStatus)} options={statusOptions} ariaLabel="Filter by status" />
        <Dropdown className="bm-filter" icon={BedDouble} value={room} onChange={pick(setRoom)} options={roomOptions} ariaLabel="Filter by room" />
        <Dropdown className="bm-filter" icon={ArrowUpDown} value={sort} onChange={pick(setSort)} options={SORTS} ariaLabel="Sort bookings" />
      </div>

      <div className="bm-layout bm-layout--full">
        {/* Bookings */}
        <section className="bm-results">
          <div className="bm-resultline">
            <h3>Bookings</h3>
            <span>
              {filtered.length} {filtered.length === 1 ? "booking" : "bookings"}
            </span>
            {filtersActive && (
              <button type="button" className="bm-clear" onClick={clearFilters}>
                <X size={14} /> Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="bm-empty">
              <div className="bm-empty-icon">
                <CalendarCheck size={30} />
              </div>
              <h3>Loading bookings...</h3>
              <p>Fetching bookings from the database.</p>
            </div>
          ) : visible.length ? (
            <div key={animKey} className="bm-tableWrap">
              <table className="bm-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Booking ID</th>
                    <th>Guest</th>
                    <th>Room</th>
                    <th>Check-In / Out</th>
                    <th>Guests</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((b, i) => {
                    const pState =
                      b.paymentStatus === "paid" ? "paid" : payState(b);
                    const nights = nightsBetween(b.checkIn, b.checkOut);
                    return (
                      <tr key={b._id}>
                        <td data-label="#">
                          <span className="bm-tdIndex">{(current - 1) * PAGE_SIZE + i + 1}</span>
                        </td>
                        <td data-label="Booking ID">
                          <span className="bm-tdCode">{b.code}</span>
                        </td>
                        <td data-label="Guest">
                          <div className="bm-tdGuestWrap">
                            <span className="bm-guestAvatar" aria-hidden="true">
                              {(b.name || "G").trim().charAt(0).toUpperCase()}
                            </span>
                            <div className="bm-tdGuest">
                              <strong>{b.name}</strong>
                              <small>{b.phone}</small>
                              {b.email && <small>{b.email}</small>}
                            </div>
                          </div>
                        </td>
                        <td data-label="Room">
                          <div className="bm-tdRoom">
                            <strong>{b.room}</strong>
                            <small className="bm-tdSub">
                              {b.roomsCount || 1} {(b.roomsCount || 1) === 1 ? "room" : "rooms"} · {nights} {nights === 1 ? "night" : "nights"}
                            </small>
                          </div>
                        </td>
                        <td data-label="Check-In / Out">
                          <div className="bm-tdDates">
                            <span><em>In</em> {fmt(b.checkIn)}</span>
                            <span><em>Out</em> {fmt(b.checkOut)}</span>
                          </div>
                        </td>
                        <td data-label="Guests">
                          <span className="bm-tdGuests">{b.guests}</span>
                        </td>
                        <td data-label="Amount">
                          <div className="bm-tdAmount">
                            <strong>{inr(b.amount)}</strong>
                            <small className="bm-tdSub">Paid: {inr(b.paid)}</small>
                          </div>
                        </td>
                        <td data-label="Payment">
                          <span className={`bm-pay bm-pay--${pState}`}>
                            {PAY_LABEL[pState]}
                          </span>
                          {b.razorpayPaymentId && (
                            <small className="bm-tdPayId" title={b.razorpayPaymentId}>
                              {b.razorpayPaymentId}
                            </small>
                          )}
                        </td>
                        <td data-label="Status">
                          <span className={`bm-pill bm-pill--${b.status}`}>
                            {STATUS[b.status] || b.status}
                          </span>
                        </td>
                        <td data-label="Actions">
                          <div className="bm-tdActions">
                            {b.status === "pending" && (
                              <button
                                type="button"
                                className="bm-miniBtn is-confirm"
                                onClick={() => changeStatus(b, "confirmed")}
                                title="Confirm booking"
                              >
                                <Check size={14} />
                              </button>
                            )}
                            {b.status === "confirmed" && (
                              <button
                                type="button"
                                className="bm-miniBtn is-in"
                                onClick={() => changeStatus(b, "checked-in")}
                                title="Check in"
                              >
                                <LogIn size={14} />
                              </button>
                            )}
                            {b.status === "checked-in" && (
                              <button
                                type="button"
                                className="bm-miniBtn is-out"
                                onClick={() => changeStatus(b, "checked-out")}
                                title="Check out"
                              >
                                <LogOut size={14} />
                              </button>
                            )}
                            {pState !== "paid" && b.status !== "cancelled" && (
                              <button
                                type="button"
                                className="bm-miniBtn is-pay"
                                onClick={() => markPaid(b)}
                                title="Mark Paid"
                              >
                                <IndianRupee size={14} />
                              </button>
                            )}
                            {(b.status === "pending" || b.status === "confirmed") && (
                              <button
                                type="button"
                                className="bm-miniBtn is-cancel"
                                onClick={() => setCancelling(b)}
                                title="Cancel booking"
                              >
                                <Ban size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bm-empty">
              <div className="bm-empty-icon">
                <CalendarDays size={30} />
              </div>
              <h3>No bookings found</h3>
              <p>Try a different search or filter.</p>
              <button type="button" className="bm-btn bm-btn--primary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          )}

          {filtered.length > PAGE_SIZE && (
            <div className="bm-pager">
              <span>
                Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <div className="bm-pager-btns">
                <button type="button" disabled={current === 1} onClick={() => goPage(current - 1)} aria-label="Previous page">
                  <ChevronLeft size={18} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} type="button" className={p === current ? "is-active" : ""} onClick={() => goPage(p)}>
                    {p}
                  </button>
                ))}
                <button type="button" disabled={current === totalPages} onClick={() => goPage(current + 1)} aria-label="Next page">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* New booking modal */}
      {form && (
        <Modal onClose={() => setForm(null)}>
          <form onSubmit={submitForm} noValidate>
            <div className="bm-modal-head">
              <h3>
                <Plus size={18} /> New booking
              </h3>
              <button type="button" onClick={() => setForm(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="bm-modal-body">
              <div className="bm-row">
                <label>
                  Guest name
                  <input type="text" autoFocus value={form.name} onChange={setField("name")} placeholder="e.g. Rohit Mishra" />
                </label>
                <label>
                  Mobile number
                  <input type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={setField("phone")} placeholder="10-digit number" />
                </label>
              </div>

              <div className="bm-field">
                <span>Room</span>
                <Dropdown
                  icon={BedDouble}
                  value={form.room}
                  onChange={(v) => setForm({ ...form, room: v, error: "" })}
                  options={formRoomOptions}
                  ariaLabel="Room"
                />
              </div>

              <div className="bm-row">
                <label>
                  Check-in
                  <input type="date" value={form.checkIn} min={TODAY} onChange={setField("checkIn")} />
                </label>
                <label>
                  Check-out
                  <input type="date" value={form.checkOut} min={form.checkIn || TODAY} onChange={setField("checkOut")} />
                </label>
              </div>

              <div className="bm-row">
                <label>
                  Guests
                  <input type="number" min="1" max="6" value={form.guests} onChange={setField("guests")} />
                </label>
                <label>
                  Advance paid (₹)
                  <input type="number" min="0" value={form.advance} onChange={setField("advance")} placeholder="0" />
                </label>
              </div>

              <div className="bm-total">
                <span>
                  {formNights > 0
                    ? `${formNights} ${formNights === 1 ? "night" : "nights"} × ${inr(selectedRoomRate)}`
                    : "Choose valid dates"}
                </span>
                <strong>{inr(formTotal)}</strong>
              </div>

              {form.error && (
                <p className="bm-error">
                  <AlertCircle size={15} /> {form.error}
                </p>
              )}
            </div>
            <div className="bm-modal-foot">
              <button type="button" className="bm-btn bm-btn--outline" onClick={() => setForm(null)}>
                Cancel
              </button>
              <button type="submit" className="bm-btn bm-btn--primary">
                <CheckCircle2 size={16} /> Create booking
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Cancel booking modal */}
      {cancelling && (
        <Modal onClose={() => setCancelling(null)}>
          <div className="bm-modal-body bm-confirm">
            <div className="bm-confirm-icon">
              <AlertTriangle size={28} />
            </div>
            <h3>Cancel this booking?</h3>
            <p>
              Booking {cancelling.code} for {cancelling.name} ({fmt(cancelling.checkIn)} – {fmt(cancelling.checkOut)}) will be
              cancelled. You can reopen it later.
            </p>
            <div className="bm-modal-foot bm-modal-foot--center">
              <button type="button" className="bm-btn bm-btn--outline" onClick={() => setCancelling(null)}>
                Keep booking
              </button>
              <button type="button" className="bm-btn bm-btn--danger" onClick={confirmCancel}>
                <Ban size={16} /> Cancel booking
              </button>
            </div>
          </div>
        </Modal>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
};

export default BookingManagement;