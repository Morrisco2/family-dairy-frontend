
import React, { memo, useState } from "react";
import {
  FaEdit,
  FaTrash,
  FaTimes,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaUser,
} from "react-icons/fa";

import DeleteConfirmationModal from "./DeleteConfirmationModal";
import EventForm from "../forms/EventForm";
import { useFamily } from "../../context/FamilyContext";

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
    reportedBy.username ||
    reportedBy.name ||
    reportedBy.fullName ||
    ""
  );
};

const EventDetailsModal = ({ event, onClose, currentUser }) => {
  const {activeFamily} = useFamily()
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  console.log('the current user is: ', currentUser);
  
  if (!event) return null;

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

  // Keep the existing EventForm compatible with the new data.
  // const eventForForm = {
  //   ...event,

  //   id: event._id,

  //   type: event.recordType,

  //   title: event.title,

  //   celebrant: event.celebrantName,

  //   age: event.ageAtEvent,

  //   date: event.startsAt
  //     ? new Intl.DateTimeFormat("en-CA", {
  //       year: "numeric",
  //       month: "2-digit",
  //       day: "2-digit",
  //       timeZone: timezone,
  //     }).format(new Date(event.startsAt))
  //     : "",

  //   time: event.startsAt
  //     ? getEventTime(event.startsAt, timezone)
  //     : "",
  // };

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

          {/* Event information */}

          <div className="space-y-4 text-gray-700">

            {/* {event.category && (
              <div className="flex justify-between items-center gap-4">
                <span className="font-semibold">Category</span>

                <span className="text-right">
                  {formatLabel(event.category)}
                </span>
              </div>
            )} */}



            <div className="flex items-start gap-3">

            </div>

            {event.venue && (
              <div className="flex items-start gap-3">
                <FaMapMarkerAlt className="mt-1 text-[#2E5E99]" />

                <div>
                  <p className="font-semibold">Venue</p>

                  <p className="text-sm">{event.venue}</p>
                </div>
              </div>
            )}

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

          {/* Buttons */}

          {/* <div className="flex justify-end gap-3 mt-8">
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
          </div> */}

          {/* Buttons */}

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
          onContinue={() => {
            // Add your delete API request here.
            handleClose();
          }}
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






















// import React, { memo, useState } from "react";
// import {
//   FaEdit,
//   FaTrash,
//   FaTimes,
//   FaCalendarAlt,
//   FaClock,
//   FaMapMarkerAlt,
//   FaUser,
// } from "react-icons/fa";

// import DeleteConfirmationModal from "./DeleteConfirmationModal";
// import EventForm from "../forms/EventForm";

// const formatLabel = (value = "") => {
//   return value
//     .replace(/([A-Z])/g, " $1")
//     .replace(/[_-]/g, " ")
//     .trim()
//     .replace(/\b\w/g, (char) => char.toUpperCase());
// };

// const getEventDate = (startsAt, timezone = "UTC") => {
//   if (!startsAt) return "Date not available";

//   const date = new Date(startsAt);

//   if (Number.isNaN(date.getTime())) {
//     return "Invalid date";
//   }

//   return new Intl.DateTimeFormat("en-GB", {
//     day: "numeric",
//     month: "short",
//     year: "numeric",
//     timeZone: timezone,
//   }).format(date);
// };

// const getEventTime = (startsAt, timezone = "Africa/Lagos") => {
//   if (!startsAt) return "Time not available";

//   const date = new Date(startsAt);

//   if (Number.isNaN(date.getTime())) {
//     return "Invalid time";
//   }

//   return new Intl.DateTimeFormat("en-GB", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//     timeZone: timezone,
//   }).format(date);
// };

// const getDisplayStatus = (event) => {
//   if (event.status !== "scheduled") {
//     return event.status;
//   }

//   const eventDate = new Date(event.startsAt);

//   if (
//     !Number.isNaN(eventDate.getTime()) &&
//     eventDate < new Date()
//   ) {
//     return "past";
//   }

//   return "scheduled";
// };

// const getStatusClass = (status) => {
//   const classes = {
//     scheduled: "bg-blue-100 text-blue-700",
//     completed: "bg-green-100 text-green-700",
//     cancelled: "bg-gray-200 text-gray-700",
//     active: "bg-red-100 text-red-700",
//     investigating: "bg-orange-100 text-orange-700",
//     resolved: "bg-green-100 text-green-700",
//     past: "bg-gray-200 text-gray-700",
//   };

//   return classes[status] || "bg-gray-200 text-gray-700";
// };

// const getReporterName = (reportedBy) => {
//   if (!reportedBy) return "";

//   if (typeof reportedBy === "string") {
//     return reportedBy;
//   }

//   return (
//     reportedBy.username ||
//     reportedBy.name ||
//     reportedBy.fullName ||
//     ""
//   );
// };

// const EventDetailsModal = ({ event, onClose }) => {
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [showDeleteDialog, setShowDeleteDialog] = useState(false);

//   if (!event) return null;

//   const timezone = event.timezone || "UTC";

//   const eventName =
//     event.title ||
//     (event.celebrantName
//       ? `${event.celebrantName}'s Birthday`
//       : "Untitled Event");

//   const displayStatus = getDisplayStatus(event);

//   const reporterName = getReporterName(event.reportedBy);

//   const handleClose = () => {
//     setShowDeleteDialog(false);
//     onClose();
//   };

//   // Keep the existing EventForm compatible with the new data.
//   const eventForForm = {
//     ...event,

//     id: event._id,

//     type: event.recordType,

//     title: event.title,

//     celebrant: event.celebrantName,

//     age: event.ageAtEvent,

//     date: event.startsAt
//       ? new Intl.DateTimeFormat("en-CA", {
//         year: "numeric",
//         month: "2-digit",
//         day: "2-digit",
//         timeZone: timezone,
//       }).format(new Date(event.startsAt))
//       : "",

//     time: event.startsAt
//       ? getEventTime(event.startsAt, timezone)
//       : "",
//   };


//   return (
//     <div className="fixed inset-0 z-[9999] bg-black/40 flex justify-center items-center px-5">
//       {!showDeleteDialog ? (
//         <div className="bg-[#E9F1FA] rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto px-6 py-8 animate-modal">

//           {/* Header */}

//           <div className="flex justify-between items-start gap-4 mb-6">
//             <div>
//               <h2 className="text-2xl font-bold text-[#2E5E99]">
//                 {formatLabel(event.recordType)} Details
//               </h2>
//               <div className="flex flex-wrap gap-1 mt-2 text-sm text-gray-500">
//                 {/* <FaCalendarAlt className="mt-1 text-[#2E5E99] shrink-0" /> */}

//                 <div>
//                   <p>{getEventDate(event.startsAt)}</p>
//                 </div>

//                 <div>
//                   <p>- {getEventTime(event.startsAt, timezone)}</p>
//                 </div>

//                 <p className="text-sm text-gray-500">
//                   ({formatLabel(event.eventType)})
//                 </p>
//               </div>
//             </div>

//             <button
//               type="button"
//               onClick={handleClose}
//               aria-label="Close event details"
//               className="text-xl text-gray-600 hover:text-red-600 transition"
//             >
//               <FaTimes />
//             </button>
//           </div>

//           {/* Title and status */}

//           <div className="mb-6">
//             <div className="flex flex-wrap items-center gap-1">
//               <h3 className="text-xl font-semibold text-gray-800">
//                 {eventName}
//               </h3>

//               {event.recordType === "birthday" &&
//                 event.ageAtEvent !== null &&
//                 event.ageAtEvent !== undefined && (
//                   <span className="text-gray-600 text-sm " >
//                     ({event.ageAtEvent} years)
//                   </span>
//                 )}
//             </div>

//             <div className="flex flex-wrap items-center gap-3 mt-3">
//               <span
//                 className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusClass(
//                   displayStatus
//                 )}`}
//               >
//                 {formatLabel(displayStatus)}
//               </span>

//               {event.severity && (
//                 <span
//                   className={`text-sm font-semibold capitalize ${event.severity === "critical" ||
//                     event.severity === "high"
//                     ? "text-red-700"
//                     : "text-ovrange-700"
//                     }`}
//                 >
//                   {formatLabel(event.severity)} Severity
//                 </span>
//               )}
//             </div>
//           </div>

//           {/* Description */}

//           <div className="mb-5">


//             <p className="text-gray-700 leading-relaxed">
//               {event.description || "No description provided."}
//             </p>
//           </div>

//           {/* Event information */}

//           <div className="space-y-4 text-gray-700">

//             {/* {event.category && (
//               <div className="flex justify-between items-center gap-4">
//                 <span className="font-semibold">Category</span>

//                 <span className="text-right">
//                   {formatLabel(event.category)}
//                 </span>
//               </div>
//             )} */}



//             <div className="flex items-start gap-3">

//             </div>

//             {event.venue && (
//               <div className="flex items-start gap-3">
//                 <FaMapMarkerAlt className="mt-1 text-[#2E5E99]" />

//                 <div>
//                   <p className="font-semibold">Venue</p>

//                   <p className="text-sm">{event.venue}</p>
//                 </div>
//               </div>
//             )}

//             {event.recordType === "birthday" &&
//               event.celebrantName && (
//                 <div className="flex justify-between items-center gap-4">

//                   <small className="text-gray-400">
//                     {event.celebrantName} (Celebrant)
//                   </small>
//                 </div>
//               )}

//             {event.recordType === "incident" &&
//               reporterName && (
//                 <div className="flex items-start gap-3">
//                   <FaUser className="mt-1 text-[#2E5E99]" />

//                   <div>
//                     <p className="font-semibold">Reported By</p>

//                     <p className="text-sm">{reporterName}</p>
//                   </div>
//                 </div>
//               )}

//             {event.resolutionDetails && (
//               <div>
//                 <p className="font-semibold mb-1">
//                   Resolution Details
//                 </p>

//                 <p className="text-sm text-gray-700">
//                   {event.resolutionDetails}
//                 </p>
//               </div>
//             )}
//           </div>

//           {/* Buttons */}

//           <div className="flex justify-end gap-3 mt-8">
//             <button
//               type="button"
//               onClick={() => setShowEditModal(true)}
//               className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#2E5E99] hover:bg-[#244b7b] text-white transition"
//             >
//               <FaEdit />
//               Edit
//             </button>

//             <button
//               type="button"
//               onClick={() => setShowDeleteDialog(true)}
//               className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-700 hover:bg-red-800 text-white transition"
//             >
//               <FaTrash />
//               Delete
//             </button>
//           </div>
//         </div>
//       ) : (
//         <DeleteConfirmationModal
//           event={event}
//           onCancel={() => setShowDeleteDialog(false)}
//           onContinue={() => {
//             // Add your delete API request here.
//             handleClose();
//           }}
//         />
//       )}

//       {/* Edit modal */}

//       {showEditModal && (
//         <div className="inset-0 bg-black/50 fixed z-[10000] flex justify-center items-center px-4 animate-modal">
//           <EventForm
//             event={eventForForm}
//             onClick={() => setShowEditModal(false)}
//           />
//         </div>
//       )}
//     </div>
//   );
// };

// export default memo(EventDetailsModal);
