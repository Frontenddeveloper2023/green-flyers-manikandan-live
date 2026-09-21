// src/components/admin/AdminVerification.jsx
import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
  CheckCircle,
  XCircle,
  Search,
  Download,
  Eye,
  User,
  Calendar,
  Plane,
  Flag,
  Edit,
  ArrowLeft,
  Trash2,
  Home,
  ArrowRight,
  Loader,
} from "lucide-react";
import { MdOutlineDomainVerification } from "react-icons/md";
import { showToast } from "../../utils/toast";
import VerifyCerificate from "./VerifyCerificate";
import verificationTickMark from "/verification-tick-mark.png";
import verificationTickMark2 from "/verification-tick-mark(2).png";
import Swal from "sweetalert2";
import {
  offsetsVerification,
  deleteOffsetsVerification,
  emailSend,
  deleteOffsetsEmail,
  UpdateTreeOffsets,
  getTreeOffsets,
  notificationSend,
} from "../../api/adminService";

const AdminVerification = () => {
  const [adminVerifications, setAdminVerifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVerification, setSelectedVerification] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [isVerifyCerificateOpen, setIsVerifyCerificateOpen] = useState(false);
  const [internalActiveTab, setInternalActiveTab] = useState("pending");
  const [sortOrder, setSortOrder] = useState("asc"); // asc | desc
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [decision, setDecision] = useState(null);
  // null | "Approved" | "Rejected"

  const TAB_STATUS_MAP = {
    pending: ["Pending Verification"],
    approved: ["Completed", "Rejected", "Verified"],
  };

  const [treeOffsetsValue, setTreeOffsetsValue] = useState(0);
  const [saveTimeout, setSaveTimeout] = useState(null);

  const verifiyIcon = useState("verificationTickMark");

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, internalActiveTab]);

  useEffect(() => {
    fetchVerifications(); // initial fetch

    const interval = setInterval(() => {
      fetchVerifications(true);
    }, 10000); // every 10 seconds

    return () => clearInterval(interval); // cleanup on unmount
  }, []);

  useEffect(() => {
    fetchTreeOffsetValue();
  }, []);

  useEffect(() => {
    if (!selectedVerification) return;

    const updated = adminVerifications.find(
      (v) => v.id === selectedVerification.id,
    );

    if (updated) {
      setSelectedVerification(updated);
    }
  }, [adminVerifications]);

  const fetchVerifications = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const response = await offsetsVerification();

      if (
        response.status === 200 &&
        response.data?.status === true &&
        Array.isArray(response.data?.data)
      ) {
        const normalizedData = response.data.data.map((item) => ({
          id: item.id,
          itineraryId: item.ItineraryId,
          userId: item.userId,

          userName: item.user?.userName || "N/A",
          userEmail: item.user?.userEmail || "",

          flight: `${item.itinerary?.origin || "N/A"} → ${item.itinerary?.destination || "N/A"}`,
          departureDate: item.itinerary?.date
            ? item.itinerary.date.split(" ")[0].split("-").reverse().join("-")
            : "N/A",

          status: item.itinerary?.status || "pending",
          flagStatus: item.approvelStatus === "Approved" ? "green" : "amber",
          approvelStatus: item.approvelStatus,

          emission: item.itinerary?.emission || 0,
          emissionUnit: "kg",
          treesPlanted: item.itinerary?.numberOfTrees || 0,
          offsetAmount: item.itinerary?.offsetAmount || 0,
          offsetPercentage: item.itinerary?.offsetPercentage || 0,

          note: item.note,
          count: item.count,
          comments: item.comments,

          projectsContributed: item.projectsContributed || "N/A",
          projectTypes: item.projectTypes,

          certificateFile: item.certificateFile ? item.certificateFile : null,
        }));

        setAdminVerifications(normalizedData);
      } else {
        console.warn("Verification API returned no data:", response.data);
        setAdminVerifications([]);
      }
    } catch (error) {
      console.error("Verification fetch error:", error);
      const errorMsg =
        error.response?.data?.message ||
        "Something went wrong while fetching verifications";
      showToast.error(errorMsg);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  const fetchTreeOffsetValue = async () => {
    try {
      const res = await getTreeOffsets();

      if (res.status === 200 && res.data.treeOffsetsValue !== undefined) {
        setTreeOffsetsValue(res.data.treeOffsetsValue);
      }
    } catch (error) {
      console.error("Failed to fetch tree offset value", error);
      const errorMsg =
        error.response?.data?.message || "Failed to load tree offset value";
      showToast.error(errorMsg);
    }
  };

  const saveTreeOffset = async (value) => {
    try {
      await UpdateTreeOffsets({
        treeOffsetsValue: Number(value),
      });

      showToast.success("Tree offset updated");
    } catch (error) {
      console.error(error);
      const errorMsg =
        error.response?.data?.message || "Failed to update tree offset";
      showToast.error(errorMsg);
    }
  };

  const handleTreeOffsetChange = (e) => {
    const value = e.target.value;

    setTreeOffsetsValue(value);

    // 🛑 clear previous debounce timer
    if (saveTimeout) {
      clearTimeout(saveTimeout);
    }

    // ⏱ debounce API call (500ms)
    const timeout = setTimeout(() => {
      if (value !== "" && value >= 0) {
        saveTreeOffset(value);
      }
    }, 500);

    setSaveTimeout(timeout);
  };

  const getRAGStatus = (itinerary) => {
    const percentage = Number(itinerary) || 0;

    if (percentage === 0) return "red";
    if (percentage > 0 && percentage < 100) return "amber";
    if (percentage >= 100) return "green";

    return "red";
  };

  const refresh = () => {
    // window.location.reload(); // 🔥 refreshes entire website
    fetchVerifications();
  };

  // Updated filter function
  const filteredVerifications = (adminVerifications || [])
    .filter((verification) => {
      const searchLower = searchTerm.toLowerCase();

      const ragStatus = getRAGStatus(verification.offsetPercentage);

      // ✅ match tab → backend status
      const allowedStatuses = TAB_STATUS_MAP[internalActiveTab] || [];

      // Filter out "Green" status (completed) from pending tab
      if (internalActiveTab === "pending" && ragStatus === "green") {
        return false;
      }

      return (
        allowedStatuses.includes(verification.approvelStatus) &&
        (searchTerm === "" ||
          verification.userName.toLowerCase().includes(searchLower) ||
          verification.departureDate.toLowerCase().includes(searchLower) ||
          verification.flight.toLowerCase().includes(searchLower) ||
          verification.userEmail.toLowerCase().includes(searchLower) ||
          ragStatus.includes(searchLower))
      );
    })
    .sort((a, b) => {
      const toDate = (str) => {
        const [d, m, y] = str.split("-");
        return new Date(`${y}-${m}-${d}`);
      };

      return sortOrder === "asc"
        ? toDate(a.departureDate) - toDate(b.departureDate)
        : toDate(b.departureDate) - toDate(a.departureDate);
    });

  const personalizeTemplate = (html, verification) => {
    return html
      .replace(/{{name}}/g, verification.userName || "User")
      .replace(/{{flight}}/g, verification.flight || "")
      .replace(/{{date}}/g, verification.departureDate || "");
  };

  const formatEmailHTML = (message = "") => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Green Flyers Club Notification</title>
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
              <p style="font-size:15px;color:#333;line-height:1.6;margin-top:0;">
                ${String(message).trim().replace(/\n/g, "<br />")}
              </p>

              <p style="font-size:14px;color:#333;margin-top:30px;">
                Regards,<br />
                <strong>Green Flyers Club Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="
              padding:16px 32px;
              background:#fafafa;
              border-top:1px solid #eaeaea;
              font-size:12px;
              color:#777;
              text-align:center;
            ">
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

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
  };

  const handleVerifyOpen = (verification) => {
    setSelectedVerification(verification);
    setIsVerifyCerificateOpen(true);
  };

  const handleUserNameClick = (verification) => {
    setSelectedVerification(verification);
    setShowUserDetails(true);
  };

  const handleDeleted = (verification) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This offset verification will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        setDeleteLoading(true);

        // 1️⃣ Send notification (non-critical)
        await notificationSend({
          singleitinerary_id: verification.id,
          user_id: verification.userId,
          title: "Deleted",
          message: `Your offset certification request for your trip ${verification.flight} on ${verification.departureDate} has been deleted.`,
          status: "deleted",
          update_date: new Date().toISOString(),
        });

        // 2️⃣ Delete verification (CRITICAL)
        const deleteRes = await deleteOffsetsVerification(verification.id);

        if (!(deleteRes.status === 200 || deleteRes.status === 204)) {
          showToast.error("Failed to delete record");
          return;
        }

        // 3️⃣ Update UI immediately
        setAdminVerifications((prev) =>
          prev.filter((item) => item.id !== verification.id),
        );

        showToast.success("Verification deleted successfully");

        // 4️⃣ Email (NON-CRITICAL)
        try {
          const templateRes = await deleteOffsetsEmail();
          const subject = templateRes?.data?.data?.subject;
          let message = templateRes?.data?.data?.message;

          if (subject && message) {
            message = personalizeTemplate(message, verification);
            message = formatEmailHTML(message);

            await emailSend({
              emailId: verification.userEmail,
              subject,
              message,
            });
          }
        } catch (emailError) {
          console.warn("Email failed:", emailError);
          showToast.warning("Deleted successfully, but email failed to send");
        }
      } catch (error) {
        console.error("Delete error:", error);
        const errorMsg =
          error.response?.data?.message || "Delete failed. Please try again.";
        showToast.error(errorMsg);
      } finally {
        setDeleteLoading(false);
      }
    });
  };

  const handleTabChange = (tab) => {
    setInternalActiveTab(tab);
  };

  const formatDate = (dateStr) => {
    try {
      if (!dateStr) return "N/A";

      // Convert "DD-MM-YYYY" → "YYYY-MM-DD"
      const [day, month, year] = dateStr.split("-");
      const validDate = new Date(`${year}-${month}-${day}`);

      return validDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  const handleExportReports = () => {
    const allowedStatuses = TAB_STATUS_MAP[internalActiveTab] || [];

    const filtered = adminVerifications.filter((v) =>
      allowedStatuses.includes(v.approvelStatus),
    );

    if (filtered.length === 0) {
      alert(`No ${internalActiveTab} records to export!`);
      return;
    }

    const exportData = filtered.map((v, index) => ({
      "SI.No": index + 1,
      "User Name": v.userName,
      "User Email": v.userEmail || "",
      "User ID": v.userId || "",
      "Flight Route": v.flight,
      "Departure Date": v.departureDate,
      "Approval Status": v.approvelStatus,
      "Offset %": v.offsetPercentage,
      Emission: `${v.emission} ${v.emissionUnit}`,
      "Trees Planted": v.treesPlanted,
      "Offset Amount": v.offsetAmount,
      "Itinerary ID": v.itineraryId,
      Certificate: `${import.meta.env.VITE_IMAGE_API_URL}${v.certificateFile}`,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 25 },
      { wch: 30 },
      { wch: 15 },
      { wch: 30 },
      { wch: 18 },
      { wch: 20 },
      { wch: 15 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 25 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Verification Reports");

    XLSX.writeFile(workbook, `VerificationReports_${internalActiveTab}.xlsx`);
  };

  const totalPages = Math.ceil(filteredVerifications.length / rowsPerPage);

  const paginatedVerifications = filteredVerifications.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  return (
    <div className="admin-verification-panel">
      <div className="admin-dashboard-header flex justify-between items-center text-[12px]">
        <h1 className="">Offset Certificate Verification</h1>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div className="div">Verification</div>
        </div>
      </div>

      {!isVerifyCerificateOpen && (
        <div className="admin-section-header">
          {/* <h2>Offset Certificate Verification</h2> */}
          <div className="admin-action-buttons">
            <div className="admin-btn-secondary">
              1 Tree :
              <input
                type="number"
                className="admin-trees-input"
                min={0}
                value={treeOffsetsValue}
                onChange={handleTreeOffsetChange}
                onWheel={(e) => e.target.blur()}
              />
              <div>
                kg of CO<sub>2</sub>
              </div>
            </div>

            <button
              className="admin-btn-secondary"
              onClick={handleExportReports}
            >
              <Download size={16} />
              Export Reports
            </button>
          </div>
        </div>
      )}

      {isVerifyCerificateOpen && (
        <div className="back-container">
          <button
            onClick={() => setIsVerifyCerificateOpen(false)}
            className="vendors-back-btn"
          >
            <ArrowLeft size={20} /> Back
          </button>

          <div className="offset-details">
            <span>{selectedVerification.userName} /</span>
            <span> {formatDate(selectedVerification.departureDate)} </span>
          </div>
        </div>
      )}

      {isVerifyCerificateOpen ? (
        <VerifyCerificate
          selectedVerification={selectedVerification}
          setSelectedVerification={setSelectedVerification}
          onSubmit={refresh}
          treeOffsetsValue={treeOffsetsValue}
        />
      ) : (
        <div className="admin-table-container">
          {/* Search and Filters */}
          <div className="admin-controls">
            <div className="verification-tabs-wrapper">
              <div className="verification-tabs-navigation">
                <button
                  className={`verification-tab-btn ${internalActiveTab === "pending" ? "verification-tab-active" : ""}`}
                  onClick={() => handleTabChange("pending")}
                >
                  Pending Verification
                </button>

                <button
                  className={`verification-tab-btn ${internalActiveTab === "approved" ? "verification-tab-active" : ""}`}
                  onClick={() => handleTabChange("approved")}
                >
                  Approved
                </button>
              </div>
            </div>

            <div className="admin-table-controls">
              <div className="admin-search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search by name, red, amber..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="admin-table-scroll">
              {loading ? (
                <div className="itinerary-loader-cell">
                  <div className="spinner"></div>
                </div>
              ) : paginatedVerifications.length === 0 ? (
                <div className="admin-table-empty">
                  <p>
                    No verification requests found.{" "}
                    {searchTerm && "Try adjusting your search."}
                  </p>
                </div>
              ) : (
                <>
                  <table className="admin-table">
                    <thead className="admin-table-header">
                      <tr>
                        <th className="admin-table-col-id">No</th>
                        <th className="admin-table-col-user">User</th>
                        <th className="admin-table-col-flight">
                          <button
                            className="sort-arrow-btn"
                            onClick={toggleSortOrder}
                          >
                            Flight Details {sortOrder === "asc" ? "↑" : "↓"}
                          </button>
                        </th>
                        <th className="admin-table-col-flag">Offset status</th>
                        {internalActiveTab !== "approved" && (
                          <th className="admin-table-col-actions">Actions</th>
                        )}
                      </tr>
                    </thead>

                    <tbody className="admin-table-body">
                      {paginatedVerifications.map((verification, index) => (
                        <tr key={verification.id} className="admin-table-row">
                          <td className="admin-table-col-id">
                            {(currentPage - 1) * rowsPerPage + index + 1}
                          </td>

                          <td className="admin-table-col-user">
                            <button
                              className="admin-user-link"
                              onClick={() => handleUserNameClick(verification)}
                              title="View User Details"
                            >
                              <User size={14} /> {verification.userName}
                            </button>
                          </td>

                          <td className="admin-table-col-flight">
                            <div className="admin-flight-route">
                              <Plane size={14} /> {verification.flight}
                            </div>
                            <div className="admin-itinerary-id">
                              {verification.departureDate}
                            </div>
                          </td>

                          <td className="admin-table-col-flag">
                            <div
                              className={`rag-indicator ${getRAGStatus(verification.offsetPercentage)}`}
                            ></div>
                          </td>

                          {internalActiveTab !== "approved" && (
                            <td className="admin-table-col-actions">
                              <div className="admin-action-buttons">
                                {verification.approvelStatus === "Completed" ||
                                verification.approvelStatus === "Rejected" ? (
                                  // ✅ MARKED (no icon, no click)
                                  <span
                                    className="text-xs font-semibold"
                                    style={{ color: "#9ca3af" }}
                                  >
                                    MARKED
                                  </span>
                                ) : (
                                  // ✅ Verify icon ONLY for pending
                                  <button
                                    className="admin-btn-manual"
                                    onClick={() =>
                                      handleVerifyOpen(verification)
                                    }
                                    title="Verify Certificate"
                                    style={{ color: "green" }}
                                  >
                                    <div className="verificationTickMark-Icon">
                                      <img
                                        src={verificationTickMark}
                                        alt="verificationTickMark"
                                        className="icon-default"
                                      />
                                      <img
                                        src={verificationTickMark2}
                                        alt="verificationTickMark-hover"
                                        className="icon-hover"
                                      />
                                    </div>
                                  </button>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {totalPages > 1 && (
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
                </>
              )}
            </div>
          </div>

          {/* User Details Modal */}
          {showUserDetails && selectedVerification && (
            <div className="admin-modal-overlay">
              <div className="admin-modal-container">
                <div className="admin-modal-header">
                  <h3>User & Travel Details</h3>
                  <button onClick={() => setShowUserDetails(false)}>×</button>
                </div>
                <div className="admin-modal-content">
                  <div className="admin-user-details">
                    <div>
                      <h4 className="sub-heading-color">User Information</h4>
                      <div className="admin-detail-grid">
                        <div className="admin-detail-item">
                          <strong>Name:</strong> {selectedVerification.userName}
                        </div>
                        <div className="admin-detail-item">
                          <strong>Email:</strong>{" "}
                          {selectedVerification.userEmail}
                        </div>
                        <div className="admin-detail-item">
                          <strong>User ID:</strong>{" "}
                          {selectedVerification.userId}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="sub-heading-color">Travel Information</h4>
                      <div className="admin-detail-grid">
                        <div className="admin-detail-item">
                          <strong>Itinerary ID:</strong>{" "}
                          {selectedVerification.itineraryId}
                        </div>
                        <div className="admin-detail-item">
                          <strong>Flight Route:</strong>{" "}
                          {selectedVerification.flight}
                        </div>
                        <div className="admin-detail-item">
                          <strong>Departure Date:</strong>{" "}
                          {selectedVerification.departureDate}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="sub-heading-color">
                        Carbon Emission Details
                      </h4>
                      <div className="admin-detail-grid">
                        <div className="admin-detail-item">
                          <strong>Total Emission:</strong>{" "}
                          {selectedVerification.emission} kg /{" "}
                          {selectedVerification.emission / 1000} tonnes
                        </div>
                        <div className="admin-detail-item">
                          <strong>Trees Planted:</strong>{" "}
                          {selectedVerification.treesPlanted} trees
                        </div>
                        <div className="admin-detail-item">
                          <strong>Offset Amount:</strong>{" "}
                          {selectedVerification.offsetAmount}{" "}
                          {selectedVerification.emissionUnit}
                        </div>
                        <div className="admin-detail-item">
                          <strong>Offset Status:</strong>
                          {/* <span
                                                            className="admin-flag-badge"
                                                            style={{
                                                                backgroundColor: getFlagColor(selectedVerification.flagStatus),
                                                                color: 'white'
                                                            }}
                                                        >
                                                            {getFlagDot(selectedVerification.flagStatus)}
                                                        </span> */}
                          <span>{selectedVerification.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="admin-modal-actions">
                  {/* <button
                                        className="admin-btn-primary"
                                        onClick={() => {
                                            setShowUserDetails(false);
                                            // handleManualUpdate(selectedVerification);
                                            handleVerifyOpen(selectedVerification)
                                        }}
                                    >
                                        Update Offset
                                    </button> */}
                  <button
                    className="admin-btn-secondary"
                    onClick={() => setShowUserDetails(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {deleteLoading && (
        <div className="deleteLoading">
          <Loader className="dashboard-btn-spinner" />
        </div>
      )}
    </div>
  );
};

export default AdminVerification;
