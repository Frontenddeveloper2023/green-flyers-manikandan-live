import React, { useEffect, useState } from "react";
import { Home, ArrowRight, Loader } from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getBackGround, updateBackGround } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";

function AdminLogin() {
  const [image, setImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mainLoading, SetMainLoading] = useState(false);

  // 🔹 Fetch background image from API
  useEffect(() => {
    fetchBackground();
  }, []);

  const fetchBackground = async () => {
    try {
      SetMainLoading(true);
      const res = await getBackGround();

      if (res.status === 200 && res.data?.data?.background_image) {
        // prepend API base URL if needed
        setImage(
          `${import.meta.env.VITE_IMAGE_API_URL}${res.data.data.background_image}`,
        );
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load background image");
    } finally {
      SetMainLoading(false);
    }
  };

  // 🔹 Handle new image selection
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setImage(URL.createObjectURL(file));
  };

  // 🔹 Save background to API
  const saveChanges = async () => {
    if (!imageFile) return showToast.error("Please select an image first");

    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("background_image", imageFile);
      fd.append("_method", "PUT");

      await updateBackGround(fd);

      showToast.success("Background saved successfully!", { autoClose: 1500 });

      fetchBackground(); // refresh
      setImageFile(null);
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save background");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Admin Login</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>Admin Login</div>
        </div>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div class="spinner"></div>
        </div>
      ) : (
        <div className="admin-panel">
          {/* MAIN IMAGE */}
          <div className="admin-input-block">
            <label>
              Edit Admin Login Background (Max Size: 1700 × 1500 px)
            </label>

            <div className="main-image">
              {image ? (
                <div className="image-preview-faq">
                  <img src={image} alt="Admin Background" />
                </div>
              ) : (
                <p>No background image uploaded yet</p>
              )}
            </div>

            <input type="file" accept="image/*" onChange={handleImageUpload} />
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
}

export default AdminLogin;
