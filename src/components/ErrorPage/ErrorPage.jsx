import React, { useEffect, useMemo } from "react";
import { useRouteError, isRouteErrorResponse, Link } from "react-router-dom";
import { AlertTriangle, Compass, WifiOff, ArrowLeft, Home, RefreshCw } from "lucide-react";
import {
  useGetGreenSkiesHeaderQuery,
  DEFAULT_HEADER_CONFIG,
} from "../../Redux/blogApi";
import { getBlogRootPath } from "../../utils/prefixHelper";

const ErrorPage = ({
  isNotFound = false,
  redirectTo = "",
  redirectLabel = "",
}) => {
  const error = useRouteError();
  const { data: headerData } = useGetGreenSkiesHeaderQuery();

  const { greenSkiesPath, greenSkiesLabel } = useMemo(() => {
    let rawTitle = headerData?.title;
    let rawUrl = headerData?.pageUrl;

    if (!rawTitle || !rawUrl) {
      try {
        const saved = localStorage.getItem("green_skies_header_config");
        if (saved) {
          const parsed = JSON.parse(saved);
          rawTitle = rawTitle || parsed?.title;
          rawUrl = rawUrl || parsed?.pageUrl;
        }
      } catch {
        // Fallback to defaults below
      }
    }

    const title = (rawTitle || DEFAULT_HEADER_CONFIG.title || "Green Skies").trim();
    const label =
      title.replace(/\s*newsroom\s*$/i, "").trim() || "Green Skies";
    const trimmedUrl = (rawUrl || "").trim();
    const path = trimmedUrl
      ? trimmedUrl.startsWith("/")
        ? trimmedUrl
        : `/${trimmedUrl}`
      : `/${getBlogRootPath()}`;

    return {
      greenSkiesPath: path,
      greenSkiesLabel: `Go to ${label}`,
    };
  }, [headerData]);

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

  const title = is404
    ? "Page Not Found"
    : isNetworkError
    ? "No Internet Connection"
    : isChunkError
    ? "Page Failed to Load"
    : "Something Went Wrong";

  const description = is404
    ? "The page you're looking for doesn't exist or may have been removed."
    : isNetworkError
    ? "Oops! It seems you're offline or the server couldn't be reached. Please check your internet connection and try again."
    : isChunkError
    ? "A newer version of the page may be available or the connection was interrupted. Please reload to continue."
    : "An unexpected error occurred while loading this page.";

  // Auto-reload once when a stale lazy-loaded chunk fails to fetch after a new deploy
  useEffect(() => {
    if (!isChunkError) return;
    const key = `chunk_reload_${window.location.pathname}`;
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        window.location.reload();
      }
    } catch {
      // If sessionStorage is unavailable, let user reload manually
    }
  }, [isChunkError]);

  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, []);

  return (
    <div
      className="flex items-center justify-center overflow-hidden"
      style={{
        height: "calc(100vh - var(--header-height, 105px))",
        padding: "24px 16px",
      }}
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
          {isChunkError && (
            <button
              type="button"
              onClick={() => {
                try {
                  sessionStorage.removeItem(`chunk_reload_${window.location.pathname}`);
                } catch {
                  // Ignore storage errors
                }
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2e7d32] !text-white text-sm font-semibold hover:bg-[#1b5e20] transition-colors cursor-pointer border-0"
              style={{ padding: "10px 22px" }}
            >
              <RefreshCw size={16} />
              <span>Reload Page</span>
            </button>
          )}
          {redirectTo ? (
            <Link
              to={redirectTo}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2e7d32] !text-white text-sm font-semibold hover:bg-[#1b5e20] transition-colors no-underline"
              style={{ padding: "10px 22px", textDecoration: "none" }}
            >
              <ArrowLeft size={16} />
              <span>{redirectLabel || greenSkiesLabel}</span>
            </Link>
          ) : (
            <>
              <Link
                to="/"
                className={`inline-flex items-center gap-2 rounded-xl text-sm font-semibold transition-colors no-underline ${
                  isChunkError
                    ? "border border-[#2e7d32] text-[#2e7d32] bg-white hover:bg-[#e8f5e9]"
                    : "bg-[#2e7d32] !text-white hover:bg-[#1b5e20]"
                }`}
                style={{ padding: "10px 22px", textDecoration: "none" }}
              >
                <Home size={16} />
                <span>Go to Home</span>
              </Link>
              <Link
                to={greenSkiesPath}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2e7d32] text-[#2e7d32] bg-white text-sm font-semibold hover:bg-[#e8f5e9] transition-colors no-underline"
                style={{ padding: "10px 22px", textDecoration: "none" }}
              >
                <ArrowLeft size={16} />
                <span>{greenSkiesLabel}</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;

