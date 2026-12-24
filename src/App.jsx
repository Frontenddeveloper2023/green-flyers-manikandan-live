import React, { useEffect, useMemo } from "react";
import { RouterProvider } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import AOS from "aos";
import "aos/dist/aos.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { GoogleOAuthProvider } from "@react-oauth/google";
import useLandingData from "./hooks/useLandingData";
import { getCta1Prefix, getBlogRootPath } from "./utils/prefixHelper";
import { createAppRouter } from "./router";

function App() {
  const { data: landingData } = useLandingData();
  const cta1Name =
    landingData?.callToAction1?.button_name ||
    landingData?.callToAction1?.button_text;
  const prefix = getCta1Prefix(cta1Name);
  const blogRoot = getBlogRootPath();

  const router = useMemo(
    () => createAppRouter({ prefix, blogRoot }),
    [prefix, blogRoot]
  );

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      easing: "ease-in-out",
    });
  }, []);

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <RouterProvider router={router} />

      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={true}
        newestOnTop={false}
        closeOnClick={true}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        closeButton={true}
      />
    </GoogleOAuthProvider>
  );
}

export default App;
