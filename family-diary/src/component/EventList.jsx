
import {
  FaBirthdayCake,
  FaCalendarCheck,
  FaClipboardList,
  FaUsers,
} from "react-icons/fa";

const EventList = ({ event }) => {
  const icon =
    event.recordType === "birthday" ? (
      <FaBirthdayCake />
    ) : event.recordType === "meeting" ? (
      <FaUsers />
    ) : event.recordType === "incident" ? (
      <FaClipboardList />
    ) : (
      <FaCalendarCheck />
    );

  const displayTitle =
    event.title || event.celebrantName || event.celebrant || "Untitled event";

  const eventDate = event.startsAt
    ? new Date(event.startsAt)
    : null;

  const validDate =
    eventDate && !Number.isNaN(eventDate.getTime());

  const date = validDate
    ? new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: event.timezone || "Africa/Lagos",
    }).format(eventDate)
    : "Not available";

  const time = validDate
    ? new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: event.timezone || "Africa/Lagos",
    }).format(eventDate)
    : "Not available";
    
  return (
    <div className="w-full">
      <div className="flex gap-3">
        <div className="h-12 w-12 rounded-full bg-[#D0DDED] flex justify-center items-center">
          <div className="text-[#2E5E99] text-2xl">{icon}</div>
        </div>

        <div className="bg-[#D0DDED] h-12 flex-1 rounded-lg flex justify-between items-center px-3">
          <p className="font-semibold text-gray-500 text-sm truncate min-w-0 flex-1">
            <span className="inline-block max-w-[13ch] md:max-w-[20ch] lg:max-w-[30ch] xl:max-w-[40ch] truncate align-bottom">
              {displayTitle}
            </span>
            {" - "}
            <small className="text-2xs">{date}</small>
          </p>

          <small className="font-semibold text-[#2E5E99] ml-2 shrink-0">
            {time}
          </small>
        </div>
      </div>
    </div>
  );
};

export default EventList;
