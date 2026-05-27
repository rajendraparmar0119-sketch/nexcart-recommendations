import { useEffect, useRef } from "react";
import api from "./api";

type EventType = "view" | "click" | "add_to_cart" | "purchase" | "time_spent";

interface TrackingPayload {
  product_id?: number;
  event_type: EventType;
  time_spent_seconds?: number;
  session_id?: string;
}

const getSessionId = () => {
  if (typeof window === "undefined") return null;
  let sid = localStorage.getItem("anon_session_id");
  if (!sid) {
    sid = Math.random().toString(36).substring(2, 15);
    localStorage.setItem("anon_session_id", sid);
  }
  return sid;
};

export const trackEvent = async (payload: TrackingPayload) => {
  try {
    const session_id = getSessionId() || "";
    await api.post("/events/", { ...payload, session_id });
  } catch (err) {
    console.error("Failed to track event:", err);
  }
};

export const useProductViewTracking = (productId: number | undefined) => {
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!productId) return;

    // 1. Immediately track the initial view
    trackEvent({
      product_id: productId,
      event_type: "view"
    });

    // 2. Track time spent when the component unmounts (user navigates away)
    startTimeRef.current = Date.now();
    return () => {
      const timeSpentSeconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (timeSpentSeconds > 1) {
        trackEvent({
          product_id: productId,
          event_type: "time_spent",
          time_spent_seconds: timeSpentSeconds
        });
      }
    };
  }, [productId]);
};
