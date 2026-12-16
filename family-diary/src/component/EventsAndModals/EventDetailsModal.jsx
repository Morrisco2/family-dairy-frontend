import { memo, useState } from "react";
import {
  FaEdit,
  FaTrash,
  FaTimes,
  FaMapMarkerAlt,
  FaUser,
} from "react-icons/fa";

import DeleteConfirmationModal from "./DeleteConfirmationModal";
import EventForm from "../forms/EventForm";
import { useFamily } from "../../context/FamilyContext";
import { apiFetch } from "../../utilities/apiRequest";
import baseUrl from "../../utilities/BaseURL";
import { useToast } from "../../context/ToastContext";
import { useEvents } from "../../context/EventContext";

const formatLabel = (value = "") => {
  return value
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getEventDate = (startsAt, timezone = "UTC") => {
  if (!startsAt) return "Date not available";

  const date = new Date(startsAt);

  if (Number.isNaN(date.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: timezone,
  }).format(date);
};

const getEventTime = (startsAt, timezone = "Africa/Lagos") => {
  if (!startsAt) return "Time not available";

  const date = new Date(startsAt);

  if (Number.isNaN(date.getTime())) {
    return "Invalid time";
  }

  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: timezone,
  }).format(date);
};

const getDisplayStatus = (event) => {
  if (event.status !== "scheduled") {
    return event.status;
  }

  const eventDate = new Date(event.startsAt);

  if (
    !Number.isNaN(eventDate.getTime()) &&
    eventDate < new Date()
  ) {
    return "past";
  }

  return "scheduled";
};

const getStatusClass = (status) => {
  const classes = {
    scheduled: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-gray-200 text-gray-700",
    active: "bg-red-100 text-red-700",
    investigating: "bg-orange-100 text-orange-700",
    resolved: "bg-green-100 text-green-700",
    past: "bg-gray-200 text-gray-700",
  };

  return classes[status] || "bg-gray-200 text-gray-700";
};

const getReporterName = (reportedBy) => {
  if (!reportedBy) return "";

  if (typeof reportedBy === "string") {
    return reportedBy;
  }

  return (
    reportedBy.name ||
    ""
  );
};


const getCreatorName = (createdBy) => {
  if (!createdBy) return "Unknown";

  if (typeof createdBy === "string") {
    return createdBy;
  }

  return (createdBy.name || "Unknown");
};









const EventDetailsModal = ({ event, onClose, currentUser }) => {
  const { activeFamily } = useFamily()
  const { showToast } = useToast()
  const { refreshEvents } = useEvents();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  if (!event) return null;

  const creatorName = getCreatorName(event.createdBy);
  console.log('this event is created by: ', creatorName);



  // PERMISION CHECK
  // Identify the authenticated user.
  const currentUserId = currentUser?._id || currentUser?.id;

  // Identify the event creator.
  console.log('the event data is: ', event);

  const creatorId =
    typeof event.createdBy === "object"
      ? event.createdBy?._id || event.createdBy?.id
      : event.createdBy;

  const isCreator =
    currentUserId &&
    creatorId &&
    String(currentUserId) === String(creatorId);

  const isLeader = currentUser?.id === activeFamily?.leader._id;

  const isAdmin = currentUser?.role === 'admin'

  const canManageEvent = isCreator || isLeader || isAdmin;


  const timezone = event.timezone || "UTC";

  const eventName =
    event.title ||
    (event.celebrantName
      ? `${event.celebrantName}'s Birthday`
      : "Untitled Event");

  const displayStatus = getDisplayStatus(event);

  const reporterName = getReporterName(event.reportedBy);



  const handleClose = () => {
    setShowDeleteDialog(false);
    onClose();
  };


  const handleDelete = async () => {
    const eventId = event?._id;
    const familyId = activeFamily?._id || activeFamily?.id;

    if (!eventId || !familyId) {
      showToast({
        status: "error",
        message: "Event ID or active family ID is missing.",
        duration: 5000,
      });
      return;
    }

    try {
      const response = await apiFetch(`${baseUrl}/family/delete-event`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          eventId,
          familyId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete event.");
      }
      await refreshEvents();

      showToast({
        status: "success",
        message: data.message || "Event deleted successfully.",
        duration: 5000,
      });

      handleClose();

    } catch (error) {
      console.error("Error deleting event:", error);

      showToast({
        status: "error",
        message: error.message || "Error deleting event.",
        duration: 5000,
      });
    }
  };

  const eventForForm = {
    ...event,
    id: event._id,
    type: event.recordType,
    celebrant: event.celebrantName,
    age: event.ageAtEvent,
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/40 flex justify-center items-center px-5">
      {!showDeleteDialog ? (
        <div className="bg-[#E9F1FA] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto px-6 py-8 animate-modal">

          {/* Header */}

          <div className="flex justify-between items-start gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#2E5E99]">
                {formatLabel(event.recordType)} Details
              </h2>
              <div className="flex flex-wrap gap-1 mt-2 text-sm text-gray-500">
                {/* <FaCalendarAlt className="mt-1 text-[#2E5E99] shrink-0" /> */}

                <div>
                  <p>{getEventDate(event.startsAt)}</p>
                </div>

                <div>
                  <p>- {getEventTime(event.startsAt, timezone)}</p>
                </div>

                <p className="text-sm text-gray-500">
                  ({formatLabel(event.eventType)})
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close event details"
              className="text-xl text-gray-600 hover:text-red-600 transition"
            >
              <FaTimes />
            </button>
          </div>

          {/* Title and status */}

          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-1">
              <h3 className="text-xl font-semibold text-gray-800">
                {eventName}
              </h3>

              {event.recordType === "birthday" &&
                event.ageAtEvent !== null &&
                event.ageAtEvent !== undefined && (
                  <span className="text-gray-600 text-sm " >
                    ({event.ageAtEvent} years)
                  </span>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-3">
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusClass(
                  displayStatus
                )}`}
              >
                {formatLabel(displayStatus)}
              </span>

              {event.severity && (
                <span
                  className={`text-sm font-semibold capitalize ${event.severity === "critical" ||
                    event.severity === "high"
                    ? "text-red-700"
                    : "text-ovrange-700"
                    }`}
                >
                  {formatLabel(event.severity)} Severity
                </span>
              )}
            </div>
          </div>

          {/* Description */}

          <div className="mb-5">


            <p className="text-gray-700 leading-relaxed">
              {event.description || "No description provided."}
            </p>
          </div>


          <div className="space-y-4 text-gray-700">


            <div className="flex items-start gap-3">

            </div>

            <div className="flex flex-col gap-4">
              {event.venue && (
                <div className="flex items-start gap-3">
                  <FaMapMarkerAlt className="mt-1 text-[#2E5E99]" />

                  <div>
                    <p className="font-semibold">Venue</p>

                    <p className="text-sm">{event.venue}</p>
                  </div>
                </div>
              )}
              {event.recordType !== "incident" && (
                <div className="flex items-start gap-3">
                  <FaUser className="mt-1 text-[#2E5E99]" />

                  <div>
                    <p className="font-semibold">Created By:</p>

                    <p className="text-sm">{creatorName}</p>
                  </div>
                </div>
              )}
            </div>


            {event.recordType === "birthday" &&
              event.celebrantName && (
                <div className="flex justify-between items-center gap-4">

                  <small className="text-gray-400">
                    {event.celebrantName} (Celebrant)
                  </small>
                </div>
              )}

            {event.recordType === "incident" &&
              reporterName && (
                <div className="flex items-start gap-3">
                  <FaUser className="mt-1 text-[#2E5E99]" />

                  <div>
                    <p className="font-semibold">Reported By</p>

                    <p className="text-sm">{reporterName}</p>
                  </div>
                </div>
              )}

            {event.resolutionDetails && (
              <div>
                <p className="font-semibold mb-1">
                  Resolution Details
                </p>

                <p className="text-sm text-gray-700">
                  {event.resolutionDetails}
                </p>
              </div>
            )}
          </div>

          {canManageEvent && (
            <div className="flex justify-end gap-3 mt-8">

              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#2E5E99] hover:bg-[#244b7b] text-white transition"
              >
                <FaEdit />
                Edit
              </button>

              <button
                type="button"
                onClick={() => setShowDeleteDialog(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-700 hover:bg-red-800 text-white transition"
              >
                <FaTrash />
                Delete
              </button>

            </div>
          )}
        </div>
      ) : (
        <DeleteConfirmationModal
          event={event}
          onCancel={() => setShowDeleteDialog(false)}
          onContinue={handleDelete}
        />
      )}

      {/* Edit modal */}

      {showEditModal && (
        <div className="inset-0 bg-black/50 fixed z-[10000] flex justify-center items-center px-4 animate-modal">
          <EventForm
            event={eventForForm}
            onClick={() => setShowEditModal(false)}
          />
        </div>
      )}
    </div>
  );
};

export default memo(EventDetailsModal);