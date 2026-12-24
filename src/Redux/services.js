// src/Redux/services.js
// Direct RTK Query function exports (no src.../Redux wrappers needed).
// Import everything directly from "src/Redux" (barrel: src/Redux/index.js).
import { store } from "../app/store";
import { authApi } from "./authApi";
import {
  blogApi,
  DEFAULT_BLOG_PAGE_LIMIT,
  DEFAULT_HEADER_CONFIG,
  DEFAULT_BLOG_CTA_CONFIG,
  getBlogImageUrl,
} from "./blogApi";
import { homeApi } from "./homeApi";
import { userApi } from "./userApi";
import { adminApi } from "./adminApi";
import { runQuery, runMutation } from "./rtkBridge";

/* ---------------- CSRF ---------------- */
export const bootstrapCSRF = () =>
  runQuery(authApi.endpoints.bootstrapCsrf, undefined);

/* ---------------- AUTH / USER ---------------- */
export const googleLogin = (data) =>
  runMutation(authApi.endpoints.googleLogin, data);
export const facebookLogin = (data) =>
  runMutation(authApi.endpoints.facebookLogin, data);
export const linkedInLogin = (data) =>
  runMutation(authApi.endpoints.linkedInLogin, data);
export const sendOTP = (data) => runMutation(authApi.endpoints.sendOtp, data);
export const veriflyOTP = (data) =>
  runMutation(authApi.endpoints.verifyOtp, data);
export const loginUser = (data) =>
  runMutation(authApi.endpoints.loginUser, data);
export const registerUser = (data) =>
  runMutation(authApi.endpoints.registerUser, data);
export const logoutUser = () =>
  runMutation(authApi.endpoints.logoutUser, undefined);
export const me = () => runQuery(authApi.endpoints.me, undefined);

export const getProfile = (userId) =>
  runQuery(userApi.endpoints.getProfile, userId);
export const editUser = (id, formData) =>
  runMutation(userApi.endpoints.editUser, { id, formData });
export const getNotificationSend = (userId) =>
  runQuery(userApi.endpoints.getNotificationSend, userId);
export const updateNotification = (id) =>
  runMutation(userApi.endpoints.updateNotification, id);
export const verifyEmission = (data) =>
  runMutation(userApi.endpoints.verifyEmission, data);
export const storeEmission = (data) =>
  runMutation(userApi.endpoints.storeEmission, data);
export const addItinerary = (data) =>
  runMutation(userApi.endpoints.addItinerary, data);
export const ListItinerary = () =>
  runQuery(userApi.endpoints.listItinerary, undefined);
export const uploadCertificate = (data) =>
  runMutation(userApi.endpoints.uploadCertificate, data);
export const pastOffsets = (userId, itineraryId) =>
  runQuery(userApi.endpoints.pastOffsets, { userId, itineraryId });
export const getVendor = () =>
  runQuery(userApi.endpoints.getVendors, undefined);
export const getProjectContributed = () =>
  runQuery(userApi.endpoints.getProjectContributed, undefined);
export const getTreeOffsets = () =>
  runQuery(userApi.endpoints.getTreeOffsets, undefined);
export const getEmissionAndOffsets = (userId) =>
  runQuery(userApi.endpoints.getEmissionAndOffsets, userId);
export const getLimiteItineraries = () =>
  runQuery(userApi.endpoints.getLimitItineraries, undefined);
export const deleteItinerary = (userId, itineraryId) =>
  runMutation(userApi.endpoints.deleteItinerary, { userId, itineraryId });
export const updateItinerary = (itineraryId, data) =>
  runMutation(userApi.endpoints.updateItinerary, { itineraryId, data });
export const deleteOffset = (id) =>
  runMutation(userApi.endpoints.deleteOffset, id);
export const createUserShare = (formData) =>
  runMutation(userApi.endpoints.createUserShare, formData);

/* ---------------- FLIGHT EMISSION (GOOGLE TIM) ---------------- */
export const getFlightEmission = async ({ data }) => {
  try {
    const res = await runMutation(
      userApi.endpoints.computeFlightEmission,
      data
    );
    return res.data;
  } catch (error) {
    console.error("TIM API Error:", error.response?.data || error.message);
    const timError = error?.response?.data?.error;
    let userMessage = "Failed to calculate flight emissions.";
    if (timError?.message?.includes("cabin_class")) {
      userMessage =
        "Selected travel class is not supported. Please choose a valid class.";
    } else if (timError?.status === "INVALID_ARGUMENT") {
      userMessage =
        "Invalid flight details. Please check origin, destination, date, and class.";
    } else if (timError?.message) {
      userMessage = timError.message;
    }
    throw new Error(userMessage);
  }
};

/* ---------------- ADMIN ---------------- */
export const adminLogin = (data) =>
  runMutation(authApi.endpoints.adminLogin, data);
export const verifyOldPassword = (data) =>
  runMutation(authApi.endpoints.verifyOldPassword, data);
export const passwordChange = (data) =>
  runMutation(authApi.endpoints.passwordChange, data);
export const logoutAdmin = () =>
  runMutation(authApi.endpoints.logoutAdmin, undefined);
export const emailSend = (data) =>
  runMutation(adminApi.endpoints.emailSend, data);
export const addVendor = (vendorData) =>
  runMutation(adminApi.endpoints.addVendor, vendorData);
export const updateVendors = (id, data) =>
  runMutation(adminApi.endpoints.updateVendor, { id, data });
export const deleteVendors = (id) =>
  runMutation(adminApi.endpoints.deleteVendor, id);
export const bulkVendorsAdd = (formData) =>
  runMutation(adminApi.endpoints.bulkVendorsAdd, formData);
export const listOfUser = () =>
  runQuery(adminApi.endpoints.listOfUsers, undefined);
export const deleteUser = (userId) =>
  runMutation(adminApi.endpoints.deleteUser, userId);
export const addUser = (data) =>
  runMutation(adminApi.endpoints.addUser, data);
export const updateUser = (id, data) =>
  runMutation(adminApi.endpoints.updateUser, { id, data });
export const itinarerayList = (userId) =>
  runQuery(adminApi.endpoints.adminItineraryList, userId);
export const deleteItinareray = (userId, itineraryId) =>
  runMutation(userApi.endpoints.deleteItinerary, { userId, itineraryId });
export const offsetsVerification = () =>
  runQuery(adminApi.endpoints.offsetsVerification, undefined);
export const deleteOffsetsVerification = (id) =>
  runMutation(adminApi.endpoints.deleteOffsetsVerification, id);
export const UpdateOffsets = (id, data) =>
  runMutation(adminApi.endpoints.updateOffsets, { id, data });
export const notificationSend = (data) =>
  runMutation(adminApi.endpoints.notificationSend, data);
export const UpdateTreeOffsets = (data) =>
  runMutation(adminApi.endpoints.updateTreeOffsets, data);
export const downloadCertificate = (path) =>
  runQuery(adminApi.endpoints.downloadCertificate, path);
export const updateOffsetsEmail = (data) =>
  runMutation(adminApi.endpoints.updateOffsetsEmail, data);
export const offsetsEmail = () =>
  runQuery(adminApi.endpoints.getOffsetsEmail, undefined);
export const updateDeleteOffsetsEmail = (data) =>
  runMutation(adminApi.endpoints.updateDeleteOffsetsEmail, data);
export const deleteOffsetsEmail = () =>
  runQuery(adminApi.endpoints.getDeleteOffsetsEmail, undefined);
export const getNotificationReminder = () =>
  runQuery(adminApi.endpoints.getNotificationReminder, undefined);
export const updateNotificationReminder = (data) =>
  runMutation(adminApi.endpoints.updateNotificationReminder, data);
export const getSmtp = () =>
  runQuery(adminApi.endpoints.getAdminSmtp, undefined);
export const updateSmtp = (data) =>
  runMutation(adminApi.endpoints.updateAdminSmtp, data);
export const getTotalUsers = (year) =>
  runQuery(adminApi.endpoints.getTotalUsersChart, year);
export const getUserDistribution = (year) =>
  runQuery(adminApi.endpoints.getUserDistributionChart, year);
export const getProjectsTypeChart = (year) =>
  runQuery(adminApi.endpoints.getProjectsTypeChart, year);
export const getTreesPlantedChart = (year) =>
  runQuery(adminApi.endpoints.getTreesPlantedChart, year);
export const getOffsetsProcessChart = (year) =>
  runQuery(adminApi.endpoints.getOffsetsProcessChart, year);
export const getEmissionOffsetsChart = (year) =>
  runQuery(adminApi.endpoints.getEmissionOffsetsChart, year);
export const getDashboardStats = () =>
  runQuery(adminApi.endpoints.getDashboardStats, undefined);
export const getPendingList = () =>
  runQuery(adminApi.endpoints.getPendingList, undefined);
export const extraOffsets = (data) =>
  runMutation(adminApi.endpoints.extraOffsets, data);
export const downloadOffsetsCertificate = (fileName) =>
  runQuery(adminApi.endpoints.downloadOffsetsCertificate, fileName);
export const getFreshAPIDetails = () =>
  runQuery(adminApi.endpoints.getFreshAPIDetails, undefined);
export const getFreshAPIDetailsFromDB = () =>
  runQuery(adminApi.endpoints.getFreshAPIDetailsFromDB, undefined);
export const getFreshAPICallsStats = () =>
  runQuery(adminApi.endpoints.getFreshAPICallsStats, undefined);
export const getSTMP = () => runQuery(adminApi.endpoints.getSmtp, undefined);
export const updateSTMP = (data) =>
  runMutation(adminApi.endpoints.updateSmtp, data);
export const getDeletedItineraryDetails = () =>
  runQuery(adminApi.endpoints.getDeletedItineraryDetails, undefined);
export const toggleSignupSetting = (data) =>
  runMutation(adminApi.endpoints.toggleSignupSetting, data);
export const getSignupSetting = () =>
  runQuery(adminApi.endpoints.getSignupSetting, undefined);

/* ---------------- HOME / CMS ---------------- */
export const addCarousel = (data) =>
  runMutation(homeApi.endpoints.addCarousel, data);
export const getCarousel = () =>
  runQuery(homeApi.endpoints.getCarousel, undefined);
export const updateCarousel = (id, data) =>
  runMutation(homeApi.endpoints.updateCarousel, { id, data });
export const deleteCarousel = (id) =>
  runMutation(homeApi.endpoints.deleteCarousel, id);
export const addCard = (data) => runMutation(homeApi.endpoints.addCard, data);
export const getCard = () => runQuery(homeApi.endpoints.getCards, undefined);
export const updateCard = (id, data) =>
  runMutation(homeApi.endpoints.updateCard, { id, data });
export const deleteCard = (id) =>
  runMutation(homeApi.endpoints.deleteCard, id);
export const createFAQ = (data) =>
  runMutation(homeApi.endpoints.createFaq, data);
export const getFAQ = () => runQuery(homeApi.endpoints.getFaq, undefined);
export const updateFAQ = (id, data) =>
  runMutation(homeApi.endpoints.updateFaq, { id, data });
export const deleteFAQ = (id) => runMutation(homeApi.endpoints.deleteFaq, id);
export const getFAQVisual = () =>
  runQuery(homeApi.endpoints.getFaqVisual, undefined);
export const updateFAQVisual = (id, data) =>
  runMutation(homeApi.endpoints.updateFaqVisual, { id, data });
export const getCalltoAction1 = () =>
  runQuery(homeApi.endpoints.getCallToAction1, undefined);
export const updateCalltoAction1 = (data) =>
  runMutation(homeApi.endpoints.updateCallToAction1, data);
export const getCalltoAction2 = () =>
  runQuery(homeApi.endpoints.getCallToAction2, undefined);
export const updateCalltoAction2 = (data) =>
  runMutation(homeApi.endpoints.updateCallToAction2, data);
export const getFormContent = () =>
  runQuery(homeApi.endpoints.getFormContent, undefined);
export const updateFormContent = (data) =>
  runMutation(homeApi.endpoints.updateFormContent, data);
export const getBackGround = () =>
  runQuery(homeApi.endpoints.getBackground, undefined);
export const updateBackGround = (data) =>
  runMutation(homeApi.endpoints.updateBackground, data);
export const createTeam = (data) =>
  runMutation(homeApi.endpoints.createTerms, data);
export const getTeam = () => runQuery(homeApi.endpoints.getTerms, undefined);
export const updateTeam = (id, data) =>
  runMutation(homeApi.endpoints.updateTerms, { id, data });
export const deleteTeam = (id) =>
  runMutation(homeApi.endpoints.deleteTerms, id);
export const getTeamIntroduction = (introId) =>
  runQuery(homeApi.endpoints.getTopContentIntro, introId);
export const updateTeamIntroduction = (introId, data) =>
  runMutation(homeApi.endpoints.updateTopContentIntro, { introId, data });
export const createPrivacy = (data) =>
  runMutation(homeApi.endpoints.createPrivacy, data);
export const getPrivacy = () =>
  runQuery(homeApi.endpoints.getPrivacy, undefined);
export const updatePrivacy = (id, data) =>
  runMutation(homeApi.endpoints.updatePrivacy, { id, data });
export const deletePrivacy = (id) =>
  runMutation(homeApi.endpoints.deletePrivacy, id);
export const getPrivacyIntroduction = (introId) =>
  runQuery(homeApi.endpoints.getTopContentIntro, introId);
export const updatePrivacyIntroduction = (introId, data) =>
  runMutation(homeApi.endpoints.updateTopContentIntro, { introId, data });
export const getLandingContent = () =>
  runQuery(homeApi.endpoints.getLandingContent, undefined);
export const getCardMetadata = () =>
  runQuery(homeApi.endpoints.getCardMetadata, undefined);
export const updateCardMetadata = (id, data) =>
  runMutation(homeApi.endpoints.updateCardMetadata, { id, data });
export const checkOgReady = (shareUrl) =>
  runQuery(homeApi.endpoints.checkOgReady, shareUrl);
export const getVendorContent = () =>
  runQuery(homeApi.endpoints.getVendorContent, undefined);
export const updateVendorContent = (data) =>
  runMutation(homeApi.endpoints.updateVendorContent, data);
export const updateCardContent = (data) =>
  runMutation(homeApi.endpoints.updateCardContent, data);
export const updateFaqContent = (data) =>
  runMutation(homeApi.endpoints.updateFaqContent, data);
export const getLoginPageContent = () =>
  runQuery(homeApi.endpoints.getLoginPageContent, undefined);
export const updateLoginPageContent = (data) =>
  runMutation(homeApi.endpoints.updateLoginPageContent, data);

/* ---------------- BLOG & CATEGORY (unwrapped data, cached 1h) ---------------- */
const unwrapOrThrow = async (promise, fallbackMessage = "Request failed.") => {
  try {
    return await promise.unwrap();
  } catch (err) {
    const message =
      err?.data?.message || err?.message || err?.error || fallbackMessage;
    const apiError = new Error(message);
    apiError.response = {
      status: err?.status,
      data: err?.data || { message },
    };
    throw apiError;
  }
};

export const getGreenSkiesHeader = async () => {
  try {
    return await store
      .dispatch(
        blogApi.endpoints.getGreenSkiesHeader.initiate(undefined, {
          subscribe: false,
        })
      )
      .unwrap();
  } catch {
    return DEFAULT_HEADER_CONFIG;
  }
};

export const saveGreenSkiesHeader = async (headerConfig) => {
  try {
    await store
      .dispatch(blogApi.endpoints.saveGreenSkiesHeader.initiate(headerConfig))
      .unwrap();
  } catch {
    // Cache/localStorage fallback handled in blogApi.onQueryStarted
  }
  return headerConfig;
};

export const getBlogCtaConfig = async () => {
  try {
    return await store
      .dispatch(
        blogApi.endpoints.getBlogCtaConfig.initiate(undefined, {
          subscribe: false,
        })
      )
      .unwrap();
  } catch {
    return DEFAULT_BLOG_CTA_CONFIG;
  }
};

export const saveBlogCtaConfig = async (ctaConfig) => {
  try {
    await store
      .dispatch(blogApi.endpoints.saveBlogCtaConfig.initiate(ctaConfig))
      .unwrap();
  } catch {
    // Cache/localStorage fallback handled in blogApi.onQueryStarted
  }
  return ctaConfig;
};

export const getAdminCategories = async () => {
  try {
    return await store
      .dispatch(
        blogApi.endpoints.getCategories.initiate(undefined, {
          subscribe: false,
        })
      )
      .unwrap();
  } catch {
    return [];
  }
};

export const toggleCategorySidebar = async (
  categoryIdOrName,
  currentShowSidebar
) => {
  const newShowSidebar = !currentShowSidebar;
  await unwrapOrThrow(
    store.dispatch(
      blogApi.endpoints.toggleCategorySidebar.initiate({
        id: categoryIdOrName,
        currentShowSidebar,
      })
    ),
    "Failed to toggle category sidebar."
  );
  return newShowSidebar;
};

export const toggleCategoryStatus = async (
  categoryIdOrName,
  currentStatus
) => {
  const newStatus = !currentStatus;
  await unwrapOrThrow(
    store.dispatch(
      blogApi.endpoints.toggleCategoryStatus.initiate({
        id: categoryIdOrName,
        currentStatus,
      })
    ),
    "Failed to toggle category status."
  );
  return newStatus;
};

export const saveAdminCategories = async (categories) =>
  unwrapOrThrow(
    store.dispatch(blogApi.endpoints.saveCategories.initiate(categories)),
    "Failed to save categories."
  );

export const deleteAdminCategory = async (categoryId) => {
  await unwrapOrThrow(
    store.dispatch(blogApi.endpoints.deleteCategory.initiate(categoryId)),
    "Failed to delete category."
  );
  return true;
};

export const getAdminBlogs = async () => {
  try {
    return await store
      .dispatch(
        blogApi.endpoints.getBlogs.initiate(undefined, { subscribe: false })
      )
      .unwrap();
  } catch {
    return [];
  }
};

export const getPaginatedBlogs = async (params = {}) => {
  try {
    return await store
      .dispatch(
        blogApi.endpoints.getPaginatedBlogs.initiate(params, {
          subscribe: false,
        })
      )
      .unwrap();
  } catch {
    return {
      blogs: [],
      pagination: {
        total: 0,
        per_page: params?.limit || DEFAULT_BLOG_PAGE_LIMIT,
        current_page: params?.page || 1,
        last_page: 1,
      },
      hasServerPagination: false,
    };
  }
};

export const reorderAdminBlogs = async (blogs, category_id = null) => {
  await unwrapOrThrow(
    store.dispatch(
      blogApi.endpoints.reorderBlogs.initiate({ blogs, category_id })
    ),
    "Failed to reorder blogs."
  );
  return blogs;
};

export const toggleBlogStatus = async (postId, currentStatus) =>
  unwrapOrThrow(
    store.dispatch(
      blogApi.endpoints.toggleBlogStatus.initiate({ postId, currentStatus })
    ),
    "Failed to toggle blog status."
  );

export const saveAdminBlog = async (postData) => {
  const res = await unwrapOrThrow(
    store.dispatch(blogApi.endpoints.saveBlog.initiate(postData)),
    "Failed to save blog post."
  );
  if (
    res?.success === false ||
    res?.status === false ||
    res?.status === "error"
  ) {
    const apiError = new Error(res.message || "Failed to save blog post.");
    apiError.response = { data: res };
    throw apiError;
  }
  return res;
};

export const deleteAdminBlog = async (postId) => {
  await unwrapOrThrow(
    store.dispatch(blogApi.endpoints.deleteBlog.initiate(postId)),
    "Failed to delete blog post."
  );
  return true;
};

