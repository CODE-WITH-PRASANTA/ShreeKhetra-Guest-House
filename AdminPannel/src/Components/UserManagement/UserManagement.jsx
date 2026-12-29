import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  UserCheck,
  Search,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Users,
  ShieldCheck,
  ShieldBan,
  LogIn,
  RefreshCw,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./UserManagement.css";

const fmtDateTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/users`, { cache: "no-store" });
      const data = await res.json();
      if (res.ok && Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        showToast("error", data.message || "Failed to fetch users.");
      }
    } catch {
      showToast("error", "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const stats = useMemo(() => {
    const active = users.filter((u) => u.status !== "Blocked").length;
    const blocked = users.length - active;
    const totalLogins = users.reduce((sum, u) => sum + (Number(u.loginCount) || 0), 0);
    return { total: users.length, active, blocked, totalLogins };
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const isBlocked = u.status === "Blocked";
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" ? !isBlocked : isBlocked);
      const matchesQuery =
        !q ||
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.phone || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [users, query, statusFilter]);

  const handleToggleStatus = async (user) => {
    const nextStatus = user.status === "Blocked" ? "Active" : "Blocked";
    try {
      const res = await fetch(`${API_BASE}/api/users/${user._id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Status update failed.");
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, status: nextStatus } : u))
      );
      showToast("success", `${user.name} marked as ${nextStatus}.`);
    } catch (err) {
      showToast("error", err.message || "Could not update user status.");
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      const res = await fetch(`${API_BASE}/api/users/${deleting._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete user.");
      setUsers((prev) => prev.filter((u) => u._id !== deleting._id));
      showToast("success", `Removed user ${deleting.name}.`);
      setDeleting(null);
    } catch (err) {
      showToast("error", err.message || "Could not delete user.");
    }
  };

  return (
    <div className="um-page">
      {/* Banner */}
      <div className="um-banner">
        <div className="um-banner-left">
          <div className="um-banner-icon">
            <UserCheck size={26} />
          </div>
          <div>
            <h2>Registered &amp; Logged-In Users</h2>
            <p>Track guest accounts, login activity, and access status across the website</p>
          </div>
        </div>
        <button type="button" className="um-refreshBtn" onClick={fetchUsers}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="um-stats">
        <div className="um-statCard">
          <span className="um-statIcon is-blue">
            <Users size={20} />
          </span>
          <div>
            <strong>{stats.total}</strong>
            <span>Total Users</span>
          </div>
        </div>
        <div className="um-statCard">
          <span className="um-statIcon is-green">
            <ShieldCheck size={20} />
          </span>
          <div>
            <strong>{stats.active}</strong>
            <span>Active Accounts</span>
          </div>
        </div>
        <div className="um-statCard">
          <span className="um-statIcon is-amber">
            <LogIn size={20} />
          </span>
          <div>
            <strong>{stats.totalLogins}</strong>
            <span>Total Logins</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="um-toolbar">
        <div className="um-search">
          <Search size={18} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by guest name, email, or phone..."
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>

        <div className="um-filterPills">
          {[
            { key: "all", label: `All (${stats.total})` },
            { key: "active", label: `Active (${stats.active})` },
            { key: "blocked", label: `Blocked (${stats.blocked})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`um-filterPill ${statusFilter === tab.key ? "is-active" : ""}`}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="um-empty">
          <Users size={34} />
          <h3>Loading users...</h3>
          <p>Fetching user accounts from the database.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="um-empty">
          <Users size={34} />
          <h3>No users found</h3>
          <p>
            {users.length === 0
              ? "Users who sign up or log in to book rooms will appear here automatically."
              : "Try adjusting your search or filter."}
          </p>
        </div>
      ) : (
        <div className="um-tableWrap">
          <table className="um-table">
            <thead>
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Logins</th>
                <th>Last Login</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, idx) => {
                const active = u.status !== "Blocked";
                const initial = (u.name || "U").trim().charAt(0).toUpperCase();
                return (
                  <tr key={u._id}>
                    <td>
                      <span className="um-index">{idx + 1}</span>
                    </td>
                    <td>
                      <div className="um-userCell">
                        <span className="um-avatar">{initial}</span>
                        <strong>{u.name}</strong>
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone}</td>
                    <td>
                      <span className="um-loginBadge">{u.loginCount || 1}</span>
                    </td>
                    <td className="um-dateCell">{fmtDateTime(u.lastLoginAt)}</td>
                    <td className="um-dateCell">{fmtDateTime(u.createdAt)}</td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={active}
                        className={`um-toggleWrap ${active ? "is-active" : "is-blocked"}`}
                        onClick={() => handleToggleStatus(u)}
                        title="Click to toggle Active / Blocked"
                      >
                        <span className="um-toggleTrack">
                          <span className="um-toggleThumb" />
                        </span>
                        <span className="um-toggleLabel">
                          {active ? "Active" : "Blocked"}
                        </span>
                      </button>
                    </td>
                    <td>
                      <div className="um-actions">
                        <button
                          type="button"
                          className="um-iconBtn is-delete"
                          onClick={() => setDeleting(u)}
                          title="Delete user"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Modal */}
      {deleting && (
        <div className="um-overlay" onClick={() => setDeleting(null)}>
          <div className="um-modal" onClick={(e) => e.stopPropagation()}>
            <div className="um-modalHead">
              <h3>Delete User Account</h3>
              <button type="button" onClick={() => setDeleting(null)} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="um-deleteBody">
              <p>
                Are you sure you want to delete <strong>{deleting.name}</strong> ({deleting.email})?
                This action cannot be undone.
              </p>
              <div className="um-modalFoot">
                <button
                  type="button"
                  className="um-cancelBtn"
                  onClick={() => setDeleting(null)}
                >
                  Cancel
                </button>
                <button type="button" className="um-dangerBtn" onClick={confirmDelete}>
                  <ShieldBan size={15} /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`um-toast is-${toast.type}`}>
          {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
