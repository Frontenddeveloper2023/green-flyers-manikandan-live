// src/Redux/rtkBridge.js
import { store } from "../app/store";

const toAxiosStyleError = (err) => {
  const message =
    err?.data?.message || err?.message || err?.error || "Request failed";
  const wrapped = new Error(message);
  wrapped.response = {
    status: err?.status,
    data: err?.data ?? { message },
  };
  return wrapped;
};

/**
 * Runs an RTK Query query endpoint through the shared Redux store and returns
 * an Axios-compatible `{ data, status: 200, statusText: "OK" }` object.
 * Errors throw with `err.response = { status, data }`.
 */
export const runQuery = async (
  endpoint,
  arg,
  options = {}
) => {
  try {
    const queryOptions = {
      subscribe: false,
      forceRefetch: true,
      ...options,
    };
    const data = await store
      .dispatch(endpoint.initiate(arg, queryOptions))
      .unwrap();
    return { data, status: 200, statusText: "OK" };
  } catch (err) {
    throw toAxiosStyleError(err);
  }
};

/**
 * Runs an RTK Query mutation endpoint through the shared Redux store and returns
 * an Axios-compatible `{ data, status: 200, statusText: "OK" }` object.
 * Errors throw with `err.response = { status, data }`.
 */
export const runMutation = async (endpoint, arg) => {
  try {
    const data = await store.dispatch(endpoint.initiate(arg)).unwrap();
    return { data, status: 200, statusText: "OK" };
  } catch (err) {
    throw toAxiosStyleError(err);
  }
};

