import React, { useState, useEffect } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getCalltoAction1, updateCalltoAction1 } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave, faUser } from "@fortawesome/free-solid-svg-icons";

const AdminCta1 = () => {
  const [sectionTitle, setSectionTitle] = useState("");
  const [sectionDescription, setSectionDescription] = useState("");
  const [buttonText, setButtonText] = useState("");
  const [loading, setLoading] = useState(false);
  const [mainLoading, SetMainLoading] = useState(false);

  // 🔹 Fetch CTA data
  useEffect(() => {
    fetchCTA();
  }, []);

  const fetchCTA = async () => {
    try {
      SetMainLoading(true);
      const res = await getCalltoAction1();

      if (res.status === 200 && res.data?.data) {
        setSectionTitle(res.data.data.title || "");
        setSectionDescription(res.data.data.description || "");

        const bText =
          res.data.data.button_name ??
          res.data.data.button_text ??
          res.data.data.buttonText ??
          res.data.data.btn_text ??
          localStorage.getItem("cta1_button_name") ??
          "Get Started";

        setButtonText(bText);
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
        button_name: buttonText || "Get Started",
        button_text: buttonText || "Get Started",
        btn_text: buttonText || "Get Started",
      };

      await updateCalltoAction1(payload);

      // Save to localStorage for client-side persistence & fallback
      localStorage.setItem("cta1_button_name", buttonText || "Get Started");
      localStorage.setItem("cta1_button_text", buttonText || "Get Started");

      // Immediately update landing content cache
      try {
        const cached = localStorage.getItem("landing_content_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.callToAction1) {
            parsed.callToAction1 = {
              ...parsed.callToAction1,
              title: sectionTitle,
              description: sectionDescription,
              button_name: buttonText || "Get Started",
              button_text: buttonText || "Get Started",
            };
          }
          localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Cache update error:", e);
      }

      showToast.success("CTA (1) & Navbar button saved successfully!", {
        autoClose: 1500,
      });

      fetchCTA();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save CTA section");
    } finally {
      SetMainLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Edit CTA Section (1)</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>CTA Section (1)</div>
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
              placeholder="Enter section title..."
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
            <label>Edit Button Name (Navbar "Get Started" & CTA 1)</label>
            <input
              type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Get Started"
              className="admin-input"
            />
          </div>

          <div className="admin-form-group mt-2">
            <label className="text-muted text-sm font-semibold mb-2 block">
              Navbar Button Preview
            </label>
            <div
              style={{
                background: "#f8fafc",
                padding: "14px 18px",
                borderRadius: "8px",
                border: "1px dashed #cbd5e1",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <button
                type="button"
                style={{
                  color: "#1e6091",
                  backgroundColor: "#ffffff",
                  border: "1.5px solid #1e6091",
                  padding: "8px 18px",
                  borderRadius: "8px",
                  fontWeight: "600",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "default",
                }}
              >
                <FontAwesomeIcon icon={faUser} /> {buttonText || "Get Started"}
              </button>
            </div>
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

export default AdminCta1;
