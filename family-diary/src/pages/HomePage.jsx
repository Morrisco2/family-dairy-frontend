import { useMemo, useState, useCallback  } from "react";
import { FaClipboardList } from "react-icons/fa";
import ProfileCard from "../component/ProfileCard";
import TotalValueCard from "../component/TotalValueCard";
import ProfileCardSkeleton from "../component/loaders/skeletonComponent/ProfileCardSkeleton";
import TotalCardSkeleton from "../component/loaders/skeletonComponent/TotalCardSkeleton";
import EventSection from "../component/EventsAndModals/EventSection";
import EventDetailsModal from "../component/EventsAndModals/EventDetailsModal";
import { user, users } from "../utilities/userDemoData";
import ListSkeleton from "../component/loaders/skeletonComponent/ListSkeleton";
import SendWishForm from "../component/forms/SendWishForm";
import Button from "../component/Button";
import baseUrl from "../utilities/BaseURL";
import { apiFetch } from "../utilities/apiRequest";
import { useToast } from "../context/ToastContext";
import { useEvents } from "../context/EventContext";
<<<<<<< HEAD
import { useUser } from "../context/UserContext";
=======
>>>>>>> origin/dev

const HomePage = () => {
  let loaded = true;
  let empty = false;
  const { events, loading, error } = useEvents()
<<<<<<< HEAD
  const {currentUser, userLoading} = useUser()
=======
>>>>>>> origin/dev
  

  const { showToast } = useToast()

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [openWishModal, setOpenWishModal] = useState(false);
  const [selectFather, setSelectFather] = useState(false)
  const [father, setFather] = useState({ father: "" })
  


  const handleChange = (event) => {
    const name = event.target.name;
    const value = event.target.value;

    setFather((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmitFather = (event) => {
    event.preventDefault()

    if (!father.father) {

      showToast({
        status: "error",
        message: "please select father!",
        duration: 5000
      })

      return
    }


    const saveFather = async () => {
      try {

        const req = await apiFetch(`${baseUrl}/home/save-father`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          }
        })

        const res = await req.json()

        if (res.status.toLowerCase() === "success") {
          setSelectFather(true)
        }

      } catch (error) {

        return (
          showToast({
            status: "error",
            message: error.message,
            duration: 5000
          })
        )


      }
    }

    saveFather()

  }


  const handleSelectEvent = useCallback((event) => {
    setSelectedEvent(event);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedEvent(null);
  }, []);



  // const {
  //   upComingBirthday,
  //   upcomingEvents,
  //   incidents,
  // } = useMemo(() => {
  //   const now = new Date();

  //   const validStartDate = (item) => {
  //     if (!item.startsAt) return null;

  //     const date = new Date(item.startsAt);

  //     return Number.isNaN(date.getTime()) ? null : date;
  //   };

  //   const isUpcoming = (item) => {
  //     const startDate = validStartDate(item);

  //     return (
  //       item.status === "scheduled" &&
  //       startDate &&
  //       startDate >= now
  //     );
  //   };

  //   const calendarRecords = eventsDemoData.filter(
  //     (item) => item.recordType === "event"
  //   );

  //   return {
  //     upComingBirthday: calendarRecords.filter(
  //       (item) =>
  //         item.eventType === "birthday" &&
  //         isUpcoming(item)
  //     ),

  //     upcomingEvents: calendarRecords.filter(
  //       (item) =>
  //         item.eventType !== "birthday" &&
  //         isUpcoming(item)
  //     ),

  //     incidents: eventsDemoData.filter(
  //       (item) => item.recordType === "incident"
  //     ),
  //   };
  // }, []);


const {
  upComingBirthday,
  upcomingEvents,
  incidents,
} = useMemo(() => {
  const now = new Date();

  // Always work with an array.
  const eventRecords = Array.isArray(events) ? events : [];

  // Validate and convert event dates.
  const getValidDate = (dateValue) => {
    if (!dateValue) return null;

    const date = new Date(dateValue);

    return Number.isNaN(date.getTime()) ? null : date;
  };

  // Check whether a record is scheduled and upcoming.
  const isUpcoming = (item) => {
    const startDate = getValidDate(item.startsAt);

    return (
      item.status === "scheduled" &&
      startDate !== null &&
      startDate >= now
    );
  };

  // Sort upcoming records from nearest to furthest.
  const sortByStartDate = (a, b) => {
    return (
      new Date(a.startsAt).getTime() -
      new Date(b.startsAt).getTime()
    );
  };

  // Sort incidents from most recently updated to oldest.
  const sortIncidents = (a, b) => {
    const dateA =
      getValidDate(a.updatedAt) ||
      getValidDate(a.createdAt) ||
      new Date(0);

    const dateB =
      getValidDate(b.updatedAt) ||
      getValidDate(b.createdAt) ||
      new Date(0);

    return dateB.getTime() - dateA.getTime();
  };

  // Upcoming birthdays.
const birthdays = eventRecords
  .filter(
    (item) =>
      item.recordType === "event" &&
      item.eventType === "birthday" &&
      isUpcoming(item)
  )
  .sort(sortByStartDate);

  // Upcoming events and meetings.
const upcoming = eventRecords
  .filter(
    (item) =>
      ["event", "meeting"].includes(item.recordType) &&
      item.eventType !== "birthday" &&
      isUpcoming(item)
  )
  .sort(sortByStartDate);

  // All incidents, sorted by latest update.
  const incidentRecords = eventRecords
    .filter((item) => item.recordType === "incident")
    .sort(sortIncidents);

  return {
    upComingBirthday: birthdays,
    upcomingEvents: upcoming,
    incidents: incidentRecords,
  };
}, [events]);


  
  
const renderEventSection = ({
  title,
  emptyText,
  data,
}) => {
  if (loading) {
    return (
      <div>
        <h2 className="text-2xl font-semibold text-[#2E5E99] mb-4">
          {title}
        </h2>

        <ListSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h2 className="text-2xl font-semibold text-[#2E5E99] mb-4">
          {title}
        </h2>

        <p className="text-sm text-red-500 py-4">
          Unable to load {title.toLowerCase()}. Please try again.
        </p>
      </div>
    );
  }

  return (
    <EventSection
      title={title}
      emptyText={emptyText}
      data={data}
      loaded={true}
      empty={data.length === 0}
      onSelect={handleSelectEvent}
    />
  );
};


  return (
    <div className="py-3 px-4 flex flex-col gap-6 min-h-screen pb-48">

      {!loaded ? (
        <ProfileCardSkeleton forHome forEvent={false} />
      ) : (

        <div>
          <ProfileCard homePage today user={user[0]} onClick={() => setOpenWishModal(true)} />


        </div>)}

      <div className="flex justify-center gap-2">
        {!loaded ? (
          <>
            <TotalCardSkeleton />
          </>
        ) : (
          <TotalValueCard title="Total Incident" icon={<FaClipboardList />} />
        )}
      </div>
      
    <div className="mt-3">
      {renderEventSection({
        title: "Upcoming Birthday",
        emptyText: "No Upcoming Birthday Found",
        data: upComingBirthday,
      })}
    </div>

    <div className="mt-3">
      {renderEventSection({
        title: "Upcoming Events",
        emptyText: "No Upcoming Event Found",
        data: upcomingEvents,
      })}
    </div>

    <div className="mt-3">
      {renderEventSection({
        title: "Incidents",
        emptyText: "No Incident Found",
        data: incidents,
      })}
    </div>


      <EventDetailsModal event={selectedEvent} onClose={handleCloseModal} currentUser={currentUser}/>
      {openWishModal && (
        <div className="fixed inset-0   bg-black/50 z-999 flex justify-center items-center px-4 animate-modal overflow-scroll">
          <SendWishForm closeModal={setOpenWishModal} celebrant={user[0]} />
        </div>
      )}
      {selectFather && (
        <div className="fixed inset-0 bg-black/50 z-999 flex justify-center items-center w-full px-5 animate-modal">
          <form onSubmit={handleSubmitFather} className="bg-[#E9F1FA] rounded-2xl w-full max-w-sm px-6 py-8 animate-modal shadow-xl flex flex-col gap-5">
            <div className="flex justify-between">
              <legend className="text-lg font-bold text-[#2E5E99]  ">Who's your father?</legend>
              <button
                type="button"
                className="bg-[#D0DDED] px-4 rounded-2xl py-1 text-[#2E5E99]"
                onClick={() => setSelectFather(false)}
              >skip</button>
            </div>

            <small className="text-gray-500 ">skip if you can't find your father on the list</small>


            <div className="relative flex-1  ">
              <select
                id="name"
                name="father"
                onChange={handleChange}
                value={father.father}
                required
                className=" peer w-full h-12 px-3 bg-[#D0DDED] rounded-md outline-none appearance-none">
                <option value="" disabled></option>
                {users.map((member) => (
                  <option key={member.id} value={member.name}>
                    {member.name}
                  </option>
                ))}

              </select>

              <label
                htmlFor="role"
                className=" absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none transition-all duration-200
                    peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1
                    peer-valid:top-0 peer-valid:text-xs peer-valid:font-semibold peer-valid:text-blue-500  peer-valid:px-1 ">
                Select Father
              </label>

              {/* Dropdown arrow */}
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600 pointer-events-none"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
            <div>
              <Button primary text="Save" type="submit" />
            </div>
          </form>
        </div>
      )}


    </div>
  );
};

export default HomePage;


