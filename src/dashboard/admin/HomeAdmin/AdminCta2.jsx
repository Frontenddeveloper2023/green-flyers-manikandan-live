import React, { useEffect, useState } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getCalltoAction2, updateCalltoAction2 } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";

const AdminCta2 = () => {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [mainLoading, SetMainLoading] = useState(false);

  // 🔹 Fetch CTA data
  useEffect(() => {
    fetchCTA();
  }, []);

  const fetchCTA = async () => {
    try {
      SetMainLoading(true);
      const res = await getCalltoAction2();

      if (res.status === 200 && res.data?.data) {
        setSectionTitle(res.data.data.title || "");
        setSectionDescription(res.data.data.description || "");
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load CTA section");
    } finally {
      SetMainLoading(false);
    }
  };

  // 🔹 Save CTA
  const saveChanges = async () => {
    try {
      setLoading(true);

      const payload = {
        title: sectionTitle,
        description: sectionDescription,
      };

      await updateCalltoAction2(payload);

      showToast.success("CTA section saved successfully!", {
        autoClose: 1500,
      });

      fetchCTA();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save CTA section");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Edit CTA Section</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>CTA Section</div>
        </div>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div class="spinner"></div>
        </div>
      ) : (
        <div className="admin-table-container mt-4 p-4">
          <div className="admin-form-group">
            <label>Edit Section Title</label>
            <input
              type="text"
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
              className="admin-input"
            />
          </div>

          <div className="admin-form-group">
            <label>Edit Section Description</label>
            <textarea
              value={sectionDescription}
              onChange={(e) => setSectionDescription(e.target.value)}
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

export default AdminCta2;
