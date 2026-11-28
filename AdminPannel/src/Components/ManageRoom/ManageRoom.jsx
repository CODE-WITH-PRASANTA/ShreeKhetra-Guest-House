import React, { useMemo, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  BedDouble,
  Plus,
  Search,
  ChevronDown,
  Eye,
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
} from "lucide-react";

import { API_BASE } from "../../config/api";
import "./ManageRoom.css";

const ManageRoom = () => {
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedRoom, setSelectedRoom] = useState(null);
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
        (room.description || "").toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All Status" || room.status === statusFilter;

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
            aria-label="Filter room status"
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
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
              <th>Price (₹)</th>
              <th>Discount (₹)</th>
              <th>Final Price (₹)</th>
              <th>Amenities</th>
              <th>Image</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="11" className="ManageRoom__empty">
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
                  <td className="ManageRoom__numberCell">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </td>

                  <td className="ManageRoom__titleCell">{room.title}</td>

                  <td className="ManageRoom__descriptionCell">
                    {room.description}
                  </td>

                  <td className="ManageRoom__locationCell">
                    <span className="ManageRoom__location">
                      <MapPin size={13} />
                      {room.location}
                    </span>
                  </td>

                  <td className="ManageRoom__priceCell">
                    ₹ {formatPrice(room.price)}
                  </td>

                  <td>₹ {formatPrice(room.discountPrice || 0)}</td>

                  <td className="ManageRoom__finalPriceCell">
                    ₹ {formatPrice(getFinalPrice(room))}
                  </td>

                  <td>
                    <div className="ManageRoom__amenities">
                      {(room.amenities || []).map((amenity) => (
                        <span className="ManageRoom__amenity" key={amenity}>
                          {getAmenityIcon(amenity)}
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td>
                    {room.image ? (
                      <img
                        className="ManageRoom__roomImage"
                        src={`${API_BASE}${room.image}`}
                        alt={room.title}
                      />
                    ) : (
                      <span style={{ color: "#94a3b8", fontSize: "12px" }}>
                        No image
                      </span>
                    )}
                  </td>

                  <td>
                    <span
                      className={`ManageRoom__status ${
                        room.status === "Active"
                          ? "ManageRoom__status--active"
                          : "ManageRoom__status--inactive"
                      }`}
                    >
                      <span className="ManageRoom__statusDot" />
                      {room.status}
                    </span>
                  </td>

                  <td>
                    <div className="ManageRoom__actions">
                      <button
                        type="button"
                        className="ManageRoom__action ManageRoom__action--view"
                        title="View Room"
                        onClick={() => setSelectedRoom(room)}
                      >
                        <Eye size={18} />
                      </button>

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
                <td colSpan="11" className="ManageRoom__empty">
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

      {/* View Modal */}
      {selectedRoom && (
        <div
          className="ManageRoom__modalOverlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedRoom(null);
          }}
        >
          <div className="ManageRoom__modal ManageRoom__viewModal">
            <div className="ManageRoom__modalHeader">
              <div>
                <h3>Room Details</h3>
                <p>ShreeKhetra Guest House</p>
              </div>

              <button type="button" onClick={() => setSelectedRoom(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="ManageRoom__details">
              {selectedRoom.image && (
                <img
                  src={`${API_BASE}${selectedRoom.image}`}
                  alt={selectedRoom.title}
                />
              )}

              <h3>{selectedRoom.title}</h3>
              <p>{selectedRoom.description}</p>

              <div>
                <span>Location</span>
                <strong>{selectedRoom.location}</strong>
              </div>

              <div>
                <span>Room Price</span>
                <strong>₹ {formatPrice(selectedRoom.price)}</strong>
              </div>

              <div>
                <span>Discount</span>
                <strong>₹ {formatPrice(selectedRoom.discountPrice || 0)}</strong>
              </div>

              <div>
                <span>Final Price</span>
                <strong>₹ {formatPrice(getFinalPrice(selectedRoom))}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{selectedRoom.status}</strong>
              </div>

              <div className="ManageRoom__detailAmenities">
                <span>Amenities</span>
                <strong>{(selectedRoom.amenities || []).join(", ") || "—"}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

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
