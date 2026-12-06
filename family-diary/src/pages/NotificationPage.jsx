
import { useCallback, useEffect, useState } from "react";

import Notification from "../component/Notification";
import PageTitleCard from "../component/PageTitleCard";
import Pagination from "../component/Pagination";

import {
  fetchNotifications,
  markAllNotificationsRead
} from "../utilities/notificationFetch";

import { enablePushNotifications } from "../utilities/pushNotification";
import socket from "../utilities/socket";
import NotificationLoader from "../component/loaders/skeletonComponent/NotificationLoader";

// Device-specific notification prompt preference
const PUSH_PROMPT_KEY = "familyDiary_pushPromptDecision";

const NotificationPage = () => {
  const [items, setItems] = useState([]);
 const [pagination, setPagination] = useState({
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  hasNextPage: false,
  hasPrevPage: false
});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState("");

  const [showPushModal, setShowPushModal] = useState(false);

  // CHECK WHETHER PUSH PROMPT SHOULD APPEAR
  useEffect(() => {
    if (
      !("Notification" in window) ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    const decision = localStorage.getItem(PUSH_PROMPT_KEY);

    // Already made a decision on this device
    if (decision) return;

    // Browser permission has already been decided
    if (Notification.permission === "granted") {
      localStorage.setItem(PUSH_PROMPT_KEY, "granted");
      return;
    }

    if (Notification.permission === "denied") {
      localStorage.setItem(PUSH_PROMPT_KEY, "denied");
      return;
    }

    // First visit on this device
    setShowPushModal(true);

  }, []);
  

  // LOAD NOTIFICATIONS
const load = useCallback(async (requestedPage = 1) => {
  try {
    setLoading(true);
    setError("");

    const result = await fetchNotifications(requestedPage);

    const currentPage = result.page || requestedPage;
    const totalPages = result.pages || 1;

    setItems(result.notifications || []);

    setPagination({
      currentPage,
      totalPages,
      totalItems: result.totalItems ?? result.total ?? (totalPages > 1 ? totalPages : (result.notifications || []).length),
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1
    });

  } catch (e) {
    setError(e.message || "Unable to load notifications");
  } finally {
    setLoading(false);
  }
}, []);

  // SOCKET.IO
  useEffect(() => {
    const onNew = () => load(1);

    // ADDED: Handle notification removal
    const onRemoveNotification = (data) => {
      const deletedIds = new Set(
        (data.notificationIds || []).map(String)
      );

      setItems((old) =>
        old.filter(
          (notification) =>
            !deletedIds.has(
              String(notification.id || notification._id)
            )
        )
      );
    };

    socket.on("newNotification", onNew);

    // ADDED: Listen for notification removal event
    socket.on("removeNotification", onRemoveNotification);

    if (!socket.connected) {
      socket.connect();
    }

    load(1);

    return () => {
      socket.off("newNotification", onNew);

      // ADDED: Remove notification removal listener
      socket.off("removeNotification", onRemoveNotification);

      // Do not disconnect the shared socket here.
    };

  }, [load]);

  // ENABLE PUSH NOTIFICATIONS
 
const handleEnablePush = async () => {
  try {
    setPushBusy(true);
    setPushMessage("");

    await enablePushNotifications();

    // Only save the decision after successful subscription
    localStorage.setItem(PUSH_PROMPT_KEY, "granted");

    setShowPushModal(false);

    setPushMessage(
      "Push notifications successfully enabled on this device."
    );

  } catch (error) {

    const permission =
      "Notification" in window
        ? Notification.permission
        : "unsupported";

    if (permission === "denied") {
      localStorage.setItem(PUSH_PROMPT_KEY, "denied");
      setShowPushModal(false);
    }

    // Keep the modal open if subscription failed
    setPushMessage(
      error.message || "Unable to enable push notifications."
    );

    console.error("Push notification error:", error);

  } finally {
    setPushBusy(false);
  }
};


  // DECLINE NOTIFICATIONS ON THIS DEVICE
  const handleDeclinePush = () => {
    localStorage.setItem(PUSH_PROMPT_KEY, "declined");
    setShowPushModal(false);
  };

  // MARK INDIVIDUAL NOTIFICATION AS READ
  const handleRead = (id) => {
    setItems((old) =>
      old.map((n) =>
        n.id === id ? { ...n, status: "read" } : n
      )
    );
  };

  // DISMISS INDIVIDUAL NOTIFICATION
  const handleDismiss = (id) => {
    setItems((old) => old.filter((n) => n.id !== id));
  };

  // MARK ALL AS READ
  const readAll = async () => {
    try {
      await markAllNotificationsRead();

      setItems((old) =>
        old.map((n) => ({
          ...n,
          status: "read"
        }))
      );

    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="px-4 py-4 pb-20 min-h-screen flex flex-col gap-4">

      {/* PAGE HEADER */}
      <div className="flex flex-col">
        <PageTitleCard title="Notification" icon />

        <div className="w-full flex justify-end pb-3">
          <button
            type="button"
            onClick={readAll}
            className="text-sm text-[#2E5E99] font-semibold"
          >
            Mark all as read
          </button>
        </div>
      </div>

      {/* PUSH NOTIFICATION STATUS */}
      {pushMessage && (
        <p className="text-sm text-gray-500" role="status">
          {pushMessage}
        </p>
      )}

      {/* NOTIFICATIONS */}
      <div className="flex flex-col gap-2">

        {error && (
          <p role="alert" className="text-red-600 text-sm">
            {error}
          </p>
        )}

        {loading ? (
         <NotificationLoader />
        ) : items.length ? (
          <div className="flex flex-col gap-3 -mt-4">
            {items.map((item) => (
              <Notification
                key={item.id}
                notification={item}
                onRead={handleRead}
                onDismiss={handleDismiss}
              />
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 py-12">
            You have no notifications yet.
          </p>
        )}

      </div>

      {/* PAGINATION */}
  {/* PAGINATION */}
{!loading && pagination.totalPages > 1 && (
  <Pagination
    pagination={pagination}
    onPageChange={load}
    className="pb-4"
  />
)}

      {/* FIRST-VISIT PUSH NOTIFICATION MODAL */}
      {showPushModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-5">

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="push-modal-title"
            className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-xl flex flex-col items-center text-center gap-4"
          >

            {/* ICON */}
            <div className="w-16 h-16 rounded-full bg-[#E9F1FA] flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#2E5E99"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                <path d="M10 21h4" />
              </svg>
            </div>

            {/* CONTENT */}
            <div className="flex flex-col gap-2">

              <h2
                id="push-modal-title"
                className="text-xl font-bold text-gray-800"
              >
                Never miss a family moment!
              </h2>

              <p className="text-sm text-gray-600 leading-relaxed">
                Allow notifications to receive important family
                updates, birthday reminders, and other activities
                even when Family Diary is not open.
              </p>

            </div>

            {/* ACTIONS */}
            <div className="w-full flex flex-col gap-3 mt-2">

              <button
                type="button"
                disabled={pushBusy}
                onClick={handleEnablePush}
                className="w-full bg-[#2E5E99] text-white py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                {pushBusy
                  ? "Enabling..."
                  : "Enable notifications"}
              </button>

              <button
                type="button"
                disabled={pushBusy}
                onClick={handleDeclinePush}
                className="w-full py-2 text-sm text-gray-500 font-medium disabled:opacity-50"
              >
                Don't allow
              </button>

            </div>

            <p className="text-xs text-gray-400">
              You can manage notification permissions in your
              browser settings.
            </p>

          </div>
        </div>
      )}

    </div>
  );
};

export default NotificationPage;
