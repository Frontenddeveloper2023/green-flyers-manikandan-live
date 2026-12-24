import React, { useEffect, Suspense, lazy } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { login, logout, restoreStart, restoreFinish } from './slices/userSlice';
import { authApi } from './Redux/authApi';
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import AOS from "aos";
import "aos/dist/aos.css";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { GoogleOAuthProvider } from "@react-oauth/google";
import Loader from "./components/Loader/Loader";
import useLandingData from "./hooks/useLandingData";
import { getCta1Prefix, getBlogRootPath } from "./utils/prefixHelper";
// Lazy load components
const PublicLayout = lazy(() => import("./components/PublicLayout.jsx"));
const Home = lazy(() => import("./components/Home"));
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
    await dispatch(authApi.endpoints.bootstrapCsrf.initiate(undefined, { subscribe: false })).unwrap();
    const data = await dispatch(authApi.endpoints.me.initiate(undefined, { subscribe: false })).unwrap();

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
  if (!isLoggedIn) return <Navigate to={`/${getCta1Prefix()}/login`} replace />;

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
  return isLoggedIn ? <Navigate to={`/${getCta1Prefix()}/dashboard`} replace /> : children;
};







function App() {
  const { data: landingData } = useLandingData();
  const cta1Name =
    landingData?.callToAction1?.button_name ||
    landingData?.callToAction1?.button_text;
  const prefix = getCta1Prefix(cta1Name);
  const blogRoot = getBlogRootPath();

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

        <Suspense fallback={<Loader />}>
          <Routes>

            {/* PUBLIC ROUTES */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="TermsOfService" element={<TeamOfSevice />} />
              <Route path="privacyPolicy" element={<PrivatePolicy />} />
              
              {/* Dynamic Blog/Newsroom Root as configured in Admin Header & URL */}
              <Route path={blogRoot} element={<BlogList />} />
              <Route path={`${blogRoot}/:categorySlug`} element={<BlogList />} />
              <Route path={`${blogRoot}/:categorySlug/:blogSlug`} element={<BlogDetail />} />

              {/* Fallback routes for standard /greenskies and /blog */}
              {blogRoot !== "greenskies" && (
                <>
                  <Route path="greenskies" element={<BlogList />} />
                  <Route path="greenskies/:categorySlug" element={<BlogList />} />
                  <Route path="greenskies/:categorySlug/:blogSlug" element={<BlogDetail />} />
                </>
              )}
              <Route path="GreenSkies" element={<BlogList />} />
              <Route path="blog" element={<BlogList />} />
              <Route path="blog/:slug" element={<BlogDetail />} />
              {/* <Route path="linkedin/callback" element={<LinkedInCallback />} /> */}
            </Route>

            {/* ADMIN ROUTES */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/*" element={<Admin />} />

            {/* CTA 1 PREFIXED LOGIN (No Header/Footer) */}
            <Route path={`/${prefix}/login`} element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            } />

            {/* CTA 1 PREFIXED USER DASHBOARD */}
            <Route
              path={`/${prefix}/dashboard`}
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path={`/${prefix}/dashboard/*`}
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            {/* Fallback for default GetStarted if different from current prefix */}
            {prefix !== "GetStarted" && (
              <>
                <Route path="/GetStarted/login" element={<Navigate to={`/${prefix}/login`} replace />} />
                <Route path="/GetStarted/dashboard" element={<Navigate to={`/${prefix}/dashboard`} replace />} />
                <Route path="/GetStarted/dashboard/*" element={<Navigate to={`/${prefix}/dashboard`} replace />} />
                <Route path="/GetStarted/greenskies" element={<Navigate to="/greenskies" replace />} />
                <Route path="/GetStarted/greenskies/*" element={<Navigate to="/greenskies" replace />} />
              </>
            )}

            {/* Case-insensitive fallback */}
            {prefix.toLowerCase() !== prefix && (
              <>
                <Route path={`/${prefix.toLowerCase()}/login`} element={<Navigate to={`/${prefix}/login`} replace />} />
                <Route path={`/${prefix.toLowerCase()}/dashboard`} element={<Navigate to={`/${prefix}/dashboard`} replace />} />
                <Route path={`/${prefix.toLowerCase()}/dashboard/*`} element={<Navigate to={`/${prefix}/dashboard`} replace />} />
                <Route path={`/${prefix.toLowerCase()}/greenskies`} element={<Navigate to="/greenskies" replace />} />
                <Route path={`/${prefix.toLowerCase()}/greenskies/*`} element={<Navigate to="/greenskies" replace />} />
              </>
            )}

            {/* Prefixed greenskies fallback redirects to public /greenskies */}
            <Route path={`/${prefix}/greenskies`} element={<Navigate to="/greenskies" replace />} />
            <Route path={`/${prefix}/greenskies/*`} element={<Navigate to="/greenskies" replace />} />

            {/* Fallback direct routes redirect to prefixed routes */}
            <Route path="/login" element={<Navigate to={`/${prefix}/login`} replace />} />
            <Route path="/dashboard" element={<Navigate to={`/${prefix}/dashboard`} replace />} />
            <Route path="/dashboard/*" element={<Navigate to={`/${prefix}/dashboard`} replace />} />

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
