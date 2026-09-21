// src/components/admin/AdminNotifications.jsx
import React, { useState, useEffect } from "react";
import { Mail, Edit, Bell, Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../utils/toast";
import {
  updateOffsetsEmail,
  offsetsEmail,
  updateDeleteOffsetsEmail,
  deleteOffsetsEmail,
  getNotificationReminder,
  updateNotificationReminder,
} from "../../api/adminService";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

const AdminNotifications = () => {
  const [notificationConfig, setNotificationConfig] = useState({
    id: null,
    limite_itineraries: 0,
    notification_deadline: 0,
    offset_reminder_status: true,
    offset_reminder_days: 0,
  });

  const [loading, setLoading] = useState(false);
  const [onChangeLoading, setOnChangeLoading] = useState(false);

  // Offset Email State
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailData, setEmailData] = useState({
    subject: "",
    message: "",
  });
  // Deleted Email State
  const [showDeletedEmailModal, setShowDeletedEmailModal] = useState(false);
  const [deletedEmailData, setDeletedEmailData] = useState({
    subject: "",
    message: "",
  });

  const fetchNotificationReminder = async () => {
    try {
      setLoading(true);
      const res = await getNotificationReminder();

      if (res.status === 200 && res.data.data.length > 0) {
        const config = res.data.data[0]; // ✅ take first item

        setNotificationConfig({
          id: config.id,
          limite_itineraries: Number(config.limite_itineraries),
          notification_deadline: Number(config.notification_deadline),
          offset_reminder_days: Number(config.offset_reminder_days),
          offset_reminder_status: config.offset_reminder_status === "active",
        });
      }
    } catch (err) {
      showToast.error("Failed to load notification settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotificationReminder();
  }, []);

  const fetchOffsetEmail = async () => {
    try {
      setLoading(true);
      const response = await offsetsEmail(); // call API

      if (response.status === 200 && response.data) {
        setEmailData({
          subject: response?.data?.data?.subject,
          message: response?.data?.data?.message,
          type: "general",
        });
      }
    } catch (error) {
      showToast.error("Failed to fetch offset email template");
    } finally {
      setLoading(false);
    }
  };

  const fetchDeletedEmail = async () => {
    try {
      setLoading(true);
      const response = await deleteOffsetsEmail(); // call API

      if (response.status === 200 && response.data) {
        setDeletedEmailData({
          subject: response?.data?.data?.subject,
          message: response?.data?.data?.message,
          type: "general",
        });
      }
    } catch (error) {
      showToast.error("Failed to fetch deleted email template");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffsetEmail();
    fetchDeletedEmail();
  }, []);

  const handleSaveOffsetEmail = async () => {
    try {
      setLoading(true);

      await updateOffsetsEmail({
        subject: emailData.subject,
        message: emailData.message,
      });

      showToast.success("Offset Reminder Email Template Saved!");

      setShowEmailModal(false);
    } catch (error) {
      showToast.error("Failed to save email template");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDeleteUserEmail = async () => {
    try {
      setLoading(true);

      await updateDeleteOffsetsEmail({
        subject: deletedEmailData.subject,
        message: deletedEmailData.message,
      });

      showToast.success("Delete User Email Template Saved!");

      setShowDeletedEmailModal(false);
    } catch (error) {
      showToast.error("Failed to save email template");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotificationConfig = async () => {
    if (
      Number(notificationConfig.notification_deadline) <=
      Number(notificationConfig.offset_reminder_days)
    ) {
      showToast.error("Notification Deadline must be greater than Offset reminder");
      return;
    }

    try {
      setOnChangeLoading(true);

      await updateNotificationReminder({
        limite_itineraries: Number(notificationConfig.limite_itineraries),
        notification_deadline: Number(notificationConfig.notification_deadline),
        offset_reminder_days: Number(notificationConfig.offset_reminder_days),

        offset_reminder_status: notificationConfig.offset_reminder_status
          ? "active"
          : "inactive",
      });

      showToast.success("Notification settings updated!");
    } catch (err) {
      showToast.error("Update failed");
    } finally {
      setOnChangeLoading(false);
    }
  };

  return (
    <div className="admin-notifications-panel">
      {/* HEADER */}
      <div className="admin-dashboard-header flex justify-between items-center text-[12px]">
        <h1>Notifications Reminder</h1>
        <div className="flex flex-wrap gap-2 items-center">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>Notifications</div>
        </div>
      </div>

      <div className="notification-Content">
        {/* THRESHOLD DAYS */}
        <div className="admin-notification-item mb-3">
          <div className="admin-notification-info">
            <div>
              <h4>Number of itineraries that can be added by customers</h4>
            </div>
          </div>

          <div className="admin-notification-controls">
            <input
              type="number"
              value={notificationConfig.limite_itineraries}
              className="admin-days-input"
              onWheel={(e) => e.target.blur()}
              onChange={(e) =>
                setNotificationConfig({
                  ...notificationConfig,
                  limite_itineraries: e.target.value,
                })
              }
            />
          </div>
        </div>

        {/* THRESHOLD DAYS */}
        <div className="admin-notification-item mb-3">
          <div className="admin-notification-info">
            <div>
              <h4>Deadline (in days) for Offset Itineraries</h4>
            </div>
          </div>

          <div className="admin-notification-controls">
            <input
              type="number"
              value={notificationConfig.notification_deadline}
              className="admin-days-input"
              onWheel={(e) => e.target.blur()}
              onChange={(e) => {
                const newValue = Number(e.target.value);
                if (newValue <= notificationConfig.offset_reminder_days) {
                  showToast.warning(
                    "Notification deadline must be greater than offset reminder",
                    { toastId: "deadline-warning" },
                  );
                }
                setNotificationConfig({
                  ...notificationConfig,
                  notification_deadline: newValue,
                });
              }}
            />
          </div>
        </div>

        {/* REMINDER LIST */}
        <div className="admin-notifications-list">
          <div className="admin-notification-item">
            <div className="admin-notification-info">
              <div>
                <h4>Offset reminder</h4>
                <p>Sends 'n' day(s) before deadline</p>
              </div>
            </div>

            <div className="admin-notification-controls">
              <input
                type="number"
                min="1"
                max="60"
                className="admin-days-input"
                value={notificationConfig.offset_reminder_days}
                onWheel={(e) => e.target.blur()}
                onChange={(e) => {
                  const newValue = Number(e.target.value);
                  if (newValue >= notificationConfig.notification_deadline) {
                    showToast.warning(
                      "Offset reminder must be less than notification deadline",
                      { toastId: "offset-warning" },
                    );
                  } else {
                    showToast.info(`Sends ${newValue} day(s) before deadline`, {
                      toastId: "offset-info",
                    });
                  }
                  setNotificationConfig({
                    ...notificationConfig,
                    offset_reminder_days: newValue,
                  });
                }}
              />

              <label className="admin-toggle-switch">
                <input
                  type="checkbox"
                  checked={notificationConfig.offset_reminder_status}
                  onChange={() =>
                    setNotificationConfig({
                      ...notificationConfig,
                      offset_reminder_status:
                        !notificationConfig.offset_reminder_status,
                    })
                  }
                />
                <span className="admin-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div className="notification-Content-button">
          <button
            className="admin-btn-primary"
            onClick={handleSaveNotificationConfig}
          >
            {loading ? (
              <Loader size={18} className="dashboard-btn-spinner" />
            ) : (
              <Mail size={16} />
            )}
            Save
          </button>
        </div>
      </div>

      {/* OFFSET EMAIL TEMPLATE */}
      <div className="admin-notification-item mb-3">
        <div className="admin-notification-info">
          {/* <Mail size={20} /> */}
          <div>
            <h4>Email Template - Offset Reminder</h4>
          </div>
        </div>

        <div
          className="admin-verifiy-icon cursor-pointer hover:scale-110 transition-transform duration-200"
          onClick={() => setShowEmailModal(true)}
        >
          <Edit size={16} />
        </div>
      </div>

      {/* DELETED Offsets EMAIL TEMPLATE */}
      <div className="admin-notification-item mb-3">
        <div className="admin-notification-info">
          {/* <Mail size={20} /> */}
          <div>
            <h4>Email Template - Offsets Deletion Notification</h4>
          </div>
        </div>

        <div
          className="admin-verifiy-icon cursor-pointer hover:scale-110 transition-transform duration-200"
          onClick={() => setShowDeletedEmailModal(true)}
        >
          <Edit size={16} />
        </div>
      </div>

      {/* OFFSET EMAIL MODAL */}
      {showEmailModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>Edit Email Template</h3>
              <button onClick={() => setShowEmailModal(false)}>×</button>
            </div>

            <div className="admin-modal-content">
              <div className="email-form">
                <div className="admin-form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={emailData.subject}
                    onChange={(e) =>
                      setEmailData({ ...emailData, subject: e.target.value })
                    }
                  />
                </div>

                <div className="admin-form-group">
                  <label>Message</label>
                  <CKEditor
                    editor={ClassicEditor}
                    data={emailData.message || ""}
                    onReady={(editor) => {
                      // You can store the "editor" and use when it is needed.
                      // console.log( 'Editor is ready to use!', editor );
                      editor.editing.view.change((writer) => {
                        writer.setStyle(
                          "height",
                          "200px",
                          editor.editing.view.document.getRoot(),
                        );
                      });
                    }}
                    onChange={(event, editor) => {
                      const data = editor.getData();
                      setEmailData({ ...emailData, message: data });
                    }}
                    config={{
                      toolbar: [
                        "heading",
                        "|",
                        "bold",
                        "italic",
                        "link",
                        "bulletedList",
                        "numberedList",
                        "blockQuote",
                      ],
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                className="admin-btn-primary"
                onClick={handleSaveOffsetEmail}
              >
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <Mail size={16} />
                )}
                Save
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

      {/* DELETED EMAIL MODAL */}
      {showDeletedEmailModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">
            <div className="admin-modal-header">
              <h3>Edit Deleted Offsets Email Template</h3>
              <button onClick={() => setShowDeletedEmailModal(false)}>×</button>
            </div>

            <div className="admin-modal-content">
              <div className="email-form">
                <div className="admin-form-group">
                  <label>Subject</label>
                  <input
                    type="text"
                    value={deletedEmailData.subject}
                    onChange={(e) =>
                      setDeletedEmailData({
                        ...deletedEmailData,
                        subject: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="admin-form-group">
                  <label>Message</label>
                  <textarea
                    rows="6"
                    value={deletedEmailData.message}
                    onChange={(e) =>
                      setDeletedEmailData({
                        ...deletedEmailData,
                        message: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="admin-modal-actions">
              <button
                className="admin-btn-primary"
                onClick={handleSaveDeleteUserEmail}
              >
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <Mail size={16} />
                )}{" "}
                Save
              </button>

              <button
                className="admin-btn-secondary"
                onClick={() => {
                  setShowDeletedEmailModal(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {onChangeLoading && (
        <div className="deleteLoading">
          <Loader className="dashboard-btn-spinner" />
        </div>
      )}
    </div>
  );
};

export default AdminNotifications;
