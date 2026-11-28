import React, { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { API_BASE } from "../../config/api";
import { clearAuthSession, getToken } from "../../utils/auth";

const ProtectedRoutes = ({ children }) => {
  const location = useLocation();
  const token = getToken();
  const [status, setStatus] = useState(token ? "checking" : "unauthorized");

  useEffect(() => {
    if (!token) {
      setStatus("unauthorized");
      return;
    }

    let cancelled = false;
    setStatus("checking");

    fetch(`${API_BASE}/api/auth/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setStatus("authorized");
        } else {
          clearAuthSession();
          setStatus("unauthorized");
        }
      })
      .catch(() => {
        if (cancelled) return;
        clearAuthSession();
        setStatus("unauthorized");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (status === "checking") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "inherit",
          color: "#475569",
          fontSize: "15px",
          fontWeight: 500,
        }}
      >
        Verifying admin session...
      </div>
    );
  }

  if (status === "unauthorized") {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children ? children : <Outlet />;
};

export default ProtectedRoutes;
