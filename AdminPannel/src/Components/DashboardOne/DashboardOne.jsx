
import { useEffect, useState } from "react";

import {
  BedDouble,
  Users,
  IndianRupee,
  Mail,
  Star,
  CalendarDays,
  TrendingUp,
  ArrowUpRight,
  ChevronDown,
} from "lucide-react";

import "./DashboardOne.css";

const AnimatedNumber = ({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
}) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const increment = value / (duration / 16);

    const timer = setInterval(() => {
      start += increment;

      if (start >= value) {
        start = value;
        clearInterval(timer);
      }

      setDisplay(start);
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <>
      {prefix}
      {decimals
        ? display.toFixed(decimals)
        : Math.floor(display).toLocaleString("en-IN")}
      {suffix}
    </>
  );
};

const DashboardOne = ({
  stats,
  selectedDate: controlledDate,
  onDateChange,
  adminName = "Admin",
  onCardClick,
}) => {
  const [internalDate, setInternalDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const selectedDate = controlledDate ?? internalDate;
  const handleDateChange = (val) => {
    if (onDateChange) onDateChange(val);
    else setInternalDate(val);
  };
  const cards = Array.isArray(stats) ? stats : [];

  return (
    <section className="dashboard-one">

      <div className="dashboard-header">
        <div className="welcome-content">
          <h1>
            Welcome Back, <span>{adminName}</span>
            <span className="wave">👋</span>
          </h1>

          <p>
            Here's what's happening at{" "}
            <strong>Shreekhetra Guest House</strong> today.
          </p>
        </div>

        <div className="header-actions">
          <div className="date-selector">
            <CalendarDays size={17} />

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => handleDateChange(e.target.value)}
              aria-label="Select dashboard date"
            />

            <ChevronDown size={15} className="date-chevron" />
          </div>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              className={`stat-card ${stat.color}`}
              key={stat.id}
              style={{ "--card-index": index, cursor: onCardClick ? "pointer" : "default" }}
              onClick={() => onCardClick && stat.route && onCardClick(stat.route)}
            >
              <div className="card-top">
                <div className="stat-icon">
                  <Icon size={19} strokeWidth={2.3} />
                </div>

                <div className="growth-badge">
                  <TrendingUp size={12} />
                  {stat.growth}
                </div>
              </div>

              <div className="stat-content">
                <p className="stat-title">{stat.title}</p>

                <h3 className="stat-value">
                  <AnimatedNumber
                    value={stat.value}
                    prefix={stat.prefix || ""}
                    suffix={stat.suffix || ""}
                    decimals={stat.decimals || 0}
                  />
                </h3>

                <div className="stat-footer">
                  <span>{stat.description}</span>

                  {stat.id !== 5 && (
                    <ArrowUpRight size={14} />
                  )}
                </div>
              </div>

              <div className="chart-area">
                <svg
                  viewBox="0 0 110 55"
                  preserveAspectRatio="none"
                  className="sparkline"
                >
                  <defs>
                    <linearGradient
                      id={`gradient-${stat.id}`}
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        className="chart-gradient-start"
                      />
                      <stop
                        offset="100%"
                        className="chart-gradient-end"
                      />
                    </linearGradient>
                  </defs>

                  <polygon
                    points={`0,55 ${stat.chart} 110,55`}
                    fill={`url(#gradient-${stat.id})`}
                  />

                  <polyline
                    points={stat.chart}
                    className="chart-line"
                  />
                </svg>
              </div>

              <div className="card-shine"></div>
            </div>
          );
        })}
      </div>

    </section>
  );
};

export default DashboardOne;

