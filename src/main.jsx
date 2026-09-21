import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { Provider } from "react-redux";
import { store } from "./app/store.js";

// Preload dynamic LCP image/video from localStorage cache as early as possible (before React renders)
try {
  const cached = localStorage.getItem('landing_content_cache');
  if (cached) {
    const data = JSON.parse(cached);
    const firstSlide = data?.carousel?.[0];
    if (firstSlide?.image) {
      const imgUrl = `${import.meta.env.VITE_IMAGE_API_URL || "/green-flyers-backend-testing/storage/app/public/"}${firstSlide.image}`;
      const link = document.createElement('link');
      link.rel = 'preload';
      if (firstSlide.image.match(/\.(mp4|webm|ogg)$/i)) {
        link.as = 'video';
      } else {
        link.as = 'image';
        link.fetchPriority = 'high';
      }
      link.href = imgUrl;
      document.head.appendChild(link);
    }
  }
} catch (e) {
  console.error("Failed to preload dynamic LCP asset from cache:", e);
}

createRoot(document.getElementById("root")).render(
    <Provider store={store}>
            <App />
    </Provider>
);
