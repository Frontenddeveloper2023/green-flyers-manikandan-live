// src/components/admin/AdminVendors.jsx
import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Upload,
  Download,
  Search,
  Mail,
  Home,
  ArrowRight,
  Loader,
} from "lucide-react";
import * as XLSX from "xlsx";
import Swal from "sweetalert2";
import { emailSend } from "../../api/adminService";
import { showToast } from "../../utils/toast";
import {
  addVendor,
  getVendor,
  updateVendors,
  deleteVendors,
  bulkVendorsAdd,
} from "../../api/adminService";

const AdminVendors = () => {
  const [adminVendors, setAdminVendors] = useState([]);
  const [logoPreview, setLogoPreview] = useState(null);
  const [showAdminVendorForm, setShowAdminVendorForm] = useState(false);
  const [editingAdminVendor, setEditingAdminVendor] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailData, setEmailData] = useState({
    subject: "",
    message: "",
  });
  const [adminVendorForm, setAdminVendorForm] = useState({
    name: "",
    projects: "",
    status: "active",
    description: "",
    projectUrl: "",
    state: "",
    logo: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("all");
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    fetchVendors();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedState]);

  const fetchVendors = async () => {
    try {
      setLoading(true);

      const response = await getVendor();

      // ✅ Adjust based on your API structure
      // Example: response.data.data
      const vendors = response.data.data || response.data;

      // ✅ Ensure projects is always an array
      const formattedVendors = vendors.map((v) => ({
        ...v,
        projects: Array.isArray(v.projects)
          ? v.projects
          : typeof v.projects === "string"
            ? v.projects.split(",").map((p) => p.trim())
            : [],
      }));

      setAdminVendors(formattedVendors);
    } catch (error) {
      console.error("Fetch vendors error:", error);
      const errorMsg =
        error.response?.data?.message || "Failed to load vendors";
      showToast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Available states for dropdown
  const states = [
    "All States",
    "All Over India",
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
    "Andaman and Nicobar Islands",
    "Chandigarh",
    "Dadra and Nagar Haveli and Daman & Diu",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
    "Lakshadweep",
    "Puducherry",
  ];

  //Bulk Import File
  const handleFileImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setDeleteLoading(true);

      const response = await bulkVendorsAdd(formData);

      showToast.success(
        `Upload successful. Rejected: duplicate vendor email ID`,
      );

      if (response.data.errorCount > 0) {
        Swal.fire({
          title: "Some records failed",
          html: response.data.errors
            .map((err) => `Row ${err.row}: ${err.message}`)
            .join("<br/>"),
          icon: "warning",
        });
      }

      fetchVendors(); // refresh list
    } catch (error) {
      const errorMsg = error?.response?.data?.message || "Bulk upload failed";
      showToast.error(errorMsg);
    } finally {
      setDeleteLoading(false);
      e.target.value = "";
    }
  };

  //Export File
  const handleExport = () => {
    const exportData = adminVendors.map((v, index) => ({
      "SI.No": index + 1,
      name: v.name || "",
      email: v.email || "",
      description: v.description || "",
      state: v.state || "",
      projects: Array.isArray(v.projects) ? v.projects.join(", ") : "",
      project_url: v.projectUrl || "",
      status: (v.status || "").toUpperCase(),
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    worksheet["!cols"] = [
      { wch: 6 }, // SI.No
      { wch: 25 }, // Vendor Name
      { wch: 30 }, // Email
      { wch: 50 }, // Description
      { wch: 15 }, // State
      { wch: 40 }, // Projects
      { wch: 35 }, // Project URL
      { wch: 30 }, // Projects Contributed
      { wch: 40 }, // Logo
      { wch: 10 }, // Status
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vendors");

    XLSX.writeFile(workbook, "GreenFlyers-Vendors.xlsx");
  };

  // Filter vendors based on search term and state
  const filteredVendors = adminVendors.filter((vendor) => {
    const search = searchTerm.toLowerCase();

    const nameMatch = vendor.name?.toLowerCase().includes(search);

    const projectMatch = Array.isArray(vendor.projects)
      ? vendor.projects.some((p) => p.toLowerCase().includes(search))
      : false;

    const matchesSearch = nameMatch || projectMatch;

    const matchesState =
      selectedState === "all" ||
      vendor.state?.toLowerCase() === selectedState.toLowerCase();

    return matchesSearch && matchesState;
  });

  //Add Vendor
  const handleAdminAddVendor = async () => {
    if (!validateVendorForm()) return;

    const formData = new FormData();

    formData.append("name", adminVendorForm.name);
    formData.append("email", adminVendorForm.email);
    formData.append("description", adminVendorForm.description);
    formData.append("state", adminVendorForm.state);
    formData.append("projectUrl", adminVendorForm.projectUrl);
    formData.append("status", adminVendorForm.status);
    formData.append(
      "projects",
      JSON.stringify(
        adminVendorForm.projects
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean),
      ),
    );
    if (adminVendorForm.logo instanceof File) {
      formData.append("logo", adminVendorForm.logo);
    }

    try {
      setLoading(true);

      const response = await addVendor(formData);

      if (response.status === 200 || response.status === 201) {
        showToast.success("Vendor added successfully!");
        fetchVendors();
        resetForm();
      }
    } catch (error) {
      const errorMsg = error?.response?.data?.message || "Failed to add vendor";
      showToast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  //Update Vendor
  const handleAdminUpdateVendor = async () => {
    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("_method", "PUT"); // ✅ ALWAYS
      formData.append("name", adminVendorForm.name);
      formData.append("email", adminVendorForm.email);
      formData.append("description", adminVendorForm.description);
      formData.append("state", adminVendorForm.state);
      formData.append("projectUrl", adminVendorForm.projectUrl);
      formData.append("status", adminVendorForm.status);
      formData.append(
        "projects",
        JSON.stringify(
          adminVendorForm.projects
            .split(",")
            .map((p) => p.trim())
            .filter(Boolean),
        ),
      );

      // ✅ Only append logo if NEW file is selected
      if (adminVendorForm.logo instanceof File) {
        formData.append("logo", adminVendorForm.logo);
      }

      const response = await updateVendors(editingAdminVendor.id, formData);

      if (response.status === 200) {
        showToast.success("Vendor updated successfully!");
        fetchVendors();
        resetForm();
      }
    } catch (error) {
      const errorMsg =
        error?.response?.data?.message || "Failed to update vendor";
      showToast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminEditVendor = (vendor) => {
    setEditingAdminVendor(vendor);

    setAdminVendorForm({
      name: vendor.name,
      projects: Array.isArray(vendor.projects)
        ? vendor.projects.join(", ")
        : "",
      status: vendor.status,
      description: vendor.description,
      projectUrl: vendor.projectUrl,
      state: vendor.state,
      email: vendor.email,
      logo: vendor.logo,
    });

    if (vendor.logo && import.meta.env.VITE_IMAGE_API_URL) {
      let logoPath = vendor.logo;
      // Handle "public/" prefix which might come from raw DB values
      if (logoPath.startsWith("public/")) {
        logoPath = logoPath.replace(/^public\//, "");
      }
      setLogoPreview(
        `${import.meta.env.VITE_IMAGE_API_URL.replace(/\/$/, "")}/${logoPath.replace(/^\/+/, "")}`,
      );
    } else {
      setLogoPreview(null);
    }

    setShowAdminVendorForm(true);
  };

  //Delete Vendor
  const handleAdminDeleteVendor = (vendorId) => {
    Swal.fire({
      title: "Delete Vendor?",
      text: "Are you sure you want to remove this vendor permanently?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete",
    }).then(async (result) => {
      if (!result.isConfirmed) return;

      try {
        setDeleteLoading(true);
        await deleteVendors(vendorId);

        // ✅ Update UI
        setAdminVendors((prev) => prev.filter((v) => v.id !== vendorId));

        // ✅ Success Toast
        showToast.success("Vendor deleted successfully!", {
          position: "top-right",
          autoClose: 2500,
        });
      } catch (error) {
        console.error(error);

        // ❌ Error Toast
        const errorMsg =
          error?.response?.data?.message ||
          "Failed to delete vendor. Please try again.";
        showToast.error(errorMsg);
      } finally {
        setDeleteLoading(false);
      }
    });
  };

  //Reset Form
  const resetForm = () => {
    setShowAdminVendorForm(false);
    setEditingAdminVendor(null);
    setLogoPreview(null);
    setAdminVendorForm({
      name: "",
      email: "",
      projects: "",
      status: "active",
      description: "",
      projectUrl: "",
      state: "",
      logo: null,
    });
  };

  //Pagination
  const totalPages = Math.ceil(filteredVendors.length / rowsPerPage);

  const paginatedVendors = filteredVendors.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  // Truncate description for table display
  const truncateDescription = (description = "", maxLength = 25) => {
    if (!description) return "-"; // handle null / undefined / empty

    if (description.length <= maxLength) return description;

    return description.substring(0, maxLength) + "...";
  };

  //Email HTML Format
  const formatEmailHTML = (message) => {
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
          <td style="padding:8px 32px 32px;font-size:15px;color:#333;line-height:1.7;">
            <div style="margin-top:0;">
              ${String(message).trim().replace(/\n/g, "<br />")}
            </div>

            <br/><br/>
            Regards,<br/>
            <strong>Green Flyers Club Team</strong>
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

  //Send Mail
  const handleSendEmail = (vendor) => {
    setSelectedUser(vendor);
    setEmailData({
      subject: "",
      message: "",
      type: "general",
    });
    setShowEmailModal(true);
  };

  //Delete Vendor Notification mail
  const handleSendNotification = async () => {
    if (!selectedUser) return;
    setLoading(true);
    const data = {
      emailId: selectedUser.email, // or defaultEmailID if fixed
      subject: emailData.subject,
      message: formatEmailHTML(emailData.message),
    };

    try {
      await emailSend(data); // 🔥 actual API call

      showToast.success(`Email sent successfully to ${selectedUser.email}`);
      setLoading(false);
      setShowEmailModal(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Email send failed:", error);

      const errorMsg =
        error?.response?.data?.message ||
        "Failed to send email. Please try again.";
      showToast.error(errorMsg);
    }
  };

  //Download Sample Excel
  const base = import.meta.env.VITE_BASE_URL; // Adjust as needed

  const handleDownload = async () => {
    const fileUrl = `${(base || "").replace(/\/+$/, "")}/SampleExcel.xlsx`;
    const fileName = "Sample_Excel.xlsx";

    try {
      const response = await fetch(fileUrl);
      if (!response.ok) throw new Error("File not found");

      const blob = await response.blob();

      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.download = fileName;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error("Download error:", error);
      showToast.error("Template file not found.");
    }
  };

  //Add Vendor Form Validation
  const validateVendorForm = () => {
    const {
      name = "",
      email = "",
      projectUrl = "",
      state = "",
      projects = "",
    } = adminVendorForm;

    if (
      !name.trim() ||
      !email.trim() ||
      !projectUrl.trim() ||
      !state ||
      !projects.trim()
    ) {
      showToast.error("All fields are required");

      return false;
    }

    return true;
  };

  return (
    <div className="admin-vendors-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1 className="">Manage Offset Vendors & Projects</h1>
        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div className="div">Manage Vendors</div>
        </div>
      </div>

      <div className="admin-section-header">
        {/* <h2>Manage Offset Vendors & Projects</h2> */}

        <div className="admin-action-buttons">
          {/* Add Vendor */}
          <button
            className="admin-btn-primary"
            onClick={() => setShowAdminVendorForm(true)}
          >
            <Plus size={16} />
            Add Vendor
          </button>

          <label
            className="admin-btn-secondary"
            style={{
              cursor: "pointer",
              display: "inline-flex",
              gap: "6px",
              alignItems: "center",
            }}
            onClick={(e) => {
              e.preventDefault();
              handleDownload();
            }}
          >
            <Upload size={16} />
            Sample Excel
          </label>

          {/* Hidden file input */}
          <input
            type="file"
            accept=".xlsx, .xls, .csv"
            onChange={handleFileImport}
            style={{ display: "none" }}
            id="excelUpload"
          />

          {/* Bulk Upload Trigger */}
          <label
            htmlFor="excelUpload"
            className="admin-btn-secondary"
            style={{ cursor: "pointer" }}
          >
            <Upload size={16} />
            Bulk Vendor Upload
          </label>

          {/* Export Button */}
          <button className="admin-btn-secondary" onClick={handleExport}>
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {showAdminVendorForm && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>{editingAdminVendor ? "Edit Vendor" : "Add New Vendor"}</h3>
              <button onClick={resetForm}>×</button>
            </div>
            <div className="admin-modal-content">
              <div className="admin-form-group">
                <label>Vendor/Project Name *</label>
                <input
                  type="text"
                  value={adminVendorForm.name}
                  onChange={(e) =>
                    setAdminVendorForm({
                      ...adminVendorForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter vendor or project name"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Vendor/Project Email *</label>
                <input
                  type="email"
                  value={adminVendorForm.email}
                  onChange={(e) =>
                    setAdminVendorForm({
                      ...adminVendorForm,
                      email: e.target.value,
                    })
                  }
                  placeholder="Enter vendor or project Email"
                  required
                />
              </div>

              <div className="admin-form-group">
                <label>Project URL *</label>
                <input
                  type="url"
                  value={adminVendorForm.projectUrl}
                  onChange={(e) =>
                    setAdminVendorForm({
                      ...adminVendorForm,
                      projectUrl: e.target.value,
                    })
                  }
                  placeholder="https://example.com"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Description</label>
                <textarea
                  value={adminVendorForm.description}
                  onChange={(e) =>
                    setAdminVendorForm({
                      ...adminVendorForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Enter vendor/project description..."
                  rows="3"
                />
              </div>
              <div className="admin-form-group">
                <div className="flex justify-between items-center mb-2">
                  <label className="mb-0">State *</label>
                  <div className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      id="allOverIndia"
                      checked={adminVendorForm.state === "All Over India"}
                      onChange={(e) =>
                        setAdminVendorForm({
                          ...adminVendorForm,
                          state: e.target.checked ? "All Over India" : "",
                        })
                      }
                      className="w-4 h-4 cursor-pointer"
                    />
                    <label
                      htmlFor="allOverIndia"
                      className="mb-0 cursor-pointer text-sm font-medium whitespace-nowrap"
                    >
                      All Over India
                    </label>
                  </div>
                </div>
                <select
                  value={
                    adminVendorForm.state === "All Over India"
                      ? "All Over India"
                      : adminVendorForm.state
                  }
                  onChange={(e) =>
                    setAdminVendorForm({
                      ...adminVendorForm,
                      state: e.target.value,
                    })
                  }
                  required
                  disabled={adminVendorForm.state === "All Over India"}
                  className={
                    adminVendorForm.state === "All Over India"
                      ? "opacity-60 cursor-not-allowed"
                      : ""
                  }
                >
                  {adminVendorForm.state === "All Over India" ? (
                    <option value="All Over India">All Over India</option>
                  ) : (
                    <>
                      <option value="">Select State</option>
                      {states
                        .filter(
                          (state) =>
                            state !== "All States" &&
                            state !== "All Over India",
                        )
                        .map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                    </>
                  )}
                </select>
              </div>
              <div className="admin-form-group">
                <label>Projects-Type *(comma separated)</label>
                <input
                  type="text"
                  value={adminVendorForm.projects}
                  onChange={(e) =>
                    setAdminVendorForm({
                      ...adminVendorForm,
                      projects: e.target.value,
                    })
                  }
                  placeholder="Wind Farms, Reforestation, Solar Energy"
                  required
                />
              </div>
              <div className="admin-form-group">
                <label>Status</label>
                <select
                  value={adminVendorForm.status}
                  onChange={(e) =>
                    setAdminVendorForm({
                      ...adminVendorForm,
                      status: e.target.value,
                    })
                  }
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label>Vendor Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      // Validate File Size (Max 4MB)
                      if (file.size > 4 * 1024 * 1024) {
                        showToast.error("File size exceeds 4MB limit");
                        e.target.value = ""; // Clear input
                        return;
                      }

                      // Validate File Type
                      const validTypes = [
                        "image/jpeg",
                        "image/png",
                        "image/svg+xml",
                        "image/jpg",
                        "image/webp",
                      ];
                      if (!validTypes.includes(file.type)) {
                        showToast.error(
                          "Invalid file type. Only JPG, PNG, SVG and WEBP are allowed.",
                        );
                        e.target.value = ""; // Clear input
                        return;
                      }

                      setAdminVendorForm({
                        ...adminVendorForm,
                        logo: file,
                      });

                      // preview image
                      setLogoPreview(URL.createObjectURL(file));
                    }
                  }}
                />
                <small className="admin-form-hint">
                  JPG, PNG, SVG or WEBP (max 4MB)
                </small>
              </div>

              {logoPreview && (
                <div className="admin-logo-preview">
                  <img
                    src={logoPreview}
                    alt="Vendor Logo Preview"
                    style={{
                      width: "120px",
                      height: "120px",
                      objectFit: "contain",
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                      marginTop: "8px",
                    }}
                  />
                </div>
              )}
            </div>
            <div className="admin-modal-actions">
              <button
                className="admin-btn-primary"
                onClick={
                  editingAdminVendor
                    ? handleAdminUpdateVendor
                    : handleAdminAddVendor
                }
              >
                {loading && (
                  <Loader size={18} className="dashboard-btn-spinner" />
                )}
                {editingAdminVendor ? "Update Vendor" : "Add Vendor"}
              </button>
              <button className="admin-btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showEmailModal && selectedUser && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>Send Email to {selectedUser.name}</h3>
              <button onClick={() => setShowEmailModal(false)}>×</button>
            </div>
            <div className="admin-modal-content">
              <div className="email-form">
                <div className="admin-form-group">
                  <label>Recipient</label>
                  <input
                    type="text"
                    value={selectedUser.email}
                    disabled
                    className="disabled-input"
                  />
                </div>
                <div className="admin-form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={emailData.subject}
                    onChange={(e) =>
                      setEmailData({ ...emailData, subject: e.target.value })
                    }
                    placeholder="Enter email subject..."
                  />
                </div>
                <div className="admin-form-group">
                  <label>Message</label>
                  <textarea
                    value={emailData.message}
                    onChange={(e) =>
                      setEmailData({ ...emailData, message: e.target.value })
                    }
                    placeholder="Enter your message..."
                    rows="6"
                  />
                </div>
              </div>
            </div>
            <div className="admin-modal-actions">
              <button
                className="admin-btn-primary"
                onClick={handleSendNotification}
                disabled={loading}
              >
                {/* <Mail size={16} />                                              */}
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <Mail size={16} />
                )}
                Send Email
              </button>

              <button
                className="admin-btn-secondary"
                onClick={() => setShowEmailModal(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table Layout */}
      <div className="admin-table-container">
        {/* Search and Filters */}
        <div className="admin-table-controls justify-content-end p-3">
          <div className="admin-search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search vendors, projects"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="admin-filter-group ">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="admin-state-filter"
            >
              {states.map((state) => (
                <option
                  key={state}
                  value={state === "All States" ? "all" : state}
                >
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="admin-table-scroll">
          {loading ? (
            <div className="itinerary-loader-cell">
              <div className="spinner"></div>
            </div>
          ) : paginatedVendors.length === 0 ? (
            <div className="admin-table-empty">
              <p>
                No vendors found. {searchTerm && "Try adjusting your search."}
              </p>
            </div>
          ) : (
            <>
              <table className="admin-table">
                <thead className="admin-table-header">
                  <tr>
                    <th className="admin-table-col-id">No</th>
                    <th className="admin-table-col-name">Vendor Name</th>
                    <th className="admin-table-col-description">Description</th>
                    <th className="admin-table-col-state">State</th>
                    <th className="admin-table-col-projects">Projects-Type</th>
                    <th className="admin-table-col-status">Status</th>
                    <th className="admin-table-col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody className="admin-table-body">
                  {paginatedVendors.map((vendor, index) => (
                    <tr key={vendor.id} className="admin-table-row">
                      <td className="admin-table-col-id">
                        {(currentPage - 1) * rowsPerPage + index + 1}
                      </td>
                      <td className="admin-table-col-name">
                        {vendor.projectUrl ? (
                          <a
                            href={vendor.projectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-project-link"
                          >
                            {vendor.name}
                          </a>
                        ) : (
                          <span className="admin-project-name">
                            {vendor.name}
                          </span>
                        )}
                      </td>
                      <td className="admin-table-col-description">
                        <div className="admin-vendor-description">
                          {truncateDescription(vendor.description)}
                        </div>
                      </td>
                      <td className="admin-table-col-state">
                        <span className="admin-state-badge">
                          {vendor.state}
                        </span>
                      </td>
                      <td className="admin-table-col-projects">
                        <div className="admin-projects-list">
                          {(Array.isArray(vendor.projects)
                            ? vendor.projects
                            : typeof vendor.projects === "string"
                              ? vendor.projects
                                  .replace(/[\[\]"]/g, "")
                                  .split(",")
                                  .map((p) => p.trim())
                              : []
                          ).map((project, idx) => (
                            <span key={idx} className="admin-project-tag">
                              {project}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="admin-table-col-status">
                        <span
                          className={`admin-status-badge admin-status-${vendor.status}`}
                        >
                          {vendor.status}
                        </span>
                      </td>
                      <td className="admin-table-col-actions">
                        <div className="admin-action-buttons">
                          <button
                            className="admin-btn-edit"
                            onClick={() => handleAdminEditVendor(vendor)}
                            title="Edit Vendor"
                          >
                            <Edit size={18} />
                          </button>

                          <button
                            className="admin-btn-manual"
                            onClick={() => handleSendEmail(vendor)}
                            title="Send Email"
                          >
                            <Mail size={18} />
                          </button>

                          <button
                            className="admin-btn-delete"
                            onClick={() => handleAdminDeleteVendor(vendor.id)}
                            title="Delete Vendor"
                            style={{ color: "red" }}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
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

      {deleteLoading && (
        <div className="deleteLoading">
          <Loader className="dashboard-btn-spinner" />
        </div>
      )}
    </div>
  );
};

export default AdminVendors;
