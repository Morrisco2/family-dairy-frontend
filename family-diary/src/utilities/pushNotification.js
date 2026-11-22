
import baseUrl from "./BaseURL";
import { apiFetch } from "./apiRequest";

// Convert VAPID public key to Uint8Array
const toUint8Array = (base64) => {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);

  const raw = window.atob(
    (base64 + padding).replace(/-/g, "+").replace(/_/g, "/")
  );

  return Uint8Array.from(raw, (char) => char.charCodeAt(0));
};

// Handle API responses
const parse = async (response, stage) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || `${stage} failed. Please try again.`
    );
  }

  return data.data;
};

// ENABLE PUSH NOTIFICATIONS
export const enablePushNotifications = async () => {

  // CHECK BROWSER SUPPORT
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    throw new Error(
      "Push notifications are not supported by this browser."
    );
  }

  // CHECK EXISTING PERMISSION
let permission = Notification.permission;

if (permission === "default") {
  permission = await Notification.requestPermission();
}


  if (permission !== "granted") {
    throw new Error(
      permission === "denied"
        ? "Notification permission was denied. Change it in your browser settings."
        : "Notification permission was not granted."
    );
  }


  // REGISTER SERVICE WORKER
  try {
    await navigator.serviceWorker.register("/service-worker.js");
  } catch (error) {
    throw new Error(
      `Service worker registration failed: ${error.message}`
    );
  }

  // WAIT FOR SERVICE WORKER TO BE READY
  let registration;

  try {
    registration = await navigator.serviceWorker.ready;
  } catch (error) {
    throw new Error(
      `Service worker initialization failed: ${error.message}`
    );
  }


  // FETCH VAPID PUBLIC KEY
  let keyData;

  try {
    const response = await apiFetch(
      `${baseUrl}/notifications/push/public-key`
    );

    keyData = await parse(response, "Fetching VAPID public key");

  } catch (error) {
    throw new Error(
      `Unable to retrieve push configuration: ${error.message}`
    );
  }

  if (!keyData?.publicKey) {
    throw new Error("The server did not return a valid VAPID public key.");
  }


  // GET OR CREATE PUSH SUBSCRIPTION
  let subscription;

  try {
    subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: toUint8Array(keyData.publicKey)
      });
    }

  } catch (error) {
    throw new Error(
      `Unable to create push subscription: ${error.message}`
    );
  }


  // SAVE SUBSCRIPTION TO BACKEND
  try {
    const response = await apiFetch(
      `${baseUrl}/notifications/push/subscribe`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(subscription.toJSON())
      }
    );

    await parse(response, "Saving push subscription");

  } catch (error) {
    throw new Error(
      `Unable to save device subscription: ${error.message}`
    );
  }


  return subscription;
};


// DISABLE PUSH NOTIFICATIONS
export const disablePushNotifications = async () => {

  const registration = await navigator.serviceWorker.getRegistration(
    "/service-worker.js"
  );

  const subscription = await registration?.pushManager.getSubscription();

  if (!subscription) return;

  const response = await apiFetch(
    `${baseUrl}/notifications/push/unsubscribe`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        endpoint: subscription.endpoint
      })
    }
  );

  await parse(response, "Removing push subscription");

  await subscription.unsubscribe();

  return true;
};
