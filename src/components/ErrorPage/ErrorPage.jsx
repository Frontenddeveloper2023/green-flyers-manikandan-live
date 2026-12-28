import React from "react";
import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";
import { AlertTriangle, Compass, WifiOff, ArrowLeft, Home } from "lucide-react";

const ErrorPage = ({
  isNotFound = false,
  redirectTo = "",
  redirectLabel = "",
}) => {
  const error = useRouteError();

  const isRouteResponse = isRouteErrorResponse(error);
  const status = isNotFound ? 404 : isRouteResponse ? error.status : null;
  const is404 = status === 404;

  const rawMessage =
    (isRouteResponse ? error.statusText || error.data?.message : error?.message) || "";

  const isChunkError =
    /failed to fetch dynamically imported module|loading chunk|chunkloaderror/i.test(
      rawMessage
    );

  const isNetworkError =
    !is404 &&
    !isChunkError &&
    (!navigator.onLine ||
      /network\s*error|failed to fetch|err_internet_disconnected|networkerror|econnrefused|offline|net::/i.test(
        rawMessage
      ));

  const label = is404
    ? "Error 404"
    : isNetworkError
    ? "Network Error"
    : status
    ? `Error ${status}`
    : "Unexpected Error";

  const title = is404
    ? "Page Not Found"
    : isNetworkError
    ? "No Internet Connection"
    : isChunkError
    ? "Page Failed to Load"
    : "Something Went Wrong";

  const description = is404
    ? "The page you're looking for doesn't exist or may have been moved."
    : isNetworkError
    ? "Oops! It seems you're offline or the server couldn't be reached. Please check your internet connection and try again."
    : isChunkError
    ? "A newer version of the page may be available or the connection was interrupted. Please reload to continue."
    : "An unexpected error occurred while loading this page.";

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ padding: "48px 16px" }}
    >
      <div
        className="w-full max-w-md text-center"
        style={{ padding: "16px" }}
      >
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e8f5e9] text-[#2e7d32]"
          style={{ marginBottom: "20px" }}
        >
          {is404 ? (
            <Compass size={32} />
          ) : isNetworkError ? (
            <WifiOff size={32} />
          ) : (
            <AlertTriangle size={32} />
          )}
        </div>

        <p
          className="text-sm font-semibold tracking-widest uppercase text-[#2e7d32]"
          style={{ marginBottom: "8px" }}
        >
          {label}
        </p>

        <h1
          className="text-3xl font-bold text-gray-900"
          style={{ marginBottom: "12px" }}
        >
          {title}
        </h1>

        <p
          className="text-sm text-gray-600 leading-relaxed"
          style={{ marginBottom: "28px" }}
        >
          {description}
        </p>

        {import.meta.env.DEV && rawMessage && !is404 && (
          <pre
            className="max-h-32 overflow-auto rounded-lg bg-gray-100 text-left text-xs text-red-700 whitespace-pre-wrap break-words"
            style={{ padding: "12px", marginBottom: "24px" }}
          >
            {rawMessage}
          </pre>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {redirectTo ? (
            <Link
              to={redirectTo}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2e7d32] text-white text-sm font-semibold hover:bg-[#1b5e20] transition-colors no-underline"
              style={{ padding: "10px 22px", textDecoration: "none" }}
            >
              <ArrowLeft size={16} />
              <span>{redirectLabel || "Go to Blog"}</span>
            </Link>
          ) : (
            <>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2e7d32] text-white text-sm font-semibold hover:bg-[#1b5e20] transition-colors no-underline"
                style={{ padding: "10px 22px", textDecoration: "none" }}
              >
                <Home size={16} />
                <span>Go to Home</span>
              </Link>
              <Link
                to="/greenskies"
                className="inline-flex items-center gap-2 rounded-xl border border-[#2e7d32] text-[#2e7d32] bg-white text-sm font-semibold hover:bg-[#e8f5e9] transition-colors no-underline"
                style={{ padding: "10px 22px", textDecoration: "none" }}
              >
                <ArrowLeft size={16} />
                <span>Go to Blog</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;

