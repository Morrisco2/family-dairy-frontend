
import React, { useEffect, useState, useRef } from "react";
import { useUser } from "../context/UserContext";

import { FaRegBell } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

import { apiFetch } from "../utilities/apiRequest";
import baseUrl from "../utilities/BaseURL";
import socket from "../utilities/socket";
import { useToast } from "../context/ToastContext";


const AnimatedNotificationCount = ({ count }) => {
  const [current, setCurrent] = useState(count);
  const [previous, setPrevious] = useState(null);
  useEffect(() => {
    if (count === current) return;

    setPrevious(current);
    setCurrent(count);
  }, [count, current]);

  const displayCount = (value) => {
    return value > 99 ? "99+" : value;
  };

  return (
    <span className="notification-count-animation">
      {previous !== null && (
        <span
          key={`previous-${previous}-${current}`}
          className="notification-count-old"
        >
          {displayCount(previous)}
        </span>
      )}

      <span
        key={`current-${current}`}
        className="notification-count-new"
      >
        {displayCount(current)}
      </span>
    </span>
  );
};

const WelcomeHeader = () => {
  const { currentUser, setCurrentUser, setUserLoading, } = useUser();
  const [notificationCount, setNotificationCount] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const { showToast } = useToast()



  const navigate = useNavigate();

  // SOFT NOTIFICATION SOUND
  const audioContextRef = useRef(null);

  const playNotificationSound = () => {
    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContext) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContext();
      }

      const audioContext = audioContextRef.current;

      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.type = "sine";

      oscillator.frequency.setValueAtTime(
        880,
        audioContext.currentTime
      );

      oscillator.frequency.setValueAtTime(
        1174.66,
        audioContext.currentTime + 0.12
      );

      gainNode.gain.setValueAtTime(
        0,
        audioContext.currentTime
      );

      gainNode.gain.linearRampToValueAtTime(
        0.12,
        audioContext.currentTime + 0.03
      );

      gainNode.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.35
      );

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.35);

    } catch (error) {
      console.error("Unable to play notification sound:", error);
    }
  };


  const fetchUnreadCount = async () => {
    try {
      const response = await apiFetch(
        `${baseUrl}/notifications/unread-count`
      );

      const result = await response.json();

      if (response.ok && result.success) {
        setNotificationCount(result.data.count);
      }
    } catch (error) {
      console.error(
        "Unable to refresh notification count:",
        error
      );
    }
  };
  // SOCKET.IO USEEFFECT
  useEffect(() => {
    const handleNewNotification = () => {

      playNotificationSound();

      fetchUnreadCount();
    };

    const handleNotificationCountUpdate = () => {

      fetchUnreadCount();
    };

    const handleConnect = () => {
    };

    const handleConnectError = (error) => {
      console.error("Socket connection error:", error.message);
    };

    const handleDisconnect = (reason) => {
    };

    // REGISTER SOCKET LISTENERS
    socket.on("newNotification", handleNewNotification);
    socket.on(
      "notificationCountUpdate",
      handleNotificationCountUpdate
    );
    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);
    socket.on("disconnect", handleDisconnect);

    // CONNECT SHARED SOCKET IF NECESSARY
    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("newNotification", handleNewNotification);
      socket.off(
        "notificationCountUpdate",
        handleNotificationCountUpdate
      );
      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);
      socket.off("disconnect", handleDisconnect);

      // Do not disconnect the shared socket here.
    };

  }, []);



  useEffect(() => {
    let ignore = false;

    const fetchData = async () => {
      try {
        const req = await apiFetch(
          `${baseUrl}/user/user-data`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const res = await req.json();

        if (!req.ok || !res.success) {
          throw new Error(
            res.message || "Unable to fetch user information."
          );
        }

        if (!ignore) {
          setCurrentUser(res.data);
        }

        // Fetch initial unread notification count.
        const countResponse = await apiFetch(
          `${baseUrl}/notifications/unread-count`
        );

        const countResult = await countResponse.json();

        if (
          !ignore &&
          countResponse.ok &&
          countResult.success
        ) {
          setNotificationCount(countResult.data.count);
        }

      } catch (error) {
        console.error("Failed to fetch user data:", error);

        if (!ignore) {
          showToast({
            status: "error",
            message:
              error.message || "Unable to fetch user information.",
            duration: 5000,
          });
        }
      } finally {
        if (!ignore) {
          setUserLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      ignore = true;
    };

  }, [setCurrentUser, setUserLoading, showToast]);


  // USER PROFILE IMAGE
  // const username = data?.username || "";
  const username = currentUser?.username || "";

  const profileInitial = username.trim().charAt(0).toUpperCase();

  const backgroundImageStyle = {
    backgroundImage:
      currentUser?.imageUrl && !imageFailed
        ? `url("${data.imageUrl}")`
        : "none",
    backgroundPosition: "center",
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat",
  };

  return (
    <div className="flex items-center justify-between">

      {/* USER NAME */}
      <h1 className="text-lg font-semibold">
        {username.length > 22
          ? `${username.slice(0, 22)}...`
          : username}
      </h1>

      <div className="flex items-center">

        {/* NOTIFICATIONS */}
        <button
          type="button"
          className="cursor-pointer"
          onClick={() => navigate("/dashboard/notification")}
        >
          <div className="p-2 text-2xl text-[#2E5E99] font-semibold">
            <small className="text-sm bg-red-600 p-0.5 px-1 flex justify-center items-center text-gray-100 rounded-full relative top-2 right-2">
              <AnimatedNotificationCount
                count={notificationCount}
              />
            </small>

            <FaRegBell />
          </div>
        </button>

        {/* PROFILE IMAGE */}
        <button
          type="button"
          className="flex justify-between items-center cursor-pointer"
          onClick={() => navigate("/dashboard/my-profile")}
        >
          <div
            className="flex justify-center items-center text-2xl h-10 w-10 bg-[#2E5E99] rounded-full text-gray-200 font-semibold overflow-hidden border-2 border-blue-900"
            style={backgroundImageStyle}
          >
            {currentUser?.imageUrl && !imageFailed ? (
              <img
                src={data.imageUrl}
                alt={`${username}'s profile`}
                className="h-full w-full object-cover rounded-full"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <span aria-label="Profile picture fallback">
                {profileInitial || "U"}
              </span>
            )}
          </div>
        </button>

      </div>



    </div>
  );
};

export default WelcomeHeader;
