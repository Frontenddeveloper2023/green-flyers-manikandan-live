import React, { useEffect, Suspense, lazy } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login, logout, restoreStart, restoreFinish } from "./slices/userSlice";
import { authApi } from "./Redux/authApi";
import Loader from "./components/Loader/Loader";
import ErrorPage from "./components/ErrorPage/ErrorPage";
import { getCta1Prefix } from "./utils/prefixHelper";

// Lazy-loaded layouts & pages
const PublicLayout = lazy(() => import("./components/PublicLayout.jsx"));
const Home = lazy(() => import("./components/Home"));
const Login = lazy(() => import("./components/Login/Login"));
const Dashboard = lazy(() => import("./dashboard/user-dashboard/Dashboard"));
const Admin = lazy(() => import("./dashboard/admin/Admin"));
const AdminLogin = lazy(() => import("./dashboard/admin/AdminLogin"));
const TeamOfSevice = lazy(() => import("./components/TeamOfSevice"));
const PrivatePolicy = lazy(() => import("./components/PrivatePolicy"));
const BlogList = lazy(() => import("./Pages/Blog/BlogList"));
const BlogDetail = lazy(() => import("./Pages/Blog/BlogDetail"));

// Session check (runs once per load)
let sessionChecked = false;

const checkUserSession = async (dispatch) => {
  if (sessionChecked) return;
  sessionChecked = true;
  dispatch(restoreStart());

  try {
    await dispatch(
      authApi.endpoints.bootstrapCsrf.initiate(undefined, { subscribe: false })
    ).unwrap();
    const data = await dispatch(
      authApi.endpoints.me.initiate(undefined, { subscribe: false })
    ).unwrap();

    if (data?.user) {
      dispatch(
        login({
          userId: data.user.userId || "",
          name: data.user.userName || "",
          email: data.user.userEmail || "",
          profilePic: data.user.profilePic || "",
          offsetCredit: data.user.offsetCredit || 0,
          lastModified: data.user.lastModification || "",
          created: data.user.created_at || data.user.createdAt || null,
        })
      );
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

// Route Guards
export const ProtectedRoute = ({ children }) => {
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

export const GuestRoute = ({ children }) => {
  const { isLoggedIn, restoring } = useSelector((state) => state.userData);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!isLoggedIn) {
      checkUserSession(dispatch);
    }
  }, [dispatch, isLoggedIn]);

  if (restoring) return <Loader />;
  return isLoggedIn ? (
    <Navigate to={`/${getCta1Prefix()}/dashboard`} replace />
  ) : (
    children
  );
};

// Root layout wrapper with session restore & Suspense boundary for all lazy routes
const RootLayout = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    checkUserSession(dispatch);
  }, [dispatch]);

  return (
    <Suspense fallback={<Loader />}>
      <Outlet />
    </Suspense>
  );
};

// Helper to build redirect routes for an alternate prefix
const createPrefixRedirects = (altPrefix, targetPrefix) => [
  {
    path: `/${altPrefix}/login`,
    element: <Navigate to={`/${targetPrefix}/login`} replace />,
  },
  {
    path: `/${altPrefix}/dashboard`,
    element: <Navigate to={`/${targetPrefix}/dashboard`} replace />,
  },
  {
    path: `/${altPrefix}/dashboard/*`,
    element: <Navigate to={`/${targetPrefix}/dashboard`} replace />,
  },
  {
    path: `/${altPrefix}/greenskies`,
    element: <Navigate to="/greenskies" replace />,
  },
  {
    path: `/${altPrefix}/greenskies/*`,
    element: <Navigate to="/greenskies" replace />,
  },
];

// Modern Data Router factory (React Router v7)
export const createAppRouter = ({
  prefix = "GetStarted",
  blogRoot = "greenskies",
} = {}) => {
  const lowerPrefix = prefix.toLowerCase();

  const publicChildren = [
    { path: "/", element: <Home /> },
    { path: "TermsOfService", element: <TeamOfSevice /> },
    { path: "privacyPolicy", element: <PrivatePolicy /> },

    // Dynamic Blog/Newsroom root configured in Admin
    { path: blogRoot, element: <BlogList /> },
    { path: `${blogRoot}/:categorySlug`, element: <BlogList /> },
    { path: `${blogRoot}/:categorySlug/:blogSlug`, element: <BlogDetail /> },

    // Fallback routes for standard /greenskies and /blog
    ...(blogRoot !== "greenskies"
      ? [
          { path: "greenskies", element: <BlogList /> },
          { path: "greenskies/:categorySlug", element: <BlogList /> },
          { path: "greenskies/:categorySlug/:blogSlug", element: <BlogDetail /> },
        ]
      : []),
    { path: "GreenSkies", element: <BlogList /> },
    { path: "blog", element: <BlogList /> },
    { path: "blog/:slug", element: <BlogDetail /> },
  ];

  return createBrowserRouter(
    [
      {
        element: <RootLayout />,
        errorElement: <ErrorPage />,
        children: [
          // Public routes
          {
            element: <PublicLayout />,
            children: publicChildren,
          },

          // Admin routes
          { path: "/admin", element: <AdminLogin /> },
          { path: "/admin/*", element: <Admin /> },

          // CTA 1 prefixed login (no Header/Footer)
          {
            path: `/${prefix}/login`,
            element: (
              <GuestRoute>
                <Login />
              </GuestRoute>
            ),
          },

          // CTA 1 prefixed user dashboard
          {
            path: `/${prefix}/dashboard`,
            element: (
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            ),
          },
          {
            path: `/${prefix}/dashboard/*`,
            element: (
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            ),
          },

          // Fallback redirects for default GetStarted prefix
          ...(prefix !== "GetStarted"
            ? createPrefixRedirects("GetStarted", prefix)
            : []),

          // Case-insensitive prefix fallback redirects
          ...(lowerPrefix !== prefix
            ? createPrefixRedirects(lowerPrefix, prefix)
            : []),

          // Prefixed greenskies redirects to public /greenskies
          {
            path: `/${prefix}/greenskies`,
            element: <Navigate to="/greenskies" replace />,
          },
          {
            path: `/${prefix}/greenskies/*`,
            element: <Navigate to="/greenskies" replace />,
          },

          // Direct fallback redirects to prefixed routes
          {
            path: "/login",
            element: <Navigate to={`/${prefix}/login`} replace />,
          },
          {
            path: "/dashboard",
            element: <Navigate to={`/${prefix}/dashboard`} replace />,
          },
          {
            path: "/dashboard/*",
            element: <Navigate to={`/${prefix}/dashboard`} replace />,
          },

          // 404 Not Found catch-all route
          {
            path: "*",
            element: <ErrorPage isNotFound />,
          },
        ],
      },
    ],
    {
      basename: import.meta.env.VITE_BASE_URL,
    }
  );
};

export default createAppRouter;

