import React, { useMemo, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  BedDouble,
  Plus,
  Search,
  ChevronDown,
  Pencil,
  Trash2,
  X,
  MapPin,
  Wifi,
  Snowflake,
  Tv,
  Refrigerator,
  Car,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Clock,
} from "lucide-react";

import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./ManageRoom.css";

const stripHtml = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const formatTime12h = (timeStr = "") => {
  if (!timeStr) return "—";
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  let hours = Number(match[1]);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${period}`;
};

const ManageRoom = () => {
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Rooms");
  const [currentPage, setCurrentPage] = useState(1);

  const [deleteRoom, setDeleteRoom] = useState(null);

  const itemsPerPage = 6;

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/rooms`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.rooms)) {
        setRooms(data.rooms);
      } else {
        setRooms([]);
      }
    } catch {
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (room.title || "").toLowerCase().includes(search) ||
        (room.location || "").toLowerCase().includes(search) ||
        stripHtml(room.description).toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All Rooms" ||
        (statusFilter === "Featured" && Boolean(room.featured)) ||
        (statusFilter === "Offers" && Boolean(room.isOffer));

      return matchesSearch && matchesStatus;
    });
  }, [rooms, searchTerm, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRooms.length / itemsPerPage)
  );

  const paginatedRooms = filteredRooms.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getFinalPrice = (room) => {
    if (room.finalPrice !== undefined) return room.finalPrice;
    return Math.max(0, Number(room.price || 0) - Number(room.discountPrice || 0));
  };

  const formatPrice = (price) => {
    return Number(price || 0).toLocaleString("en-IN");
  };

  const handleToggleFeatured = async (room) => {
    try {
      const res = await fetch(`${API_BASE}/api/rooms/${room._id}/feature`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (res.ok && data.room) {
        setRooms((previous) =>
          previous.map((item) => (item._id === room._id ? data.room : item))
        );
      }
    } catch {
      // ignore transient error
    }
  };

  const handleToggleOffer = async (room) => {
    try {
      const res = await fetch(`${API_BASE}/api/rooms/${room._id}/offer`, {
        method: "PATCH",
      });
      const data = await res.json();
      if (res.ok && data.room) {
        setRooms((previous) =>
          previous.map((item) => (item._id === room._id ? data.room : item))
        );
      }
    } catch {
      // ignore transient error
    }
  };

  const handleDeleteRoom = async () => {
    if (!deleteRoom) return;

    try {
      const res = await fetch(`${API_BASE}/api/rooms/${deleteRoom._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRooms((previous) =>
          previous.filter((room) => room._id !== deleteRoom._id)
        );
      }
    } finally {
      setDeleteRoom(null);
    }
  };

  const handleSearch = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (event) => {
    setStatusFilter(event.target.value);
    setCurrentPage(1);
  };

  const getAmenityIcon = (amenity) => {
    const icons = {
      AC: <Snowflake size={13} />,
      WiFi: <Wifi size={13} />,
      TV: <Tv size={13} />,
      Fridge: <Refrigerator size={13} />,
      Parking: <Car size={13} />,
    };

    return icons[amenity] || null;
  };

  return (
    <div className="ManageRoom">
      {/* Header */}
      <section className="ManageRoom__header">
        <div className="ManageRoom__headerIcon">
          <BedDouble size={42} strokeWidth={1.8} />
        </div>

        <div className="ManageRoom__headerContent">
          <h2>Manage Room</h2>
          <p>View, add and manage ShreeKhetra Guest House rooms</p>
        </div>

        <button
          type="button"
          className="ManageRoom__addButton"
          onClick={() => navigate("/admin/rooms/add")}
        >
          <Plus size={20} />
          <span>Add Room</span>
        </button>
      </section>

      {/* Toolbar */}
      <section className="ManageRoom__toolbar">
        <div className="ManageRoom__search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search rooms..."
            value={searchTerm}
            onChange={handleSearch}
          />

          {searchTerm && (
            <button
              type="button"
              title="Clear search"
              onClick={() => setSearchTerm("")}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="ManageRoom__filter">
          <select
            value={statusFilter}
            onChange={handleStatusFilter}
            aria-label="Filter rooms"
          >
            <option>All Rooms</option>
            <option>Featured</option>
            <option>Offers</option>
          </select>

          <ChevronDown size={17} />
        </div>
      </section>

      {/* Table */}
      <div className="ManageRoom__tableWrapper">
        <table className="ManageRoom__table">
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Description</th>
              <th>Location</th>
              <th>Check-In / Out</th>
              <th>Room Count</th>
              <th>Price (₹)</th>
              <th>Discount (₹)</th>
              <th>Final Price (₹)</th>
              <th>Amenities</th>
              <th>Image</th>
              <th>Featured</th>
              <th>Offers</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="14" className="ManageRoom__empty">
                  <BedDouble size={22} />
                  <span>Loading rooms...</span>
                </td>
              </tr>
            ) : paginatedRooms.length > 0 ? (
              paginatedRooms.map((room, index) => (
                <tr
                  key={room._id}
                  style={{
                    animationDelay: `${index * 70}ms`,
                  }}
                >
                  <td data-label="#" className="ManageRoom__numberCell">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </td>

                  <td data-label="Title" className="ManageRoom__titleCell">{room.title}</td>

                  <td data-label="Description" className="ManageRoom__descriptionCell">
                    {stripHtml(room.description) || "—"}
                  </td>

                  <td data-label="Location" className="ManageRoom__locationCell">
                    <span className="ManageRoom__location">
                      <MapPin size={13} />
                      {room.location}
                    </span>
                  </td>

                  <td data-label="Check-In / Out" className="ManageRoom__timeCell">
                    <div className="ManageRoom__timeStack">
                      <span><Clock size={12} /> In: {formatTime12h(room.checkIn)}</span>
                      <span><Clock size={12} /> Out: {formatTime12h(room.checkOut)}</span>
                    </div>
                  </td>

                  <td data-label="Room Count" className="ManageRoom__priceCell">
                    {room.totalRooms || 1} {(room.totalRooms || 1) === 1 ? "Room" : "Rooms"}
                  </td>

                  <td data-label="Price" className="ManageRoom__priceCell">
                    ₹ {formatPrice(room.price)}
                  </td>

                  <td data-label="Discount">₹ {formatPrice(room.discountPrice || 0)}</td>

                  <td data-label="Final Price" className="ManageRoom__finalPriceCell">
                    ₹ {formatPrice(getFinalPrice(room))}
                  </td>

                  <td data-label="Amenities">
                    <div className="ManageRoom__amenities">
                      {(room.amenities || []).map((amenity) => (
                        <span className="ManageRoom__amenity" key={amenity}>
                          {getAmenityIcon(amenity)}
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td data-label="Image">
                    {room.image ? (
                      <img
                        className="ManageRoom__roomImage"
                        src={resolveMediaUrl(room.image)}
                        alt={room.title}
                      />
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>
                        No image
                      </span>
                    )}
                  </td>

                  <td data-label="Featured">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(room.featured)}
                      aria-label={`Toggle featured for ${room.title}`}
                      className={`ManageRoom__toggleSwitch ${
                        room.featured ? "is-on" : ""
                      }`}
                      onClick={() => handleToggleFeatured(room)}
                      title={room.featured ? "Featured (click to turn off)" : "Not Featured (click to feature)"}
                    >
                      <span className="ManageRoom__toggleKnob" />
                    </button>
                  </td>

                  <td data-label="Offers">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(room.isOffer)}
                      aria-label={`Toggle offers for ${room.title}`}
                      className={`ManageRoom__toggleSwitch ${
                        room.isOffer ? "is-on" : ""
                      }`}
                      onClick={() => handleToggleOffer(room)}
                      title={room.isOffer ? "Offer active (click to turn off)" : "Not in offers (click to enable)"}
                    >
                      <span className="ManageRoom__toggleKnob" />
                    </button>
                  </td>

                  <td data-label="Actions">
                    <div className="ManageRoom__actions">
                      <button
                        type="button"
                        className="ManageRoom__action ManageRoom__action--edit"
                        title="Edit Room"
                        onClick={() =>
                          navigate(`/admin/rooms/add?id=${room._id}`)
                        }
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className="ManageRoom__action ManageRoom__action--delete"
                        title="Delete Room"
                        onClick={() => setDeleteRoom(room)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="14" className="ManageRoom__empty">
                  <AlertCircle size={22} />
                  <span>No rooms found</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <section className="ManageRoom__footer">
        <p>
          Showing{" "}
          {filteredRooms.length === 0
            ? 0
            : (currentPage - 1) * itemsPerPage + 1}{" "}
          to {Math.min(currentPage * itemsPerPage, filteredRooms.length)} of{" "}
          {filteredRooms.length} rooms
        </p>

        <div className="ManageRoom__pagination">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
          >
            <ChevronLeft size={15} />
            Previous
          </button>

          <button type="button" className="ManageRoom__pageActive">
            {currentPage}
          </button>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() =>
              setCurrentPage((page) => Math.min(totalPages, page + 1))
            }
          >
            Next
            <ChevronRight size={15} />
          </button>
        </div>
      </section>

      {/* Delete Confirmation */}
      {deleteRoom && (
        <div
          className="ManageRoom__modalOverlay ManageRoom__deleteOverlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDeleteRoom(null);
            }
          }}
        >
          <div className="ManageRoom__deleteModal">
            <div className="ManageRoom__deleteIcon">
              <Trash2 size={30} />
            </div>

            <h3>Delete Room?</h3>

            <p>
              Are you sure you want to delete{" "}
              <strong>{deleteRoom.title}</strong>?
              <br />
              This action cannot be undone.
            </p>

            <div className="ManageRoom__deleteActions">
              <button
                type="button"
                className="ManageRoom__cancel"
                onClick={() => setDeleteRoom(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="ManageRoom__confirmDelete"
                onClick={handleDeleteRoom}
              >
                <Trash2 size={16} />
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRoom;
