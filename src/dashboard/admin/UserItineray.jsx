import React, { useState, useEffect, useMemo } from "react";
import {
  Trash2,
  Loader,
  Eye,
  X,
  Plane,
  Calendar,
  MapPin,
  Users,
  Briefcase,
  ArrowLeft,
  Upload,
  FileText,
  Plus,
  Edit2,
} from "lucide-react";
import ItineraryForm from "../user-dashboard/ItineraryForm";
import Swal from "sweetalert2";
import { showToast } from "../../utils/toast";
import {
  itinarerayList,
  deleteItinareray,
  notificationSend,
  emailSend,
  getVendor,
  getTreeOffsets,
  pastOffsets,
  deleteOffsetsVerification,
} from "../../api/adminService";
import {
  uploadCertificate,
  getLimiteItineraries,
} from "../../api/userService";

const Userltineray = ({ selectedUser }) => {
  const [itineraries, setItineraries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedItinerary, setSelectedItinerary] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // View History & Upload Certificate States
  const [addingItinerary, setAddingItinerary] = useState(false);
  const [editingItinerary, setEditingItinerary] = useState(null);
  const [viewingHistory, setViewingHistory] = useState(false);
  const [historyItinerary, setHistoryItinerary] = useState(null);
  const [pastOffsetsList, setPastOffsetsList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showUploadCertificateModal, setShowUploadCertificateModal] = useState(false);
  const [limiteItineraries, setLimiteItineraries] = useState(0);
  const [vendorMap, setVendorMap] = useState({});
  const [projectTypes, setProjectTypes] = useState([]);
  const [selectedProjectTypes, setSelectedProjectTypes] = useState([]);
  const [selectedVendor, setSelectedVendor] = useState("");
  const [treeOffsetValue, setTreeOffsetValue] = useState(50); // Default fallback
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showProjectTypeDropdown, setShowProjectTypeDropdown] = useState(false);
  const [comments, setComments] = useState("");
  const [viewingCertificateUrl, setViewingCertificateUrl] = useState("");

  const resolveCertificateUrl = (file) => {
    if (!file) return "";
    if (/^https?:\/\//i.test(file)) {
      return file;
    }
    return `${import.meta.env.VITE_IMAGE_API_URL.replace(/\/$/, "")}/${file.replace(/^\/+/, "")}`;
  };

  const sortedPastOffsets = useMemo(() => {
    return [...pastOffsetsList].sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
  }, [pastOffsetsList]);

  // Fetch itineraries by user and start a short polling loop
  useEffect(() => {
    if (!selectedUser.id) return;

    // fetch immediately when id changes
    fetchItineraries();

    // poll every 10 seconds so admin sees new trips without manual reload
    const interval = setInterval(() => fetchItineraries(true), 10000);
    return () => clearInterval(interval);
  }, [selectedUser.id]);

  // Fetch vendors data and tree offset configuration on mount
  useEffect(() => {
    const fetchTreeOffset = async () => {
      try {
        const res = await getTreeOffsets();
        if (res.status === 200 && res.data.treeOffsetsValue !== undefined) {
          setTreeOffsetValue(res.data.treeOffsetsValue);
        }
      } catch (error) {
        console.error("Failed to fetch tree offset value", error);
      }
    };

    const fetchVendorsData = async () => {
      try {
        const res = await getVendor();
        const vendorList = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
            ? res.data
            : [];
        const activeVendors = vendorList.filter((v) => v.status === "active");
        const map = {};
        activeVendors.forEach((vendor) => {
          map[vendor.name] = vendor.projects || [];
        });
        setVendorMap(map);
      } catch (error) {
        console.error("Failed to load vendors", error);
      }
    };

    const fetchLimit = async () => {
      try {
        const res = await getLimiteItineraries();
        if (res.status === 200 && res.data.data.length > 0) {
          const config = res.data.data[0];
          setLimiteItineraries(Number(config.limite_itineraries));
        }
      } catch (err) {
        console.warn("Failed to load limit settings", err);
      }
    };

    fetchTreeOffset();
    fetchVendorsData();
    fetchLimit();
  }, []);

  const getRAGStatus = (itinerary) => {
    const percentage = Number(itinerary.offsetPercentage) || 0;

    if (percentage === 0) return "red";
    if (percentage > 0 && percentage < 100) return "amber";
    if (percentage >= 100) return "green";

    return "red";
  };

  const fetchItineraries = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const response = await itinarerayList(selectedUser.id);

      if (
        response.status === 200 &&
        response.data?.status === true &&
        Array.isArray(response.data.data)
      ) {
        setItineraries(response.data.data);
      } else {
        setItineraries([]);
      }
    } catch (error) {
      console.error(error);
      if (!isBackground) showToast.error("Failed to load itineraries");
      setItineraries([]);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  const formatItineraryDeletedEmail = ({
    userName,
    origin,
    destination,
    travelDate,
  }) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Itinerary Deleted</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">

  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 0;">
        
        <table width="600" cellpadding="0" cellspacing="0"
               style="background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">

          <!-- Header -->
          <tr>
            <td style="padding:16px 32px;border-bottom:1px solid #eaeaea;">
              <h2 style="margin:0;color:#2e7d32;">Green Flyers Club</h2>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:8px 32px 32px;">
              <p style="font-size:15px;color:#333;margin-top:0;">
                Hello <strong>${String(userName).trim()}</strong>,
              </p>

              <p style="font-size:15px;color:#333;">
                Your itinerary has been <strong style="color:#d32f2f;">deleted</strong> by the administrator.
              </p>

              <table width="100%" cellpadding="8" cellspacing="0"
                     style="margin:24px 0;border:1px solid #eaeaea;border-radius:6px;">
                <tr>
                  <td style="background:#f9fafb;"><strong>From</strong></td>
                  <td>${origin}</td>
                </tr>
                <tr>
                  <td style="background:#f9fafb;"><strong>To</strong></td>
                  <td>${destination}</td>
                </tr>
                <tr>
                  <td style="background:#f9fafb;"><strong>Travel Date</strong></td>
                  <td>${travelDate}</td>
                </tr>
              </table>

              <p style="font-size:14px;color:#555;">
                If you believe this was a mistake, please contact support.
              </p>

              <p style="font-size:14px;color:#333;margin-top:30px;">
                Regards,<br/>
                <strong>Green Flyers Club Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:16px 32px;background:#fafafa;border-top:1px solid #eaeaea;
                       font-size:12px;color:#777;text-align:center;">
              © ${new Date().getFullYear()} Green Flyers Club. All rights reserved.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;
  };

  // Delete itinerary
  const handleItinerary = (itinerary) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This itinerary will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        setDeleteLoading(true);
        const response = await deleteItinareray(
          selectedUser.id,
          itinerary.ItineraryId,
        );

        if (response.status === 200 || response.status === 204) {
          setItineraries((prev) =>
            prev.filter((item) => item.ItineraryId !== itinerary.ItineraryId),
          );

          await notificationSend({
            itinerary_id: itinerary.ItineraryId,
            user_id: selectedUser.id,
            title: "Itinerary Deleted",
            message: `Your trip from ${itinerary.origin} to ${itinerary.destination} on ${new Date(itinerary.date).toLocaleDateString()} has been deleted.`,
            status: "deleted",
            update_date: new Date().toISOString(),
          });

          // SEND EMAIL
          const emailPayload = {
            emailId: selectedUser.email,
            subject: "Your itinerary has been deleted",
            message: formatItineraryDeletedEmail({
              userName: selectedUser.name || "User",
              origin: itinerary.origin,
              destination: itinerary.destination,
              travelDate: new Date(itinerary.date).toLocaleDateString(),
            }),
          };

          await emailSend(emailPayload);

          showToast.success("Itinerary deleted successfully!");
        }
      } catch (error) {
        console.error(error);
        showToast.error("Failed to delete itinerary");
      } finally {
        setDeleteLoading(false);
      }
    });
  };

  const handleOpenAddItinerary = () => {
    const UsertotalItinarary = itineraries.length;
    if (UsertotalItinarary >= limiteItineraries) {
      showToast.warning(`You have reached the maximum Itineraries allowed`);
      return;
    }
    setAddingItinerary(true);
  };

  const handleViewItinerary = (itinerary) => {
    setSelectedItinerary(itinerary);
    setShowDetailModal(true);
  };

  const handleViewHistory = async (itinerary) => {
    setHistoryItinerary(itinerary);
    setViewingHistory(true);
    setHistoryLoading(true);
    try {
      const response = await pastOffsets(
        selectedUser.id,
        itinerary.ItineraryId || itinerary.id
      );
      if (response.status === 200) {
        setPastOffsetsList(response.data.data || []);
      } else {
        setPastOffsetsList([]);
      }
    } catch (error) {
      console.error("Failed to fetch offset history", error);
      showToast.error("Failed to load offset history");
      setPastOffsetsList([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleDeleteOffsetHistory = (verificationId) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This offset entry will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        setDeleteLoading(true);
        const response = await deleteOffsetsVerification(verificationId);
        if (response.status === 200 || response.status === 204) {
          // Remove from local list
          setPastOffsetsList((prev) =>
            prev.filter((item) => item.id !== verificationId)
          );
          showToast.success("Offset entry deleted successfully!");
          // Re-fetch itineraries to update progress bars/status/offset amounts in main table
          fetchItineraries(true);
        }
      } catch (error) {
        console.error("Failed to delete offset history entry", error);
        showToast.error("Failed to delete offset entry");
      } finally {
        setDeleteLoading(false);
      }
    });
  };

  const handleOpenUploadModal = (itinerary) => {
    setSelectedItinerary(itinerary);
    setShowUploadCertificateModal(true);
    setUploadedFile(null);
    setSelectedVendor("");
    setSelectedProjectTypes([]);
    setComments("");
  };

  const handleUploadCertificateSubmit = async (e) => {
    e.preventDefault();
    if (!uploadedFile) {
      showToast.error("Please select a certificate file to upload.");
      return;
    }
    if (!selectedVendor) {
      showToast.error("Please select a Project Name.");
      return;
    }
    if (selectedProjectTypes.length === 0) {
      showToast.error("Please select at least one Project Type.");
      return;
    }

    setIsUploading(true);
    try {
      const todayStr = new Date().toISOString().split("T")[0];

      const certPayload = {
        userId: selectedUser.id,
        ItineraryId: selectedItinerary.ItineraryId || selectedItinerary.id,
        certificateFile: uploadedFile,
        comments: comments || "",
        approvelStatus: "Pending Verification",
        projectsContributed: selectedVendor || "Others",
        projectTypes: selectedProjectTypes,
        treesPlanted: 0,
        emissionOffset: 0,
        uploadDate: todayStr,
      };

      await uploadCertificate(certPayload);

      showToast.success("Offset certificate uploaded successfully!");

      fetchItineraries(false);

      setShowUploadCertificateModal(false);
      setSelectedItinerary(null);
      setUploadedFile(null);
      setSelectedVendor("");
      setSelectedProjectTypes([]);
      setComments("");
    } catch (error) {
      console.error(error);
      showToast.error("Failed to upload certificate. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const projectTypesWithOthers = useMemo(() => {
    if (!projectTypes || projectTypes.length === 0) return [];
    const hasOthers = projectTypes.some((t) => t.toLowerCase() === "others");
    return hasOthers
      ? [...projectTypes.filter((t) => t.toLowerCase() !== "others"), "Others"]
      : [...projectTypes, "Others"];
  }, [projectTypes]);

  function kmToMiles(km) {
    return (km * 0.621371).toFixed(2);
  }

  if (loading) {
    return (
      <div className="itinerary-loader-cell">
        <div className="spinner"></div>
      </div>
    );
  }

  const totalPages = Math.ceil(itineraries.length / rowsPerPage);

  const Pagination = itineraries.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  // Render History View with Static Data
  if (viewingHistory && historyItinerary) {
    return (
      <div className="admin-table-container">
        <div className="flex justify-between items-center p-3 border-b border-gray-100 bg-white" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid #f3f4f6" }}>
          <button
            onClick={() => {
              setViewingHistory(false);
              setHistoryItinerary(null);
            }}
            className="vendors-back-btn"
            style={{ display: "flex", alignItems: "center", gap: "6px", border: "none", background: "none", cursor: "pointer", fontSize: "14px", fontWeight: "600", color: "#374151" }}
          >
            <ArrowLeft size={18} /> Back to Itineraries
          </button>
          <h3 className="text-base font-semibold text-gray-700" style={{ margin: 0, fontSize: "16px" }}>
            Offset History for {historyItinerary.origin} → {historyItinerary.destination}
          </h3>
          <div style={{ width: "120px" }}></div>
        </div>

        <div className="p-4 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
            <div><strong>Travel Date:</strong> {new Date(historyItinerary.date).toLocaleDateString()}</div>
            <div><strong>Class:</strong> {historyItinerary.class || "Economy"}</div>
            <div><strong>Passengers:</strong> {historyItinerary.passengers || 1}</div>
            <div><strong>Distance:</strong> {historyItinerary.distance} km / {kmToMiles(historyItinerary.distance)} miles</div>
            <div><strong>Emission:</strong> {historyItinerary.emission} kg CO₂</div>
            <div><strong>Offset Amount:</strong> {historyItinerary.offsetAmount} kg</div>
            <div><strong>Trees Planted:</strong> {historyItinerary.numberOfTrees} / {historyItinerary.totalTrees}</div>
            <div><strong>Status:</strong> {(historyItinerary.status || '').charAt(0).toUpperCase() +
              (historyItinerary.status || '').slice(1)}</div>
          </div>
        </div>

        <div className="admin-table-scroll p-4">
          <table className="admin-table">
            <thead className="admin-table-header">
              <tr>
                <th>Date</th>
                <th>Project Types</th>
                <th>Certificate</th>
                <th>Approval</th>
                <th>Offset Status</th>
                <th>Trees Req.</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody className="admin-table-body">
              {historyLoading ? (
                <tr>
                  <td colSpan="7">
                    <div className="itinerary-loader-cell" style={{ display: "flex", justifyContent: "center", padding: "20px" }}>
                      <div className="spinner"></div>
                    </div>
                  </td>
                </tr>
              ) : sortedPastOffsets.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "20px", color: "#6b7280" }}>
                    No offset history records found.
                  </td>
                </tr>
              ) : (
                sortedPastOffsets.map((verification) => {
                  const isPending =
                    !verification.approvelStatus ||
                    verification.approvelStatus === "Pending Verification" ||
                    verification.approvelStatus === "Pending";

                  return (
                    <tr key={verification.id} className="user-row">
                      <td>
                        {verification.uploadDate
                          ? new Date(verification.uploadDate).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                          : "N/A"}
                      </td>
                      <td>{verification.projectTypes || "N/A"}</td>
                      <td>
                        {verification.certificateFile ? (
                          <button
                            type="button"
                            className="admin-btn-manual"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              color: "#2563eb",
                              background: "#eff6ff",
                              border: "1px solid #bfdbfe",
                              padding: "6px 12px",
                              borderRadius: "4px",
                              cursor: "pointer",
                              fontSize: "12px",
                              fontWeight: "600",
                              transition: "all 0.2s"
                            }}
                            onClick={() => {
                              const url = resolveCertificateUrl(verification.certificateFile);
                              if (url) setViewingCertificateUrl(url);
                            }}
                            title="View Certificate"
                          >
                            <Eye size={14} />
                            <span>View</span>
                          </button>
                        ) : (
                          <span style={{ color: "#9ca3af" }}>No File</span>
                        )}
                      </td>
                      <td>
                        <span
                          className="px-2 py-1 text-xs font-semibold rounded-full"
                          style={{
                            backgroundColor:
                              verification.approvelStatus === "Completed" || verification.approvelStatus === "Approved"
                                ? "#d1fae5"
                                : verification.approvelStatus === "Rejected"
                                  ? "#fee2e2"
                                  : "#fef3c7",
                            color:
                              verification.approvelStatus === "Completed" || verification.approvelStatus === "Approved"
                                ? "#065f46"
                                : verification.approvelStatus === "Rejected"
                                  ? "#991b1b"
                                  : "#92400e",
                            padding: "4px 8px",
                            borderRadius: "12px",
                            fontSize: "12px"
                          }}
                        >
                          {verification.approvelStatus || "Pending"}
                        </span>
                      </td>
                      <td>
                        {(Number(verification.emissionOffset || 0) / 1000).toFixed(2)} tonnes / {verification.emissionOffset || 0} kg
                      </td>
                      <td>
                        {verification.treesPlanted || 0}
                      </td>
                      <td>
                        <div className="admin-action-buttons">
                          <button
                            className="admin-btn-manual"
                            style={{
                              color: isPending ? "red" : "#9ca3af",
                              cursor: isPending ? "pointer" : "not-allowed",
                              opacity: isPending ? 1 : 0.6,
                            }}
                            disabled={!isPending}
                            onClick={() => handleDeleteOffsetHistory(verification.id)}
                            title={isPending ? "Delete History Entry" : "Cannot delete - offset is verified"}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Certificate Viewer Modal */}
        {viewingCertificateUrl && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-container" style={{ maxWidth: "800px" }}>
              <div className="admin-modal-header">
                <h3>Certificate Viewer</h3>
                <button onClick={() => setViewingCertificateUrl("")}>
                  <X size={20} />
                </button>
              </div>
              <div className="admin-modal-content" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
                {(() => {
                  const ext = viewingCertificateUrl.split(".").pop()?.toLowerCase();
                  if (ext === "pdf") {
                    return (
                      <iframe
                        src={viewingCertificateUrl}
                        title="Certificate PDF"
                        width="100%"
                        height="500px"
                        style={{ border: "none" }}
                      />
                    );
                  }
                  return (
                    <img
                      src={viewingCertificateUrl}
                      alt="Certificate"
                      style={{ maxWidth: "100%", maxHeight: "500px", objectFit: "contain" }}
                    />
                  );
                })()}
              </div>
              <div className="admin-modal-actions">
                {/* <a
                  href={viewingCertificateUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admin-btn-primary"
                  style={{
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: "8px"
                  }}
                >
                  Download / Open in New Tab
                </a> */}
                <button
                  className="admin-btn-secondary"
                  onClick={() => setViewingCertificateUrl("")}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="admin-table-container">
      {/* Header Toolbar */}
      <div style={{ display: "flex", justifyContent: "end", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid #f3f4f6", background: "white" }}>
        <button
          className="admin-btn-primary"
          onClick={handleOpenAddItinerary}
          style={{ padding: "8px 16px", fontSize: "13px" }}
        >
          <Plus size={16} /> Add Itinerary
        </button>
      </div>

      <div className="admin-table-scroll">
        {!itineraries.length ? (
          <div style={{ padding: "40px 20px", textAlign: "center", color: "#6b7280" }}>
            <p>No itineraries found for this user.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead className="admin-table-header">
              <tr>
                <th>No</th>
                <th className="sortable-header">
                  <div className="sortable-header-content">Travel Date</div>
                </th>
                <th>Route</th>
                <th>Distance</th>
                <th>
                  CO<sub>2</sub>Emissions
                </th>
                <th>Trees Reqd.</th>
                <th>Status</th>
                <th style={{ textAlign: "end" }}>Action</th>
              </tr>
            </thead>
            <tbody className="admin-table-body">
              {Pagination.map((itinerary, index) => (
                <tr
                  key={itinerary.id || itinerary.ItineraryId}
                  className={itinerary.isDemo ? "demo-row" : "user-row"}
                  data-demo={itinerary.isDemo}
                >
                  <td>
                    <div className="id-cell">
                      <span className="itinerary-id">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="date-cell">
                      <div className="trip-detalis">
                        <div className="date-button">
                          {new Date(itinerary.date).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="flight-path">
                      <div className="flight-path-o-d">
                        <div>
                          <span className="origin">{itinerary.origin}</span>
                          <span className="arrow">→</span>
                          <span className="destination">
                            {itinerary.destination}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="miles">
                      {itinerary.distance} km / {kmToMiles(itinerary.distance)} miles
                    </div>
                  </td>

                  <td className="emission-column">
                    <div className="emission-progress">
                      <div
                        className={`offset-percentage ${itinerary.offsetPercentage === 0 ? "offset-position" : ""}`}
                        style={{
                          "--fill-left": `${itinerary.offsetPercentage - 10}%`,
                        }}
                      >
                        {itinerary.offsetPercentage}%
                      </div>

                      <div className="dashboard-progress-container">
                        {/* Progress Bar */}
                        <div
                          className="dashboard-progress-bar"
                          style={{
                            "--fill-width": `${itinerary.offsetPercentage}%`,
                          }}
                          role="progressbar"
                        ></div>
                      </div>

                      {/* End Value */}
                      <div className="end-value" style={{ left: "100%" }}>
                        {itinerary.emission}{" "}
                        kg / {itinerary.emission / 1000} tonnes
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="id-cell cursor-pointer flex flex-col">
                      <span className="itinerary-id">
                        {itinerary.numberOfTrees} / {itinerary.totalTrees}
                      </span>
                    </div>
                  </td>

                  <td>
                    <div className="status-column">
                      <div
                        className={`rag-indicator ${getRAGStatus(itinerary)}`}
                      ></div>
                    </div>
                  </td>

                  <td>
                    <div className="admin-action-buttons">
                      {/* <button
                        className="admin-btn-manual"
                        onClick={() => handleViewItinerary(itinerary)}
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button> */}
                      <button
                        className="admin-btn-manual"
                        onClick={() => handleOpenUploadModal(itinerary)}
                        disabled={itinerary.status === "completed"}
                        style={{
                          cursor: itinerary.status === "completed" ? "not-allowed" : "pointer",
                          opacity: itinerary.status === "completed" ? 0.6 : 1,
                        }}
                        title={
                          itinerary.status === "completed"
                            ? "Offset Completed"
                            : "Upload Offset Certificate"
                        }
                      >
                        <Upload size={18} />
                      </button>
                      <button
                        className="admin-btn-manual"
                        onClick={() => handleViewHistory(itinerary)}
                        title="View History"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        className="admin-btn-manual"
                        onClick={() => {
                          if (itinerary.is_pending) {
                            setEditingItinerary(itinerary);
                          } else {
                            showToast.error(
                              "This itinerary cannot be edited. It has offsets.",
                            );
                          }
                        }}
                        disabled={!itinerary.is_pending}
                        title={
                          itinerary.is_pending
                            ? "Edit Itinerary"
                            : "Cannot edit - has offsets"
                        }
                        style={{
                          color: itinerary.is_pending ? "" : "#9ca3af",
                          cursor: itinerary.is_pending
                            ? "pointer"
                            : "not-allowed",
                          opacity: itinerary.is_pending ? 1 : 0.6,
                        }}
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        className="admin-btn-manual"
                        onClick={() => {
                          if (itinerary.is_pending) {
                            handleItinerary(itinerary);
                          } else {
                            showToast.error(
                              "This itinerary cannot be deleted. It has offsets.",
                            );
                          }
                        }}
                        title={
                          itinerary.is_pending
                            ? "Delete Itinerary"
                            : "Cannot delete - has offsets"
                        }
                        style={{
                          color: itinerary.is_pending ? "red" : "#9ca3af",
                          cursor: itinerary.is_pending
                            ? "pointer"
                            : "not-allowed",
                          opacity: itinerary.is_pending ? 1 : 0.6,
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {totalPages > 1 && itineraries.length > 0 && (
          <div className="admin-pagination">
            <button
              className="admin-pagination-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Previous
            </button>

            <span className="admin-pagination-info">
              Page {currentPage} of {totalPages}
            </span>

            <button
              className="admin-pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Upload Offset Certificate Modal */}
      {showUploadCertificateModal && selectedItinerary && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container" style={{ maxWidth: "600px" }}>
            <div className="admin-modal-header">
              <h3>Upload Offset Certificate</h3>
              <button onClick={() => {
                setShowUploadCertificateModal(false);
                setSelectedItinerary(null);
              }}>
                <X size={20} />
              </button>
            </div>
            <div className="admin-modal-content">
              <div style={{ marginBottom: "16px", background: "#f3f4f6", padding: "12px", borderRadius: "6px" }}>
                <p style={{ margin: 0, fontSize: "14px", color: "#374151" }}>
                  <strong>Route:</strong> {selectedItinerary.origin} → {selectedItinerary.destination}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#374151" }}>
                  <strong>CO₂ Emissions:</strong> {selectedItinerary.emission} kg
                </p>
              </div>

              <form onSubmit={handleUploadCertificateSubmit} className="admin-add-itinerary-form">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", fontSize: "14px" }}>Projects Name</label>
                    <select
                      value={selectedVendor}
                      onChange={(e) => {
                        const value = e.target.value;
                        setSelectedVendor(value);
                        setSelectedProjectTypes([]);
                        if (value === "Others") {
                          setProjectTypes(["Others"]);
                          setSelectedProjectTypes(["Others"]);
                          return;
                        }
                        const types = vendorMap[value] || [];
                        const sorted = [
                          ...types.filter((t) => t.toLowerCase() !== "others"),
                          ...types.filter((t) => t.toLowerCase() === "others"),
                        ];
                        setProjectTypes(sorted);
                      }}
                      style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db" }}
                    >
                      <option value="">Select Project Name</option>
                      {Object.keys(vendorMap).map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                      <option value="Others">Others</option>
                    </select>
                  </div>

                  <div style={{ position: "relative" }}>
                    <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", fontSize: "14px" }}>Project Type</label>
                    <div
                      onClick={() => {
                        if (selectedVendor === "Others" || !selectedVendor) return;
                        setShowProjectTypeDropdown((prev) => !prev);
                      }}
                      style={{
                        minHeight: "42px",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #d1d5db",
                        background: selectedVendor === "Others" || !selectedVendor ? "#f3f4f6" : "white",
                        cursor: selectedVendor === "Others" || !selectedVendor ? "not-allowed" : "pointer",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "6px",
                        alignItems: "center"
                      }}
                    >
                      {selectedProjectTypes.length === 0 ? (
                        <span style={{ color: "#9ca3af", fontSize: "14px" }}>Select project types</span>
                      ) : (
                        selectedProjectTypes.map((type) => (
                          <span
                            key={type}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              background: "#d1fae5",
                              color: "#065f46",
                              padding: "2px 8px",
                              borderRadius: "4px",
                              fontSize: "12px",
                              fontWeight: "500"
                            }}
                          >
                            {type}
                            {selectedVendor !== "Others" && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedProjectTypes((prev) => prev.filter((t) => t !== type));
                                }}
                                style={{ border: "none", background: "transparent", color: "#065f46", fontWeight: "bold", cursor: "pointer", padding: "0 2px" }}
                              >
                                ×
                              </button>
                            )}
                          </span>
                        ))
                      )}
                    </div>

                    {selectedVendor && selectedVendor !== "Others" && showProjectTypeDropdown && (
                      <div style={{ position: "absolute", top: "100%", left: 0, right: 0, background: "white", border: "1px solid #d1d5db", borderRadius: "6px", zIndex: 1000, maxHeight: "200px", overflowY: "auto", boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)" }}>
                        {projectTypesWithOthers.map((type) => {
                          const isSelected = selectedProjectTypes.includes(type);
                          return (
                            <div
                              key={type}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProjectTypes((prev) => prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]);
                                setShowProjectTypeDropdown(false);
                              }}
                              style={{
                                padding: "10px 12px",
                                cursor: "pointer",
                                fontSize: "14px",
                                background: isSelected ? "#e0f2fe" : "white",
                                color: isSelected ? "#0369a1" : "#374151"
                              }}
                            >
                              {type}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", fontSize: "14px" }}>Upload Offset Certificate (PDF / Image)</label>
                  <div style={{ border: "2px dashed #d1d5db", borderRadius: "8px", padding: "20px", textAlign: "center", cursor: "pointer" }}>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => setUploadedFile(e.target.files[0])}
                      style={{ display: "none" }}
                      id="modal-certificate-upload"
                    />
                    <label htmlFor="modal-certificate-upload" style={{ cursor: "pointer" }}>
                      <Upload size={32} style={{ margin: "0 auto 8px", color: "#6b7280" }} />
                      <div style={{ fontSize: "14px", color: "#374151" }}>
                        {uploadedFile ? uploadedFile.name : "Click to select certificate file"}
                      </div>
                      <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
                        PDF, JPG, PNG up to 5MB
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "6px", fontWeight: "600", fontSize: "14px" }}>Remarks / Comments</label>
                  <textarea
                    placeholder="Enter remarks/comments"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid #d1d5db", minHeight: "80px" }}
                  />
                </div>

                <div className="admin-modal-actions" style={{ marginTop: "24px" }}>
                  <button
                    type="submit"
                    className="admin-btn-primary"
                    disabled={isUploading}
                    style={{ minWidth: "100px" }}
                  >
                    {isUploading ? <Loader className="dashboard-btn-spinner" /> : "Upload"}
                  </button>
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={() => {
                      setShowUploadCertificateModal(false);
                      setSelectedItinerary(null);
                    }}
                    disabled={isUploading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Itinerary Details Modal */}
      {showDetailModal && selectedItinerary && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>Itinerary Details</h3>
              <button onClick={() => setShowDetailModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="admin-modal-content">
              <div className="admin-user-details">
                <div>
                  <h4 className="sub-heading-color">Flight Information</h4>
                  <div className="admin-detail-grid">
                    <div className="admin-detail-item">
                      <Plane size={14} className="inline mr-1" />{" "}
                      <strong>Route:</strong> {selectedItinerary.origin} →{" "}
                      {selectedItinerary.destination}
                    </div>
                    <div className="admin-detail-item">
                      <Calendar size={14} className="inline mr-1" />{" "}
                      <strong>Travel Date:</strong>{" "}
                      {new Date(selectedItinerary.date).toLocaleDateString()}
                    </div>
                    <div className="admin-detail-item">
                      <Briefcase size={14} className="inline mr-1" />{" "}
                      <strong>Class:</strong>{" "}
                      {selectedItinerary.class || "Economy"}
                    </div>
                    <div className="admin-detail-item">
                      <strong>Airline:</strong>{" "}
                      {selectedItinerary.airline || "Unknown"}
                    </div>
                    <div className="admin-detail-item">
                      <strong>Flight Code:</strong>{" "}
                      {selectedItinerary.flightcode || "N/A"}
                    </div>
                    <div className="admin-detail-item">
                      <Users size={14} className="inline mr-1" />{" "}
                      <strong>Passengers:</strong>{" "}
                      {selectedItinerary.passengers || 1}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="sub-heading-color">
                    Emission & Offset Details
                  </h4>
                  <div className="admin-detail-grid">
                    <div className="admin-detail-item">
                      <MapPin size={14} className="inline mr-1" />{" "}
                      <strong>Distance:</strong>{" "}
                      {selectedItinerary.distance} km / {kmToMiles(selectedItinerary.distance)} miles
                    </div>
                    <div className="admin-detail-item">
                      <strong>Total Emission:</strong>{" "}
                      {selectedItinerary.emission} kg CO₂
                    </div>
                    <div className="admin-detail-item">
                      <strong>Offset Amount:</strong>{" "}
                      {selectedItinerary.offsetAmount} kg
                    </div>
                    <div className="admin-detail-item">
                      <strong>Offset Progress:</strong>{" "}
                      {selectedItinerary.offsetPercentage}%
                    </div>
                    <div className="admin-detail-item">
                      <strong>Trees Planted:</strong>{" "}
                      {selectedItinerary.numberOfTrees} /{" "}
                      {selectedItinerary.totalTrees}
                    </div>
                    <div className="admin-detail-item flex items-center gap-1">
                      <strong>Status:</strong>
                      <div
                        className={`rag-indicator ${getRAGStatus(selectedItinerary)}`}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="admin-modal-actions">
              <button
                className="admin-btn-secondary"
                onClick={() => setShowDetailModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Viewer Modal */}
      {viewingCertificateUrl && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container" style={{ maxWidth: "800px" }}>
            <div className="admin-modal-header">
              <h3>Certificate Viewer</h3>
              <button onClick={() => setViewingCertificateUrl("")}>
                <X size={20} />
              </button>
            </div>
            <div className="admin-modal-content" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
              {(() => {
                const ext = viewingCertificateUrl.split(".").pop()?.toLowerCase();
                if (ext === "pdf") {
                  return (
                    <iframe
                      src={viewingCertificateUrl}
                      title="Certificate PDF"
                      width="100%"
                      height="500px"
                      style={{ border: "none" }}
                    />
                  );
                }
                return (
                  <img
                    src={viewingCertificateUrl}
                    alt="Certificate"
                    style={{ maxWidth: "100%", maxHeight: "500px", objectFit: "contain" }}
                  />
                );
              })()}
            </div>
            <div className="admin-modal-actions">
              <a
                href={viewingCertificateUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="admin-btn-primary"
                style={{
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: "8px"
                }}
              >
                Download / Open in New Tab
              </a>
              <button
                className="admin-btn-secondary"
                onClick={() => setViewingCertificateUrl("")}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {(addingItinerary || editingItinerary) && (
        <ItineraryForm
          userId={selectedUser.id}
          editData={editingItinerary}
          onSubmit={() => {
            fetchItineraries(false);
            setAddingItinerary(false);
            setEditingItinerary(null);
          }}
          onCancel={() => {
            setAddingItinerary(false);
            setEditingItinerary(null);
          }}
        />
      )}

      {deleteLoading && (
        <div className="deleteLoading">
          <Loader className="dashboard-btn-spinner" />
        </div>
      )}
    </div>
  );
};

export default Userltineray;
