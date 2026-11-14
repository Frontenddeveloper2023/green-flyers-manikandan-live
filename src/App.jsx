import React, { useEffect, Suspense, lazy } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { login, logout, restoreStart, restoreFinish } from './slices/userSlice';
import { me } from './api/userService';
import { bootstrapCSRF } from './api/api';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import AOS from "aos";
import "aos/dist/aos.css";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { GoogleOAuthProvider } from "@react-oauth/google";
import Loader from "./components/Loader/Loader";
import PublicLayout from "./components/PublicLayout.jsx";
import Home from "./components/Home";

// Lazy load components
const Login = lazy(() => import("./components/Login/Login"));
const Dashboard = lazy(() => import("./dashboard/user-dashboard/Dashboard"));
const Admin = lazy(() => import("./dashboard/admin/Admin"));
const AdminLogin = lazy(() => import("./dashboard/admin/AdminLogin"));
const TeamOfSevice = lazy(() => import("./components/TeamOfSevice"));
const PrivatePolicy = lazy(() => import("./components/PrivatePolicy"));
const GreenSkies = lazy(() => import("./Pages/GreenSkies/GreenSkies"));
const BlogList = lazy(() => import("./Pages/Blog/BlogList"));
const BlogDetail = lazy(() => import("./Pages/Blog/BlogDetail"));
const LazyNetworkError = lazy(() => import("./components/NetworkError/NetworkError"));


// Route Guard Components
let sessionCheckedRef = false;

const checkUserSession = async (dispatch) => {
  if (sessionCheckedRef) return;
  sessionCheckedRef = true;
  dispatch(restoreStart());

  try {
    await bootstrapCSRF();
    const { data } = await me();

    if (data?.user) {
      dispatch(login({
        userId: data.user.userId || "",
        name: data.user.userName || "",
        email: data.user.userEmail || "",
        profilePic: data.user.profilePic || "",
        offsetCredit: data.user.offsetCredit || 0,
        lastModified: data.user.lastModification || "",
        created: data.user.created_at || data.user.createdAt || null,
      }));
    } else {
      console.warn("Session check failed: No user data returned");
      dispatch(logout());
    }
  } catch (error) {
    console.error("Session check error:", error);
    dispatch(logout());
  } finally {
    dispatch(restoreFinish());
  }
};

const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, restoring } = useSelector((state) => state.userData);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!isLoggedIn) {
      checkUserSession(dispatch);
    }
  }, [dispatch, isLoggedIn]);

  if (restoring) return <Loader />;
  if (!isLoggedIn) return <Navigate to="/login" replace />;

  return children;
};


const GuestRoute = ({ children }) => {
  const { isLoggedIn, restoring } = useSelector((state) => state.userData);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!isLoggedIn) {
      checkUserSession(dispatch);
    }
  }, [dispatch, isLoggedIn]);

  if (restoring) return <Loader />;
  return isLoggedIn ? <Navigate to="/dashboard" replace /> : children;
};







function App() {

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      easing: "ease-in-out",
    });
  }, []);

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <Router basename={import.meta.env.VITE_BASE_URL}>
        {/* <NetworkError /> */}

        <Suspense fallback={<div />}>
          <Routes>

            {/* PUBLIC ROUTES */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="TermsOfService" element={<TeamOfSevice />} />
              <Route path="privacyPolicy" element={<PrivatePolicy />} />
              <Route path="greenskies" element={<BlogList />} />
              <Route path="GreenSkies" element={<BlogList />} />
              <Route path="blog" element={<BlogList />} />
              <Route path="blog/:slug" element={<BlogDetail />} />
              {/* <Route path="linkedin/callback" element={<LinkedInCallback />} /> */}
            </Route>

            {/* LOGIN (No Header/Footer) */}
            <Route path="/login" element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            } />

            {/* USER DASHBOARD */}
            <Route
              path="/dashboard/*"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* ADMIN */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/*" element={<Admin />} />

          </Routes>
        </Suspense>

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
      </Router>
    </GoogleOAuthProvider>
  );
}
export default App;
