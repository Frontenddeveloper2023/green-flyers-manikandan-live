import api from "../api/api";

// GOOGLE LOGIN
export const googleLogin = (data) => {
    return api.post("/auth/google-login", data);
};

// FaceBook LOGIN
export const facebookLogin = (data) => {
    return api.post("/auth/facebook-login", data);
};

// LinkedIn LOGIN
export const linkedInLogin = (data) => {
    return api.post("/auth/linkedin-login", data); // same style as facebookLogin
};


//Send OTP 
export const sendOTP = (data) => {
    return api.post("/auth/send-otp", data);
};

export const veriflyOTP = (data) => {
    return api.post("/auth/verify-otp", data);
};

// Email Login Check to Exiting user or new user
export const loginUser = (data) => {
    return api.post("/auth/login", data);
};

//new User Email 
export const registerUser = (data) => {
    return api.post("/auth/register", data);
};


// GET PROFILE (Protected)
export const getProfile = (userId) => {
    return api.get(`/users/${userId}`);
};

// UPDATE PROFILE
export const editUser = (id, formData) => {
    return api.post(`/users/${id}`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

//get notification
export const getNotificationSend = (userId) => {
    return api.get(`/admin/notification-reminder/${userId}`);
};

//put notification update for read
export const updateNotification = (id) => {
    return api.put(`/users/notifications/${id}`);
};

//ADD ITINERARY 
export const verifyEmission = (data) => {
    return api.post("emission/verify", data);
}

//storeEmission if api using if it can be backend checked this emission values if exiting or not based stored
export const storeEmission = (data) => {
    return api.post("emission/store", data);
}

// this api not using if add new itineraries using to storeEmission
export const addItinerary = (data) => {
    return api.post("/itineraries/store", data);
}

//List User ITINERARY 
export const ListItinerary = () => {
    return api.get("/itineraries");
}

//Upload Certificate 
export const uploadCertificate = (data) => {
    const formData = new FormData()
    formData.append("userId", data.userId)
    formData.append("ItineraryId", data.ItineraryId)
    formData.append("certificateFile", data.certificateFile)
    formData.append("comments", data.comments)
    formData.append("approvelStatus", data.approvelStatus)
    formData.append("projectsContributed", data.projectsContributed)
    formData.append("projectTypes", data.projectTypes)
    formData.append("treesPlanted", data.treesPlanted)
    formData.append("emissionOffset", data.emissionOffset)
    formData.append("uploadDate", data.uploadDate)
    return api.post("/singleItinerary/store",
        formData, {
        headers: { "Content-Type": "multipart/form-data", },
    })
}

// List User Past OFFSETS
export const pastOffsets = (userId, itineraryId) => {
    return api.get(`/singleItinerary/${userId}/itinerary/${itineraryId}`)
}

//get offsets porject of Vendors
export const getVendor = () => {
    return api.get("/vendors");
}

//get offsets porject_type
export const getProjectContributed = () => {
    return api.get("/vendors/projects_contributed");
};

//get trees offsets value 
export const getTreeOffsets = () => {
    return api.get(`/treeoffsetvalue`)
}

// Emissions and Offsets chart Value
export const getEmissionAndOffsets = (userId) => {
    return api.get(`/users/emission-offset-chart/${userId}`);
};


// Get reminder config
export const getLimiteItineraries = () => {
    return api.get("/admin/notification-reminder");
};

// Logout User
export const logoutUser = () => {
    return api.post("/auth/logout");
}

// Restore session (server should return user data when cookie is valid)
export const me = () => {
    return api.get('/auth/me');
};

// DELETE ITINERARY
export const deleteItinerary = (userId, itineraryId) => {
    return api.delete(`/itineraries/${userId}/${itineraryId}`);
};

// UPDATE ITINERARY
export const updateItinerary = (itineraryId, data) => {
    return api.put(`/itineraries/${itineraryId}`, data);
};


// DELETE SINGLE OFFSET
export const deleteOffset = (id) => {
    return api.delete(`/singleItinerary/${id}`);
};


// CREATE USER SHARE
export const createUserShare = (formData) => {
    return api.post("/user-shares", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};
