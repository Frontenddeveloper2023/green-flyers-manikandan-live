import React, { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import {
  Upload,
  FileText,
  CheckCircle,
  Plane,
  CloudUpload,
  X,
  Leaf,
} from "lucide-react";
import { showToast } from "../../utils/toast";
import {
  uploadCertificate,
  getProjectContributed,
  getVendor,
} from "../../Redux";

const UploadCertificateTab = ({
  currentItineraryId,
  itineraries,
  onUpdateItinerary,
  onBack,
  onRefresh,
}) => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [userComments, setUserComments] = useState("");
  const [projectMap, setProjectMap] = useState({});
  const [projectTypes, setProjectTypes] = useState([]);
  const [selectedProjectTypes, setSelectedProjectTypes] = useState([]);
  const [selectedContribution, setSelectedContribution] = useState("");
  const [showProjectTypeDropdown, setShowProjectTypeDropdown] = useState(false);
  const [dropdownDirection, setDropdownDirection] = useState("down");
  const projectTypeRef = useRef(null);

  const updateDropdownDirection = () => {
    if (!projectTypeRef.current) return;
    const rect = projectTypeRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    setDropdownDirection(spaceBelow < 220 && spaceAbove > spaceBelow ? "up" : "down");
  };

  useEffect(() => {
    if (!showProjectTypeDropdown) return;
    updateDropdownDirection();
    window.addEventListener("scroll", updateDropdownDirection, true);
    window.addEventListener("resize", updateDropdownDirection);
    return () => {
      window.removeEventListener("scroll", updateDropdownDirection, true);
      window.removeEventListener("resize", updateDropdownDirection);
    };
  }, [showProjectTypeDropdown]);
  const fileInputRef = useRef(null);
  const [otherContribution, setOtherContribution] = useState("");
  const [showOtherContribution, setShowOtherContribution] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        projectTypeRef.current &&
        !projectTypeRef.current.contains(e.target)
      ) {
        setShowProjectTypeDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (selectedContribution === "Others") {
      setSelectedProjectTypes(["Others"]);
      setShowProjectTypeDropdown(false);
    }
  }, [selectedContribution]);

  // Using cookie-based auth; no client-side token

  const MAX_FILE_SIZE_MB = 5;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

  const allItineraries = useMemo(() => [...itineraries], [itineraries]);

  const currentItinerary = useMemo(() => {
    if (!currentItineraryId) return null;
    return allItineraries.find((it) => it.ItineraryId === currentItineraryId);
  }, [currentItineraryId, allItineraries]);

  const offsetIsCompleted = currentItinerary?.status === "completed";

  useEffect(() => {
    const fetchVendorsData = async () => {
      try {
        const res = await getVendor();

        if (
          (res?.data?.status && Array.isArray(res.data.data)) ||
          Array.isArray(res?.data?.data) ||
          Array.isArray(res?.data)
        ) {
          const vendorList = Array.isArray(res?.data?.data)
            ? res.data.data
            : res.data;

          const activeVendors = vendorList.filter(
            (vendor) => vendor.status === "active",
          );

          const map = {};
          activeVendors.forEach((vendor) => {
            map[vendor.name] = vendor.projects || [];
          });

          setProjectMap(map);
        }
      } catch (error) {
        console.error(error);
        showToast.error("Failed to load vendors");
      }
    };

    if (currentItinerary) {
      fetchVendorsData();
    }
  }, [currentItinerary]);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // File type validation
    const isValidType =
      file.type === "application/pdf" || file.type.startsWith("image/");

    if (!isValidType) {
      showToast.error("Only PDF or image files are allowed");
      e.target.value = "";
      return;
    }

    // File size validation (5 MB)
    if (file.size > MAX_FILE_SIZE_BYTES) {
      showToast.error("File size must be 5 MB or less");
      e.target.value = "";
      return;
    }

    setUploadedFile(file);
  };

  const today = new Date();
  const formattedDate = today.toISOString().split("T")[0];

  const handleUpload = async () => {
    if (!currentItineraryId || !uploadedFile) {
      showToast.error("Please select a file to upload");
      return;
    }

    if (offsetIsCompleted) {
      showToast.error("Offsets Completed Already");
      return;
    }

    if (
      selectedContribution === "Others" &&
      showOtherContribution &&
      otherContribution.trim() === ""
    ) {
      showToast.error("Please enter other project contribution");
      return;
    }

    setIsUploading(true);

    try {
      const payload = {
        userId: currentItinerary.userId,
        ItineraryId: currentItinerary.ItineraryId,
        certificateFile: uploadedFile,
        comments: userComments,
        uploadDate: formattedDate,
        approvelStatus: "Pending Verification",

        // ✅ FIXED VALUES
        projectsContributed:
          selectedContribution === "Others"
            ? otherContribution
            : selectedContribution,

        projectTypes: selectedProjectTypes,

        treesPlanted: 0,
        emissionOffset: 0,
      };

      await uploadCertificate(payload);
      setShowSuccessModal(true);
      if (onRefresh) onRefresh();
    } catch (error) {
      showToast.error("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    resetForm();
  };

  const handleSelectProjectType = (type) => {
    setSelectedProjectTypes((prev) =>
      prev.includes(type) ? prev : [...prev, type],
    );
    setShowProjectTypeDropdown(false);
  };

  const projectTypesWithOthers = useMemo(() => {
    if (!projectTypes || projectTypes.length === 0) return [];

    const hasOthers = projectTypes.some((t) => t.toLowerCase() === "others");

    return hasOthers
      ? [...projectTypes.filter((t) => t.toLowerCase() !== "others"), "Others"]
      : [...projectTypes, "Others"];
  }, [projectTypes]);

  const resetForm = () => {
    setUploadedFile(null);
    setUserComments("");
    setSelectedContribution("");
    setProjectTypes([]);
    setSelectedProjectTypes([]);
    setOtherContribution("");
    setShowOtherContribution(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <>
      <div className="vendors-upload-certificate-tab">
        {currentItinerary ? (
          <>
            {offsetIsCompleted ? (
              <div className="w-full p-4 text-sm rounded-lg flex items-center gap-2" style={{ display: "flex", alignItems: "center", gap: "8px", backgroundColor: "rgba(46, 125, 50, 0.05)", color: "var(--color-primary)", borderColor: "rgba(46, 125, 50, 0.2)", borderWidth: "1px", borderStyle: "solid", padding: "16px", borderRadius: "8px", fontWeight: "600" }}>
                <CheckCircle size={18} style={{ color: "var(--color-primary)" }} />
                <span>This itinerary is already fully offset. No further certificates need to be uploaded.</span>
              </div>
            ) : (
              <div className="offset-inline-form">
                {/* Project Name */}
                <div className="offset-field-group">
                  <label className="offset-field-label">Project Name</label>
                  <select
                    className="offset-select"
                    required
                    value={selectedContribution}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSelectedContribution(value);
                      setSelectedProjectTypes([]);
                      if (value === "Others") {
                        setShowOtherContribution(false);
                        setOtherContribution("Others");
                        setProjectTypes(["Others"]);
                        setSelectedProjectTypes(["Others"]);
                        return;
                      }
                      setShowOtherContribution(false);
                      const types = projectMap[value] || [];
                      const sorted = [
                        ...types.filter((t) => t.toLowerCase() !== "others"),
                        ...types.filter((t) => t.toLowerCase() === "others"),
                      ];
                      setProjectTypes(sorted);
                    }}
                  >
                    <option value="" disabled>Select Project</option>
                    {Object.keys(projectMap).map((contribution) => (
                      <option key={contribution} value={contribution}>{contribution}</option>
                    ))}
                    <option value="Others">Others</option>
                  </select>
                </div>

                {/* Project Type */}
                <div className="offset-field-group" ref={projectTypeRef}>
                  <label className="offset-field-label">Project Type</label>
                  <div
                    className={`offset-select offset-tag-trigger ${selectedContribution === "Others" ? "disabled" : ""}`}
                    onClick={() => {
                      if (selectedContribution === "Others") return;
                      updateDropdownDirection();
                      setShowProjectTypeDropdown(true);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    {selectedProjectTypes.length === 0 ? (
                      <span style={{ color: "#aaa", fontSize: "13px" }}>Select Type</span>
                    ) : (
                      selectedProjectTypes.map((type) => (
                        <span key={type} className="offset-tag">
                          {type}
                          {!(selectedContribution === "Others" && type === "Others") && (
                            <button
                              type="button"
                              className="offset-tag-remove"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedProjectTypes((prev) => prev.filter((t) => t !== type));
                              }}
                            >
                              ×
                            </button>
                          )}
                        </span>
                      ))
                    )}
                  </div>
                  {/* Dropdown */}
                  {selectedContribution && selectedContribution !== "Others" && showProjectTypeDropdown && (
                    <div
                      className="project-type-dropdown"
                      style={
                        dropdownDirection === "up"
                          ? {
                              top: "auto",
                              bottom: "calc(100% + 4px)",
                              marginTop: 0,
                              boxShadow: "0 -6px 20px rgba(0, 0, 0, 0.12)",
                            }
                          : {
                              top: "calc(100% + 4px)",
                              bottom: "auto",
                            }
                      }
                    >
                      <div className="project-type-list">
                        {projectTypesWithOthers.map((type) => {
                          const isSelected = selectedProjectTypes.includes(type);
                          return (
                            <div
                              key={type}
                              className={`project-option ${isSelected ? "selected" : ""}`}
                              onClick={(e) => { e.stopPropagation(); handleSelectProjectType(type); }}
                            >{type}</div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Remarks */}
                <div className="offset-field-group offset-remarks-group">
                  <label className="offset-field-label">Remarks (optional)</label>
                  <input
                    type="text"
                    className="offset-input"
                    placeholder="Enter Remarks"
                    value={userComments}
                    onChange={(e) => setUserComments(e.target.value)}
                  />
                </div>

                {/* Upload Certificate */}
                <div className="offset-field-group">
                  <label className="offset-field-label">Upload Certificate</label>
                  <div className="offset-upload-trigger">
                    <input
                      ref={fileInputRef}
                      type="file"
                      id="vendors-offset-proof"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileSelect}
                      className="vendors-file-input"
                    />
                    <label htmlFor="vendors-offset-proof" className="offset-upload-btn offset-upload-btn--colored">
                      <CloudUpload size={15} />
                      <span>{uploadedFile ? uploadedFile.name.substring(0, 12) + (uploadedFile.name.length > 12 ? "…" : "") : "Upload File"}</span>
                    </label>
                    {uploadedFile && (
                      <button
                        type="button"
                        className="offset-remove-file"
                        onClick={() => setUploadedFile(null)}
                      ><X size={13} /></button>
                    )}
                  </div>
                </div>

                {/* Save & Cancel */}
                <div className="offset-field-group offset-actions-group">
                  <label className="offset-field-label">&nbsp;</label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <button
                      className="vendors-upload-btn"
                      onClick={handleUpload}
                      disabled={!uploadedFile || isUploading || selectedProjectTypes.length === 0 || !selectedContribution}
                      style={{
                        background: (!uploadedFile || selectedProjectTypes.length === 0 || !selectedContribution)
                          ? undefined
                          : "linear-gradient(135deg, #16a34a, #15803d)",
                        borderColor: (!uploadedFile || selectedProjectTypes.length === 0 || !selectedContribution)
                          ? undefined
                          : "#16a34a",
                        transition: "all 0.3s"
                      }}
                    >
                      {isUploading ? (
                        <><div className="vendors-loading-spinner"></div>Uploading…</>
                      ) : (
                        <><FileText size={15} />Save</>
                      )}
                    </button>
                    <button
                      className="vendors-btn-secondary"
                      onClick={onBack}
                      disabled={isUploading}
                    >Cancel</button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="vendors-empty-message">
            <Plane size={48} className="vendors-empty-icon" />
            <h3>No Flight Selected</h3>
            <p>
              Please select a flight from the itinerary page to upload a
              certificate.
            </p>
            <button onClick={onBack} className="vendors-btn-secondary">
              Back to Itineraries
            </button>
          </div>
        )}
      </div>

      {/* Success Modal */}
      {showSuccessModal && createPortal(
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999999,
          }}
        >
          <div
            className="modal-container vendors-success-modal"
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
              maxWidth: "440px",
              width: "90%",
              overflow: "hidden",
              margin: "auto",
            }}
          >
            <div
              className="modal-header"
              style={{
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "#1f2937",
                  lineHeight: "1.3",
                }}
              >
                Uploaded Successfully
              </h3>
              <button
                onClick={handleCloseModal}
                className="close-btn"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#6b7280",
                  padding: "4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-content">
              <div className="success-animation">
                <CheckCircle size={64} className="success-icon" />
              </div>
              <div className="vendors-success-message">
                <h4>Certificate Submitted for Review</h4>
                <div className="vendors-status-update">
                  <div className="vendors-status-indicator">
                    <div className="vendors-status-dot"></div>
                    <span>Your offset proof is under admin review</span>
                  </div>
                </div>
                <p className="vendors-review-notice">
                  Your certificate has been submitted and is awaiting
                  verification by our admin team. You will be notified once the
                  review is complete.
                </p>
              </div>
            </div>
            <div className="modal-actions">
              <button
                onClick={handleCloseModal}
                className="vendors-btn-primary"
              >
                Continue
              </button>
              <button
                onClick={onBack}
                className="vendors-btn-secondary"
                style={{ backgroundColor: "#616161" }}
              >
                Back to Itineraries
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default UploadCertificateTab;