import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import {
  X,
  Calendar,
  MapPin,
  Users,
  Plane,
  Briefcase,
  Loader,
  Edit2,
} from "lucide-react";
import {
  addItinerary,
  getTreeOffsets,
  verifyEmission,
  storeEmission,
  updateItinerary,
} from "../../api/userService";
import { showToast } from "../../utils/toast";
import Papa from "papaparse";
import { getFlightEmission } from "../../api/emissionCalculate";
import airportsData from "../../data/airports.json";
import * as turf from "@turf/turf";

const ItineraryForm = ({ onSubmit, onCancel, editData, userId: propUserId }) => {
  const reduxUserId = useSelector((state) => state.userData?.userId || "");
  const userId = propUserId || reduxUserId;
  const [formData, setFormData] = useState({
    date: "",
    origin: "",
    originCity: "",
    destination: "",
    destinationCity: "",
    class: "Economy",
    airline: "",
    flightcode: "",
    passengers: "1",
    tripType: "oneway",
    distance: "",
    country: "India",
  });

  const [treeOffsetKg, setTreeOffsetKg] = useState(0);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] =
    useState(false);
  const [showAirlineSuggestions, setShowAirlineSuggestions] = useState(false);
  const [allAirports, setAllAirports] = useState([]);
  const [filteredOriginAirports, setFilteredOriginAirports] = useState([]);
  const [filteredDestinationAirports, setFilteredDestinationAirports] =
    useState([]);
  const [filteredAirlines, setFilteredAirlines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const indianAirlines = [
    "Air India",
    "Air India Express",
    "AIX Connect",
    "Akasa Air",
    "Alliance Air",
    "IndiGo",
    "SpiceJet",
    "Vistara",
    "Star Air",
    "Fly91",
    "IndiaOne Air",
  ];

  const originTimeoutRef = useRef(null);
  const destinationTimeoutRef = useRef(null);
  const originInputRef = useRef(null);
  const destinationInputRef = useRef(null);
  const calendarRef = useRef(null);

  const formatDateLocal = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${d}-${m}-${y}`; // Changed to DD-MM-YYYY
  };

  const toISODate = (displayDate) => {
    if (!displayDate) return "";
    const parts = displayDate.split("-");
    if (parts.length !== 3) return displayDate;
    const [d, m, y] = parts;
    return `${y}-${m}-${d}`;
  };

  const today = new Date();

  // Absolute base start year of the platform is 2026
  const MIN_YEAR = 2026;
  const minDateObj = new Date(MIN_YEAR, 0, 1); // Jan 1st, 2026

  // Allow selecting future dates up to +3 months from current month (still within 2026+)
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const maxDateObj = new Date(Math.max(MIN_YEAR, currentYear), currentMonth + 4, 0);

  const minDate = formatDateLocal(minDateObj);
  const maxDate = formatDateLocal(maxDateObj);

  useEffect(() => {
    const fetchAirports = async () => {
      try {
        setLoading(true);

        // If your JSON is already an array of airports
        const transformedAirports = airportsData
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

        setAllAirports(transformedAirports);
        setFilteredOriginAirports(transformedAirports);
        setFilteredDestinationAirports(transformedAirports);
      } catch (err) {
        console.error("Error loading airports:", err);
        setError("Failed to load airport data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchAirports();
  }, []);

  // Initialize for edit mode
  useEffect(() => {
    if (editData) {
      // Convert date from YYYY-MM-DD (possibly with time) to DD-MM-YYYY
      let displayDate = "";
      if (editData.date) {
        const datePart = editData.date.split(" ")[0]; // Get YYYY-MM-DD
        const parts = datePart.split("-");
        if (parts.length === 3) {
          displayDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
      }

      setFormData({
        date: displayDate,
        origin: editData.origin || "",
        originCity: editData.originCity || "",
        destination: editData.destination || "",
        destinationCity: editData.destinationCity || "",
        class: editData.class || "Economy",
        airline: editData.airline || "",
        flightcode: editData.flightcode || "",
        passengers: editData.passengers?.toString() || "1",
        tripType: editData.tripType === "round-trip" ? "roundtrip" : (editData.tripType || "oneway"),
        distance: editData.distance || "",
        country: editData.country || "India",
      });
    }
  }, [editData]);


  useEffect(() => {
    const fetchTreeOffset = async () => {
      try {
        const res = await getTreeOffsets();
        // Expected API response example:
        // { value: 50 } OR { data: { value: 50 } }

        const offsetValue = res.data.treeOffsetsValue;

        if (offsetValue) {
          setTreeOffsetKg(Number(offsetValue));
        }
      } catch (err) {
        console.error("Failed to fetch tree offset value", err);
        showToast.error("Failed to fetch tree offset value");
      }
    };

    fetchTreeOffset();
  }, []);

  // Airport filtering by code, city, or airport name
  const filterAirports = (searchTerm, airportsList = allAirports) => {
    if (!searchTerm) return airportsList;

    const search = searchTerm.toLowerCase();

    return airportsList.filter(
      (airport) =>
        airport.code?.toLowerCase().includes(search) ||
        airport.city?.toLowerCase().includes(search) ||
        airport.name?.toLowerCase().includes(search),
    );
  };

  // Debounced search for origin
  useEffect(() => {
    if (originTimeoutRef.current) {
      clearTimeout(originTimeoutRef.current);
    }
    originTimeoutRef.current = setTimeout(() => {
      const filtered = filterAirports(formData.origin);
      setFilteredOriginAirports(filtered);
    }, 300);
    return () => {
      if (originTimeoutRef.current) {
        clearTimeout(originTimeoutRef.current);
      }
    };
  }, [formData.origin, allAirports]);

  // Debounced search for destination
  useEffect(() => {
    if (destinationTimeoutRef.current) {
      clearTimeout(destinationTimeoutRef.current);
    }
    destinationTimeoutRef.current = setTimeout(() => {
      const filtered = filterAirports(formData.destination);
      setFilteredDestinationAirports(filtered);
    }, 300);
    return () => {
      if (destinationTimeoutRef.current) {
        clearTimeout(destinationTimeoutRef.current);
      }
    };
  }, [formData.destination, allAirports]);

  // Debounced search for airlines
  useEffect(() => {
    const search = formData.airline.toLowerCase();
    const filtered = indianAirlines.filter((airline) =>
      airline.toLowerCase().includes(search),
    );
    setFilteredAirlines(filtered);
  }, [formData.airline]);

  const getAirport = (iata) => {
    if (!iata) return null;

    const airport = airportsData.find(
      (a) =>
        a.iata?.toUpperCase() === iata.toUpperCase() ||
        a.icao?.toUpperCase() === iata.toUpperCase(),
    );

    if (!airport) throw new Error(`Airport not found: ${iata}`);

    return {
      lat: Number(airport.lat),
      lng: Number(airport.lng),
    };
  };

  const cleanIATA = (code) => code.replace(/[^A-Za-z]/g, "").toUpperCase();

  const calculateDistanceKm = (lat1, lng1, lat2, lng2) => {
    const from = turf.point([lng1, lat1]); // Turf uses [lng, lat]
    const to = turf.point([lng2, lat2]);

    const options = { units: "kilometers" };
    const distance = turf.distance(from, to, options); // returns km
    return distance.toFixed(2); // round to 2 decimals
  };

  const CABIN_CLASS_MAP = {
    Economy: "ECONOMY",
    Premium: "PREMIUM_ECONOMY",
    Business: "BUSINESS",
    First: "FIRST",
  };

  // const handleSubmit = async (e) => {
  //   e.preventDefault();

  //   const originClean = cleanIATA(formData.origin);
  //   const destinationClean = cleanIATA(formData.destination);

  //   if (originClean === destinationClean)
  //     return alert("Origin and destination cannot be the same");
  //   if (!originClean || !destinationClean)
  //     return alert("Enter a valid origin and destination");

  //   try {
  //     setLoading(true);

  //     // 1️⃣ Get airport coordinates
  //     const src = getAirport(originClean);
  //     const dest = getAirport(destinationClean);

  //     // 2️⃣ Calculate distance using Turf
  //     const distanceKm = calculateDistanceKm(src.lat, src.lng, dest.lat, dest.lng);

  //     // 3️⃣ Calculate emission using TIM API
  //     const timResponse = await getFlightEmission({
  //       data: {
  //         origin: originClean,
  //         destination: destinationClean,
  //         cabinClass: CABIN_CLASS_MAP[formData.class] || "ECONOMY",
  //         departureDate: {
  //           year: new Date(formData.date).getFullYear(),
  //           month: new Date(formData.date).getMonth() + 1,
  //           day: new Date(formData.date).getDate(),
  //         },
  //       },
  //     });

  //     const flightEmissions = timResponse?.flightEmissions;

  //     if (!flightEmissions || flightEmissions.length === 0) {
  //       toast.warning("No direct flight available. Emissions cannot be calculated.");
  //       return; // ⛔ stop submission
  //     }

  //     const emissionGramsPerPax = flightEmissions[0].wtwEmissionsGramsPerPax;

  //     if (!emissionGramsPerPax) {
  //       toast.warning("No direct flight available. Emission data not available for this route.");
  //       return;
  //     }

  //     // passengers count
  //     const passengersCount = Number(formData.passengers);

  //     // total emissions (grams)
  //     const totalEmissionGrams = emissionGramsPerPax * passengersCount;

  //     // convert to kg
  //     const emissionKg = Math.round(totalEmissionGrams / 1000);

  //     // 4️⃣ User info
  //     const userData = JSON.parse(sessionStorage.getItem("userData") || "{}");

  //     // 5️⃣ Final payload
  //     const payload = {
  //       ...formData,
  //       origin: originClean,
  //       destination: destinationClean,
  //       originCity: formData.originCity,
  //       destinationCity: formData.destinationCity,
  //       distance: distanceKm,
  //       emission: emissionKg,
  //       userId: userData.userId,
  //       offsetAmount: 0,
  //       offsetPercentage: 0,
  //       status: "pending",
  //       numberOfTrees: 0,
  //       totalTrees: emissionKg >= treeOffsetKg ? Math.floor(emissionKg / treeOffsetKg) : 0,
  //       // totalTrees: Math.ceil(emissionKg / treeOffsetKg),
  //       country: "India",
  //       approvelStatus: null,
  //     };

  //     // 6️⃣ Submit
  //     await addItinerary(payload);
  //     showToast.success("Itinerary added successfully!");
  //     onSubmit();

  //   } catch (err) {
  //     toast.error(err.response?.data?.message || err.message || "Something went wrong");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const originClean = cleanIATA(formData.origin);
    const destinationClean = cleanIATA(formData.destination);

    if (!originClean || !destinationClean) {
      showToast.warning("Enter a valid origin and destination");
      return;
    }

    if (originClean === destinationClean) {
      showToast.warning("Origin and destination cannot be the same");
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Airport coordinates & distance
      const src = getAirport(originClean);
      const dest = getAirport(destinationClean);

      const distanceKm = calculateDistanceKm(
        src.lat,
        src.lng,
        dest.lat,
        dest.lng,
      );

        // 2️⃣ VERIFY emission (DB first)
        const isoDate = toISODate(formData.date);
        const verifyRes = await verifyEmission({
          origin: originClean,
          destination: destinationClean,
          date: isoDate,
          class: formData.class,
        });

        let co2PerPassenger;

        if (verifyRes?.isApiCall) {
          // ✅ Found in DB
          co2PerPassenger = verifyRes.co2_per_passenger;
        } else {
          // ❌ Not in DB → Call TIM API
          const timResponse = await getFlightEmission({
            data: {
              origin: originClean,
              destination: destinationClean,
              cabinClass: CABIN_CLASS_MAP[formData.class] || "ECONOMY",
              departureDate: {
                year: new Date(isoDate).getFullYear(),
                month: new Date(isoDate).getMonth() + 1,
                day: new Date(isoDate).getDate(),
              },
            },
          });

        const flightEmissions = timResponse?.flightEmissions;

        if (!flightEmissions?.length) {
          showToast.error(
            "No direct flight available or unable to calculate emissions",
          );
          return;
        }

        if (!flightEmissions[0]?.wtwEmissionsGramsPerPax) {
          showToast.error("Emission data not available for this route");
          return;
        }

        co2PerPassenger = Math.round(
          flightEmissions[0].wtwEmissionsGramsPerPax / 1000,
        );
      }

      const totalEmissionKg = co2PerPassenger * Number(formData.passengers);

      // 3️⃣ STORE or UPDATE emission in DB
      const payload = {
        userId: userId,
        date: isoDate,
        airline: formData.airline || "Unknown",
        origin: originClean,
        destination: destinationClean,
        class: formData.class,
        passengers: Number(formData.passengers),
        tripType: "oneway",
        distance: distanceKm,
        flightcode: formData.flightcode || "",
        originCity: formData.originCity,
        destinationCity: formData.destinationCity,
        co2_per_passenger: co2PerPassenger,
        emission: totalEmissionKg,
        totalTrees:
          totalEmissionKg >= treeOffsetKg
            ? Math.round(totalEmissionKg / treeOffsetKg)
            : 0,
        country: "India",
        status: "pending",
      };

      let response;
      if (editData) {
        response = await updateItinerary(editData.ItineraryId, payload);
        showToast.success("Itinerary updated!");
      } else {
        response = await storeEmission(payload);
        showToast.success("Itinerary added!");
      }

      // Extract updated/created itinerary from response if available
      const resultData = response?.data?.data || response?.data || null;

      onSubmit(resultData);
    } catch (err) {
      showToast.error(
        err.response?.data?.message || err.message || "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    let { name, value } = e.target;

    if (name === "date") {
      // Auto-format for DD-MM-YYYY
      // Remove non-digits
      const digits = value.replace(/\D/g, "");
      let formatted = digits;
      if (digits.length > 2) {
        formatted = digits.slice(0, 2) + "-" + digits.slice(2);
      }
      if (digits.length > 4) {
        formatted =
          digits.slice(0, 2) + "-" + digits.slice(2, 4) + "-" + digits.slice(4, 8);
      }
      value = formatted;

      if (value.length === 10) {
        const isoValue = toISODate(value);
        const isoMin = toISODate(minDate);
        const isoMax = toISODate(maxDate);

        // Check if it's a valid date object
        const parts = value.split("-").map(Number);
        const dateObj = new Date(parts[2], parts[1] - 1, parts[0]);
        const isValid =
          dateObj.getFullYear() === parts[2] &&
          dateObj.getMonth() === parts[1] - 1 &&
          dateObj.getDate() === parts[0];

        if (!isValid) {
          showToast.error("Invalid date entered");
          value = "";
        } else if (isoValue < isoMin || isoValue > isoMax) {
          showToast.warning(
            `Please enter a date between ${minDate} and ${maxDate}`,
          );
          value = "";
        }
      }
    }

    setFormData((prev) => {
      const updatedData = { ...prev, [name]: value };
      // Clear city automatically so we can detect if they haven't explicitly selected from the dropdown
      if (name === "origin") updatedData.originCity = "";
      if (name === "destination") updatedData.destinationCity = "";
      return updatedData;
    });
  };

  const handleAirportSelect = (field, airport) => {
    setFormData((prev) => ({
      ...prev,
      [field]: airport.code,
      ...(field === "origin"
        ? { originCity: airport.city }
        : { destinationCity: airport.city }),
    }));

    if (field === "origin") {
      setShowOriginSuggestions(false);
    } else if (field === "destination") {
      setShowDestinationSuggestions(false);
    } else {
      setShowAirlineSuggestions(false);
    }
  };

  const handleAirlineSelect = (airline) => {
    setFormData((prev) => ({
      ...prev,
      airline: airline,
    }));
    setShowAirlineSuggestions(false);
  };

  const handleInputFocus = (field) => {
    if (field === "origin") {
      setShowOriginSuggestions(true);
      if (!formData.origin) {
        setFilteredOriginAirports(allAirports);
      }
    } else if (field === "destination") {
      setShowDestinationSuggestions(true);
      if (!formData.destination) {
        setFilteredDestinationAirports(allAirports);
      }
    } else if (field === "airline") {
      setShowAirlineSuggestions(true);
      if (!formData.airline) {
        setFilteredAirlines(indianAirlines);
      }
    }
  };

  const handleInputBlur = (field) => {
    setTimeout(() => {
      if (field === "airline") {
        setShowAirlineSuggestions(false);
        return;
      }

      setFormData((prev) => {
        const value = prev[field];
        if (!value) return prev;

        const cityField = field === "origin" ? "originCity" : "destinationCity";

        // Check if the current value matches a valid code in allAirports
        const isValid = allAirports.some((a) => a.code === value);

        // ONLY keep the value if it was explicitly selected from the dropdown
        // and its city field has been populated
        if (!prev[cityField] || !isValid) {
          return {
            ...prev,
            [field]: "",
            [cityField]: "",
          };
        }

        return prev;
      });

      if (field === "origin") {
        setShowOriginSuggestions(false);
      } else if (field === "destination") {
        setShowDestinationSuggestions(false);
      }
    }, 300);
  };


  return (
    <div className="dashboard-form-overlay">
      <div className="dashboard-form-container">
        <div className="dashboard-form-header">
          <div className="dashboard-form-title">
            <Plane size={24} className="dashboard-form-title-icon" />
            <h3>{editData ? "Update Itinerary" : "Add New Itinerary"}</h3>
          </div>
          <button onClick={onCancel} className="dashboard-close-btn">
            <X size={20} />
          </button>
        </div>
        {error && (
          <div className="dashboard-api-error">
            <span>{error}</span>
          </div>
        )}
        <form
          onSubmit={handleSubmit}
          className="dashboard-form"
          autoComplete="off"
        >
          <div className="dashboard-form-grid">
            <div className="dashboard-form-row">
              <div className="custom-mui-filled relative">
                <input
                  type="text"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  onClick={() => calendarRef.current?.setOpen(true)}
                  onFocus={() => calendarRef.current?.setOpen(true)}
                  placeholder="DD-MM-YYYY"
                  required
                  maxLength={10}
                  className="w-full bg-transparent outline-none pt-4 pb-1 text-sm text-gray-800"
                />
                <label style={formData.date ? { top: "4px", left: "10px", fontSize: "12px" } : {}}>
                  Departure date
                </label>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer z-10 flex items-center justify-center">
                  <DatePicker
                    ref={calendarRef}
                    selected={
                      formData.date && formData.date.length === 10
                        ? new Date(
                            formData.date.split("-")[2],
                            formData.date.split("-")[1] - 1,
                            formData.date.split("-")[0]
                          )
                        : null
                    }
                    onChange={(date) => {
                      if (!date) return;
                      const d = String(date.getDate()).padStart(2, "0");
                      const m = String(date.getMonth() + 1).padStart(2, "0");
                      const y = date.getFullYear();
                      const displayVal = `${d}-${m}-${y}`;
                      const isoVal = `${y}-${m}-${d}`;
                      if (isoVal < toISODate(minDate) || isoVal > toISODate(maxDate)) {
                        showToast.warning(`Please select a date between ${minDate} and ${maxDate}`);
                      } else {
                        setFormData((prev) => ({ ...prev, date: displayVal }));
                      }
                    }}
                    minDate={minDateObj}
                    maxDate={maxDateObj}
                    filterDate={(date) => date >= minDateObj && date <= maxDateObj}
                    customInput={
                      <button type="button" className="text-blue-600 hover:text-blue-700 outline-none cursor-pointer flex items-center justify-center p-1">
                        <Calendar size={18} />
                      </button>
                    }
                    renderCustomHeader={({
                      date,
                      changeYear,
                      changeMonth,
                      decreaseMonth,
                      increaseMonth,
                      prevMonthButtonDisabled,
                      nextMonthButtonDisabled,
                    }) => {
                      const startYear = 2026;
                      const endYear = maxDateObj.getFullYear();
                      const years = [];
                      for (let y = startYear; y <= endYear; y++) {
                        years.push(y);
                      }

                      const months = [
                        "January",
                        "February",
                        "March",
                        "April",
                        "May",
                        "June",
                        "July",
                        "August",
                        "September",
                        "October",
                        "November",
                        "December",
                      ];

                      return (
                        <div className="flex justify-between items-center px-3 py-2 bg-white border-b border-gray-100">
                          <button
                            type="button"
                            onClick={decreaseMonth}
                            disabled={prevMonthButtonDisabled}
                            className="p-1 text-sm font-bold text-gray-600 rounded hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                          >
                            {"<"}
                          </button>

                          <div className="flex gap-2 items-center">
                            <select
                              value={date.getMonth()}
                              onChange={({ target: { value } }) => changeMonth(Number(value))}
                              className="px-2 py-1 text-xs font-medium bg-gray-50 border border-gray-200 rounded outline-none cursor-pointer hover:border-blue-400"
                            >
                              {months.map((monthName, m) => {
                                const monthStart = new Date(date.getFullYear(), m, 1);
                                const monthEnd = new Date(date.getFullYear(), m + 1, 0);
                                const isOptionDisabled =
                                  monthEnd < minDateObj || monthStart > maxDateObj;
                                
                                if (isOptionDisabled) return null;

                                return (
                                  <option key={monthName} value={m}>
                                    {monthName}
                                  </option>
                                );
                              })}
                            </select>

                            <select
                              value={date.getFullYear()}
                              onChange={({ target: { value } }) => changeYear(Number(value))}
                              className="px-2 py-1 text-xs font-medium bg-gray-50 border border-gray-200 rounded outline-none cursor-pointer hover:border-blue-400"
                            >
                              {years.map((optionYear) => (
                                <option key={optionYear} value={optionYear}>
                                  {optionYear}
                                </option>
                              ))}
                            </select>
                          </div>

                          <button
                            type="button"
                            onClick={increaseMonth}
                            disabled={nextMonthButtonDisabled}
                            className="p-1 text-sm font-bold text-gray-600 rounded hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                          >
                            {">"}
                          </button>
                        </div>
                      );
                    }}
                    popperPlacement="bottom-end"
                  />
                </div>
              </div>

              <div class="custom-mui-filled">
                <input
                  type="text"
                  placeholder="e.g., IndiGo, Air India"
                  name="airline"
                  value={formData.airline}
                  onChange={handleChange}
                  onFocus={() => handleInputFocus("airline")}
                  onBlur={() => handleInputBlur("airline")}
                  required
                />
                {showAirlineSuggestions && (
                  <div className="dashboard-autocomplete-dropdown">
                    <div className="dropdown-content">
                      {filteredAirlines.map((airline, index) => (
                        <div
                          key={`${airline}-${index}`}
                          className="dashboard-autocomplete-option"
                          onClick={() => handleAirlineSelect(airline)}
                        >
                          <div className="dashboard-airport-info">
                            <div className="dashboard-airport-main">
                              <span className="dashboard-airport-city">
                                {airline}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {filteredAirlines.length === 0 && (
                        <div className="dashboard-no-results">
                          No airlines found. Try a different search term.
                        </div>
                      )}
                    </div>
                  </div>
                )}
                <label>Airline</label>
              </div>

              {/* <div class="custom-mui-filled">
                <input type="text" placeholder="e.g., AI202, 6E123"
                  name="flightcode"
                  value={formData.flightcode}
                  onChange={handleChange}
                  required
                />
                <label>Flight Code</label>
              </div> */}
            </div>

            <div className="dashboard-form-row">
              <div class="custom-mui-filled">
                <input
                  ref={originInputRef}
                  type="text"
                  name="origin"
                  value={formData.origin}
                  onChange={handleChange}
                  onFocus={() => handleInputFocus("origin")}
                  onBlur={() => handleInputBlur("origin")}
                  placeholder="Enter airport code only.."
                  disabled={loading}
                  required
                />
                {showOriginSuggestions && (
                  <div className="dashboard-autocomplete-dropdown">
                    {/* <div className="dropdown-header">
                      <span>Select Origin Airport</span>
                      <span className="dropdown-count">
                        {formData.origin ?
                          `${filteredOriginAirports.length} of ${allAirports.length} airports` :
                          `${allAirports.length} airports`
                        }
                      </span>
                    </div> */}
                    <div className="dropdown-content">
                      {filteredOriginAirports.slice(0, 100).map((airport) => (
                        <div
                          key={`${airport.code}-${airport.city}`}
                          className="dashboard-autocomplete-option"
                          onClick={() => handleAirportSelect("origin", airport)}
                        >
                          <div className="dashboard-airport-info">
                            <div className="dashboard-airport-main">
                              <span className="dashboard-airport-city">
                                {airport.city}
                              </span>
                              <span className="dashboard-airport-code">
                                {airport.code}
                              </span>
                            </div>
                            <div className="dashboard-airport-details">
                              <span className="dashboard-airport-name">
                                {airport.name}
                              </span>
                              <span className="dashboard-airport-country">
                                {airport.country}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {filteredOriginAirports.length > 100 && (
                        <div className="dropdown-footer">
                          Showing first 100 of {filteredOriginAirports.length}{" "}
                          airports
                        </div>
                      )}
                      {filteredOriginAirports.length === 0 && (
                        <div className="dashboard-no-results">
                          No airports found. Try a different search term.
                        </div>
                      )}
                    </div>
                  </div>
                )}
                <label>Origin Airport</label>
              </div>

              <div class="custom-mui-filled">
                <input
                  ref={destinationInputRef}
                  type="text"
                  name="destination"
                  value={formData.destination}
                  onChange={handleChange}
                  onFocus={() => handleInputFocus("destination")}
                  onBlur={() => handleInputBlur("destination")}
                  placeholder="Enter airport code only.."
                  required
                  disabled={loading}
                />
                {showDestinationSuggestions && (
                  <div className="dashboard-autocomplete-dropdown">
                    {/* <div className="dropdown-header">
                      <span>Select Destination Airport</span>
                      <span className="dropdown-count">
                        {formData.destination ?
                          `${filteredDestinationAirports.length} of ${allAirports.length} airports` :
                          `${allAirports.length} airports`
                        }
                      </span>
                    </div> */}
                    <div className="dropdown-content">
                      {filteredDestinationAirports
                        .slice(0, 100)
                        .map((airport) => (
                          <div
                            key={`${airport.code}-${airport.city}`}
                            className="dashboard-autocomplete-option"
                            onClick={() =>
                              handleAirportSelect("destination", airport)
                            }
                          >
                            <div className="dashboard-airport-info">
                              <div className="dashboard-airport-main">
                                <span className="dashboard-airport-city">
                                  {airport.city}
                                </span>
                                <span className="dashboard-airport-code">
                                  {airport.code}
                                </span>
                              </div>
                              <div className="dashboard-airport-details">
                                <span className="dashboard-airport-name">
                                  {airport.name}
                                </span>
                                <span className="dashboard-airport-country">
                                  {airport.country}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      {filteredDestinationAirports.length > 100 && (
                        <div className="dropdown-footer">
                          Showing first 100 of{" "}
                          {filteredDestinationAirports.length} airports
                        </div>
                      )}
                      {filteredDestinationAirports.length === 0 && (
                        <div className="dashboard-no-results">
                          No airports found. Try a different search term.
                        </div>
                      )}
                    </div>
                  </div>
                )}
                <label>Destination Airport</label>
              </div>
            </div>

            <div className="dashboard-form-row">
              <div
                class="custom-mui-filled"
                value={formData.class}
                onChange={handleChange}
              >
                <select name="class" id="travelClass">
                  {/* <option value="" disabled selected hidden></option> */}
                  <option value="Economy">Economy Class</option>
                  <option value="Premium Economy">Premium Economy</option>
                  <option value="Business">Business Class</option>
                  <option value="First">First Class</option>
                </select>
                <label for="travelClass">Class of Travel</label>
              </div>
              <div class="custom-mui-filled">
                <input
                  type="number"
                  name="passengers"
                  value={formData.passengers}
                  onChange={handleChange}
                  onWheel={(e) => e.target.blur()}
                  min="1"
                  max="10"
                  required
                  placeholder="Enter Passengers"
                />
                <label>Passengers</label>
              </div>
            </div>

            <div className="dashboard-form-row">
              <div className="dashboard-form-group dashboard-col-6">
                <label className="dashboard-form-label">Trip Type</label>
                <div className="dashboard-radio-group">
                  <label className="dashboard-radio-option">
                    <input
                      type="radio"
                      name="tripType"
                      value="oneway"
                      checked={formData.tripType === "oneway"}
                      onChange={handleChange}
                      required
                      className="dashboard-radio-input"
                    />
                    <span className="dashboard-radio-custom"></span>
                    <span className="dashboard-radio-label">
                      One Way Flight
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="dashboard-form-actions">
            <button
              type="button"
              onClick={onCancel}
              className="dashboard-btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="dashboard-btn-primary"
              disabled={
                loading || !formData.originCity || !formData.destinationCity
              }
            >
              {loading ? (
                <Loader size={18} className="dashboard-btn-spinner" />
              ) : (
                editData ? <Edit2 size={18} /> : <Plane size={18} />
              )}
              {loading ? "Loading..." : editData ? "Update Travel details" : "Add Travel details"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ItineraryForm;
