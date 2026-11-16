import React, { useEffect, useState } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getCalltoAction2, updateCalltoAction2 } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";

const AdminCta2 = () => {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [buttonUrl, setButtonUrl] = useState("");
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

        const bText =
          res.data.data.button_name ??
          res.data.data.button_text ??
          res.data.data.buttonText ??
          res.data.data.btn_text ??
          localStorage.getItem("cta2_button_name") ??
          "Green Skies Newsroom";

        const bUrl =
          res.data.data.button_url ??
          res.data.data.button_link ??
          res.data.data.url ??
          res.data.data.link ??
          localStorage.getItem("cta2_button_url") ??
          "/greenskies";

        setButtonText(bText);
        setButtonUrl(bUrl);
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
        button_name: buttonText || "Green Skies Newsroom",
        button_text: buttonText || "Green Skies Newsroom",
        btn_text: buttonText || "Green Skies Newsroom",
        button_url: buttonUrl || "/greenskies",
        button_link: buttonUrl || "/greenskies",
        url: buttonUrl || "/greenskies",
        link: buttonUrl || "/greenskies",
      };

      await updateCalltoAction2(payload);

      // Save to localStorage for client-side persistence & fallback
      localStorage.setItem("cta2_button_name", buttonText || "Green Skies Newsroom");
      localStorage.setItem("cta2_button_text", buttonText || "Green Skies Newsroom");
      localStorage.setItem("cta2_button_url", buttonUrl || "/greenskies");
      localStorage.setItem("cta2_button_link", buttonUrl || "/greenskies");

      // Immediately update landing content cache
      try {
        const cached = localStorage.getItem("landing_content_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.callToAction2) {
            parsed.callToAction2 = {
              ...parsed.callToAction2,
              title: sectionTitle,
              description: sectionDescription,
              button_name: buttonText || "Green Skies Newsroom",
              button_text: buttonText || "Green Skies Newsroom",
              button_url: buttonUrl || "/greenskies",
              button_link: buttonUrl || "/greenskies",
            };
          }
          localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Cache update error:", e);
      }

      showToast.success("CTA (2) & Navbar button saved successfully!", {
        autoClose: 1500,
      });

      fetchCTA();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save CTA section");
    } finally {
      setLoading(false);
      SetMainLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Edit CTA Section (2)</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>CTA Section (2)</div>
        </div>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div className="spinner"></div>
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
              placeholder="e.g. Join us & Support the Green Flyers Movement"
            />
          </div>

          <div className="admin-form-group">
            <label>Edit Section Description</label>
            <textarea
              value={sectionDescription}
              onChange={(e) => setSectionDescription(e.target.value)}
              className="admin-input"
              rows="4"
              placeholder="Enter section description..."
            />
          </div>

          <div className="admin-form-group">
            <label>Edit Button Name (Navbar & CTA 2)</label>
            <input
              type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Green Skies Newsroom"
              className="admin-input"
            />
          </div>

          <div className="admin-form-group">
            <label>Edit Button Link (URL / Route for CTA 2 & Navbar Newsroom)</label>
            <input
              type="text"
              value={buttonUrl}
              onChange={(e) => setButtonUrl(e.target.value)}
              placeholder="/greenskies or https://greenflyers.club/greenskies"
              className="admin-input"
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
