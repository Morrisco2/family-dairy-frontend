import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../Button";
import AlertToaster from "../toasters/AlertToaster";
import baseUrl from "../../utilities/BaseURL";
import { apiFetch } from "../../utilities/apiRequest";

const TIMEZONE = "Africa/Lagos";

const getDateAndTime = (startsAt, timezone = TIMEZONE) => {
  if (!startsAt) {
    return { date: "", time: "" };
  }

  const date = new Date(startsAt);

  if (Number.isNaN(date.getTime())) {
    return { date: "", time: "" };
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value])
  );

  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const timeValues = Object.fromEntries(
    timeParts.map(({ type, value }) => [type, value])
  );

  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: `${timeValues.hour}:${timeValues.minute}`,
  };
};

const EventForm = ({ event, onClick }) => {
  const navigate = useNavigate();

  const existingRecordType = event?.recordType || event?.type || "event";

  const existingEventType =
    event?.eventType ||
    (existingRecordType === "incident" ? "incident" : "");

  const existingDateTime = getDateAndTime(
    event?.startsAt,
    event?.timezone || TIMEZONE
  );

  const [submitted, setSubmitted] = useState(false);

  const [showAlert, setShowAlert] = useState({
    show: false,
    message: "",
    status: "",
  });

  const [input, setInput] = useState({
    title: event?.title ?? "",
    eventType: existingEventType,
    venue: event?.venue ?? "",
    date: event?.date ?? existingDateTime.date,
    time: event?.time ?? existingDateTime.time,
    description: event?.description ?? "",
    celebrantName: event?.celebrantName ?? event?.celebrant ?? "",
    ageAtEvent:
      event?.ageAtEvent ?? event?.age ?? "",
    severity: event?.severity ?? "",
  });

  const isBirthday = input.eventType === "birthday";
  const isIncident = input.eventType === "incident";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setInput((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const showMessage = (message, status = "failed") => {
    setShowAlert({
      show: true,
      message,
      status,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !input.title.trim() ||
      !input.eventType ||
      !input.date ||
      !input.time ||
      !input.description.trim()
    ) {
      showMessage("Please fill all required fields.");
      return;
    }

    if (isBirthday && !input.celebrantName.trim()) {
      showMessage("Please enter the celebrant's name.");
      return;
    }

    if (isIncident && !input.severity) {
      showMessage("Please select the incident severity.");
      return;
    }

   
    const startsAt = new Date(
      `${input.date}T${input.time}:00+01:00`
    );

    if (Number.isNaN(startsAt.getTime())) {
      showMessage("Please enter a valid event date and time.");
      return;
    }

    const recordType = isIncident ? "incident" : "event";

    const eventData = {
      recordType,
      eventType: input.eventType,
      title: input.title.trim(),
      description: input.description.trim(),
      venue: input.venue.trim(),
      startsAt: startsAt.toISOString(),
      timezone: TIMEZONE,
      status: event?.status || "scheduled",
    };

    // Add only the fields relevant to the selected record type.
    if (isBirthday) {
      eventData.celebrantName = input.celebrantName.trim();

      if (input.ageAtEvent !== "") {
        eventData.ageAtEvent = Number(input.ageAtEvent);
      }
    }

    if (isIncident) {
      eventData.severity = input.severity;
    }

    setSubmitted(true);

    try {
      const request = await apiFetch(
        `${baseUrl}/family/create-event`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(eventData),
        }
      );

      const res = await request.json();

      if (request.ok && res.status === "success") {
        showMessage(
          res.message || "Event created successfully.",
          "success"
        );

        setSubmitted(false);
        navigate("/dashboard/events");
        return;
      }

      showMessage(res.message || "Unable to save the event.");
    } catch (error) {
      showMessage(
        error.message || "Something went wrong while saving the event."
      );
    } finally {
      setSubmitted(false);
    }
  };

  return (
    <div className="bg-[#E9F1FA] py-4 px-5 w-full rounded-xl md:w-96">
      <div className="text-xl flex justify-end font-semibold text-[#2E5E99]">
        <button type="button" onClick={onClick}>
          X
        </button>
      </div>

      <div className="flex flex-col gap-5">
        <h1 className="text-[#2E5E99] text-2xl flex justify-center font-semibold">
          {event ? "Edit Event" : "Add Event"}
        </h1>

        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          {/* Event title */}

          <div className="relative w-full">
            <input
              type="text"
              id="title"
              name="title"
              value={input.title}
              onChange={handleChange}
              placeholder=" "
              required
              className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent rounded-md"
            />

            <label
              htmlFor="title"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
              peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1 peer-focus:-translate-y-1/2
              peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
              peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2"
            >
              Event title
            </label>
          </div>

          {/* Event type */}

          <div className="relative flex-1">
            <select
              id="eventType"
              name="eventType"
              value={input.eventType}
              onChange={handleChange}
              required
              className="peer w-full h-12 px-3 bg-[#D0DDED] rounded-md outline-none appearance-none"
            >
              <option value="" disabled>
                Select event type
              </option>

              <optgroup label="General">
                <option value="meeting">Family Meeting</option>
                <option value="birthday">Birthday Celebration</option>
                <option value="incident">Family Incident</option>
              </optgroup>

              <optgroup label="Celebrations">
                <option value="wedding">Wedding Ceremony</option>
                <option value="traditionalMarriage">Traditional Marriage</option>
                <option value="engagement">Engagement Ceremony</option>
                <option value="anniversary">Wedding Anniversary</option>
                <option value="namingCeremony">Naming Ceremony</option>
                <option value="babyShower">Baby Shower</option>
                <option value="housewarming">Housewarming</option>
                <option value="matriculation">Matriculation Ceremony</option>
                <option value="graduation">Graduation Ceremony</option>
                <option value="retirement">Retirement Celebration</option>
              </optgroup>

              <optgroup label="Religious">
                <option value="thanksgiving">Thanksgiving Service</option>
                <option value="churchProgram">Church Program</option>
                <option value="prayerMeeting">Prayer Meeting</option>
              </optgroup>

              <optgroup label="Memorial">
                <option value="funeral">Funeral Service</option>
                <option value="memorial">Memorial Service</option>
              </optgroup>

              <optgroup label="Family Activities">
                <option value="familyReunion">Family Reunion</option>
                <option value="picnic">Family Picnic</option>
                <option value="vacation">Family Vacation</option>
                <option value="sportsDay">Family Sports Day</option>
              </optgroup>

              <optgroup label="Development">
                <option value="seminar">Family Seminar</option>
                <option value="fundraiser">Fundraising Event</option>
                <option value="communityService">Community Outreach</option>
              </optgroup>
            </select>

            <svg
              className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>

          {/* Birthday-specific fields */}

          <div
            className={`grid transition-all duration-300 ease-in-out ${
              isBirthday
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              {isBirthday && (
                <div className="flex flex-col gap-5 animate-modal">
                  <div className="relative w-full">
                    <input
                      type="text"
                      id="celebrantName"
                      name="celebrantName"
                      value={input.celebrantName}
                      onChange={handleChange}
                      placeholder=" "
                      required={isBirthday}
                      className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent rounded-md"
                    />

                    <label
                      htmlFor="celebrantName"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
                      peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1
                      peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500 peer-not-placeholder-shown:px-1"
                    >
                      Celebrant's name
                    </label>
                  </div>

                  <div className="relative w-full">
                    <input
                      type="number"
                      id="ageAtEvent"
                      name="ageAtEvent"
                      min="0"
                      value={input.ageAtEvent}
                      onChange={handleChange}
                      placeholder=" "
                      className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent rounded-md"
                    />

                    <label
                      htmlFor="ageAtEvent"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
                      peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1
                      peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500 peer-not-placeholder-shown:px-1"
                    >
                      Age at event (optional)
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Incident-specific fields */}

          <div
            className={`grid transition-all duration-300 ease-in-out ${
              isIncident
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              {isIncident && (
                <div className="flex flex-col gap-5 animate-modal">
                  <div className="relative w-full">
                    <select
                      id="severity"
                      name="severity"
                      value={input.severity}
                      onChange={handleChange}
                      required={isIncident}
                      className="w-full h-12 px-3 bg-[#D0DDED] rounded-md outline-none"
                    >
                      <option value="" disabled>
                        Select severity
                      </option>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Venue */}

          <div className="relative w-full">
            <input
              type="text"
              id="venue"
              name="venue"
              value={input.venue}
              onChange={handleChange}
              placeholder=" "
              className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent rounded-md"
            />

            <label
              htmlFor="venue"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
              peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1
              peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-blue-500 peer-not-placeholder-shown:px-1"
            >
              Event Venue
            </label>
          </div>

          {/* Date and time */}

          <div className="flex w-full justify-between gap-4 items-end">
            <div className="relative flex-1">
              <label className="font-semibold" htmlFor="eventDate">
                Event date
              </label>
              <input
                type="date"
                name="date"
                value={input.date}
                onChange={handleChange}
                required
                className="bg-[#D0DDED] h-12 px-3 w-full"
                id="eventDate"
              />
            </div>

            <div className="relative flex-1">
              <label className="font-semibold" htmlFor="eventTime">
                Event time
              </label>
              <input
                type="time"
                name="time"
                value={input.time}
                onChange={handleChange}
                required
                className="bg-[#D0DDED] h-12 px-3 w-full"
                id="eventTime"
              />
            </div>
          </div>

          {/* Description */}

          <div className="relative w-full">
            <textarea
              id="description"
              name="description"
              value={input.description}
              onChange={handleChange}
              placeholder=" "
              required
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              className="peer w-full min-h-20 px-3 py-5 bg-[#D0DDED] font-light outline-none border border-transparent rounded-md"
            />

            <label
              htmlFor="description"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
              peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1
              peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:text-blue-500 peer-not-placeholder-shown:px-1"
            >
              Event Description here...
            </label>
          </div>

          <div>
            <Button
              primary
              text={event ? "Update Event" : "Save Event"}
              type="submit"
              loading={submitted}
            />
          </div>
        </form>
      </div>

      {showAlert.show && (
        <AlertToaster
          show={showAlert.show}
          message={showAlert.message}
          status={showAlert.status}
          duration={5000}
          onClose={() =>
            setShowAlert((prev) => ({
              ...prev,
              show: false,
            }))
          }
        />
      )}
    </div>
  );
};

export default EventForm;













// import React, { useState } from "react";
// import Button from "../Button";
// import AlertToaster from "../toasters/AlertToaster";
// import baseUrl from "../../utilities/BaseURL";
// import { apiFetch } from "../../utilities/apiRequest";

// const EventForm = ({ event, onClick }) => {
//   const [submitted, setSubmitted] = useState(false)
//   const [showAlert, setShowAlert] = useState({
//     show: false,
//     message: "hello world",
//     status: ""
//   })

//   const [input, setInput] = useState({
//     title: event?.title ?? event?.celebrant ?? "",
//     type: event?.type ?? "",
//     venue: event?.venue ?? "",
//     date: event?.date ?? null,
//     time: event?.time ?? null,
//     description: event?.description ?? "",
//   });

//   const handleChange = (event) => {
//     const name = event.target.name;
//     const value = event.target.value;

//     setInput((prev) => ({ ...prev, [name]: value }))
//   }


//   const handleSubmit = (event) => {
//     event.preventDefault()

//     if (!input.title ||
//       !input.type || !input.date ||
//       !input.time || !input.description) {

//       setShowAlert((prev) => ({
//         ...prev,
//         show: true,
//         message: "please fill all required field!"
//       }))

//       return
//     }

//     setSubmitted(true)
//     const createEvent = async () => {
//       try {
//         const request = await apiFetch(`${baseUrl}/family/create-event`, {
//           method: "POST",
//           headers: {
//             "content-Type": "application/json"
//           },
//           body: JSON.stringify(input)
//         })

//         const res = await request.json()

//         if (res.status === "success") {
//           setShowAlert((prev) => ({
//             ...prev,
//             show: true,
//             message: request.message,
//             status: "success"
//           }))
//           setSubmitted(false)
//           navigate("/dashboard/events")
//           return
//         }

//         setSubmitted(false)
//         return (
//           setShowAlert((prev) => ({
//             ...prev,
//             show: true,
//             message: res.message,
//             status: "failed"
//           }))

//         )

//       } catch (error) {

//         setSubmitted(false)
//         return (setShowAlert((prev) => ({
//           ...prev,
//           show: true,
//           message: error.message,
//           status: "failed"
//         })))
//       }
//     }

//     createEvent()


//   }


//   return (
//     <div className="bg-[#E9F1FA] py-4 px-5 w-full rounded-xl md:w-96">
//       <div className="text-xl flex justify-end font-semibold text-[#2E5E99]">
//         <button onClick={onClick}>X</button>
//       </div>

//       <div className="flex flex-col gap-5">
//         <h1 className="text-[#2E5E99] text-2xl flex justify-center font-semibold">
//           Add Event
//         </h1>
//         <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
//           <div className="relative w-full">
//             <input
//               type="text"
//               id="title"
//               name="title"
//               value={input.title}
//               onChange={handleChange}
//               placeholder=" "
//               className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
//             />

//             <label
//               htmlFor="title"
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
//                   peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
//                   peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
//                   peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
//               Event title
//             </label>
//           </div>
//           <div className="relative flex-1">
//             <select
//               id="eventType"
//               name="type"
//               value={input.value}
//               onChange={handleChange}
//               defaultValue=""
//               required
//               className="peer w-full h-12 px-3 bg-[#D0DDED] rounded-md outline-none appearance-none">
//               <option value="" disabled></option>

//               {/* General */}
//               <option value="meeting">Family Meeting</option>
//               <option value="birthday">Birthday Celebration</option>
//               <option value="incident">Family Incident</option>

//               {/* Celebrations */}
//               <option value="wedding">Wedding Ceremony</option>
//               <option value="traditionalMarriage">Traditional Marriage</option>
//               <option value="engagement">Engagement Ceremony</option>
//               <option value="anniversary">Wedding Anniversary</option>
//               <option value="namingCeremony">Naming Ceremony</option>
//               <option value="babyShower">Baby Shower</option>
//               <option value="housewarming">Housewarming</option>
//               <option value="matriculation">matriculation Ceremony</option>
//               <option value="graduation">Graduation Ceremony</option>
//               <option value="retirement">Retirement Celebration</option>

//               {/* Religious */}
//               <option value="thanksgiving">Thanksgiving Service</option>
//               <option value="churchProgram">Church Program</option>
//               <option value="prayerMeeting">Prayer Meeting</option>

//               {/* Memorial */}
//               <option value="funeral">Funeral Service</option>
//               <option value="memorial">Memorial Service</option>

//               {/* Family Activities */}
//               <option value="familyReunion">Family Reunion</option>
//               <option value="picnic">Family Picnic</option>
//               <option value="vacation">Family Vacation</option>
//               <option value="sportsDay">Family Sports Day</option>

//               {/* Development */}
//               <option value="seminar">Family Seminar</option>
//               <option value="fundraiser">Fundraising Event</option>
//               <option value="communityService">Community Outreach</option>
//             </select>

//             <label
//               htmlFor="eventType"
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none transition-all duration-200
//                     peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1
//                     peer-valid:top-0 peer-valid:text-xs peer-valid:font-semibold peer-valid:text-blue-500 peer-valid:px-1">
//               Select Event Type
//             </label>

//             {/* Dropdown arrow */}
//             <svg
//               className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-600 pointer-events-none"
//               fill="none"
//               stroke="currentColor"
//               viewBox="0 0 24 24">
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M19 9l-7 7-7-7"
//               />
//             </svg>
//           </div>
//           <div className="relative w-full">
//             <input
//               type="text"
//               id="venue"
//               name="venue"
//               value={input.venue}
//               onChange={handleChange}
//               placeholder=" "
//               className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
//             />

//             <label
//               htmlFor="venue"
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
//                   peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
//                   peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
//                   peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
//               Event Venue
//             </label>
//           </div>
//           <div className="flex w-full justify-between gap-4  items-end ">
//             <div className="relative flex-1">
//               <label className="font-semibold" htmlFor="dob">
//                 Event date
//               </label>
//               <input
//                 type="date"
//                 name="date"
//                 value={input.date}
//                 onChange={handleChange}
//                 className="bg-[#D0DDED] h-12 px-3 "
//                 id="dob"
//               />
//             </div>
//             <div className="relative flex-1 ">
//               <label className="font-semibold" htmlFor="dob">
//                 Event time
//               </label>
//               <input
//                 type="time"
//                 name="time"
//                 value={input.time}
//                 onChange={handleChange}
//                 className="bg-[#D0DDED] h-12 px-3 w-full "
//                 id="dob"
//               />
//             </div>
//           </div>

//           <div className="relative w-full">
//             <textarea
//               type="text"
//               id="description"
//               name="description"
//               value={input.description}
//               onChange={handleChange}
//               placeholder=" "
//               onInput={(e) => {
//                 e.target.style.height = "auto";
//                 e.target.style.height = `${e.target.scrollHeight}px`;
//               }}
//               className="peer w-full min-h-20 px-3 py-5 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
//             />

//             <label
//               htmlFor="description"
//               className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
//                   peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
//                   peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
//                   peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
//               Event Description here...
//             </label>
//           </div>

//           <div>
//             <Button primary text="Save Event" type="submit" loading={submitted} />
//           </div>
//         </form>
//       </div>
//       {showAlert.show && (
//         <div>
//           <AlertToaster
//             show={showAlert.show}
//             message={showAlert.message}
//             status={showAlert.status}
//             duration={5000}
//             onClose={() => setShowAlert((prev) => ({ ...prev, show: false }))}
//           />
//         </div>
//       )}
//     </div>
//   );
// };

// export default EventForm;