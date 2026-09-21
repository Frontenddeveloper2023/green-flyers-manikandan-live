import React, { useState, useEffect } from "react";
import "./AdminFaqVisualEditor.css";
import DynamicIcon from "../../../components/DynamicIcon";
import { showToast } from "../../../utils/toast";
import { getFAQVisual, updateFAQVisual } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Loader } from "lucide-react";
import { faSave } from "@fortawesome/free-solid-svg-icons";

const AdminFaqVisualEditor = () => {
  const defaultData = {
    id: null,
    image: "",
    floatingCards: [],
    quickStats: [],
  };
  const [data, setData] = useState(defaultData);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Fetch FAQ Visual Data
  useEffect(() => {
    fetchFaqVisual();
  }, []);

  const fetchFaqVisual = async () => {
    try {
      setLoading(true);
      const res = await getFAQVisual();

      if (res.status === 200 && res.data?.data) {
        const apiData = res.data.data;

        setData({
          id: apiData.id,
          image: apiData.image
            ? apiData.image.startsWith("http")
              ? apiData.image
              : `${import.meta.env.VITE_IMAGE_API_URL}${apiData.image}`
            : "",
          floatingCards: apiData.floating_cards || [],
          quickStats: apiData.quick_stats || [],
        });
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load FAQ visual section");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Image Upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setData({
      ...data,
      image: URL.createObjectURL(file),
    });
  };

  const updateFloating = (index, key, value) => {
    const updated = data.floatingCards.map((item, i) => {
      if (i !== index) return item;

      const { id, ...rest } = item; // ❌ remove id
      return {
        ...rest,
        [key]: value,
      };
    });

    setData((prev) => ({ ...prev, floatingCards: updated }));
  };

  const updateStats = (index, key, value) => {
    const updated = data.quickStats.map((item, i) => {
      if (i !== index) return item;

      const { id, ...rest } = item; // ❌ remove id
      return {
        ...rest,
        [key]: value,
      };
    });

    setData((prev) => ({ ...prev, quickStats: updated }));
  };

  const renderIcon = (iconName) => {
    return iconName ? (
      <DynamicIcon name={iconName} className="info-icon-faq" />
    ) : null;
  };

  const stripIds = (arr) => arr.map(({ id, ...rest }) => rest);

  // 🔹 Save to API
  const handleSave = async () => {
    try {
      setLoading(true);

      const fd = new FormData();

      fd.append("floatingCards", JSON.stringify(stripIds(data.floatingCards)));

      fd.append("quickStats", JSON.stringify(stripIds(data.quickStats)));

      fd.append("_method", "PUT");

      if (imageFile) {
        fd.append("image", imageFile);
      }

      await updateFAQVisual(data.id, fd);

      showToast.success("FAQ visual section saved successfully!", {
        position: "top-right",
        autoClose: 2500,
      });
      fetchFaqVisual();
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save FAQ visual section");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-panel">
      <h2>Edit FAQ Visual Section</h2>

      {/* MAIN IMAGE */}
      <div className="admin-input-block">
        <label>Main Image (Max Size: 1700 × 1500 px)</label>
        {data.image && (
          <div className="image-preview-faq">
            <img src={data.image} alt="FAQ Main" />
          </div>
        )}
        <input type="file" accept="image/*" onChange={handleImageUpload} />
      </div>

      {/* FLOATING CARDS */}
      <h3>Floating Info Cards</h3>
      <div className="floating">
        {data.floatingCards.map((card, i) => (
          <div className="admin-card-block" key={card.id}>
            <div className="icon-preview-box">{renderIcon(card.icon)}</div>

            <label>
              Icon Name -{" "}
              <a
                href="https://react-icons.github.io/react-icons/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Icon Link
              </a>
            </label>
            <input
              value={card.icon}
              onChange={(e) => updateFloating(i, "icon", e.target.value)}
            />

            <label>Title</label>
            <input
              value={card.title}
              onChange={(e) => updateFloating(i, "title", e.target.value)}
            />

            <label>Subtitle</label>
            <input
              value={card.subtitle}
              onChange={(e) => updateFloating(i, "subtitle", e.target.value)}
            />
          </div>
        ))}
      </div>

      {/* QUICK STATS */}
      <h3>Quick Stats</h3>
      <div className="quick">
        {data.quickStats.map((stat, i) => (
          <div className="admin-card-block" key={stat.id}>
            {/* Value field is removed becuse this value can */}
            {/* <label>Value</label>
                        <input
                            value={stat.value}
                            onChange={(e) => updateStats(i, "value", e.target.value)}
                        /> */}

            <label>Label</label>
            <input
              value={stat.label}
              onChange={(e) => updateStats(i, "label", e.target.value)}
            />
          </div>
        ))}
      </div>

      <div className="faq-v-footer">
        <button
          className="admin-btn-primary"
          onClick={handleSave}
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
  );
};

export default AdminFaqVisualEditor;
