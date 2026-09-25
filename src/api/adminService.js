import api from "../api/api";

//Admin Login
export const adminLogin = (data) => {
    return api.post("/admin/login", data);
};

//Old Password Checking
export const verifyOldPassword = (data) => {
    return api.post(
        "/admin/password",
        data,
        {
            headers: {
                'Content-Type': 'application/json',
            },
        }
    );
};

//New Password
export const passwordChange = (data) => {
    return api.put(
        "/admin/passwordChange",
        data,
        {
            headers: {
                'Content-Type': 'application/json',
            },
        }
    );
};

// Logout User
export const logoutAdmin = () => {
    return api.post("/admin/logout");
}

// Email Send
export const emailSend = (data) => {
    return api.post("/email", data);
};

// Add New Vendor
export const addVendor = (vendorData) => {
    return api.post("/vendors", vendorData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
}

//get Vendors List
export const getVendor = () => {
    return api.get("/vendors", {
        headers: {
            'Content-Type': 'application/json',
        },
    });
}

//Update Vendors
export const updateVendors = (id, data) => {
    return api.post(`/vendors/${id}`,
        data,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );
};

//Delete Vendors
export const deleteVendors = (id) => {
    return api.delete(`/vendors/${id}`, {
        headers: {
            'Content-Type': 'application/json',
        },
    });
};

//Bulk Vendors Add
export const bulkVendorsAdd = (formData) => {
    return api.post("/admin/vendors/bulk", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
}

//List of All User
export const listOfUser = () => {
    return api.get("/users", {
        headers: {
            'Content-Type': 'application/json',
        },
    });
};

//delete user
export const deleteUser = (userId) => {
    return api.delete(`/users/${userId}`, {
        headers: {
            Accept: "application/json",
        },
    });
};

//Add User
export const addUser = (data) => {
    return api.post("/users", data, {
        headers: {
            'Content-Type': 'application/json',
        },
    });
};

//Update User
export const updateUser = (id, data) => {
    return api.put(`/users/${id}`, data, {
        headers: {
            'Content-Type': 'application/json',
        },
    });
};


//particular User Itinareray List
export const itinarerayList = (userId) => {
    return api.get(`/itineraries/${userId}`, {
        headers: {
            Accept: "application/json",
        },
    })
};

//particular User delete Itinareray
export const deleteItinareray = (userId, itineraryId) => {
    return api.delete(`/itineraries/${userId}/${itineraryId}`, {
        headers: {
            Accept: "application/json",
        },
    })
};

//show the offsets Verification List
export const offsetsVerification = () => {
    return api.get("/singleItinerary", {
        headers: {
            'Content-Type': 'application/json',
        },
    });
};

//delete particular offsets cerficate
export const deleteOffsetsVerification = (id) => {
    return api.delete(`/singleItinerary/${id}`, {
        headers: {
            'Content-Type': 'application/json',
        },
    });
};

//Update the Offsets 
export const UpdateOffsets = (id, data) => {
    return api.put(`/singleItinerary/${id}`,
        data, {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

//Send notification for Offsets Update
export const notificationSend = (data) => {
    return api.post(`/admin/notification-reminder/store`,
        data, {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

//tress Offsets Value update
export const UpdateTreeOffsets = (data) => {
    return api.put(`/treeoffsetvalue`,
        data, {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

//get tress Offsets Value
export const getTreeOffsets = () => {
    return api.get(`/treeoffsetvalue`, {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

// List User Past OFFSETS
export const pastOffsets = (userId, itineraryId) => {
    return api.get(`/singleItinerary/${userId}/itinerary/${itineraryId}`, {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

//Download Offsets Certificate
export const downloadCertificate = (path) => {
    return api.get(`/admin/certificate/download/${path}`, {
        headers: {
            'Content-Type': 'application/json',
        },
    });
};

//Edit Offsets Reminder Email Template 
export const updateOffsetsEmail = (data) => {
    return api.put(`/admin/email-templates/offset-reminder`,
        data, {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

//Email Template - Offset Reminder
export const offsetsEmail = () => {
    return api.get('/admin/email-templates/offset-reminder');
};

//Edit Delete offsets Email Template 
export const updateDeleteOffsetsEmail = (data) => {
    return api.put(`/admin/email-templates/deletion-notification`,
        data, {
        headers: {
            'Content-Type': 'application/json',
        },
    })
}

//Email Template - Delete offsets
export const deleteOffsetsEmail = () => {
    return api.get('/admin/email-templates/deletion-notification');
};

// Get reminder config
export const getNotificationReminder = () => {
    return api.get("/admin/notification-reminder");
};

// Update reminder config
export const updateNotificationReminder = (data) => {
    return api.put("/admin/notification-reminder", data);
};


// Get SMTP config
export const getSmtp = () => {
    return api.get(`/admin/smtp-settings`);
};

// Update SMTP config
export const updateSmtp = (data) => {
    return api.put(`/admin/smtp-settings`, data);
};


//Total Users chart
export const getTotalUsers = (year) => {
    return api.get("/admin/dashboard/total-users-chart", {
        params: { year }
    });
};


// User Distribution chart
export const getUserDistribution = (year) => {
    return api.get("/admin/dashboard/user-distribution-chart", {
        params: { year }
    });
};

//project Types chart
export const getProjectsTypeChart = (year) => {
    return api.get("/admin/dashboard/project-types-chart", {
        params: { year }
    });
};

//total Trees Planted chart
export const getTreesPlantedChart = (year) => {
    return api.get("/admin/dashboard/total-trees-chart", {
        params: { year }
    });
};

//Carbon offsets Process chart
export const getOffsetsProcessChart = (year) => {
    return api.get("/admin/dashboard/carbon-offset-progress-chart", {
        params: { year }
    });
};

//Emission and Ofsets chart
export const getEmissionOffsetsChart = (year) => {
    return api.get("/admin/dashboard/emissions-offset-chart", {
        params: { year }
    });
};


//Dashborad Card Value
export const getDashboardStats = () => {
    return api.get("/admin/dashboard/stats");
};

//Pending Verification 
export const getPendingList = () => {
    return api.get("/admin/dashboard/pending-verfication-offsets");
};


// Extra Offsets
export const extraOffsets = async (data) => {


    const pathToFile = async (path) => {
        if (!path || typeof path !== "string") {
            throw new Error("Invalid certificate file path");
        }

        const fileName = path.split("/").pop();

        if (!fileName) {
            throw new Error("Certificate filename missing");
        }

        const response = await api.get(`/admin/certificate/view/${fileName}`, {
            responseType: "blob",
        });

        const blob = response.data;
        return new File([blob], fileName, { type: blob.type });
    };


    const formData = new FormData();
    formData.append("userId", data.userId);
    formData.append("ItineraryId", data.ItineraryId);
    formData.append("approvelStatus", data.approvelStatus); // confirm spelling
    formData.append("treesPlanted", data.treesPlanted);
    formData.append("emissionOffset", data.emissionOffset);
    formData.append("uploadDate", data.uploadDate);
    formData.append("projectsContributed", data.projectsContributed);
    formData.append(
        "projectTypes",
        Array.isArray(data.projectTypes)
            ? data.projectTypes.join(",")
            : data.projectTypes || ""
    );

    if (data.certificateFile instanceof File) {
        formData.append("certificateFile", data.certificateFile);
    } else if (typeof data.certificateFile === "string") {
        const file = await pathToFile(data.certificateFile);
        formData.append("certificateFile", file);
    }
    formData.append("count", data.count);

    return api.post("/singleItinerary/store", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};


//Download Cerificate
export const downloadOffsetsCertificate = (fileName) => {
    return api.get(`/admin/certificate/view/${fileName}`, {
        responseType: "blob",
    });
};

//get Fresh API Details
export const getFreshAPIDetails = () => {
    return api.get("emission/api-calls/details");
};

//get Fresh API Details From DB
export const getFreshAPIDetailsFromDB = () => {
    return api.get("/emission/from-db/details");
};

//get Fresh API Details From DB
export const getFreshAPICallsStats = () => {
    return api.get("/emission/api-calls/stats");
};

//get Fresh API Details From DB
// export const getFreshAPI = (api_call_id) => {
//     return api.get(`/emission/api-calls/details/${api_call_id}`);
// };

//get Fresh API Details From DB
// export const getFreshAP = (api_callid) => {
//     return api.get(`/emission/from-db/details/${api_callid}`);
// };

export const getSTMP = () => {
    return api.get("/smtp-settings");
};

export const updateSTMP = (data) => {
    return api.put("/smtp-settings", data);
};


//get Deleted Itinerary Details
export const getDeletedItineraryDetails = () => {
    return api.get("/itineraries/deleted/details");
};

// Toggle Global Signup Setting (allow_global_signup: 1 = allow global user, 0 = admin added user)
export const toggleSignupSetting = (data) => {
    return api.post("/admin/settings/toggle-signup", data);
};

// Get Global Signup Setting
export const getSignupSetting = () => {
    return api.get("/admin/settings/toggle-signup");
};
