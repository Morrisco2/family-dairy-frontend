import {
  FaBirthdayCake,
  FaCalendarCheck,
  FaClipboardList,
  FaUsers,
} from "react-icons/fa";

const EventList = ({ event }) => {
  const icon =
    event.type === "birthday" ? (
      <FaBirthdayCake />
    ) : event.type === "meeting" ? (
      <FaUsers />
    ) : event.type === "incident" ? (
      <FaClipboardList />
    ) : (
      <FaCalendarCheck />
    );
  const displayTitle = event.title || event.celebrant;
  
  return (
    <div className="w-full">
      <div className="flex gap-3">
        <div className="h-12 w-12 rounded-full bg-[#D0DDED] flex justify-center items-center">
          <div className="text-[#2E5E99] text-2xl">{icon}</div>
        </div>

        <div className="bg-[#D0DDED] h-12 flex-1 rounded-lg flex justify-between items-center px-3">
          <p className="font-semibold text-gray-500 text-sm truncate">
            {displayTitle.length > 13
              ? displayTitle.slice(0, 13) + "..."
              : displayTitle}
            {" - "}
            <small className="text-2xs">{event.date}</small>
          </p>

          <small className="font-semibold text-[#2E5E99]">{event.time}</small>
        </div>
      </div>
    </div>
  );
};

export default EventList;
