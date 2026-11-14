import React, { useEffect, useState, useRef } from "react";
import Trees from "/trees.png";
import Emission from "/emission.webp";
import DoughnutEmissionChart from "../../components/DoughnutEmissionChart";
import EmissionsAndOffset from "../../components/EmissionsAndOffset";
import { getEmissionAndOffsets, createUserShare } from "../../api/userService";
import logo1 from "../../assets/images/logo-backup.webp";
import bgLarge from "../../assets/images/header-bg3.webp";
import profile from "../../assets/images/profile.png";
import * as htmlToImage from "html-to-image";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import {
  Share2,
  Loader2,
  Download,
  Copy,
  X,
  Facebook,
  Linkedin,
} from "lucide-react";
import { showToast } from "../../utils/toast";

const DashboardStats = ({ itineraries = [], userId, refreshKey }) => {
  const tripsRef = useRef(null);
  const emissionsRef = useRef(null);
  const treesRef = useRef(null);
  const offsetRef = useRef(null);
  const fullRef = useRef(null);
  const shareCardRef = useRef(null);
  const gridRef = useRef(null);
  const userData = useSelector((state) => state.userData);

  // Drag to scroll logic
  const [isDragging, setIsDragging] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e) => {
    if (!gridRef.current) return;
    setIsDragging(true);
    setHasDragged(false);
    setStartX(e.pageX - gridRef.current.offsetLeft);
    setScrollLeft(gridRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setTimeout(() => {
      setHasDragged(false);
    }, 50);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !gridRef.current) return;
    e.preventDefault();
    const x = e.pageX - gridRef.current.offsetLeft;
    const walk = (x - startX) * 2; // Scroll-fast multiplier

    if (Math.abs(walk) > 5) {
      setHasDragged(true);
    }

    // Constrain the drag to a maximum of one card width to prevent multi-card skipping on drag
    const cardWidth = gridRef.current.children[0]?.offsetWidth || 0;
    const itemWidth = cardWidth + 16; // 16px gap
    let clampedWalk = walk;
    if (clampedWalk > itemWidth) clampedWalk = itemWidth;
    if (clampedWalk < -itemWidth) clampedWalk = -itemWidth;

    gridRef.current.scrollLeft = scrollLeft - clampedWalk;
  };

  const resolveProfileImage = (profilePic) => {
    if (!profilePic) return profile;
    if (/^https?:\/\//i.test(profilePic)) return profilePic;
    return `${import.meta.env.VITE_IMAGE_API_URL.replace(/\/$/, "")}/${profilePic.replace(/^\/+/, "")}`;
  };

  const [sharingType, setSharingType] = useState(null);
  const [activeShareMenu, setActiveShareMenu] = useState(null);

  const [isMobile, setIsMobile] = useState(window.innerWidth <= 1024);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Initialize scroll position & Auto-slide
  useEffect(() => {
    if (!isMobile || !gridRef.current) return;
    const grid = gridRef.current;

    // Jump to the middle set (index 4) so there is huge scroll buffer on both sides
    setTimeout(() => {
      const cardWidth = grid.children[0]?.offsetWidth || 0;
      if (cardWidth > 0 && grid.children[4]) {
        grid.style.scrollBehavior = 'auto';

        // Use scrollIntoView to align the 5th item to the left without complex math
        grid.children[4].scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'start' });

        setTimeout(() => grid.style.scrollBehavior = 'smooth', 50);
      }
    }, 200);

    // Auto-slide every 3 seconds
    const interval = setInterval(() => {
      if (isDragging || !gridRef.current) return;
      const cardW = gridRef.current.children[0]?.offsetWidth || 0;
      gridRef.current.scrollBy({ left: cardW + 16, behavior: 'smooth' });
    }, 3000);

    return () => clearInterval(interval);
  }, [isMobile, isDragging]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        activeShareMenu &&
        !event.target.closest(".share-controls-floating") &&
        !event.target.closest(".btn-share-dashboard-container")
      ) {
        setActiveShareMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeShareMenu]);

  // No polling needed — share URL is immediately usable once the API responds.
  // Removed the 2-second artificial delay that was causing perceived slowness.
  const waitForShareReady = async () => {
    console.log("✅ Share link ready!");
    return true;
  };

  const handleShare = async (ref, type, platform = "native") => {
    if (sharingType) return;
    setSharingType(type);

    // ✅ Give immediate visual feedback — user sees spinner right away
    showToast.info("Generating share image…");

    // Use the dedicated off-screen social card for LinkedIn / Copy / Facebook
    const isSocialShare =
      platform === "linkedin" || platform === "copy" || platform === "facebook";
    const targetRef = isSocialShare ? shareCardRef : ref;

    if (!targetRef?.current) {
      setSharingType(null);
      return;
    }

    try {
      const options = {
        backgroundColor: "#F8FDF8",
        // ✅ cacheBust removed — was forcing a fresh network fetch of every
        //    external image URL on every share, adding ~1-3 s per image.
        cacheBust: false,
        filter: (node) => {
          // Exclude sidebar/nav when capturing the full dashboard
          if (!isSocialShare && type === 5 && node?.classList) {
            if (node.classList.contains("main-content")) {
              return false;
            }
          }
          return true;
        },
      };

      if (isSocialShare) {
        // ✅ pixelRatio:1 avoids rendering a 2400×1254 canvas; 1200×627 is enough for OG
        options.width = 1200;
        options.height = 627;
        options.pixelRatio = 1;
        options.type = "image/jpeg";
        options.quality = 0.88;
        options.skipFonts = true; // ✅ Skips heavy font network downloads, drastically speeding up capture on mobile
      }

      const blob = await htmlToImage.toBlob(targetRef.current, options);
      if (!blob) throw new Error("Image generation failed");

      const formData = new FormData();
      formData.append("image", blob, isSocialShare ? "social-share.jpg" : "share.png");
      formData.append("social_meta_tag_id", type);
      formData.append("user_id", userId);

      const res = await createUserShare(formData);
      if (!res?.data) throw new Error("Invalid API response");

      const urlToShare = res.data.shared_url || res.data.data?.shared_url;
      if (!urlToShare) throw new Error("No share URL received");

      // ✅ No artificial delay — URL is ready as soon as the API responds
      await waitForShareReady();

      if (platform === "facebook") {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(urlToShare)}`,
          "_blank",
        );
        showToast.success("Opening Facebook share…");
      } else if (platform === "linkedin") {
        // 📱 Detect Mobile & Tablet Devices (iOS, Android, < 768px touch devices)
        // Explicitly excludes Windows NT desktops so the Windows OS share modal never triggers on PC
        const isMobileOrTablet =
          /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
          (window.innerWidth <= 1024 &&
            ('ontouchstart' in window || navigator.maxTouchPoints > 0) &&
            !/Windows NT/i.test(navigator.userAgent));

        // 📱 Direct Native Image Sharing for Mobile & Tablet:
        // Passes the generated high-resolution photo directly into the native share sheet (files: [shareFile]).
        // When user taps LinkedIn, the photo is already attached with 0-second scraper delay!
        if (isMobileOrTablet && navigator.canShare) {
          try {
            const shareFile = new File([blob], "green-flyers-stats.jpg", {
              type: blob.type || "image/jpeg",
              lastModified: Date.now(),
            });

            if (navigator.canShare({ files: [shareFile] })) {
              await navigator.share({
                title: "Green Flyers Club",
                text: `Proud to offset my air travel emissions with Green Flyers Club! 🌱\n${urlToShare}`,
                files: [shareFile],
              });
              showToast.success("Shared successfully!");
              return;
            }
          } catch (shareErr) {
            if (shareErr.name === "AbortError") {
              // User dismissed the share sheet
              return;
            }
            console.warn("Mobile native share fallback:", shareErr);
          }
        }

        // 💻 Desktop Web Share: Opens LinkedIn directly in a NEW TAB
        try {
          fetch(
            `https://www.linkedin.com/post-inspector/inspect?url=${encodeURIComponent(urlToShare)}`,
            { mode: "no-cors" },
          ).catch(() => {});
        } catch {}

        const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(urlToShare)}`;
        window.open(linkedinUrl, "_blank");
        showToast.success("Opening LinkedIn in new tab…");
      } else if (platform === "copy") {
        try {
          // Try to copy the image blob directly (modern browsers)
          const data = [new ClipboardItem({ [blob.type]: blob })];
          await navigator.clipboard.write(data);
          showToast.success("Image copied to clipboard!");
        } catch {
          // Fallback: copy the share URL
          await navigator.clipboard.writeText(urlToShare);
          showToast.success("Link copied to clipboard!");
        }
      } else {
        await navigator.clipboard.writeText(urlToShare);
        showToast.success("Link copied to clipboard!");
      }
    } catch (error) {
      console.error("Share error:", error);
      showToast.error(error.message || "Share failed");
    } finally {
      setSharingType(null);
      setActiveShareMenu(null);
    }
  };

  const ShareMenu = ({ cardRef, cardType, menuId, isLarge = false }) => {
    const isOpen = activeShareMenu === menuId;

    if (!isOpen) {
      return (
        <button
          className={isLarge ? "btn-share-dashboard" : "share-control-btn"}
          onClick={() => setActiveShareMenu(menuId)}
          disabled={!!sharingType}
          title="Share"
        >
          {sharingType === cardType ? (
            <Loader2 size={isLarge ? 18 : 16} className="animate-spin" />
          ) : (
            <Share2 size={isLarge ? 18 : 16} />
          )}
          {isLarge && !isMobile && " Share"}
        </button>
      );
    }

    return (
      <div
        className={isLarge ? "share-menu-linear-large" : "share-menu-linear"}
      >
        {sharingType === cardType ? (
          <div className="share-menu-loader">
            <Loader2 size={16} className="animate-spin" />
          </div>
        ) : (
          <>
            <button
              className="share-menu-item linkedin"
              onClick={() => handleShare(cardRef, cardType, "copy")}
              title="Copy Link"
            >
              <Copy size={isLarge ? 16 : 14} />
            </button>
            <button
              className="share-menu-item facebook"
              onClick={() => handleShare(cardRef, cardType, "linkedin")}
              title="Share on LinkedIn"
            >
              <Linkedin size={isLarge ? 16 : 14} />
            </button>
            <button
              className="share-menu-item close"
              onClick={() => setActiveShareMenu(null)}
              title="Close"
            >
              <X size={isLarge ? 16 : 14} />
            </button>
          </>
        )}
      </div>
    );
  };

  const handleDownload = async (ref) => {
    if (!ref.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(ref.current, {
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `green-flyer-stats.png`;
      link.href = dataUrl;
      link.click();
      showToast.success("Image downloaded successfully!");
    } catch (err) {
      showToast.error("Could not download image");
    }
  };

  // ------------- SAFE MERGE (FIXED) -------------
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const allItineraries = [...itineraries].filter((it) => {
    return it.date && it.origin && it.destination && it.emission;
  });

  // ---------------- EMISSIONS TOTALS ----------------
  // ✅ Total emission coming from API
  const [totalEmission, setTotalEmission] = useState({
    kg: 0,
    ton: 0,
  });

  const totalNumberOfTrees = allItineraries.reduce(
    (sum, trip) => sum + Number(trip.numberOfTrees || 0),
    0,
  );

  // ---------------- EMISSIONS SUMMARY ----------------
  const emissionsSummary = allItineraries.reduce(
    (acc, trip) => {
      const tripDate = new Date(trip.date);
      tripDate.setHours(0, 0, 0, 0);

      // ✅ FUTURE TRAVEL
      if (tripDate > today) {
        acc.yetToTravel += 1;
        return acc;
      }

      // ✅ PAST / CURRENT TRAVEL
      const offset = Number(trip.offsetPercentage || 0);

      if (offset === 0) {
        acc.notOffset += 1;
      } else if (offset > 0 && offset < 100) {
        acc.inProgress += 1;
      } else if (offset === 100) {
        acc.fullyOffset += 1;
      }

      return acc;
    },
    {
      notOffset: 0,
      inProgress: 0,
      fullyOffset: 0,
      yetToTravel: 0, // 👈 NEW
    },
  );

  // ---------------- PIE CHART DATA ----------------
  const EmissionsData = [
    {
      name: "Yet to Travel",
      value: emissionsSummary.yetToTravel,
      color: "#1E88E5", // 🔵 Blue
    },
    {
      name: "Travelled & Not Offset",
      value: emissionsSummary.notOffset,
      color: "#DA342B",
    },
    {
      name: "Travelled & Offset in Progress",
      value: emissionsSummary.inProgress,
      color: "#E29736",
    },
    {
      name: "Travelled & Fully Offset",
      value: emissionsSummary.fullyOffset,
      color: "#007F39",
    },
  ];

  return (
    <div className="dashboard-stats" ref={fullRef}>
      <div className="flex justify-end items-center mb-4 absolute top-[var(--spacing-xl)] right-0 z-10">
        <div className="flex gap-2 btn-share-dashboard-container">
          <ShareMenu
            cardRef={fullRef}
            cardType={5}
            menuId="full"
            isLarge={!isMobile}
          />
        </div>
      </div>

      {(() => {
        // Define the 4 cards as JSX elements
        const card1 = (
          <div className="dashboard-stats-card relative group" key="trip-card" ref={tripsRef}>
            <DoughnutEmissionChart dataSet={EmissionsData} />
          </div>
        );

        const card2 = (
          <div className="dashboard-stats-card relative group" key="emission-card" ref={emissionsRef}>
            <h6 style={{ marginBottom: "10px" }}>Your Emissions</h6>
            <div className="emission-pic">
              <div className="w-full flex flex-col justify-center items-center">
                <div className="w-45 h-45">
                  <img src={Emission} alt="emission" className="h-full w-full object-contain" />
                </div>
                <span style={{ fontSize: "13px", color: "#374151" }}>Emissions in tonnes / kg</span>
                <div className="flex gap-1">
                  <strong className="value">{Number(totalEmission.ton).toFixed(2)}</strong>
                  <strong className="value">/</strong>
                  <strong className="value">{Number(totalEmission.kg).toFixed(0)}</strong>
                </div>
              </div>
            </div>
          </div>
        );

        const card3 = (
          <div className="dashboard-stats-card relative group" key="trees-card" ref={treesRef}>
            <h6 style={{ marginBottom: "10px" }}>Your Offsets/Trees</h6>
            <div className="tree-planted">
              <div className="w-full flex flex-col justify-center items-center mt-10">
                <div className="w-45 h-45">
                  <img src={Trees} alt="trees" className="h-full w-full object-contain" />
                </div>
                <span style={{ fontSize: "13px", color: "#374151" }}>
                  Trees Planted: <strong className="value">{totalNumberOfTrees}</strong>
                </span>
              </div>
            </div>
          </div>
        );

        const card4 = (
          <div className="dashboard-stats-card relative group" key="offset-card" ref={offsetRef}>
            <EmissionsAndOffset
              userId={userId}
              refreshKey={refreshKey}
              onTotalEmission={setTotalEmission}
            />
          </div>
        );

        // Standard desktop array
        let renderedCards = [card1, card2, card3, card4];

        // Mobile infinite array (3 full sets = massive buffer for perfect infinite scroll)
        if (isMobile) {
          const makeSet = (prefix, useRefs) => [
            React.cloneElement(card1, { key: `${prefix}-1`, ref: useRefs ? tripsRef : null }),
            React.cloneElement(card2, { key: `${prefix}-2`, ref: useRefs ? emissionsRef : null }),
            React.cloneElement(card3, { key: `${prefix}-3`, ref: useRefs ? treesRef : null }),
            React.cloneElement(card4, { key: `${prefix}-4`, ref: useRefs ? offsetRef : null })
          ];
          renderedCards = [
            ...makeSet("set1", false),
            ...makeSet("set2", true), // Middle set gets the refs
            ...makeSet("set3", false)
          ];
        }

        return (
          <div
            className="dashboard-stats-grid"
            ref={gridRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            onClickCapture={(e) => {
              if (hasDragged) {
                e.stopPropagation();
                e.preventDefault();
              }
            }}
            onScroll={(e) => {
              if (!isMobile || isDragging) return;
              const grid = e.target;

              if (window.scrollTimeoutRef) {
                clearTimeout(window.scrollTimeoutRef);
              }

              window.scrollTimeoutRef = setTimeout(() => {
                const cardWidth = grid.children[0]?.offsetWidth || 0;
                const gap = 16;
                const itemWidth = cardWidth + gap;

                if (grid.scrollLeft <= itemWidth * 1.5) {
                  grid.style.scrollBehavior = 'auto';
                  grid.scrollLeft += itemWidth * 4;
                  setTimeout(() => grid.style.scrollBehavior = 'smooth', 50);
                }
                else if (grid.scrollLeft >= itemWidth * 9.5) {
                  grid.style.scrollBehavior = 'auto';
                  grid.scrollLeft -= itemWidth * 4;
                  setTimeout(() => grid.style.scrollBehavior = 'smooth', 50);
                }
              }, 150);
            }}
          >
            {renderedCards}
          </div>
        );
      })()}

      {/* 
          DEDICATED SOCIAL SHARE COMPONENT (Production Grade)
          Fixed 1200x627, Hidden off-screen, Simplified UI
      */}
      <div
        style={{
          position: "absolute",
          left: "-9999px",
          top: "-9999px",
          overflow: "hidden",
          width: "1200px",
          height: "627px",
        }}
      >
        <div
          ref={shareCardRef}
          style={{
            width: "1200px",
            height: "627px",
            backgroundColor: "#f0faf0",
            backgroundImage: `url(${bgLarge})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            flexDirection: "column",
            fontFamily: "'Inter', sans-serif",
            boxSizing: "border-box",
          }}
        >
          {/* ── Header (matches screenshot exactly) ── */}
          <div
            style={{
              height: "110px",
              display: "flex",
              alignItems: "center",
              padding: "0 40px",
              borderBottom: "1px solid rgba(0,0,0,0.08)",
              backgroundImage: `url(${bgLarge})`,
              backgroundSize: "cover",
              justifyContent: "space-between",
            }}
          >
            {/* Logo block */}
            <div style={{ display: "flex", alignItems: "center" }}>
              <img
                src={logo1}
                alt="Logo"
                style={{ height: "90px", objectFit: "contain" }}
              />
            </div>

            {/* Right side: bell + user pill */}
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              {/* Bell icon */}
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                  color: "#374151",
                }}
              >
                <FontAwesomeIcon icon={faBell} />
              </div>

              {/* User pill */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "6px 16px 6px 6px",
                }}
              >
                <img
                  src={resolveProfileImage(userData?.profilePic)}
                  alt="Profile"
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
                <span
                  style={{
                    color: "#111827",
                    fontWeight: "600",
                    fontSize: "15px",
                  }}
                >
                  {userData?.name || "User"}
                </span>
                <FontAwesomeIcon
                  icon={faChevronDown}
                  style={{ color: "#6b7280", fontSize: "11px" }}
                />
              </div>
            </div>
          </div>

          {/* ── 4-column stats grid ── */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "20px",
              padding: "0 40px 40px 40px",
              alignItems: "center", // Center cards vertically
            }}
          >
            {/* Card wrapper style (reused for all 4) */}
            {(() => {
              const card = {
                backgroundColor: "white",
                borderRadius: "12px",
                padding: "24px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.10)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-start",
                height: "380px", // Fixed height for consistency
              };
              const title = {
                fontSize: "16px",
                fontWeight: "700",
                color: "#111827",
                marginBottom: "16px",
                alignSelf: "flex-start",  // left-aligned like screenshot
              };

              return (
                <>
                  {/* 1 ── Your Trips (donut chart) */}
                  <div style={card}>
                    <span style={title}>Your Trips</span>
                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                      <DoughnutEmissionChart dataSet={EmissionsData} hideHeader={true} />
                    </div>
                  </div>

                  {/* 2 ── Your Emissions */}
                  <div style={card}>
                    <span style={title}>Your Emissions</span>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px" }}>
                      <img
                        src={Emission}
                        alt="emission"
                        style={{ height: "100px", objectFit: "contain" }}
                      />
                      <span
                        style={{
                          fontSize: "13px",
                          color: "#374151",
                        }}
                      >
                        Emissions in tonnes / kg
                      </span>

                      <div className="flex gap-1">
                        <strong className="value">
                          {Number(totalEmission.ton).toFixed(2)}
                        </strong>
                        <strong className="value">/</strong>
                        <strong className="value">
                          {Number(totalEmission.kg).toFixed(0)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* 3 ── Your Offsets / Trees */}
                  <div style={card}>
                    <span style={title}>Your Offsets/Trees</span>
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px" }}>
                      <img
                        src={Trees}
                        alt="trees"
                        style={{ height: "110px", objectFit: "contain" }}
                      />

                      <span
                        style={{
                          fontSize: "13px",
                          color: "#374151",
                        }}
                      >
                        Trees Planted:{" "}
                        <strong className="value">{totalNumberOfTrees}</strong>
                      </span>
                    </div>
                  </div>

                  {/* 4 ── Emissions and Offsets (bar chart) */}
                  <div style={{ ...card, alignItems: "stretch" }}>
                    <span style={title}>Emissions and Offsets</span>
                    <div style={{ flex: 1, width: "100%" }}>
                      <EmissionsAndOffset
                        userId={userId}
                        refreshKey={refreshKey}
                        onTotalEmission={() => { }}
                        hideHeader={true}
                      />
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;
