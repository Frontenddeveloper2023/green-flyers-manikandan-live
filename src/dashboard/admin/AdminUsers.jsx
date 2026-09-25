import React, { useState, useEffect } from "react";
import * as XLSX from "xlsx";
import {
  Search,
  Eye,
  User,
  Trash2,
  Mail,
  Loader,
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  Download,
  Home,
  ArrowRight,
  Plus,
  Edit,
  Globe,
} from "lucide-react";
import Userltineray from "./UserItineray";
import Swal from "sweetalert2";
import { showToast } from "../../utils/toast";
import {
  emailSend,
  listOfUser,
  deleteUser,
  addUser,
  itinarerayList,
  updateUser,
  toggleSignupSetting,
} from "../../api/adminService";
import { timeAgo } from "../../timeAgo";

const AdminUsers = () => {
  const [adminUsers, setAdminUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showUserItineray, setShowUserItineray] = useState(false);
  const [userName, setUserName] = useState(false);
  const [emailData, setEmailData] = useState({
    subject: "",
    message: "",
    type: "general",
  });
  const [trips, setTrips] = useState(false);
  const [sortColumn, setSortColumn] = useState("updatedAt");
  const [sortOrder, setSortOrder] = useState("desc"); // newest first
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    userName: "",
    userEmail: "",
  });
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [editUserData, setEditUserData] = useState({
    id: "",
    userName: "",
    userEmail: "",
  });

  // Global Signup Setting: 1 = Allow Global User, 0 = Admin Added User
  const [allowGlobalSignup, setAllowGlobalSignup] = useState(() => {
    const saved = localStorage.getItem("allow_global_signup");
    return saved !== null ? Number(saved) : 1;
  });
  const [toggleLoading, setToggleLoading] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // 🟢 Fetch users from API
  useEffect(() => {
    fetchAdminUsers(); // initial fetch

    const interval = setInterval(() => {
      fetchAdminUsers(true);
    }, 10000); // every 10 seconds

    return () => clearInterval(interval); // cleanup on unmount
  }, []);

  const fetchAdminUsers = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const response = await listOfUser();

      // Check if backend returned allow_global_signup in users response
      const resData = response?.data;
      if (resData?.allow_global_signup !== undefined) {
        const val = Number(resData.allow_global_signup);
        setAllowGlobalSignup(val);
        localStorage.setItem("allow_global_signup", String(val));
      } else if (resData?.settings?.allow_global_signup !== undefined) {
        const val = Number(resData.settings.allow_global_signup);
        setAllowGlobalSignup(val);
        localStorage.setItem("allow_global_signup", String(val));
      } else if (resData?.data?.allow_global_signup !== undefined) {
        const val = Number(resData.data.allow_global_signup);
        setAllowGlobalSignup(val);
        localStorage.setItem("allow_global_signup", String(val));
      }

      // ✅ extract users array
      const users = response?.data?.users || [];

      // ✅ normalize keys for UI
      const normalizedUsers = users.map((u) => {
        const effectiveDate = u.lastModification
          ? new Date(u.lastModification)
          : new Date(u.created_at);

        return {
          id: u.userId,
          name: u.userName,
          email: u.userEmail,
          mobile: u.userMobile || "—",

          // ✅ sorting date
          updatedAt: effectiveDate,

          // ✅ display date
          lastModification: timeAgo(effectiveDate),

          status: u.status || "red",
          totalEmissions: u.totalEmissions || 0,
          totalOffset: u.totalOffset || 0,
          treesPlanted: u.treeCredit || 0,
          itineraries: u.itineraries || [],
          lastActive: u.lastActive || "—",
          allowGlobalSignup:
            u.allow_global_signup !== undefined
              ? Number(u.allow_global_signup)
              : undefined,
        };
      });

      setAdminUsers(normalizedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      const errorMsg = error?.response?.data?.message || "Error fetching users";
      if (!isBackground) showToast.error(errorMsg);
      setAdminUsers([]); // safety
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortOrder("asc");
    }
  };

  const filteredUsers = adminUsers
    .filter((user) => {
      const q = (searchTerm ?? "").toLowerCase();

      const name = (user.name ?? "").toLowerCase();
      const email = (user.email ?? "").toLowerCase();

      return (
        (name.includes(q) || email.includes(q)) &&
        (statusFilter === "all" || user.status === statusFilter)
      );
    })
    .sort((a, b) => {
      if (sortColumn === "updatedAt") {
        return sortOrder === "asc"
          ? a.updatedAt - b.updatedAt
          : b.updatedAt - a.updatedAt;
      }
      return 0;
    });

  const handleViewUser = (user) => {
    setSelectedUser(user);
    // setShowUserDetails(true);
    setShowUserItineray(true);
    setUserName(user.name);
    setTrips(true);
  };

  const handlebreadcrumb = () => {
    if (trips) {
      setShowUserItineray(false);
      setTrips(false);
    }
  };

  const handleDeleteUser = async (user) => {
    try {
      setDeleteLoading(true);
      const resCount = await itinarerayList(user.id);
      const count = resCount?.data?.data?.length || 0;
      setDeleteLoading(false);

      Swal.fire({
        title: `This user has <span style="color: ${count > 0 ? "red" : "inherit"}">${count} itineraries</span>. Do you want to continue?`,
        text: "This user will be permanently deleted!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, delete",
      }).then(async (result) => {
        if (!result.isConfirmed) return;

        try {
          // setLoading(true);
          setDeleteLoading(true);

          // 1️⃣ Delete user
          const deleteRes = await deleteUser(user.id);

          if (deleteRes?.data?.status !== true) {
            showToast.error("Delete failed");
            return;
          }

          // 4️⃣ Update UI
          setAdminUsers((prev) => prev.filter((u) => u.id !== user.id));

          showToast.success("User deleted successfully");
        } catch (error) {
          console.error(error);
          showToast.error(error.response?.data?.message || "Something went wrong");
        } finally {
          // setLoading(false);
          setDeleteLoading(false);
        }
      });
    } catch (error) {
      console.error("Error fetching itinerary count:", error);
      setDeleteLoading(false);
      showToast.error("Failed to fetch user itinerary count");
    }
  };

  const handleAddUser = async () => {
    if (!newUserData.userName || !newUserData.userEmail) {
      showToast.error("Please fill in both name and email");
      return;
    }
    setLoading(true);
    try {
      const response = await addUser(newUserData);
      if (response.data.status === true) {
        showToast.success("User added successfully");
        setShowAddUserModal(false);
        setNewUserData({ userName: "", userEmail: "" });
        fetchAdminUsers(); // Refresh list
      } else {
        showToast.error(response.data.message || "Failed to add user");
      }
    } catch (error) {
      console.error("Add user failed:", error);
      showToast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleEditUserClick = (user) => {
    setEditUserData({
      id: user.id,
      userName: user.name,
      userEmail: user.email,
    });
    setShowEditUserModal(true);
  };

  const handleUpdateUser = async () => {
    if (!editUserData.userName || !editUserData.userEmail) {
      showToast.error("Please fill in both name and email");
      return;
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    setLoading(true);
    try {
      const response = await updateUser(editUserData.id, {
        userName: editUserData.userName,
        userEmail: editUserData.userEmail,
        lastModification: formattedDate,
      });
      if (response.data.status === true) {
        showToast.success("User updated successfully");
        setShowEditUserModal(false);
        fetchAdminUsers(); // Refresh list
      } else {
        showToast.error(response.data.message || "Failed to update user");
      }
    } catch (error) {
      console.error("Update user failed:", error);
      showToast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Toggle Global Signup Setting (1 = allow global user, 0 = admin added user)
  const handleToggleGlobalSignup = async () => {
    if (toggleLoading) return;
    const nextValue = allowGlobalSignup === 1 ? 0 : 1;
    setToggleLoading(true);

    try {
      const response = await toggleSignupSetting({
        allow_global_signup: nextValue,
      });

      if (response?.data?.status === true || response?.status === 200) {
        const updatedVal =
          response?.data?.allow_global_signup !== undefined
            ? Number(response.data.allow_global_signup)
            : response?.data?.data?.allow_global_signup !== undefined
            ? Number(response.data.data.allow_global_signup)
            : nextValue;

        setAllowGlobalSignup(updatedVal);
        localStorage.setItem("allow_global_signup", String(updatedVal));

        const msg =
          response?.data?.message ||
          (updatedVal === 1
            ? "Global signup enabled (Allow Global User)"
            : "Global signup disabled (Existing User Only)");
        showToast.success(msg);
      } else {
        showToast.error(
          response?.data?.message || "Failed to update signup setting"
        );
      }
    } catch (error) {
      console.error("Toggle signup failed:", error);
      showToast.error(
        error?.response?.data?.message || "Failed to toggle global signup setting"
      );
    } finally {
      setToggleLoading(false);
    }
  };

  // Email modal functions remain same...
  const handleSendEmail = (user) => {
    setSelectedUser(user);
    setEmailData({
      subject: "",
      message: "",
      type: "general",
    });
    setShowEmailModal(true);
  };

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
            © ${new Date().getFullYear()} Green Flyer Club. All rights reserved.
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

  const calculateOffsetPercentage = (user) => {
    if (!user || !user.totalEmissions || user.totalEmissions === 0) return 0;
    return Math.round((user.totalOffset / user.totalEmissions) * 100);
  };

  const getStatusText = (status) => {
    if (status === "green") return "High Offsetter";
    if (status === "amber") return "Partial Offsetter";
    return "Non Offsetter";
  };

  const getStatusColor = (status) => {
    if (status === "green") return "#4caf50";
    if (status === "amber") return "#ffc107";
    return "#f44336";
  };

  const handleSendNotification = async () => {
    if (!selectedUser) return;
    setLoading(true);
    const data = {
      emailId: selectedUser.email,
      subject: emailData.subject,
      message: formatEmailHTML(emailData.message),
    };

    try {
      await emailSend(data);
      showToast.success(`Email sent successfully to ${selectedUser.email}`, {
        position: "top-right",
        autoClose: 2500,
      });
      setShowEmailModal(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Email send failed:", error);
      const errorMsg =
        error?.response?.data?.message ||
        "Failed to send email. Please try again.";
      showToast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleExportUsers = () => {
    if (showUserItineray) return;
    const exportData = adminUsers.map((user) => ({
      "SI.No": user.id,
      "User Name": user.name,
      "User ID": user.id,
      "Last Modification": user.lastModification,
      Email: user.email,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    XLSX.writeFile(workbook, "GreenFlyers Club-Users.xlsx");
  };

  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);

  const Pagination = filteredUsers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  return (
    <div className="admin-users-panel">
      <div className="admin-dashboard-header flex justify-between items-center text-[12px]">
        <div className="flex gap-1">
          <h1 className="">User Management </h1>
          {/* {trips && (
                        <h1 className=''>/ Your Trips and Offsets</h1>
                    )} */}
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div
            className="div cursor-pointer"
            onClick={() => handlebreadcrumb()}
          >
            User Management{" "}
          </div>
          {trips && <div className="div"> / Your Trips and Offsets</div>}
        </div>
      </div>

      {!showUserItineray && (
        <div className="admin-section-header admin-users-section-header">
          {/* Allow Global Signup Toggle Option */}
          <div className="admin-signup-toggle-card">
            <div className="admin-signup-toggle-icon-wrap">
              <Globe
                size={18}
                className={
                  allowGlobalSignup === 1
                    ? "admin-signup-icon-active"
                    : "admin-signup-icon-inactive"
                }
              />
            </div>
            <div className="admin-signup-toggle-info">
              <span className="admin-signup-toggle-title">
                Allow Global Signup
              </span>
              <span
                className={`admin-signup-toggle-status ${
                  allowGlobalSignup === 1 ? "active" : "inactive"
                }`}
              >
                {allowGlobalSignup === 1
                  ? "Allow Global User"
                  : "Existing User Only"}
              </span>
            </div>

            <label
              className="admin-toggle-switch"
              title={
                allowGlobalSignup === 1
                  ? "Currently: Allow Global User (1) - Click to change to Existing User Only (0)"
                  : "Currently: Existing User Only (0) - Click to change to Allow Global User (1)"
              }
            >
              <input
                type="checkbox"
                checked={allowGlobalSignup === 1}
                disabled={toggleLoading}
                onChange={handleToggleGlobalSignup}
              />
              <span className="admin-slider"></span>
            </label>

            {toggleLoading && (
              <Loader size={16} className="admin-signup-toggle-spinner" />
            )}
          </div>

          <div className="admin-action-buttons">
            <button
              className="admin-btn-primary"
              onClick={() => setShowAddUserModal(true)}
            >
              <Plus size={16} />
              Add User
            </button>

            <button className="admin-btn-secondary" onClick={handleExportUsers}>
              <Download size={16} />
              Export Users
            </button>
          </div>
        </div>
      )}

      {showUserItineray && (
        <div className="back-container">
          <button
            onClick={() => {
              setShowUserItineray(false);
              setTrips(false);
            }}
            className="vendors-back-btn"
          >
            <ArrowLeft size={20} /> Back
          </button>

          <div className="offset-details">
            <span>{userName}</span>
          </div>
        </div>
      )}

      {showUserItineray ? (
        <Userltineray selectedUser={selectedUser} />
      ) : (
        <div className="admin-table-container">
          {/* Search and Filters */}
          <div className="admin-table-controls p-3">
            <div className="admin-search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by name or email..."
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
            ) : Pagination.length === 0 ? (
              <div className="admin-table-empty">
                <p>
                  No users found. {searchTerm && "Try adjusting your search."}
                </p>
              </div>
            ) : (
              <>
                <table className="admin-table">
                  <thead className="admin-table-header">
                    <tr>
                      <th className="admin-table-col-id">No</th>
                      <th className="admin-table-col-user">UserName</th>
                      <th
                        className="admin-table-col-last cursor-pointer select-none d-flex gap-1"
                        onClick={() => handleSort("updatedAt")}
                      >
                        Last Modified
                        <span className="flex items-center">
                          {sortOrder === "asc" ? (
                            <ArrowUp size={14} />
                          ) : (
                            <ArrowDown size={14} />
                          )}
                        </span>
                      </th>
                      <th className="admin-table-col-email">Email</th>
                      <th className="admin-table-col-actions">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="admin-table-body">
                    {Pagination.map((user, index) => (
                      <tr key={user.id} className="admin-table-row">
                        <td className="admin-table-col-id">
                          {(currentPage - 1) * rowsPerPage + index + 1}
                        </td>

                        <td className="admin-table-col-user">
                          <div className="user-info">
                            <div className="flex items-center gap-1">
                              <User size={14} /> {user.name}
                              {user.allowGlobalSignup !== undefined && (
                                <span
                                  className={`text-[10px] px-1.5 py-0.5 rounded font-medium ml-1.5 ${
                                    user.allowGlobalSignup === 1
                                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                      : "bg-amber-50 text-amber-700 border border-amber-200"
                                  }`}
                                  title={
                                    user.allowGlobalSignup === 1
                                      ? "Global User (1)"
                                      : "Admin Added User (0)"
                                  }
                                >
                                  {user.allowGlobalSignup === 1
                                    ? "Global"
                                    : "Admin Added"}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="admin-table-col-last">
                          {user.lastModification}
                        </td>
                        <td className="admin-table-col-email">{user.email}</td>

                        <td className="admin-table-col-actions">
                          <div className="admin-action-buttons">
                            <button
                              className="admin-btn-manual"
                              onClick={() => handleViewUser(user)}
                              title="View User Details"
                            >
                              <Eye size={18} />
                            </button>

                            <button
                              className="admin-btn-manual"
                              onClick={() => handleEditUserClick(user)}
                              title="Edit User"
                            >
                              <Edit size={18} />
                            </button>

                            <button
                              className="admin-btn-manual"
                              onClick={() => handleSendEmail(user)}
                              title="Send Email"
                            >
                              <Mail size={18} />
                            </button>

                            <button
                              className="admin-btn-manual"
                              onClick={() => handleDeleteUser(user)}
                              title="Delete User"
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

          {/* Email Modal */}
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
                          setEmailData({
                            ...emailData,
                            subject: e.target.value,
                          })
                        }
                        placeholder="Enter email subject..."
                      />
                    </div>
                    <div className="admin-form-group">
                      <label>Message</label>
                      <textarea
                        value={emailData.message}
                        onChange={(e) =>
                          setEmailData({
                            ...emailData,
                            message: e.target.value,
                          })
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

          {/* Add User Modal */}
          {showAddUserModal && (
            <div className="admin-modal-overlay">
              <div className="admin-modal-container">
                <div className="admin-modal-header">
                  <h3>Add New User</h3>
                  <button onClick={() => setShowAddUserModal(false)}>×</button>
                </div>
                <div className="admin-modal-content">
                  <div className="admin-form-group">
                    <label>User Name</label>
                    <input
                      type="text"
                      value={newUserData.userName}
                      onChange={(e) =>
                        setNewUserData({
                          ...newUserData,
                          userName: e.target.value,
                        })
                      }
                      placeholder="Enter user name..."
                    />
                  </div>
                  <div className="admin-form-group">
                    <label>User Email</label>
                    <input
                      type="email"
                      value={newUserData.userEmail}
                      onChange={(e) =>
                        setNewUserData({
                          ...newUserData,
                          userEmail: e.target.value,
                        })
                      }
                      placeholder="Enter user email..."
                    />
                  </div>
                </div>
                <div className="admin-modal-actions">
                  <button
                    className="admin-btn-primary"
                    onClick={handleAddUser}
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader size={18} className="dashboard-btn-spinner" />
                    ) : (
                      <Plus size={16} />
                    )}
                    Add User
                  </button>
                  <button
                    className="admin-btn-secondary"
                    onClick={() => setShowAddUserModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Edit User Modal */}
          {showEditUserModal && (
            <div className="admin-modal-overlay">
              <div className="admin-modal-container">
                <div className="admin-modal-header">
                  <h3>Edit User</h3>
                  <button onClick={() => setShowEditUserModal(false)}>×</button>
                </div>
                <div className="admin-modal-content">
                  <div className="admin-form-group">
                    <label>User Name</label>
                    <input
                      type="text"
                      value={editUserData.userName}
                      onChange={(e) =>
                        setEditUserData({
                          ...editUserData,
                          userName: e.target.value,
                        })
                      }
                      placeholder="Enter user name..."
                    />
                  </div>
                  <div className="admin-form-group">
                    <label>User Email</label>
                    <input
                      type="email"
                      value={editUserData.userEmail}
                      onChange={(e) =>
                        setEditUserData({
                          ...editUserData,
                          userEmail: e.target.value,
                        })
                      }
                      placeholder="Enter user email..."
                    />
                  </div>
                </div>
                <div className="admin-modal-actions">
                  <button
                    className="admin-btn-primary"
                    onClick={handleUpdateUser}
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader size={18} className="dashboard-btn-spinner" />
                    ) : (
                      <Edit size={16} />
                    )}
                    Update User
                  </button>
                  <button
                    className="admin-btn-secondary"
                    onClick={() => setShowEditUserModal(false)}
                  >
                    Cancel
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

export default AdminUsers;
