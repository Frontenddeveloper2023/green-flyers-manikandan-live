// src/components/admin/AdminVerification.jsx
import React, { useEffect, useState } from "react";
import { showToast } from "../../utils/toast";
import Swal from "sweetalert2";
import {
  UpdateOffsets,
  pastOffsets,
  notificationSend,
  itinarerayList,
  extraOffsets,
  emailSend,
  downloadOffsetsCertificate,
} from "../../Redux";
import { VscGitStashApply } from "react-icons/vsc";
import checkIcon from "/check.png";
import { Loader, X } from "lucide-react";
import "./admin.css";

const VerifyCerificate = ({
  selectedVerification,
  onSubmit,
  treeOffsetsValue,
}) => {
  const [loading, setLoading] = useState(false);
  const [approveName, setApproveName] = useState("");
  const [manualUpdateData, setManualUpdateData] = useState({
    treesOffset: "",
    co2Offset: "",
    notes: "",
  });
  const isPastOrTodayTrip = (dateStr) => {
    if (!dateStr) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tripDate = new Date(dateStr.replace(" ", "T"));
    tripDate.setHours(0, 0, 0, 0);

    return tripDate <= today;
  };

  const [isViewOpen, setIsViewOpen] = useState(false);
  const [internalActiveTab, setInternalActiveTab] = useState("view");
  const [pastOffset, setPastOffSet] = useState([]);
  const [selectedCertificate, setSelectedCertificate] = useState("");
  const [successFully, setsuccessFully] = useState(false);
  const [itineraries, setItineraries] = useState([]);
  const [extraOffsetsValue, SetExtraOffsetsValue] = useState({});
  const [userExtraOffsetsValue, setUserExtraOffsetsValue] = useState(0);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [extraOffsetsLoading, setExtraOffsetsLoading] = useState(false);
  const [rowLoading, setRowLoading] = useState({});

  useEffect(() => {
    const fetchPastOffsets = async () => {
      if (!selectedVerification || internalActiveTab !== "past") return;

      try {
        setLoading(true);

        const response = await pastOffsets(
          selectedVerification.userId,
          selectedVerification.itineraryId,
        );

        if (response.status === 200) {
          setPastOffSet(response.data.data || []);
        } else {
          setPastOffSet([]);
        }
      } catch (error) {
        console.error("Past offset fetch error:", error);
        setPastOffSet([]);
        const errorMsg =
          error?.response?.data?.message || "Failed to load offset history";
        showToast.error(errorMsg);
      } finally {
        setLoading(false);
      }
    };

    fetchPastOffsets();
  }, [internalActiveTab, selectedVerification]);

  const sortedVerification = [...pastOffset].sort((a, b) => {
    return new Date(b.uploadDate) - new Date(a.uploadDate);
  });

  useEffect(() => {
    if (isViewOpen) {
      setLoading(true);
    }
  }, [isViewOpen, selectedCertificate]);

  const fetchItineraries = async () => {
    setLoading(true);
    try {
      const response = await itinarerayList(selectedVerification.userId);

      // ✅ Correct structure check
      if (
        response.status === 200 &&
        response.data?.status === true &&
        Array.isArray(response.data.data)
      ) {
        // Filter future trips
        const filtered = response.data.data.filter(
          (item) => isPastOrTodayTrip(item.date) && item.status !== "completed",
        );
        setItineraries(filtered);
      } else {
        setItineraries([]);
      }
      setsuccessFully(true);
    } catch (error) {
      console.error(error);
      const errorMsg =
        error?.response?.data?.message || "Failed to load itineraries";
      showToast.error(errorMsg);
      setItineraries([]);
    } finally {
      setLoading(false);
    }
  };

  const formatEmailHTML = (message) => `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f4f6f8;font-family:Arial">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:40px 0">
        <table width="600" style="background:#fff;border-radius:8px">
          <tr>
            <td style="padding:16px 24px;border-bottom:1px solid #eee">
              <h2 style="margin:0;color:#2e7d32">Green Flyers Club</h2>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 32px 32px;color:#333;line-height:1.6">
              <div style="margin-top:0;">
                ${String(message).trim().replace(/\n/g, "<br />")}
              </div>
              <br/><br/>
              Regards,<br/>
              <strong>Green Flyers Club Team</strong>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const updateManualOffset = async () => {
    const trees = Number(manualUpdateData.treesOffset);

    if (!trees || trees <= 0) {
      showToast.error("Please enter a valid number of trees");
      return;
    }
    if (!selectedVerification) return;

    if (selectedVerification.count > 0) {
      showToast.error("This certificate is already updated");
      return;
    }

    if (manualUpdateData.treesOffset < 1) {
      showToast.error("Enter Tree Count More then 1");
      return;
    }
    Swal.fire({
      title: "Confirm Update",
      text: "Are you sure you want to update this emission offset?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#10B981",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, update",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        setLoading(true);

        // const emissionKg = selectedVerification.emission;
        // const treeKg = treeOffsetsValue;

        // const treesEntered = manualUpdateData.treesOffset;

        // // Trees required to fully offset
        // const totalTreesRequired = Math.ceil(emissionKg / treeKg);

        // // Trees used for this itinerary
        // const treesUsed = Math.min(treesEntered, totalTreesRequired);

        // // Extra trees (credit)
        // const extraTrees = Math.max(treesEntered - totalTreesRequired, 0);

        // // KG calculations
        // const offsetKgApplied = treesUsed * treeKg;
        // const extraKgCredit = extraTrees * treeKg;

        const payload = {
          approvelStatus: "Completed", // ✅ correct value
          emissionOffset: manualUpdateData.co2Offset,
          treesPlanted: manualUpdateData.treesOffset,
          ItineraryId: selectedVerification.itineraryId,
          count: 1,
        };

        // const payload = {
        //     approvelStatus: "Completed",
        //     emissionOffset: offsetKgApplied,     // ✅ calculated
        //     treesPlanted: treesUsed,              // ✅ trees used
        //     // extraTrees: extraTrees,               // ✅ optional (recommended)
        //     // extraOffsetKg: extraKgCredit,          // ✅ optional
        //     ItineraryId: selectedVerification.itineraryId,
        //     count: 1,
        // };

        const response = await UpdateOffsets(selectedVerification.id, payload);

        if (response?.data?.status) {
          // 📧 Email
          const subject = "Offset Verification Approved";
          const message = `Dear ${selectedVerification.userName || "User"},

Your emission offset verification has been successfully approved.

Trip Details:
• Flight: ${selectedVerification.flight}
• Date: ${selectedVerification.departureDate}

Thank you for contributing to a greener future 🌱
`;

          await emailSend({
            emailId: selectedVerification.userEmail,
            subject,
            message: formatEmailHTML(message),
          });

          await notificationSend({
            singleitinerary_id: selectedVerification.id,
            user_id: selectedVerification.userId,
            title: "Approved",
            message: `Your offset for your trip ${selectedVerification.flight} ${selectedVerification.departureDate} has been approved.`,
            status: "approved",
            update_date: new Date().toISOString(),
          });
        }

        showingSuccessPop();

        // the extra offsets logic is currently disabled future use.

        // if (response?.data?.offsetCreditAdded > 0) {
        //     setUserExtraOffsetsValue(response?.data?.offsetCreditAdded)
        //     fetchItineraries()
        // } else {
        //     showingSuccessPop()
        // }

        if (response.status === 200 || response.status === 201) {
          onSubmit();

          setInternalActiveTab("past");

          setManualUpdateData({
            treesOffset: 0,
            co2Offset: 0,
            notes: "",
          });
        } else {
          const errorMsg = response?.data?.message || "Failed to update offset";
          showToast.error(errorMsg);
        }
      } catch (error) {
        console.error("Update offset error:", error);
        const errorMsg =
          error?.response?.data?.message ||
          "Something went wrong while updating";
        showToast.error(errorMsg);
      } finally {
        setLoading(false);
      }
    });
  };

  const handleRejected = async () => {
    if (!selectedVerification) return;

    if (selectedVerification.count > 0) {
      showToast.error("This certificate is already updated", {
        position: "top-right",
        autoClose: 2500,
      });
      return;
    }

    Swal.fire({
      title: "Reject Verification?",
      text: "Are you sure you want to reject this emission verification?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, reject",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        setLoading(true);

        // ✅ ONLY required fields for rejection
        const payload = {
          approvelStatus: "Rejected",
          note: manualUpdateData.notes || "",
          count: 1,
          ItineraryId: selectedVerification.itineraryId,
        };

        const response = await UpdateOffsets(selectedVerification.id, payload);

        if (response.status) {
          // 📧 Email
          const subject = "Offset Verification Rejected";
          const message = `Dear ${selectedVerification.userName || "User"},

Your emission offset verification has been rejected.

Trip Details:
• Flight: ${selectedVerification.flight}
• Date: ${selectedVerification.departureDate}

Reason:
${manualUpdateData.notes}
`;

          await emailSend({
            emailId: selectedVerification.userEmail,
            subject,
            message: formatEmailHTML(message),
          });

          showToast.success("Verification rejected successfully!", {
            position: "top-right",
            autoClose: 2500,
          });

          onSubmit();

          setInternalActiveTab("past");

          setManualUpdateData({
            treesOffset: 0,
            co2Offset: 0,
            notes: "",
          });

          // setIsVerifyCerificateOpen(false);
        } else {
          const errorMsg =
            response?.data?.message || "Failed to reject verification";
          showToast.error(errorMsg);
        }

        if (response?.data?.status) {
          await notificationSend({
            singleitinerary_id: selectedVerification.id,
            user_id: selectedVerification.userId,
            title: "Rejected",
            message: `Your offset for your trip ${selectedVerification.flight} ${selectedVerification.departureDate} has been rejected.`,
            status: "rejected",
          });
        }
      } catch (error) {
        console.error("Reject error:", error);

        const errorMsg =
          error?.response?.data?.message ||
          "Something went wrong while rejecting";
        showToast.error(errorMsg, {
          position: "top-right",
          autoClose: 2500,
        });
      } finally {
        setLoading(false);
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

  const formatDatePast = (dateStr) => {
    if (!dateStr) return "N/A";

    const date = new Date(dateStr.replace(" ", "T")); // important for Safari
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
  };

  const handleDownload = async () => {
    try {
      if (!selectedVerification?.certificateFile) {
        throw new Error("Certificate not found");
      }

      // Extract filename from path
      const fileName = selectedVerification.certificateFile.split("/").pop();

      if (!fileName) {
        throw new Error("Invalid certificate filename");
      }

      const response = await downloadOffsetsCertificate(fileName);

      // Create download link
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;

      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      const errorMsg =
        error.response?.data?.message || error.message || "Download failed";
      showToast.error(errorMsg);
    }
  };

  const getRAGStatus = (itinerary) => {
    const percentage = Number(itinerary) || 0;

    if (percentage === 0) return "red";
    if (percentage > 0 && percentage < 100) return "amber";
    if (percentage >= 100) return "green";

    return "red";
  };

  const showingSuccessPop = () => {
    Swal.fire({
      title: "Offset Updated Successfully",
      icon: "success",
      confirmButtonColor: "#10B981",
      html: ``,
    });
  };

  const projectTypesArray = selectedVerification.projectTypes
    ? selectedVerification.projectTypes.split(",").map((p) => p.trim())
    : [];

  const handleExtraOffsets = async (itinerary) => {
    const manualValue = Number(extraOffsetsValue[itinerary.ItineraryId]);
    const remainingOffsets = itinerary.emission - itinerary.offsetAmount;

    if (itinerary.status === "completed") {
      showToast.warning("This itinerary is already completed");
      return;
    }

    // userExtraOffsetsValue is in TREES, so we convert to Kg for calculation
    const availableKg = userExtraOffsetsValue * treeOffsetsValue;

    let extraValue = manualValue;
    if (!manualValue || manualValue <= 0) {
      // Auto-fill: Use min of remaining needed (Kg) and available (Kg)
      extraValue = Math.min(remainingOffsets, availableKg);
    }

    if (extraValue <= 0) {
      showToast.warning("No extra offsets available to apply");
      return;
    }

    if (extraValue > availableKg) {
      showToast.warning(
        `Extra offsets cannot exceed available value (${userExtraOffsetsValue} Trees / ${availableKg} kg)`,
      );
      return;
    }

    if (extraValue > remainingOffsets) {
      showToast.warning(
        `Extra offsets cannot exceed remaining emission (${remainingOffsets} kg)`,
      );
      return;
    }

    try {
      setRowLoading((prev) => ({ ...prev, [itinerary.ItineraryId]: true }));

      const payload = {
        userId: itinerary.userId,
        ItineraryId: itinerary.ItineraryId,
        certificateFile: selectedVerification.certificateFile,
        uploadDate: new Date().toISOString().split("T")[0],
        approvelStatus: "Completed",
        projectsContributed: selectedVerification.projectsContributed,
        projectTypes: projectTypesArray,
        treesPlanted: Math.floor(extraValue / treeOffsetsValue),
        emissionOffset: extraValue,
        count: 1,
      };

      const response = await extraOffsets(payload);

      if (response?.data?.status) {
        const newUserOffsetCredit = response.data.userOffsetCredit;
        const treesAdded = Math.floor(extraValue / treeOffsetsValue);

        showToast.success(
          manualValue
            ? `Extra offsets applied! +${treesAdded} trees added`
            : `Remaining offsets applied automatically! +${treesAdded} trees`,
        );

        // ✅ FIX 1: Update state IMMEDIATELY from response
        setUserExtraOffsetsValue(newUserOffsetCredit);

        // ✅ FIX 2: Force complete refresh with timeout
        setTimeout(async () => {
          await fetchItineraries();

          // ✅ FIX 3: Trigger parent refresh if available
          if (onSubmit) {
            onSubmit();
          }
        }, 100);

        // ✅ FIX 4: Clear input immediately
        SetExtraOffsetsValue((prev) => ({
          ...prev,
          [itinerary.ItineraryId]: "",
        }));

        // ✅ FIX 5: Switch to Past tab to show updated history
        setInternalActiveTab("past");
      } else {
        showToast.error("Failed to apply offsets");
      }
    } catch (error) {
      console.error("Extra offset error:", error);
      const errorMsg =
        error?.response?.data?.message || "Upload failed. Please try again.";
      showToast.error(errorMsg);
    } finally {
      setRowLoading((prev) => ({ ...prev, [itinerary.ItineraryId]: false }));
    }
  };

  const isSubmitDisabled =
    approveName === "" ||
    (approveName === "approved" &&
      manualUpdateData.treesOffset <= 0 &&
      manualUpdateData.co2Offset <= 0) ||
    (approveName === "rejected" && manualUpdateData.notes.trim() === "");

  return (
    <div className="admin-table-container">
      {/* Search and Filters */}
      <div className="admin-controls">
        <div className="verification-tabs-wrapper">
          <div className="verification-tabs-navigation">
            <button
              className={`verification-tab-btn ${internalActiveTab === "view" ? "verification-tab-active" : ""}`}
              onClick={() => handleTabChange("view")}
            >
              View Certificate
            </button>

            <button
              className={`verification-tab-btn ${internalActiveTab === "approve" ? "verification-tab-active" : ""}`}
              onClick={() => handleTabChange("approve")}
            >
              Approve / Reject
            </button>

            <button
              className={`verification-tab-btn ${internalActiveTab === "past" ? "verification-tab-active" : ""}`}
              onClick={() => handleTabChange("past")}
            >
              Offset History
            </button>
          </div>

          <div className="offsets-value">
            1 Tree offsets {treeOffsetsValue} kg of CO₂
          </div>
        </div>

        <div className="vendors-header-actions items-centers">
          <div className="vendors-tab-content-wrapper">
            <div className="vendors-header-actions">
              <div className="user-verfication-header">
                <div className="vendors-date-display">
                  <span className="text-[14px] text-[#7e7e7e] font-semibold">
                    Origin & Destination
                  </span>
                  <span>
                    {selectedVerification.departureDate
                      ? formatDate(selectedVerification.departureDate)
                      : "N/A"}
                  </span>
                </div>

                <div className="vendors-date-display">
                  <span className="text-[14px] text-[#7e7e7e] font-semibold">
                    Route
                  </span>
                  <div className="vendors-route-display h-0">
                    <span className="vendors-route-origin">
                      {selectedVerification.flight}
                    </span>
                  </div>
                </div>

                <div className="vendors-date-display">
                  <span className="text-[14px] text-[#7e7e7e] font-semibold">
                    Offsets
                  </span>
                  <span>
                    {/* {selectedVerification.flagStatus === "red" ? 0 : selectedVerification.flagStatus === "amber" ?  2500  : 3000
                                        } / 3000 kg  */}
                    {selectedVerification.offsetAmount} /{" "}
                    {selectedVerification.emission} kg -{" "}
                    {(selectedVerification.offsetAmount / 1000).toFixed(2)} /{" "}
                    {(selectedVerification.emission / 1000).toFixed(2)} tonnes
                  </span>
                </div>
              </div>
            </div>

            {/* Render tab content based on nested routes */}
          </div>

          {internalActiveTab === "view" && (
            <button
              className="admin-btn-primary"
              style={{ height: "40px" }}
              onClick={handleDownload}
            >
              Download
            </button>
          )}
        </div>

        {internalActiveTab === "view" && (
          <div class="flex flex-col w-full items-center gap-4">
            <div className="admin-update-preview w-full">
              <h5>Remarks / Comments Preview</h5>
              <textarea
                className="user-commit"
                value={selectedVerification.comments}
                rows="3"
                readOnly
              />
            </div>

            <div className="admin-update-preview">
              <h5>Certificate Preview</h5>

              <div className="preview-details flex justify-center">
                {loading && (
                  <div className="itinerary-loader-cell">
                    <div className="spinner"></div>
                  </div>
                )}

                {(() => {
                  const file = selectedVerification?.certificateFile;
                  if (!file) return null;

                  const fileUrl = `${import.meta.env.VITE_IMAGE_API_URL}${file}`;
                  const ext = file.split(".").pop()?.toLowerCase();

                  // ✅ PDF preview
                  if (ext === "pdf") {
                    return (
                      <iframe
                        src={fileUrl}
                        title="Certificate PDF"
                        width="100%"
                        height="400px"
                        style={{
                          border: "none",
                          display: loading ? "none" : "block",
                        }}
                        onLoad={() => setLoading(false)}
                        onError={() => setLoading(false)}
                      />
                    );
                  }

                  // ✅ Image preview (png / jpg / jpeg / webp)
                  if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
                    return (
                      <img
                        src={fileUrl}
                        alt="Certificate"
                        className="cursor-pointer transition-transform hover:scale-[1.02]"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "400px",
                          display: loading ? "none" : "block",
                        }}
                        onClick={() => setIsFullScreen(true)}
                        onLoad={() => setLoading(false)}
                        onError={() => setLoading(false)}
                      />
                    );
                  }

                  // ❌ Unsupported file
                  setLoading(false);
                  return <p>Unsupported file format</p>;
                })()}
              </div>
            </div>
          </div>
        )}

        {internalActiveTab === "approve" && (
          <div className="approve-container">
            <div className="approve-option">
              {/* APPROVE */}
              <label
                className="radio-approve"
                style={{
                  opacity: selectedVerification.count > 0 ? 0.6 : 1,
                  cursor:
                    selectedVerification.count > 0 ? "not-allowed" : "pointer",
                }}
              >
                <input
                  type="radio"
                  name="approvalStatus"
                  value="approved"
                  checked={approveName === "approved"}
                  disabled={selectedVerification.count > 0}
                  onChange={() => setApproveName("approved")}
                  style={{ display: "none" }} // optional if custom radio
                />
                <span className="custom-radio"></span>
                Approve
              </label>

              {/* REJECT */}
              <label
                className="radio-reject"
                style={{
                  opacity: selectedVerification.count > 0 ? 0.6 : 1,
                  cursor:
                    selectedVerification.count > 0 ? "not-allowed" : "pointer",
                }}
              >
                <input
                  type="radio"
                  name="approvalStatus"
                  value="rejected"
                  checked={approveName === "rejected"}
                  disabled={selectedVerification.count > 0}
                  onChange={() => setApproveName("rejected")}
                  style={{ display: "none" }} // optional if custom radio
                />
                <span className="custom-radio"></span>
                Reject
              </label>
            </div>

            {approveName === "approved" && (
              <div className="approve-main">
                <div className="admin-form-group">
                  <label>No Of Trees</label>
                  <input
                    type="number"
                    className={`${isSubmitDisabled ? "error" : ""}`}
                    onWheel={(e) => e.target.blur()}
                    value={manualUpdateData.treesOffset}
                    min="1"
                    placeholder="Enter trees required"
                    onChange={(e) => {
                      let value = e.target.value;

                      // Remove leading zeros
                      value = value.replace(/^0+(?!$)/, "");

                      const trees = Number(value);

                      // ❌ Block zero & negative
                      if (trees <= 0 && value !== "") {
                        showToast.warn("Enter valid trees", {
                          position: "top-right",
                          autoClose: 3000,
                        });
                        return;
                      }

                      setManualUpdateData({
                        ...manualUpdateData,
                        treesOffset: value,
                        co2Offset: trees > 0 ? trees * treeOffsetsValue : "",
                      });
                    }}
                  />

                  <div className="approve-footer">
                    {loading ? (
                      <button
                        className="admin-btn-primary"
                        style={{ height: "40px" }}
                      >
                        <div className="admin-loading-spinner"></div>
                        <span>Verifying...</span>
                      </button>
                    ) : (
                      <button
                        className="admin-btn-primary"
                        style={{ height: "40px" }}
                        onClick={() => updateManualOffset()}
                      >
                        Submit
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {approveName === "rejected" && (
              <div className="admin-form-group">
                <label>Comment</label>
                <textarea
                  value={manualUpdateData.notes}
                  onChange={(e) =>
                    setManualUpdateData({
                      ...manualUpdateData,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Enter You Comment..."
                  rows="3"
                />
                <div className="approve-footer">
                  {loading ? (
                    <>
                      <button
                        className="admin-btn-primary"
                        style={{ height: "40px" }}
                      >
                        <div className="admin-loading-spinner"></div>
                        <span>Verifying...</span>
                      </button>
                    </>
                  ) : (
                    <button
                      className="admin-btn-primary"
                      style={{ height: "40px" }}
                      onClick={handleRejected}
                    >
                      Submit
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {internalActiveTab === "past" && (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead className="admin-table-header">
                <tr>
                  <th className="admin-table-col-id">No</th>
                  <th className="admin-table-col-data">Date</th>
                  <th className="admin-table-col-certificate">Project Types</th>
                  <th className="admin-table-col-certificate">Certificate</th>
                  <th className="admin-table-col-flag">Status</th>
                  <th className="admin-table-col-actions">Offsets</th>
                  <th className="admin-table-col-actions">Trees</th>
                </tr>
              </thead>
              <tbody className="admin-table-body">
                {loading ? (
                  <tr>
                    <td colSpan="10">
                      <div className="itinerary-loader-cell">
                        <div class="spinner"></div>
                      </div>
                    </td>
                  </tr>
                ) : sortedVerification.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="admin-no-data">
                      No Data Found
                    </td>
                  </tr>
                ) : (
                  sortedVerification.map((verification, index) => (
                    <tr key={verification.id} className="admin-table-row">
                      <td className="admin-table-col-id">{index + 1}</td>

                      <td className="admin-table-col-data">
                        {formatDatePast(verification.uploadDate)}
                      </td>

                      <td className="admin-table-col-certificate">
                        {verification.projectTypes}
                      </td>

                      <td className="admin-table-col-certificate">
                        {verification.certificateFile ? (
                          <div className="admin-certificate-actions">
                            <button
                              className="btn-view"
                              onClick={() => {
                                setIsViewOpen(true);
                                setSelectedCertificate(
                                  verification.certificateFile,
                                );
                              }}
                            >
                              View
                            </button>
                          </div>
                        ) : (
                          <span>No File</span>
                        )}
                      </td>

                      <td className="admin-table-col-flag">
                        <span
                          className={`status-badge ${verification.approvelStatus
                              ? verification.approvelStatus.toLowerCase()
                              : "pending"
                            }`}
                        >
                          {verification.approvelStatus || "Pending"}
                        </span>
                      </td>

                      <td className="admin-table-col-actions">
                        {verification.emissionOffset} kg /{" "}
                        {(verification.emissionOffset / 1000).toFixed(2)} tonnes
                      </td>

                      <td className="admin-table-col-actions">
                        {verification.treesPlanted}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {isViewOpen && selectedVerification && (
          <div className="admin-modal-overlay">
            <div className="admin-modal-container">
              <div className="admin-modal-header">
                <h3>View Certificate</h3>
                <button onClick={() => setIsViewOpen(false)}>×</button>
              </div>

              <div className="preview-details flex justify-center relative">
                {/* 🔄 Loader */}
                {loading && (
                  <div className="itinerary-loader-cell absolute inset-0 flex items-center justify-center">
                    <div className="spinner"></div>
                  </div>
                )}

                {(() => {
                  const fileUrl = `${import.meta.env.VITE_IMAGE_API_URL}${selectedCertificate}`;
                  const ext = selectedCertificate
                    ?.split(".")
                    .pop()
                    ?.toLowerCase();

                  // ✅ PDF
                  if (ext === "pdf") {
                    return (
                      <iframe
                        src={fileUrl}
                        title="Certificate PDF"
                        width="100%"
                        height="500px"
                        style={{ border: "none" }}
                        onLoad={() => setLoading(false)}
                        onError={() => setLoading(false)}
                      />
                    );
                  }

                  // ✅ Images
                  if (["png", "jpg", "jpeg", "webp"].includes(ext)) {
                    return (
                      <img
                        src={fileUrl}
                        alt="Certificate"
                        style={{ maxWidth: "100%", maxHeight: "500px" }}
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

        {/* This Extra Offsets Pop-up can be disabled future use */}
        {successFully && (
          <div className="admin-modal-overlay">
            <div
              className="admin-modal-container success successPoP"
              style={{ maxWidth: "900px" }}
            >
              {/* HEADER */}
              <div className="admin-modal-header">
                <h3>
                  {selectedVerification.departureDate
                    ? formatDate(selectedVerification.departureDate)
                    : "N/A"}{" "}
                  / {selectedVerification.flight}
                </h3>
                <button onClick={() => setsuccessFully(false)}>×</button>
              </div>

              {/* BODY */}
              <div className="success-container">
                <div className="success-offset flex items-center flex-col">
                  <div className="checkIcon">
                    <img src={checkIcon} alt="#checkIcon" />
                  </div>
                  <h3>Offset Updated Successfully🎉</h3>
                  <h6>
                    Extra Offsets :
                    <span className="offsetsValue">
                      {userExtraOffsetsValue} Trees
                    </span>
                  </h6>
                </div>

                <div className="admin-table-scroll mb-7">
                  <table className="admin-table">
                    <thead className="admin-table-header">
                      <tr>
                        <th>No</th>
                        <th>Travel Date</th>
                        <th>Route</th>
                        <th>
                          CO<sub>2</sub> Emissions
                        </th>
                        <th>Trees Reqd.</th>
                        <th className="admin-table-col-flag">Status</th>
                        <th>Apply Extra Offset</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody className="admin-table-body">
                      {itineraries.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="admin-no-data">
                            No itineraries found
                          </td>
                        </tr>
                      ) : (
                        itineraries.map((item, index) => (
                          <tr key={item.ItineraryId}>
                            <td>{index + 1}</td>
                            <td>{formatDatePast(item.date)}</td>
                            <td>
                              {item.origin}
                              <span
                                style={{ margin: "0 6px", color: "#9ca3af" }}
                              >
                                →
                              </span>
                              {item.destination}
                            </td>
                            <td>
                              {item.offsetAmount} / {item.emission} kg
                            </td>
                            <td>
                              {item.numberOfTrees} / {item.totalTrees}
                            </td>

                            <td className="admin-table-col-flag">
                              <div
                                className={`rag-indicator ${getRAGStatus(item.offsetPercentage)}`}
                              ></div>
                            </td>

                            <td className="offset-input-cell">
                              {item.status === "completed" ? (
                                <span className="text-green-600 font-semibold">
                                  Completed
                                </span>
                              ) : (
                                <div className="flex items-center justify-center gap-2">
                                  {item.emission - item.offsetAmount > 0 && (
                                    <span
                                      style={{
                                        color: "#dc3545",
                                        fontSize: "13px",
                                        fontWeight: 500,
                                        whiteSpace: "nowrap",
                                      }}
                                    >
                                      pending (
                                      {item.emission - item.offsetAmount} kg)
                                    </span>
                                  )}
                                </div>
                              )}
                            </td>

                            <td>
                              <button
                                className={`admin-btn-apply px-4 py-2 rounded font-medium transition-all duration-200 text-sm
        ${item.status === "completed" || !isPastOrTodayTrip(item.date)
                                    ? "bg-gray-400 cursor-not-allowed text-white"
                                    : "bg-green-500 hover:bg-green-600 text-white"
                                  }`}
                                onClick={() => handleExtraOffsets(item)}
                                title={
                                  !isPastOrTodayTrip(item.date)
                                    ? "Extra offsets can be applied only after travel date"
                                    : item.status === "completed"
                                      ? "Already applied"
                                      : "Apply extra offset"
                                }
                                disabled={
                                  rowLoading[item.ItineraryId] ||
                                  item.status === "completed" ||
                                  !isPastOrTodayTrip(item.date)
                                }
                              >
                                {rowLoading[item.ItineraryId] ? (
                                  <Loader className="dashboard-btn-spinner w-4 h-4" />
                                ) : item.status === "completed" ? (
                                  "Applied"
                                ) : !isPastOrTodayTrip(item.date) ? (
                                  "Future Trip"
                                ) : (
                                  "Apply"
                                )}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {isFullScreen && (
        <div
          className="certificate-fullscreen-overlay"
          onClick={() => setIsFullScreen(false)}
        >
          <button
            className="certificate-fullscreen-close"
            onClick={() => setIsFullScreen(false)}
          >
            <X size={40} />
          </button>
          <img
            src={`${import.meta.env.VITE_IMAGE_API_URL}${selectedVerification.certificateFile}`}
            alt="Certificate Full Screen"
            className="certificate-fullscreen-image"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default VerifyCerificate;
