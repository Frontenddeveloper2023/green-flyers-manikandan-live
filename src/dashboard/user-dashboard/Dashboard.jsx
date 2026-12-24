// src/dashboard/user-dashboard/Dashboard.jsx
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  Plus,
  Plane,
  Home,
  Leaf,
  ArrowLeft,
  Upload,
  TableProperties,
  MapPinned as FaMapMarkedAlt,
  Filter as FiFilter,
} from "lucide-react";
import "./Dashboard.css";
import ItineraryForm from "./ItineraryForm";
import ItineraryList from "./ItineraryList";
import DashboardStats from "./DashboardStats";
import OffsetVendors from "./OffsetVendors";
import DashboardHeader from "./DashboardHeader";
import { showToast } from "../../utils/toast";
import Swal from "sweetalert2";
import Footer from "../../Pages/Footer/Footer";
import {
  ListItinerary,
  getProfile,
  getLimiteItineraries,
  deleteItinerary,
  updateItinerary,
} from "../../Redux";
import { useSelector } from "react-redux";
// airports.json is loaded lazily below to shrink the Dashboard chunk
import Loader from "../../components/Loader/Loader";

// --- Helper Functions & Constants ---

const STATUS_COLOR_MAPPING = {
  red: "pending",
  amber: "partial",
  green: "completed",
};

const formatDateLocal = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// Extracted Breadcrumb Component to prevent re-creation on every render
const Breadcrumb = ({ currentPage, vendorsActiveTab, onBack }) => {
  const baseItems = [
    { label: "Dashboard", icon: <Home size={16} />, onClick: onBack },
  ];

  let items = [];

  switch (currentPage) {
    case "list":
      items = [
        ...baseItems,
        { label: " Trip Details", icon: <Plane size={16} />, onClick: null },
      ];
      break;

    case "offset-vendors":
      const tabLabels = {
        upload: { label: "Upload Certificate", icon: <Upload size={16} /> },
        projects: { label: "Offset Project", icon: <Leaf size={16} /> },
        trip: { label: "Trip Details", icon: <Plane size={16} /> },
        past: { label: "Offsets History", icon: <TableProperties size={16} /> },
        flight: {
          label: "Origin & Destination",
          icon: <FaMapMarkedAlt size={16} />,
        },
      };

      const currentTab = tabLabels[vendorsActiveTab] || {
        label: "Offset Vendors",
        icon: <Leaf size={16} />,
      };

      items = [
        ...baseItems,
        {
          label: currentTab.label,
          icon: currentTab.icon,
          onClick: null,
        },
      ];
      break;

    default:
      items = baseItems;
  }

  return (
    <div className="breadcrumb">
      {items.map((item, index) => (
        <div key={index} className="breadcrumb-item">
          <button
            className={`breadcrumb-link ${index === items.length - 1 ? "breadcrumb-active" : ""}`}
            onClick={item.onClick || undefined}
            disabled={!item.onClick}
            type="button"
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        </div>
      ))}
    </div>
  );
};

const Dashboard = () => {
  // --- State ---
  const [currentPage, setCurrentPage] = useState("list");
  const [selectedItinerary, setSelectedItinerary] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [currentItineraryId, setCurrentItineraryId] = useState(null);
  const [vendorsActiveTab, setVendorsActiveTab] = useState("");
  const [initialExpandedItineraryId, setInitialExpandedItineraryId] = useState(null);
  const [initialExpandedTab, setInitialExpandedTab] = useState(null);

  // UI State
  const [filterOpen, setFilterOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userExtraOffsets, setUserExtraOffsets] = useState(0);
  const [statsRefreshKey, setStatsRefreshKey] = useState(0);
  const [mainLoader, setMainLoader] = useState(false);

  // Table Pagination State
  const [tablePage, setTablePage] = useState(1);

  // Auth / User Data
  const userData = useSelector((state) => state.userData);

  // Config / Limits
  const [limiteItineraries, setLimiteItineraries] = useState(0);

  // Airport Search State
  const [filteredOriginAirports, setFilteredOriginAirports] = useState([]);
  const [filteredDestinationAirports, setFilteredDestinationAirports] =
    useState([]);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestinationDropdown, setShowDestinationDropdown] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    date: "",
    origin: "",
    destination: "",
    airline: "",
    statusColor: "",
  });

  // Refs
  const filterRef = useRef(null);
  const originTimeoutRef = useRef(null);
  const destinationTimeoutRef = useRef(null);
  const originInputRef = useRef(null);
  const destinationInputRef = useRef(null);

  // Screen Width for scrolling (Initialized safely)
  const [width, setWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1024,
  );

  // --- Memoized Data ---

  // Load airports lazily (split into its own cacheable chunk)
  const [allAirports, setAllAirports] = useState([]);
  useEffect(() => {
    let active = true;
    import("../../data/airports.json")
      .then((module) => {
        if (!active) return;
        const airportsData = module.default || [];
        const processed = airportsData
          .filter((airport) => airport.country === "IN")
          .map((airport) => ({
            code: airport.iata || airport.icao || "",
            iata: airport.iata || "",
            icao: airport.icao || "",
            name: airport.name || "Unknown Airport",
            city: airport.city || "Unknown",
            country: airport.country,
            lat: airport.lat ? Number(airport.lat) : null,
            lng: airport.lng ? Number(airport.lng) : null,
          }))
          .sort((a, b) => a.city.localeCompare(b.city));
        setAllAirports(processed);
      })
      .catch((err) => {
        console.error("Error processing airports:", err);
      });
    return () => {
      active = false;
    };
  }, []);

  // Date constraints
  const { minDate, maxDate } = useMemo(() => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const minMonth = Math.max(0, currentMonth - 3);
    const minDateObj = new Date(currentYear, minMonth, 1);

    const maxMonth = Math.min(11, currentMonth + 3);
    const maxDateObj = new Date(currentYear, maxMonth + 1, 0);

    return {
      minDate: formatDateLocal(minDateObj),
      maxDate: formatDateLocal(maxDateObj),
    };
  }, []);

  // Filtered Itineraries
  const filteredItineraries = useMemo(() => {
    return itineraries.filter((item) => {
      const itemDate = item.date?.split(" ")[0];

      const statusMatch = filters.statusColor
        ? item.status === STATUS_COLOR_MAPPING[filters.statusColor]
        : true;

      const originMatch = filters.origin
        ? item.origin?.toLowerCase().includes(filters.origin.toLowerCase()) ||
        item.originCity?.toLowerCase().includes(filters.origin.toLowerCase())
        : true;

      const destinationMatch = filters.destination
        ? item.destination
          ?.toLowerCase()
          .includes(filters.destination.toLowerCase()) ||
        item.destinationCity
          ?.toLowerCase()
          .includes(filters.destination.toLowerCase())
        : true;

      const dateMatch = filters.date ? itemDate === filters.date : true;

      const airlineMatch = filters.airline
        ? item.airline === filters.airline
        : true;

      return (
        statusMatch &&
        dateMatch &&
        originMatch &&
        destinationMatch &&
        airlineMatch
      );
    });
  }, [itineraries, filters]);

  // Reset pagination when filters change
  useEffect(() => {
    setTablePage(1);
  }, [filters]);

  // --- Side Effects ---

  // helper that can be called from multiple places
  const fetchItineraries = async (isPolling = false) => {
    if (!isPolling) setLoading(true);

    try {
      const response = await ListItinerary();
      const result = response.data.data || [];
      setItineraries(result);

      if (userData?.userId) {
        const user = await getProfile(userData.userId);
        setUserExtraOffsets(Math.round(user.data.user.offsetCredit));
      }
    } catch (error) {
      console.error("Error fetching itineraries:", error);
    } finally {
      if (!isPolling) setLoading(false);
    }
  };

  // 1. Initial Load & Polling for Itineraries
  useEffect(() => {
    let isMounted = true;
    let intervalId;

    // Initial fetch
    fetchItineraries(false);

    // Poll every 5 seconds
    intervalId = setInterval(() => {
      fetchItineraries(true);
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [userData?.userId, showForm]);

  // 2. Load Notification Settings (Limits)
  useEffect(() => {
    const fetchNotificationReminder = async () => {
      try {
        const res = await getLimiteItineraries();
        if (res.status === 200 && res.data.data.length > 0) {
          const config = res.data.data[0];
          setLimiteItineraries(Number(config.limite_itineraries));
        }
      } catch (err) {
        console.warn("Failed to load notification settings", err);
      }
    };
    fetchNotificationReminder();

    const intervalId = setInterval(fetchNotificationReminder, 5000); // 5 seconds polling
    return () => clearInterval(intervalId);
  }, []);

  // 3. Initialize Filtered Airports on Mount
  useEffect(() => {
    setFilteredOriginAirports(allAirports);
    setFilteredDestinationAirports(allAirports);
  }, [allAirports]);

  // 4. Click Outside Listeners
  useEffect(() => {
    const handleClickOutside = (e) => {
      // Filter Dropdown
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }

      // Origin Dropdown
      if (
        originTimeoutRef.current &&
        !originTimeoutRef.current.contains(e.target) &&
        originInputRef.current &&
        !originInputRef.current.contains(e.target)
      ) {
        setShowOriginDropdown(false);
      }

      // Destination Dropdown
      if (
        destinationTimeoutRef.current &&
        !destinationTimeoutRef.current.contains(e.target) &&
        destinationInputRef.current &&
        !destinationInputRef.current.contains(e.target)
      ) {
        setShowDestinationDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 5. Resize Listener
  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    setMainLoader(true);
    setTimeout(() => {
      setMainLoader(false);
    }, 1000);
  }, []);

  // --- Event Handlers ---

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleAirportSearch = (e, type) => {
    const value = e.target.value;
    setFilters((prev) => ({ ...prev, [type]: value }));

    const setFiltered =
      type === "origin"
        ? setFilteredOriginAirports
        : setFilteredDestinationAirports;
    const setShow =
      type === "origin" ? setShowOriginDropdown : setShowDestinationDropdown;

    if (!value) {
      setFiltered(allAirports);
      setShow(false);
      return;
    }

    const search = value.toLowerCase();
    const matches = allAirports.filter(
      (a) =>
        a.city?.toLowerCase().includes(search) ||
        a.code?.toLowerCase().includes(search) ||
        a.name?.toLowerCase().includes(search),
    );

    setFiltered(matches);
    setShow(true);
  };

  const handleOriginChange = (e) => handleAirportSearch(e, "origin");
  const handleDestinationChange = (e) => handleAirportSearch(e, "destination");

  const handleSelectAirport = (airport, type) => {
    setFilters((prev) => ({ ...prev, [type]: airport.code }));
    if (type === "origin") setShowOriginDropdown(false);
    else setShowDestinationDropdown(false);
  };

  const handleAddItinerary = async (newItinerary) => {
    // close the form first
    setShowForm(false);

    // if the form returns the newly created itinerary we can optimally
    // append it; otherwise we fall back to re-fetching from server.
    if (newItinerary) {
      setItineraries((prev) => [newItinerary, ...prev]);
    } else {
      await fetchItineraries(false);
    }

    // increment dashboard stats key (used by child components)
    setStatsRefreshKey((prev) => prev + 1);
    scrollToTarget();
  };

  const handleEditItinerary = (itinerary) => {
    setSelectedItinerary(itinerary);
    setShowForm(true);
    scrollToTarget();
  };

  const handleSaveItinerary = async (updatedItinerary) => {
    // Both Add and Update are now handled by the ItineraryForm internal API calls.
    // We just need to update our local state and close the form.
    if (updatedItinerary) {
      if (selectedItinerary) {
        // Was editing
        setItineraries((prev) =>
          prev.map((it) =>
            it.ItineraryId === selectedItinerary.ItineraryId
              ? { ...it, ...updatedItinerary }
              : it,
          ),
        );
      } else {
        // Was adding
        setItineraries((prev) => [updatedItinerary, ...prev]);
      }
    } else {
      // Fallback: re-fetch everything
      await fetchItineraries(true);
    }

    setStatsRefreshKey((prev) => prev + 1);
    setShowForm(false);
    setSelectedItinerary(null);
    scrollToTarget();
  };



  const handleUpdateItinerary = (id, updatedData) => {
    setItineraries((prev) =>
      prev.map((it) => (it.id === id ? { ...it, ...updatedData } : it)),
    );
  };

  // Navigation Logic
  const handleViewItinerary = (id) => {
    setSelectedItinerary(id);
    setCurrentPage("view");
  };

  const handleBackToList = () => {
    setCurrentPage("list");
    setCurrentItineraryId(null);
    setInitialExpandedItineraryId(null);
    setInitialExpandedTab(null);
    setShowForm(false);
    scrollToTarget();
  };

  const handleOpenTripDetails = (
    id,
    pageType = "trip-details",
    activeTab = null,
  ) => {
    scrollToTop();
    setCurrentItineraryId(id);

    if (pageType === "past") {
      setCurrentPage("list");
      setInitialExpandedItineraryId(id);
      setInitialExpandedTab("history");
    } else if (pageType === "offset-vendors") {
      setCurrentPage("offset-vendors");
      if (activeTab) setVendorsActiveTab(activeTab);
    } else if (pageType === "trip-details") {
      setVendorsActiveTab("trip");
      setCurrentPage("offset-vendors");
    } else if (pageType === "flight-route") {
      setVendorsActiveTab("flight");
      setCurrentPage("offset-vendors");
    } else {
      setCurrentPage(pageType);
    }
  };

  const handleOpenUploadTab = (id) =>
    handleOpenTripDetails(id, "offset-vendors", "upload");
  const handleOpenVendorsTab = (id) =>
    handleOpenTripDetails(id, "offset-vendors", "projects");

  const handleUploadProof = (id, file) => {
    setItineraries((prev) =>
      prev.map((it) => (it.id === id ? { ...it, offsetProof: file } : it)),
    );
    setStatsRefreshKey((prev) => prev + 1);
  };

  const handleOpenAddItinerary = () => {
    const UsertotalItinarary = itineraries.length;
    if (UsertotalItinarary >= limiteItineraries) {
      showToast.warning(`You have reached the maximum Itineraries allowed`);
      return;
    }
    setFilterOpen(false);
    setCurrentItineraryId(null);
    setInitialExpandedItineraryId(null);
    setInitialExpandedTab(null);
    setSelectedItinerary(null);
    setShowForm(true);
  };

  const canOffsetTrip = useCallback((tripDate) => {
    if (!tripDate) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const itineraryDate = new Date(tripDate);
    itineraryDate.setHours(0, 0, 0, 0);
    return itineraryDate <= today;
  }, []);

  const handleDeleteItinerary = async (itinerary) => {
    if (!itinerary.is_pending) {
      showToast.error("Cannot delete itinerary with Approvel and Rejected status");
      return;
    }

    Swal.fire({
      title: "Are you sure?",
      text: "This itinerary will be permanently deleted!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await deleteItinerary(
            userData.userId,
            itinerary.ItineraryId,
          );
          if (
            response.status === 200 ||
            response.status === 204 ||
            response.data?.status === true
          ) {
            setItineraries((prev) =>
              prev.filter((it) => it.ItineraryId !== itinerary.ItineraryId),
            );
            setStatsRefreshKey((prev) => prev + 1);
            showToast.success(
              "Itinerary has been deleted",
            );
          } else {
            showToast.error(
              response.data?.message || "Failed to delete itinerary",
            );
          }
        } catch (error) {
          console.error("Delete itinerary error:", error);
          showToast.error("An error occurred while deleting the itinerary");
        }
      }
    });
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setSelectedItinerary(null);
    scrollToTarget();
  };

  // Scrolling Helpers
  const scrollToTarget = () => {
    requestAnimationFrame(() => {
      const header = document.querySelector(".dashboard-section-header");
      if (header) {
        const rect = header.getBoundingClientRect();
        const y = rect.top + window.pageYOffset - 80;
        window.scrollTo({ top: y, behavior: "smooth" });
      } else {
        const target = width <= 768 ? 800 : 700;
        window.scrollTo({ top: target, behavior: "smooth" });
      }
    });
  };

  const scrollToTop = () => {
    setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 300);
  };

  // --- Render Helpers ---

  const renderCurrentPage = () => {
    if (currentPage === "list") {
      return (
        <div className="itinerary-section">
          <div className="dashboard-section-header">
            {/* Removed the "Your Trips and Offsets" header as per the new design, but kept the extra offsets badge logic in case we want to reuse it in the future. */}

            <h2>
              Your Trips and Offsets
              {/* {userExtraOffsets > 0 && (
                                <span className="extra-offsets">
                                    (Extra Offsets : {userExtraOffsets} trees )
                                </span>
                            )} */}
            </h2>

            <div className="flex gap-2 flex-wrap">
              <button
                className="btn-filter"
                onClick={() => setFilterOpen(!filterOpen)}
                title="Filter"
              >
                <FiFilter size={16} /> <span className="mobile-hidden-text">Filter</span>
              </button>
              <button
                className="btn-Itinerary"
                onClick={handleOpenAddItinerary}
                title="Add Itinerary"
              >
                <Plus size={16} /> <span className="mobile-hidden-text">Add</span>
              </button>
            </div>

            {filterOpen && (
              <div className="filter-dropdown" ref={filterRef}>
                <div className="filter-grid">
                  <div className="filter-group">
                    <label className="filter-label">Date</label>
                    <input
                      type="date"
                      name="date"
                      value={filters.date}
                      onChange={handleFilterChange}
                      min={minDate}
                      max={maxDate}
                      className="filter-input"
                      onClick={(e) =>
                        e.target.showPicker && e.target.showPicker()
                      }
                    />
                  </div>

                  {/* Origin Input */}
                  <div className="filter-group relative">
                    <label className="filter-label">Origin</label>
                    <input
                      ref={originInputRef}
                      type="text"
                      value={filters.origin}
                      onChange={handleOriginChange}
                      placeholder="city or airport code"
                      className="filter-input"
                      onFocus={() => {
                        setFilteredOriginAirports(allAirports);
                        setShowOriginDropdown(true);
                      }}
                      onBlur={() => {
                        setTimeout(() => {
                          setFilters((prev) => {
                            const isValid = allAirports.some(
                              (a) => a.code === prev.origin,
                            );
                            return isValid ? prev : { ...prev, origin: "" };
                          });
                        }, 200);
                      }}
                    />
                    {showOriginDropdown && (
                      <div className="airport-dropdown" ref={originTimeoutRef}>
                        {filteredOriginAirports.map((airport) => (
                          <div
                            key={airport.code}
                            className="airport-option"
                            onClick={() =>
                              handleSelectAirport(airport, "origin")
                            }
                          >
                            <strong>{airport.code}</strong> – {airport.city}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Destination Input */}
                  <div className="filter-group relative">
                    <label className="filter-label">Destination</label>
                    <input
                      ref={destinationInputRef}
                      type="text"
                      value={filters.destination}
                      onChange={handleDestinationChange}
                      placeholder="city or airport code"
                      className="filter-input"
                      onFocus={() => {
                        setFilteredDestinationAirports(allAirports);
                        setShowDestinationDropdown(true);
                      }}
                      onBlur={() => {
                        setTimeout(() => {
                          setFilters((prev) => {
                            const isValid = allAirports.some(
                              (a) => a.code === prev.destination,
                            );
                            return isValid
                              ? prev
                              : { ...prev, destination: "" };
                          });
                        }, 200);
                      }}
                    />
                    {showDestinationDropdown && (
                      <div
                        className="airport-dropdown"
                        ref={destinationTimeoutRef}
                      >
                        {filteredDestinationAirports
                          .slice(0, 6)
                          .map((airport) => (
                            <div
                              key={airport.code}
                              className="airport-option"
                              onClick={() =>
                                handleSelectAirport(airport, "destination")
                              }
                            >
                              <strong>{airport.code}</strong> – {airport.city}
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  <div className="filter-group">
                    <label className="filter-label">Status</label>
                    <select
                      name="statusColor"
                      value={filters.statusColor}
                      onChange={handleFilterChange}
                      className="filter-input"
                    >
                      <option value="">All Status</option>
                      <option value="red">Red (Not started)</option>
                      <option value="amber">Amber (Pending)</option>
                      <option value="green">Green (Completed)</option>
                    </select>
                  </div>

                  <div className="filter-actions">
                    <button
                      className="filter-btn filter-btn-clear"
                      onClick={() =>
                        setFilters({
                          date: "",
                          origin: "",
                          destination: "",
                          statusColor: "",
                        })
                      }
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {showForm ? (
            <ItineraryForm
              onSubmit={handleSaveItinerary}
              onCancel={handleCancelForm}
              editData={selectedItinerary}
            />
          ) : (
            <ItineraryList
              itineraries={filteredItineraries}
              currentPage={tablePage}
              onPageChange={setTablePage}
              onUpdateItinerary={handleEditItinerary}
              onViewItinerary={handleViewItinerary}
              onOpenVendorsTab={handleOpenVendorsTab}
              onOpenUploadTab={handleOpenUploadTab}
              onOpenTripDetails={handleOpenTripDetails}
              canOffsetTrip={canOffsetTrip}
              onDeleteItinerary={handleDeleteItinerary}
              onRefresh={() => fetchItineraries(true)}
              initialExpandedItineraryId={initialExpandedItineraryId}
              initialExpandedTab={initialExpandedTab}
            />
          )}
        </div>
      );
    }

    if (currentPage === "offset-vendors") {
      return (
        <OffsetVendors
          onBack={handleBackToList}
          itineraries={itineraries}
          onUpdateItinerary={handleUpdateItinerary}
          currentItineraryId={currentItineraryId}
          onUploadProof={handleUploadProof}
          onTabChange={setVendorsActiveTab}
          activeTab={vendorsActiveTab}
          onRefresh={() => fetchItineraries(true)}
        />
      );
    }

    return null;
  };

  return (
    <div className="dashboard">
      {/* {mainLoader ? (
                <div className="loader-container">
                    <Loader className="spinner" size={48} />
                </div>
            ) : (
                <>
                <DashboardHeader onOpenTripDetails={handleOpenTripDetails} />
                    <div className="container">
                        <div className="dashboard-content">
                            <div className="breadcrumb-container justify-between items-center">
                                {currentPage !== 'list' && (
                                    <button onClick={handleBackToList} className="vendors-back-btn">
                                        <ArrowLeft size={20} /> Back
                                    </button>
                                )}
                                {currentPage === 'list' && <h1 className="dashboard-stats-title">Dashboard</h1>}
                                <Breadcrumb
                                    currentPage={currentPage}
                                    vendorsActiveTab={vendorsActiveTab}
                                    onBack={handleBackToList}
                                />
                            </div>

                            {currentPage === 'list' && (
                                <DashboardStats
                                    itineraries={itineraries}
                                    userId={userData.userId}
                                    refreshKey={statsRefreshKey}
                                />
                            )}

                            <div className="main-content">{renderCurrentPage()}</div>
                        </div>
                    </div> 
                    <Footer />
                </>
            )} */}
      <DashboardHeader onOpenTripDetails={handleOpenTripDetails} />
      <div className="container">
        <div className="dashboard-content relative">
          <div className="breadcrumb-container">
            {currentPage !== "list" && (
              <button onClick={handleBackToList} className="vendors-back-btn">
                <ArrowLeft size={20} /> Back
              </button>
            )}
            {currentPage === "list" && (
              <h1 className="dashboard-stats-title">Dashboard</h1>
            )}
            {/* <Breadcrumb
              currentPage={currentPage}
              vendorsActiveTab={vendorsActiveTab}
              onBack={handleBackToList}
            /> */}
          </div>

          {currentPage === "list" && (
            <DashboardStats
              itineraries={itineraries}
              userId={userData.userId}
              refreshKey={statsRefreshKey}
            />
          )}

          <div className="main-content">{renderCurrentPage()}</div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
