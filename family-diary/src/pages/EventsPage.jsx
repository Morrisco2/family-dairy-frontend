import { useMemo, useState, useCallback } from "react";
import EventForm from "../component/forms/EventForm";
import PageTitleCard from "../component/PageTitleCard";
import TotalValueCard from "../component/TotalValueCard";
import PageTitleSkeleton from "../component/loaders/skeletonComponent/PageTitleSkeleton";
import TotalCardSkeleton from "../component/loaders/skeletonComponent/TotalCardSkeleton";
import eventsDemoData from "../utilities/eventsDemoData";
import ListSkeleton from "../component/loaders/skeletonComponent/ListSkeleton";
import EmptyFamilySearch from "../component/EmptyFamilySearch";
import SearchBar from "../component/SearchBar";
import EventSection from "../component/EventsAndModals/EventSection";
import EventDetailsModal from "../component/EventsAndModals/EventDetailsModal";


const EventsPage = () => {
  const [loaded, setLoaded] = useState(true);
  const [empty, setEmpty] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [addEvent, setAddEvent] = useState(false);

  const handleSelectEvent = useCallback((event) => {
    setSelectedEvent(event);
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  const { events, upcoming, pastEvents, incidents } = useMemo(() => {
    const now = new Date();

    const normalEvents = eventsDemoData.filter((item) =>
      ["event", "meeting", "birthday"].includes(item.recordType)
    );

    return {
      events: normalEvents,

      upcoming: normalEvents.filter(
        (item) =>
          item.status === "scheduled" &&
          new Date(item.startsAt) >= now
      ),

      pastEvents: normalEvents.filter(
        (item) =>
          ["completed", "scheduled", "cancelled"].includes(item.status) &&
          new Date(item.startsAt) < now
      ),

      incidents: eventsDemoData.filter(
        (item) => item.recordType === "incident"
      ),
    };
  }, []);


  return (
    <div className="min-h-screen px-4 py-3 pb-20 flex flex-col gap-5">

      <div>
        {loaded ? (
          <PageTitleCard
            addBtn
            title="Events"
            onClick={() => setAddEvent(true)}
            setAddEvent={setAddEvent}
          />
        ) : (
          <div className="mb-8">
            <PageTitleSkeleton />
          </div>
        )}
      </div>
      <div className="-mt-8">
        {loaded ? (
          <TotalValueCard />
        ) : (
          <div>
            <TotalCardSkeleton />
          </div>
        )}
        <div className="mt-5">
          <SearchBar placeholder="search events..." />
        </div>
      </div>
      <div className="flex flex-col gap-4 mt-5 animate-modal">
        <h1 className="text-2xl font-semibold text-[#2E5E99]">Upcoming</h1>
        {loaded ? (
          <div>
            {empty ? (
              <div className="flex flex-col items-center">
                <EmptyFamilySearch text={"No Upcoming Events"} />{" "}
                <p className="text-gray-400">
                  Click on the (+) button to create
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <EventSection
                  emptyText="No incident Found"
                  data={upcoming}
                  loaded={loaded}
                  empty={empty}
                  onSelect={handleSelectEvent}
                />
              </div>
            )}
          </div>
        ) : (
          <div>
            <ListSkeleton />
            <ListSkeleton />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-4 mt-5">
        <h1 className="text-2xl font-semibold text-[#2E5E99]">Past Events</h1>
        {loaded ? (
          <div>
            {empty ? (
              <div className="flex flex-col items-center">
                <EmptyFamilySearch text={"No past Events"} />
                <p className="text-gray-400">
                  Click on the (+) button to create
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <EventSection
                  emptyText="No incident Found"
                  data={pastEvents}
                  loaded={loaded}
                  empty={empty}
                  onSelect={handleSelectEvent}
                />
              </div>
            )}
          </div>
        ) : (
          <div>
            <ListSkeleton />
            <ListSkeleton />
          </div>
        )}
      </div>

      <div>
        <div className="flex justify-between text-2xl font-semibold mb-4 mt-3">
          <h1 className="text-[#2E5E99]">Incidents</h1>
        </div>
        <div>
          {empty ? (
            <div className=" flex flex-col items-center ">
              <EmptyFamilySearch text={"No Incident Found"} />
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {loaded ? (
                <div className="flex flex-col gap-4">
                  <EventSection
                    emptyText="No incident Found"
                    data={incidents}
                    loaded={loaded}
                    empty={empty}
                    onSelect={handleSelectEvent}
                  />
                </div>
              ) : (
                <div>
                  <ListSkeleton />
                </div>
              )}
              <div className="text-[#2E5E99] flex justify-end">
                {/* <NavLink>view More</NavLink> */}
              </div>
            </div>
          )}
        </div>
      </div>

      {addEvent && (
        <div className="inset-0 fixed bg-black/50 z-999 animate-modal flex justify-center items-center px-4">
          <EventForm onClick={() => setAddEvent(false)} setAddEvent={setAddEvent}/>
        </div>
      )}

      <EventDetailsModal event={selectedEvent} onClose={handleCloseModal} />
    </div>
  );
};

export default EventsPage;