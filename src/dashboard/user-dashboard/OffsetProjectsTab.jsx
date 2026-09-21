import React, { useEffect, useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { getVendor } from "../../api/userService";
const VendorLogo = ({ vendor }) => {
    const [imgError, setImgError] = useState(false);

    if (!vendor.logo || imgError) {
        return (
            <div className="vendor-logo-fallback">
                {vendor.name?.charAt(0)}
            </div>
        );
    }

    return (
        <>
            <img
                src={`${import.meta.env.VITE_IMAGE_API_URL}${vendor.logo}`}
                alt={`${vendor.name} logo`}
                className="vendor-logo-image"
                onError={() => setImgError(true)}
                loading="lazy"
                onLoad={(e) => e.target.classList.add("loaded")}
            />
        </>
    );
};


const OffsetProjectsTab = ({ currentItineraryId, itineraries, selectedState }) => {
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // Using cookie-based auth; no client-side token


    useEffect(() => {
        fetchVendors();
    }, []);

    const fetchVendors = async () => {
        try {
            const response = await getVendor();
            const vendorData = response?.data?.data;

            if (response.status === 200 && Array.isArray(vendorData)) {
                setVendors(vendorData);
            } else {
                setError("Invalid vendor data");
            }
        } catch (err) {
            console.error(err);
            setError("Failed to load vendors");
        } finally {
            setLoading(false);
        }
    };

    // ✅ HOOK ALWAYS RUNS (no conditions)
    const filteredVendors = useMemo(() => {
        // 🔹 always start with ACTIVE vendors only
        const activeVendors = vendors.filter(
            vendor => vendor.status === "active"
        );

        let filtered = activeVendors;

        if (selectedState && selectedState !== "all") {
            const selected = selectedState.toLowerCase();
            filtered = activeVendors.filter(vendor => {
                if (!vendor.state) return false;

                // Priority/Fallback states that show for mapping
                if (
                    vendor.state === "All Over India" ||
                    vendor.state === "All States" ||
                    vendor.state === "all"
                ) {
                    return true;
                }

                // Array support
                if (Array.isArray(vendor.state)) {
                    return vendor.state
                        .map(s => s.toLowerCase())
                        .includes(selected);
                }

                // Single state
                return vendor.state.toLowerCase() === selected;
            });
        }

        // 🔹 Sort: "All Over India" first, then others
        return [...filtered].sort((a, b) => {
            const aIsNational = a.state === "All Over India";
            const bIsNational = b.state === "All Over India";

            if (aIsNational && !bIsNational) return -1;
            if (!aIsNational && bIsNational) return 1;
            return 0;
        });
    }, [vendors, selectedState]);


    // ✅ RETURNS AFTER ALL HOOKS
    if (loading) {
        return (
            <div className="itinerary-loader-cell">
                <div className="spinner"></div>
            </div>
        );
    }

    if (error) {
        return <p className="error-text">{error}</p>;
    }

    return (
        <div className="vendors-offset-projects-tab">
            <div className="vendors-grid">
                {filteredVendors.map((vendor) => (
                    <div key={vendor.id} className="vendors-card">
                        <div className="vendors-card-header">
                            {/* <div className="vendors-card-logo">
                                <img
                                    src={`${import.meta.env.VITE_IMAGE_API_URL}${vendor.logo}`}
                                    alt={`${vendor.name} logo`}
                                    className="vendor-logo-image"
                                    onError={(e) => {
                                        e.target.style.display = "none";
                                        e.target.nextSibling.style.display = "flex";
                                    }}
                                />
                                <div className="vendor-logo-fallback">
                                    {vendor.name?.charAt(0)}
                                </div>
                            </div> */}
                            <div className="vendors-card-logo">
                                <VendorLogo vendor={vendor} />
                            </div>

                            <h3>{vendor.name}</h3>
                        </div>

                        <p className="vendors-card-description">
                            {vendor.description}
                        </p>

                        <div className="vendors-card-projects">
                            <strong>Project Types:</strong>
                            <div className="vendors-project-tags">
                                {vendor.projects?.map((project, index) => (
                                    <span key={index} className="vendors-project-tag">
                                        {project}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={() => window.open(vendor.projectUrl, "_blank")}
                            className="vendors-card-link"
                        >
                            Visit Website
                            <ExternalLink size={16} />
                        </button>
                    </div>
                ))}
            </div>
            {filteredVendors.length === 0 && (
                <small className="text-center">No offset projects available for the selected state.</small>
            )}
        </div>
    );
};

export default OffsetProjectsTab;
