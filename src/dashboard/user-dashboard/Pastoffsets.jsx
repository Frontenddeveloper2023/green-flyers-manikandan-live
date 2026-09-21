import React, { useState, useEffect, useMemo, useRef } from "react";
import { pastOffsets, deleteOffset } from "../../api/userService";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import Swal from "sweetalert2";
import { showToast } from "../../utils/toast";
import { Eye, Upload } from "lucide-react";

const Pastoffsets = ({ currentItinerary, onRefresh, onTabChange }) => {
  const [pastOffset, setPastOffset] = useState([]);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // ✅ SAFE destructuring (prevents crashes)
  const itineraryId = currentItinerary?.ItineraryId;
  const userId = currentItinerary?.userId;
  const isItineraryCompleted = currentItinerary?.status === "completed";

  // ✅ Fetch past offsets
  useEffect(() => {
    if (!itineraryId || !userId) return;

    const fetchOffsets = async (isBackground = false) => {
      if (!isBackground) setLoading(true);
      try {
        const res = await pastOffsets(userId, itineraryId);
        setPastOffset(res?.data.data || []);
      } catch (error) {
        console.error("Failed to load past offsets", error);
        if (!isBackground) setPastOffset([]);
      } finally {
        if (!isBackground) setLoading(false);
      }
    };

    fetchOffsets();

    // Polling every 5 seconds to catch admin approval status changes
    const intervalId = setInterval(() => {
      fetchOffsets(true);
    }, 5000);

    return () => clearInterval(intervalId);
  }, [itineraryId, userId]);

  // ✅ Handle Delete Offset
  const handleDelete = (item) => {
    const canDelete =
      item.approvelStatus === "Pending Verification" ||
      item.approvelStatus === "Rejected";

    if (!canDelete) {
      showToast.info(
        `Cannot delete because the offset is already ${item.approvelStatus}.`,
      );
      return;
    }

    Swal.fire({
      title: "Are you sure?",
      text: "You will not be able to recover this offset!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#3b82f6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          setLoading(true);
          await deleteOffset(item.id);
          showToast.success("Offset deleted successfully!");
          // Refresh data
          const res = await pastOffsets(userId, itineraryId);
          setPastOffset(res?.data.data || []);
          if (onRefresh) onRefresh();
        } catch (error) {
          console.error("Failed to delete offset", error);
          showToast.error(
            error.response?.data?.message || "Failed to delete offset.",
          );
        } finally {
          setLoading(false);
        }
      }
    });
  };

  // Re-upload Certificate — redirects strictly to Upload Offset Certificate tab
  const handleReuploadClick = (item) => {
    if (onTabChange) {
      onTabChange("upload", item);
    }
  };

  // ✅ Sorting: Pending first, then latest upload
  const sortedVerification = useMemo(() => {
    if (!Array.isArray(pastOffset)) return [];

    return [...pastOffset].sort((a, b) => {
      return new Date(b.uploadDate) - new Date(a.uploadDate);
    });
  }, [pastOffset]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";

    const date = new Date(dateStr.replace(" ", "T")); // important for Safari
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  };

  const handleCommit = (item) => {
    Swal.fire({
      html: `
        <div style="display:flex; align-items:center; justify-content:center; gap:8px; font-size:16px; font-weight:600; color:#1f2937; margin-bottom:12px;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; flex-shrink:0;">
            <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span>Reason for Rejection</span>
        </div>
        <div style="text-align:left; font-size:14px;">
          <div style="
            background:#f9fafb;
            padding:10px 14px;
            border-radius:6px;
            color:#374151;
            border:1px solid #e5e7eb;
            line-height:1.45;
            word-break:break-word;
          ">
            ${item.note || "No reason provided"}
          </div>
        </div>
      `,
      width: "380px",
      confirmButtonText: "Close",
      confirmButtonColor: "#ef4444",
      customClass: {
        popup: "rejection-swal-popup",
        htmlContainer: "rejection-swal-html",
        actions: "rejection-swal-actions",
        confirmButton: "rejection-swal-btn",
      },
    });
  };

  return (
    <div>
      {!isMobile ? (
        <div className="admin-table-scroll">
          <table className="itinerary-table past-offsets">
            <thead>
              <tr>
                <th>No.</th>
                <th>Date</th>
                <th>Project Types</th>
                <th>Certificate</th>
                <th>Status</th>
                <th>Offset Status</th>
                <th>Trees Req.</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="admin-no-data">
                    Loading offsets...
                  </td>
                </tr>
              ) : sortedVerification.length === 0 ? (
                <tr>
                  <td colSpan="8" className="admin-no-data">
                    No Offsets History
                  </td>
                </tr>
              ) : (
                sortedVerification.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>{index + 1}</td>
                    <td>{formatDate(item.uploadDate)}</td>
                    <td>{item.projectTypes}</td>
                    <td>
                      <div className="cert-btn-group">
                        <button
                          className="btn-view"
                          onClick={() => {
                            setSelectedCertificate(item.certificateFile);
                            setLoading(true);
                            setIsViewOpen(true);
                          }}
                        >
                          <Eye size={11} />
                          View
                        </button>
                        {item.approvelStatus === "Rejected" && !isItineraryCompleted && (
                          <button
                            className="btn-reupload"
                            onClick={() => handleReuploadClick(item)}
                            title="Re-upload Certificate"
                          >
                            <Upload size={11} />
                            Re-upload
                          </button>
                        )}
                      </div>
                    </td>
                    <td>
                      <div
                        className={`flex flex-col items-center ${item.approvelStatus === "Rejected" ? "" : "past-offsets-py-5"}`}
                      >
                        {item.approvelStatus === null ? (
                          <span className="itinerary-id">--</span>
                        ) : (
                          <span className="itinerary-id">
                            {item.approvelStatus === "Completed" ? "Approved" : item.approvelStatus}
                          </span>
                        )}

                        {item.approvelStatus === "Rejected" && (
                          <div
                            className="w-30 cursor-pointer"
                            onClick={() => {
                              handleCommit(item);
                            }}
                          >
                            <DotLottieReact
                              src="https://lottie.host/8e86e382-3137-49c0-a17a-42c21219bdc6/CEQVnZPCpj.lottie"
                              loop
                              autoplay
                            />
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      {(item.emissionOffset / 1000).toFixed(2)} tonnes /{" "}
                      {item.emissionOffset} kg
                    </td>
                    <td>{item.treesPlanted}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(item)}
                        style={{
                          backgroundColor:
                            item.approvelStatus === "Pending Verification" ||
                              item.approvelStatus === "Rejected"
                              ? "#ef4444"
                              : "#d1d5db",
                          color: "white",
                          padding: "6px 12px",
                          borderRadius: "4px",
                          cursor:
                            item.approvelStatus === "Pending Verification" ||
                              item.approvelStatus === "Rejected"
                              ? "pointer"
                              : "not-allowed",
                          border: "none",
                          fontWeight: "bold",
                          fontSize: "12px",
                        }}
                        disabled={
                          !(
                            item.approvelStatus === "Pending Verification" ||
                            item.approvelStatus === "Rejected"
                          )
                        }
                        title={
                          item.approvelStatus === "Pending Verification" ||
                            item.approvelStatus === "Rejected"
                            ? "Delete"
                            : `Cannot delete ${item.approvelStatus} offset`
                        }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mobile-offsets-container">
          {loading ? (
            <div className="admin-no-data" style={{ textAlign: "center", padding: "20px" }}>
              Loading offsets...
            </div>
          ) : sortedVerification.length === 0 ? (
            <div className="admin-no-data" style={{ textAlign: "center", padding: "20px" }}>
              No Offsets History
            </div>
          ) : (
            sortedVerification.map((item, index) => (
              <div className="mobile-offset-card" key={item.id || index}>
                <div className="mobile-offset-card-header">
                  <span className="offset-card-sno">#{index + 1}</span>
                  <span className="offset-card-date">{formatDate(item.uploadDate)}</span>
                </div>

                <div className="mobile-offset-card-body">
                  <div className="offset-card-field">
                    <span className="offset-field-label">Project Types</span>
                    <span className="offset-field-value">{item.projectTypes}</span>
                  </div>

                  <div className="offset-card-field">
                    <span className="offset-field-label">Offset Status</span>
                    <span className="offset-field-value">
                      {(item.emissionOffset / 1000).toFixed(2)} tonnes / {item.emissionOffset} kg
                    </span>
                  </div>

                  <div className="offset-card-field">
                    <span className="offset-field-label">Trees Req.</span>
                    <span className="offset-field-value">{item.treesPlanted}</span>
                  </div>

                  <div className="offset-card-field">
                    <span className="offset-field-label">Status</span>
                    <div className="offset-field-value flex items-center gap-2">
                      {item.approvelStatus === null ? (
                        <span>--</span>
                      ) : (
                        <span>{item.approvelStatus === "Completed" ? "Approved" : item.approvelStatus}</span>
                      )}

                      {item.approvelStatus === "Rejected" && (
                        <div
                          style={{ width: "30px", height: "30px", cursor: "pointer" }}
                          onClick={() => handleCommit(item)}
                        >
                          <DotLottieReact
                            src="https://lottie.host/8e86e382-3137-49c0-a17a-42c21219bdc6/CEQVnZPCpj.lottie"
                            loop
                            autoplay
                            style={{ width: "100%", height: "100%" }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mobile-offset-card-actions">
                  <button
                    className="btn-view mobile-action-btn"
                    onClick={() => {
                      setSelectedCertificate(item.certificateFile);
                      setLoading(true);
                      setIsViewOpen(true);
                    }}
                  >
                    <Eye size={12} />
                    View Cert.
                  </button>

                  {item.approvelStatus === "Rejected" && !isItineraryCompleted && (
                    <button
                      className="btn-reupload mobile-action-btn"
                      onClick={() => handleReuploadClick(item)}
                      title="Re-upload Certificate"
                    >
                      <Upload size={12} />
                      Re-upload
                    </button>
                  )}

                  <button
                    className={`mobile-action-btn mobile-delete-btn ${item.approvelStatus === "Pending Verification" ||
                        item.approvelStatus === "Rejected"
                        ? "mobile-delete-btn--active"
                        : "mobile-delete-btn--disabled"
                      }`}
                    onClick={() => handleDelete(item)}
                    disabled={
                      !(
                        item.approvelStatus === "Pending Verification" ||
                        item.approvelStatus === "Rejected"
                      )
                    }
                    title={
                      item.approvelStatus === "Pending Verification" ||
                        item.approvelStatus === "Rejected"
                        ? "Delete"
                        : `Cannot delete ${item.approvelStatus} offset`
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ✅ Certificate Preview Modal */}
      {isViewOpen && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>View Certificate</h3>
              <button onClick={() => setIsViewOpen(false)}>×</button>
            </div>

            {loading && (
              <div className="itinerary-loader-cell">
                <div className="spinner"></div>
              </div>
            )}

            <div className="preview-details flex justify-center">
              {(() => {
                const file = selectedCertificate;

                const fileUrl = file
                  ? `${import.meta.env.VITE_IMAGE_API_URL}${file}`
                  : "N/A";

                const ext = file?.split(".").pop()?.toLowerCase();

                // ✅ PDF
                if (ext === "pdf") {
                  return (
                    <iframe
                      src={fileUrl}
                      title="Certificate PDF"
                      width="100%"
                      height="500px"
                      style={{
                        border: "none",
                        display: loading ? "none" : "block",
                      }}
                      onLoad={() => setLoading(false)}
                    />
                  );
                }

                // ✅ Images (png, jpg, jpeg, webp)
                if (!file || ["png", "jpg", "jpeg", "webp"].includes(ext)) {
                  return (
                    <img
                      src={fileUrl}
                      alt="Certificate"
                      className="admin-certificate-img"
                      style={{ display: loading ? "none" : "block" }}
                      onLoad={() => setLoading(false)}
                      onError={() => setLoading(false)}
                    />
                  );
                }

                // ❌ Unsupported
                setLoading(false);
                return <p>Unsupported file format</p>;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Pastoffsets;
