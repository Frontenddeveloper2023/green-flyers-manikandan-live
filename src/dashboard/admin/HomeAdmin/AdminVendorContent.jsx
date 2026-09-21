import React, { useEffect, useState } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getVendorContent, updateVendorContent } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";

const AdminVendorContent = () => {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [mainLoading, setMainLoading] = useState(false);

  // Fetch Vendor Content data
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setMainLoading(true);
      const res = await getVendorContent();

      const data = res.data?.data || res.data;
      if (data) {
        setSectionTitle(data.title || "");
        setSectionDescription(data.description || "");
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load Vendor Content section");
    } finally {
      setMainLoading(false);
    }
  };

  // Save Changes
  const saveChanges = async () => {
    try {
      setLoading(true);

      const payload = {
        title: sectionTitle,
        description: sectionDescription,
      };

      await updateVendorContent(payload);

      showToast.success("Vendor Content saved successfully!", {
        autoClose: 1500,
      });

      fetchData();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save Vendor Content section");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Edit Vendor Title & Description</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>Vendor Content</div>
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
              placeholder="Enter Title (e.g. Our Carbon Offset Partners)"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              className="admin-input"
            />
          </div>

          <div className="admin-form-group">
            <label>Edit Description</label>
            <textarea
              value={sectionDescription}
              onChange={(e) => setSectionDescription(e.target.value)}
              placeholder="Enter Description"
              className="admin-input"
              rows="4"
            />
          </div>

          <div className="faq-v-footer">
            <button
              className="admin-btn-primary"
              onClick={saveChanges}
              disabled={loading}
            >
              {loading ? (
                <Loader size={18} className="dashboard-btn-spinner" />
              ) : (
                <FontAwesomeIcon icon={faSave} />
              )}
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVendorContent;
