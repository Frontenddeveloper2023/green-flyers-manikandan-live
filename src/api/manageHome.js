import api from "../api/api";

//Hero Section Management
export const addCarousel = (data) => {
    return api.post("/admin/home-manage/carousel", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const getCarousel = () => {
    return api.get("/admin/home-manage/carousel", {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateCarousel = (id, data) => {
    return api.post(`/admin/home-manage/carousel/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const deleteCarousel = (id) => {
    return api.delete(`/admin/home-manage/carousel/${id}`, {
        headers: {
            Accept: "application/json",
        },
    });
};


//Card Section Management
export const addCard = (data) => {
    return api.post("/admin/home-manage/cards", data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const getCard = () => {
    return api.get("/admin/home-manage/cards", {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

export const updateCard = (id, data) => {
    return api.post(`/admin/home-manage/cards/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};


export const deleteCard = (id) => {
    return api.delete(`/admin/home-manage/cards/${id}`, {
        headers: {
            Accept: "application/json",
        },
    });
};


//FAQ Section Management
export const createFAQ = (data) => {
    return api.post(`/admin/home-manage/faq`, data);
};

export const getFAQ = () => {
    return api.get("/admin/home-manage/faq");
};

export const updateFAQ = (id, data) => {
    return api.put(`/admin/home-manage/faq/${id}`, data);
};

export const deleteFAQ = (id) => {
    return api.delete(`/admin/home-manage/faq/${id}`);
};


//FAQ Visual Section Management
export const getFAQVisual = () => {
    return api.get("/admin/home-manage/faq/visual-section");
};

export const updateFAQVisual = (id, data) => {
    return api.post(`admin/home-manage/faq/visual-section/${id}`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};


//Call to Action 1 
export const getCalltoAction1 = () => {
    return api.get("/admin/home-manage/call-to-action1");
};

export const updateCalltoAction1 = (data) => {
    return api.put("/admin/home-manage/call-to-action1", data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
};


//Call to Action 2 
export const getCalltoAction2 = () => {
    return api.get("/admin/home-manage/call-to-action2");
};

export const updateCalltoAction2 = (data) => {
    return api.put("/admin/home-manage/call-to-action2", data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
};

//Form Content
export const getFormContent = () => {
    return api.get("/admin/home-manage/form-content");
};

export const updateFormContent = (data) => {
    return api.put("/admin/home-manage/form-content", data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
};

//Admin Login BackGround Image 
export const getBackGround = () => {
    return api.get("/admin/home-manage/bgimage");
};

export const updateBackGround = (data) => {
    // If data is FormData and backend is Laravel, append _method = PUT if not already present
    if (data instanceof FormData && !data.has("_method")) {
        data.append("_method", "PUT");
    }
    return api.post(`/admin/home-manage/bgimage`, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    }).catch((err) => {
        // If POST with _method=PUT fails or returns 405, fallback directly to api.put
        if (err?.response?.status === 405) {
            return api.put(`/admin/home-manage/bgimage`, data, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
        }
        throw err;
    });
};

//Team of Service
export const createTeam = (data) => {
    return api.post(`/admin/home-manage/terms`, data);
};

export const getTeam = () => {
    return api.get("/admin/home-manage/terms");
};

export const updateTeam = (id, data) => {
    return api.put(`/admin/home-manage/terms/${id}`, data);
};

export const deleteTeam = (id) => {
    return api.delete(`/admin/home-manage/terms/${id}`);
};


//Team of Service Introduction Section
export const getTeamIntroduction = (introId) => {
    return api.get(`/admin/home-manage/terms-privacy-top-content/${introId}`);
}

export const updateTeamIntroduction = (introId, data) => {
    return api.put(`/admin/home-manage/terms-privacy-top-content/${introId}`, data);
}


//Privacy Policy
export const createPrivacy = (data) => {
    return api.post(`/admin/home-manage/privacy-policy`, data);
};

export const getPrivacy = () => {
    return api.get("/admin/home-manage/privacy-policy");
};

export const updatePrivacy = (id, data) => {
    return api.put(`/admin/home-manage/privacy-policy/${id}`, data);
};

export const deletePrivacy = (id) => {
    return api.delete(`/admin/home-manage/privacy-policy/${id}`);
};

//Privacy Policy Introduction Section
export const getPrivacyIntroduction = (introId) => {
    return api.get(`/admin/home-manage/terms-privacy-top-content/${introId}`);
}

export const updatePrivacyIntroduction = (introId, data) => {
    return api.put(`/admin/home-manage/terms-privacy-top-content/${introId}`, data);
}

// Consolidated Landing Content
export const getLandingContent = () => {
    return api.get("/landing-content");
};

// Card Share Metadata
export const getCardMetadata = () => {
    return api.get("/social-meta-tags");
};

export const updateCardMetadata = (id, data) => {
    return api.put(`/social-meta-tags/${id}`, data);
};

export const checkOgReady = (shareUrl) => {
  return api.get(`/og-ready`, { params: { url: shareUrl } }); // ✅ cleaner than manual encodeURIComponent
};

// Vendor Home Content (Title & Description)
export const getVendorContent = () => {
    return api.get("/admin/home-manage/vendor-content");
};

export const updateVendorContent = (data) => {
    return api.put("/admin/home-manage/vendor-content", data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
};

// Card Home Content (Title & Description) - Update via Admin
export const updateCardContent = (data) => {
    return api.put("/admin/home-manage/card-content", data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
};

// FAQ Home Content (Title & Description) - Update via Admin
export const updateFaqContent = (data) => {
    return api.put("/admin/home-manage/faq-content", data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
};

// Login Page Content (Title & Description)
export const getLoginPageContent = () => {
    return api.get("/admin/home-manage/loginpage-content");
};

export const updateLoginPageContent = (data) => {
    return api.put("/admin/home-manage/loginpage-content", data, {
        headers: {
            "Content-Type": "application/json",
        },
    });
};




