import React, { useState, useEffect } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getCardMetadata, updateCardMetadata } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";

const AdminCardMeta = () => {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [mainLoading, setMainLoading] = useState(false);

  // 🔹 Fetch Global Card Metadata (ID: 5)
  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      setMainLoading(true);
      const res = await getCardMetadata();

      const items = res.data?.data || [];
      // Grab the Global meta item (ID 5) or fallback to first item
      const globalMeta = items.find((item) => item.id === 5) || items[0];

      if (globalMeta) {
        setSectionTitle(globalMeta.title || "");
        setSectionDescription(globalMeta.description || "");
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load Social Sharing Metadata");
    } finally {
      setMainLoading(false);
    }
  };

  // 🔹 Save Global Card Metadata
  const saveChanges = async () => {
    if (!sectionTitle || sectionTitle.trim() === "") {
      showToast.error("Title is required");
      return;
    }

    if (!sectionDescription || sectionDescription.trim() === "") {
      showToast.error("Description is required");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        title: sectionTitle,
        description: sectionDescription,
      };

      await updateCardMetadata(5, payload);

      showToast.success("Social Sharing Metadata saved successfully!", {
        autoClose: 1500,
      });

      fetchMetadata();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save Social Sharing Metadata");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Edit Social Sharing Meta</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>Social Sharing Meta</div>
        </div>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="admin-table-container mt-4 p-4">
          <div className="admin-form-group">
            <label>Edit Title</label>
            <input
              type="text"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              className="admin-input"
              placeholder="Enter card meta title"
            />
          </div>

          <div className="admin-form-group">
            <label>Edit Description</label>
            <textarea
              value={sectionDescription}
              onChange={(e) => setSectionDescription(e.target.value)}
              className="admin-input"
              rows="4"
              placeholder="Enter card meta description"
            />
          </div>

          <div className="faq-v-footer">
            <button
              className="admin-btn-primary"
              onClick={saveChanges}
              disabled={loading}
            >
              {loading ? (
                <Loader size={18} className="dashboard-btn-spinner animate-spin" />
              ) : (
                <FontAwesomeIcon icon={faSave} />
              )}
              <span className="ml-2">{loading ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCardMeta;
