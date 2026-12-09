
import  { useState } from "react";
import { createPortal } from "react-dom";
import EventList from "../EventList";
import EventDetailsModal from "./EventDetailsModal";
import DeleteConfirmModal from "./DeleteConfirmationModal";
import ListSkeleton from "../loaders/skeletonComponent/ListSkeleton";

const ViewMoreEventModal = ({ events = [] }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [loaded, setLoaded] = useState(true);

  const eventType = events[0]?.eventType || events[0]?.recordType || "event";

  const title =
    "All " +
    eventType.charAt(0).toUpperCase() +
    eventType.slice(1);

  return (
    <>
      <div className="py-5 flex flex-col gap-5 md:px-72 z-999">
        <h1 className="text-[#2E5E99] text-xl font-semibold">
          {title}
        </h1>

        {!loaded ? (
          <div>
            <ListSkeleton />
            <ListSkeleton />
            <ListSkeleton />
            <ListSkeleton />
            <ListSkeleton />
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {events.map((event) => (
              <button
                key={event.id}
                onClick={() => setSelectedEvent(event)}
                 className="w-full text-left transition-transform duration-200 active:scale-[0.98]"
              >
                <EventList event={event} />
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedEvent && createPortal((
        <EventDetailsModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onDelete={() => setOpenDelete(true)}
        />
      ), document.body)}

      {openDelete && (
        <DeleteConfirmModal
          event={selectedEvent}
          onCancel={() => setOpenDelete(false)}
          onConfirm={() => {
            console.log("delete", selectedEvent.id);

            setOpenDelete(false);
            setSelectedEvent(null);
          }}
        />
      )}
    </>
  );
};

export default ViewMoreEventModal;
