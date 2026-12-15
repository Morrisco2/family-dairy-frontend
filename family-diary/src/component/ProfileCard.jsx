
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";

import {
  FaEdit,
  FaRegImage,
  FaTimes,
  FaSearchPlus,
  FaSearchMinus,
  FaUndo,
  FaDownload,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";

import baseUrl from "../utilities/BaseURL";
import { apiFetch } from "../utilities/apiRequest";
import { useFamily } from "../context/FamilyContext";

const ProfileCard = ({
  homePage = false,
  memberProfile = false,
  profile = false,
  today = false,
  user = [],
  onClick,
}) => {
  // Family context
  const { activeFamily } = useFamily();

  const activeFamilyId = activeFamily?._id;

  // Existing states
  const [imageFailed, setImageFailed] = useState(false);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [zoom, setZoom] = useState(1);

  // Birthday states
  const [birthdayMembers, setBirthdayMembers] = useState([]);
  const [birthdayIndex, setBirthdayIndex] = useState(0);
  const [birthdayLoading, setBirthdayLoading] = useState(false);
  const [slideDirection, setSlideDirection] = useState(1);

  // Fetch birthdays whenever the active family changes.
  useEffect(() => {
    if (!homePage || !activeFamilyId) {
      setBirthdayMembers([]);
      setBirthdayIndex(0);
      return;
    }

    let isMounted = true;

    const fetchBirthdays = async () => {
      try {
        setBirthdayLoading(true);
        setBirthdayMembers([]);
        setBirthdayIndex(0);

        const response = await apiFetch(
          `${baseUrl}/family/closest-birthday?familyId=${encodeURIComponent(
            activeFamilyId
          )}`,
          {
            method: "GET",
          }
        );

        if (!response.ok) {
          const errorData = await response.json();

          throw new Error(
            errorData.message || "Unable to fetch family birthdays."
          );
        }

        const result = await response.json();

        console.log("birthdays are: ", result.data);
        

        if (!isMounted) return;

        const birthdays = result?.data || [];

        console.log("frontend birthdays are: ", birthdays);
        

        setBirthdayMembers(birthdays);
        setBirthdayIndex(0);
      } catch (error) {
        if (!isMounted) return;

        console.error("Fetch family birthdays error:", error);
        setBirthdayMembers([]);
      } finally {
        if (isMounted) {
          setBirthdayLoading(false);
        }
      }
    };

    fetchBirthdays();

    return () => {
      isMounted = false;
    };
  }, [homePage, activeFamilyId]);

  // Select the currently displayed birthday member.
  const birthdayUser =
    birthdayMembers.length > 0
      ? birthdayMembers[birthdayIndex]
      : null;

  // Use the selected birthday member on the homepage.
  // Other ProfileCard modes continue using the original user prop.
  const displayUser = homePage ? birthdayUser || {} : user || {};

  const imageUrl = displayUser?.image ?? "";

  // Reset image failure when the displayed image changes.
  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  // Close image viewer when pressing Escape.
  useEffect(() => {
    if (!showImageViewer) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeImageViewer();
      }
    };

    window.addEventListener("keydown", handleEscape);

    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [showImageViewer]);

  // Image background styling.
  const backgroundImgStyle = {
    backgroundImage:
      imageUrl && !imageFailed
        ? `url(${imageUrl})`
        : "none",
    backgroundSize: "cover",
    backgroundPosition: "top",
    backgroundRepeat: "no-repeat",
  };

  // Image fallback.
  const firstLetter =
    displayUser?.name?.trim()?.charAt(0)?.toUpperCase() || "";

  const imageFallback = firstLetter || <FaRegImage />;

  // Open image viewer.
  const openImageViewer = () => {
    if (!imageUrl || imageFailed) return;

    setZoom(1);
    setShowImageViewer(true);
  };

  // Close image viewer.
  const closeImageViewer = () => {
    setShowImageViewer(false);
    setZoom(1);
  };

  // Zoom controls.
  const handleZoomIn = () => {
    setZoom((currentZoom) =>
      Math.min(currentZoom + 0.25, 3)
    );
  };

  const handleZoomOut = () => {
    setZoom((currentZoom) =>
      Math.max(currentZoom - 0.25, 0.5)
    );
  };

  const handleResetZoom = () => {
    setZoom(1);
  };

  // Image cursor.
  const imageClickable =
    imageUrl && !imageFailed
      ? "cursor-zoom-in"
      : "";

  // Navigate to the next birthday member.
const handleNextBirthday = () => {
  setSlideDirection(1);

  setBirthdayIndex((prev) =>
    prev === birthdayMembers.length - 1 ? 0 : prev + 1
  );
};

  // Navigate to the previous birthday member.
const handlePreviousBirthday = () => {
  setSlideDirection(-1);

  setBirthdayIndex((prev) =>
    prev === 0 ? birthdayMembers.length - 1 : prev - 1
  );
};

  return (
    <section className="min-h-36">

      {/* Image preload and error detection */}
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          className="hidden"
          onError={() => setImageFailed(true)}
        />
      )}

      <div
        className={`${
          memberProfile ? "bg-transparent" : "bg-[#2E5E99]"
        } min-h-20 rounded-2xl py-5`}
      >

        {/* HOMEPAGE BIRTHDAY CARD */}

{homePage && (
  <>
    {birthdayUser && (
      <div className="relative overflow-hidden">

        <AnimatePresence
          mode="wait"
          initial={false}
          custom={slideDirection}
        >
          <motion.div
            key={birthdayUser._id}
            custom={slideDirection}
            variants={{
              enter: (direction) => ({
                x: direction > 0 ? 60 : -60,
                opacity: 0,
              }),
              center: {
                x: 0,
                opacity: 1,
              },
              exit: (direction) => ({
                x: direction > 0 ? -60 : 60,
                opacity: 0,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: {
                type: "spring",
                stiffness: 280,
                damping: 30,
              },
              opacity: {
                duration: 0.2,
              },
            }}
            className="flex flex-col gap-2 px-4 relative"
          >

            {/* Member details */}
            <div className="flex gap-2 items-center">

              <div
                role={
                  imageUrl && !imageFailed
                    ? "button"
                    : undefined
                }
                tabIndex={
                  imageUrl && !imageFailed
                    ? 0
                    : undefined
                }
                onClick={openImageViewer}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();
                    openImageViewer();
                  }
                }}
                className={`h-12 w-12 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] ${imageClickable}`}
                style={backgroundImgStyle}
                title="View profile picture"
              >
                {(!imageUrl || imageFailed) && imageFallback}
              </div>

              <div>
                <h1 className="font-semibold text-white text-lg">
                  {displayUser?.name ?? ""}
                </h1>
              </div>

            </div>

            {/* Birthday information */}
            <div className="flex justify-between items-end">

              <div className="flex flex-col gap-2 text-gray-300">

                <p>
                  {displayUser?.isToday
                    ? "Today is their birthday!"
                    : displayUser?.daysRemaining === 1
                      ? "Their birthday is tomorrow"
                      : `Their birthday is in ${displayUser?.daysRemaining} days`}
                </p>

                <small className="font-light">
                  {displayUser?.dob ?? ""}
                </small>

              </div>

              {/* Send wish only on the actual birthday */}
              {displayUser?.isToday && (
                <button
                  type="button"
                  onClick={() => onClick?.(birthdayUser)}
                  className="text-sm bg-[#E9F1FA] px-2 py-0.5 rounded-lg font-semibold text-[#2E5E99]"
                >
                  send wish
                </button>
              )}

            </div>

            {/* Birthday navigation */}
            {birthdayMembers.length > 1 && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 flex  gap-4 px-4">

                <button
                  type="button"
                  onClick={handlePreviousBirthday}
                  className="h-7 w-7 rounded-full bg-[#E9F1FA] text-[#2E5E99] flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                  title="Previous birthday"
                  aria-label="Previous birthday"
                >
                  <FaChevronLeft />
                </button>

                <button
                  type="button"
                  onClick={handleNextBirthday}
                  className="h-7 w-7 rounded-full bg-[#E9F1FA] text-[#2E5E99] flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                  title="Next birthday"
                  aria-label="Next birthday"
                >
                  <FaChevronRight />
                </button>

              </div>
            )}

          </motion.div>
        </AnimatePresence>

      </div>
    )}

    {/* Loading state */}
    {birthdayLoading && !birthdayUser && (
      <div className="px-4 text-gray-300 text-sm">
        Loading family birthdays...
      </div>
    )}
  </>
)}

        {/* ORIGINAL PROFILE CARD */}
        {profile && (
          <div className="py-5 flex items-center gap-4 px-4">

            <div
              role={imageUrl && !imageFailed ? "button" : undefined}
              tabIndex={imageUrl && !imageFailed ? 0 : undefined}
              onClick={openImageViewer}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  openImageViewer();
                }
              }}
              className={`h-20 w-20 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] relative ${imageClickable}`}
              style={backgroundImgStyle}
              title="View profile picture"
            >

              {(!imageUrl || imageFailed) && imageFallback}

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onClick?.();
                }}
                className="bg-[#E9F1FA] p-1 rounded-full h-8 w-8 absolute bottom-0 right-0 shadow-sm shadow-gray-600 flex text-xl justify-center items-center"
                title="Edit profile picture"
              >
                <FaEdit />
              </button>

            </div>

            <div>
              <h1 className="font-semibold text-lg text-[#E9F1FA]">
                {displayUser?.name ?? ""}
              </h1>

              <p className="text-gray-300 font-light">
                {displayUser?.email ?? ""}
              </p>
            </div>

          </div>
        )}

        {/* ORIGINAL MEMBER PROFILE CARD */}
        {memberProfile && (
          <div className="flex items-center gap-4 -mt-8">

            <div
              role={imageUrl && !imageFailed ? "button" : undefined}
              tabIndex={imageUrl && !imageFailed ? 0 : undefined}
              onClick={openImageViewer}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" ||
                  event.key === " "
                ) {
                  event.preventDefault();
                  openImageViewer();
                }
              }}
              className={`h-20 w-20 bg-[#2E5E99] rounded-full border-2 border-[#2E5E99] flex justify-center items-center text-3xl text-[#E9F1FA] ${imageClickable}`}
              style={backgroundImgStyle}
              title="View profile picture"
            >

              {(!imageUrl || imageFailed) && imageFallback}

            </div>

            <div>
              <h1 className="font-bold text-lg text-[#2E5E99]">
                {displayUser?.name ?? ""}
              </h1>

              <p className="text-gray-600 font-normal">
                {displayUser?.gender ?? ""}
              </p>
            </div>

          </div>
        )}

      </div>

      {/* FULL-SCREEN IMAGE VIEWER */}
      {showImageViewer &&
        createPortal(
          (
            <div
              className="fixed inset-0 z-[999999] animate-modal bg-black/95 flex flex-col items-center justify-center"
              onClick={closeImageViewer}
            >

              {/* Top controls */}
              <div
                className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 bg-black/50"
                onClick={(event) => event.stopPropagation()}
              >

                <p className="text-white text-sm">
                  {displayUser?.name ?? "Profile picture"}
                </p>

                <button
                  type="button"
                  onClick={closeImageViewer}
                  className="text-white text-2xl p-2 hover:text-gray-300"
                  title="Close image viewer"
                >
                  <FaTimes />
                </button>

              </div>

              {/* Image */}
              <div
                className="w-full h-full flex items-center justify-center overflow-auto px-4 py-20"
                onClick={(event) => event.stopPropagation()}
              >

                <img
                  src={imageUrl}
                  alt={`${displayUser?.name ?? "User"} profile picture`}
                  className="max-w-full max-h-full object-contain transition-transform duration-200"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "center",
                  }}
                />

              </div>

              {/* Bottom controls */}
              <div
                className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-4 py-4 bg-black/60"
                onClick={(event) => event.stopPropagation()}
              >

                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoom <= 0.5}
                  className="text-white text-xl p-2 disabled:opacity-30"
                  title="Zoom out"
                >
                  <FaSearchMinus />
                </button>

                <span className="text-white text-sm min-w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>

                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoom >= 3}
                  className="text-white text-xl p-2 disabled:opacity-30"
                  title="Zoom in"
                >
                  <FaSearchPlus />
                </button>

                <button
                  type="button"
                  onClick={handleResetZoom}
                  className="text-white text-xl p-2"
                  title="Reset zoom"
                >
                  <FaUndo />
                </button>

                <a
                  href={imageUrl}
                  download="profile-picture"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white text-xl p-2"
                  title="Download profile picture"
                >
                  <FaDownload />
                </a>

              </div>

            </div>
          ),
          document.body
        )}

    </section>
  );
};

export default ProfileCard;


































// import { useEffect, useState } from "react";
// import { createPortal } from "react-dom";
// import {
//   FaEdit,
//   FaRegImage,
//   FaTimes,
//   FaSearchPlus,
//   FaSearchMinus,
//   FaUndo,
//   FaDownload,
// } from "react-icons/fa";

// const ProfileCard = ({
//   homePage = false,
//   memberProfile = false,
//   profile = false,
//   today = false,
//   user = [],
//   onClick,
// }) => {
//   const [imageFailed, setImageFailed] = useState(false);
//   const [showImageViewer, setShowImageViewer] = useState(false);
//   const [zoom, setZoom] = useState(1);

//   const imageUrl = user?.image ?? "";

//   useEffect(() => {
//     setImageFailed(false);
//   }, [imageUrl]);

//   useEffect(() => {
//     if (!showImageViewer) return;

//     const handleEscape = (event) => {
//       if (event.key === "Escape") {
//         closeImageViewer();
//       }
//     };

//     window.addEventListener("keydown", handleEscape);

//     document.body.style.overflow = "hidden";

//     return () => {
//       window.removeEventListener("keydown", handleEscape);
//       document.body.style.overflow = "";
//     };
//   }, [showImageViewer]);

//   const backgroundImgStyle = {
//     backgroundImage:
//       imageUrl && !imageFailed ? `url(${imageUrl})` : "none",
//     backgroundSize: "cover",
//     backgroundPosition: "top",
//     backgroundRepeat: "no-repeat",
//   };

//   const firstLetter =
//     user?.name?.trim()?.charAt(0)?.toUpperCase() || "";

//   const imageFallback = firstLetter || <FaRegImage />;

//   const openImageViewer = () => {
//     if (!imageUrl || imageFailed) return;

//     setZoom(1);
//     setShowImageViewer(true);
//   };

//   const closeImageViewer = () => {
//     setShowImageViewer(false);
//     setZoom(1);
//   };

//   const handleZoomIn = () => {
//     setZoom((currentZoom) =>
//       Math.min(currentZoom + 0.25, 3)
//     );
//   };

//   const handleZoomOut = () => {
//     setZoom((currentZoom) =>
//       Math.max(currentZoom - 0.25, 0.5)
//     );
//   };

//   const handleResetZoom = () => {
//     setZoom(1);
//   };

//   const imageClickable =
//     imageUrl && !imageFailed
//       ? "cursor-zoom-in"
//       : "";

//   return (
//     <section className="min-h-36">
//       {imageUrl && (
//         <img
//           src={imageUrl}
//           alt=""
//           className="hidden"
//           onError={() => setImageFailed(true)}
//         />
//       )}

//       <div
//         className={`${
//           memberProfile ? "bg-transparent" : "bg-[#2E5E99]"
//         } min-h-20 rounded-2xl py-5`}
//       >
//         {homePage && (
//           <div className="flex flex-col gap-2 px-4">
//             <div className="flex gap-2 items-center">
//               <div
//                 role={imageUrl && !imageFailed ? "button" : undefined}
//                 tabIndex={imageUrl && !imageFailed ? 0 : undefined}
//                 onClick={openImageViewer}
//                 onKeyDown={(event) => {
//                   if (
//                     event.key === "Enter" ||
//                     event.key === " "
//                   ) {
//                     event.preventDefault();
//                     openImageViewer();
//                   }
//                 }}
//                 className={`h-12 w-12 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] ${imageClickable}`}
//                 style={backgroundImgStyle}
//                 title="View profile picture"
//               >
//                 {(!imageUrl || imageFailed) && imageFallback}
//               </div>

//               <div>
//                 <h1 className="font-semibold text-white text-lg">
//                   {user?.name ?? ""}
//                 </h1>
//               </div>
//             </div>

//             <div className="flex justify-between items-end">
//               <div className="flex flex-col gap-2 text-gray-300">
//                 <p>
//                   He's turning {user?.age ?? ""} next month
//                 </p>
//                 <small className="font-light">
//                   {user?.dob ?? ""}
//                 </small>
//               </div>

//               {today && (
//                 <button
//                   type="button"
//                   onClick={onClick}
//                   className="text-sm bg-[#E9F1FA] px-2 py-0.5 rounded-lg font-semibold text-[#2E5E99]"
//                 >
//                   send wish
//                 </button>
//               )}
//             </div>
//           </div>
//         )}

//         {profile && (
//           <div className="py-5 flex items-center gap-4 px-4">
//             <div
//               role={imageUrl && !imageFailed ? "button" : undefined}
//               tabIndex={imageUrl && !imageFailed ? 0 : undefined}
//               onClick={openImageViewer}
//               onKeyDown={(event) => {
//                 if (
//                   event.key === "Enter" ||
//                   event.key === " "
//                 ) {
//                   event.preventDefault();
//                   openImageViewer();
//                 }
//               }}
//               className={`h-20 w-20 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] relative ${imageClickable}`}
//               style={backgroundImgStyle}
//               title="View profile picture"
//             >
//               {(!imageUrl || imageFailed) && imageFallback}

//               <button
//                 type="button"
//                 onClick={(event) => {
//                   event.stopPropagation();
//                   onClick?.();
//                 }}
//                 className="bg-[#E9F1FA] p-1 rounded-full h-8 w-8 absolute bottom-0 right-0 shadow-sm shadow-gray-600 flex text-xl justify-center items-center"
//                 title="Edit profile picture"
//               >
//                 <FaEdit />
//               </button>
//             </div>

//             <div>
//               <h1 className="font-semibold text-lg text-[#E9F1FA]">
//                 {user?.name ?? ""}
//               </h1>

//               <p className="text-gray-300 font-light">
//                 {user?.email ?? ""}
//               </p>
//             </div>
//           </div>
//         )}

//         {memberProfile && (
//           <div className="flex items-center gap-4 -mt-8">
//             <div
//               role={imageUrl && !imageFailed ? "button" : undefined}
//               tabIndex={imageUrl && !imageFailed ? 0 : undefined}
//               onClick={openImageViewer}
//               onKeyDown={(event) => {
//                 if (
//                   event.key === "Enter" ||
//                   event.key === " "
//                 ) {
//                   event.preventDefault();
//                   openImageViewer();
//                 }
//               }}
//               className={`h-20 w-20 bg-[#2E5E99] rounded-full border-2 border-[#2E5E99] flex justify-center items-center text-3xl text-[#E9F1FA] ${imageClickable}`}
//               style={backgroundImgStyle}
//               title="View profile picture"
//             >
//               {(!imageUrl || imageFailed) && imageFallback}
//             </div>

//             <div>
//               <h1 className="font-bold text-lg text-[#2E5E99]">
//                 {user?.name ?? ""}
//               </h1>

//               <p className="text-gray-600 font-normal">
//                 {user?.gender ?? ""}
//               </p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Full-screen image viewer */}
//       {showImageViewer && createPortal((
//         <div
//           className="fixed inset-0 z-[999999] animate-modal bg-black/95 flex flex-col items-center justify-center"
//           onClick={closeImageViewer}
//         >
//           {/* Top controls */}
//           <div
//             className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 bg-black/50"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <p className="text-white text-sm">
//               {user?.name ?? "Profile picture"}
//             </p>

//             <button
//               type="button"
//               onClick={closeImageViewer}
//               className="text-white text-2xl p-2 hover:text-gray-300"
//               title="Close image viewer"
//             >
//               <FaTimes />
//             </button>
//           </div>

//           {/* Image */}
//           <div
//             className="w-full h-full flex items-center justify-center overflow-auto px-4 py-20"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <img
//               src={imageUrl}
//               alt={`${user?.name ?? "User"} profile picture`}
//               className="max-w-full max-h-full object-contain transition-transform duration-200"
//               style={{
//                 transform: `scale(${zoom})`,
//                 transformOrigin: "center",
//               }}
//             />
//           </div>

//           {/* Bottom controls */}
//           <div
//             className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-4 py-4 bg-black/60"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <button
//               type="button"
//               onClick={handleZoomOut}
//               disabled={zoom <= 0.5}
//               className="text-white text-xl p-2 disabled:opacity-30"
//               title="Zoom out"
//             >
//               <FaSearchMinus />
//             </button>

//             <span className="text-white text-sm min-w-12 text-center">
//               {Math.round(zoom * 100)}%
//             </span>

//             <button
//               type="button"
//               onClick={handleZoomIn}
//               disabled={zoom >= 3}
//               className="text-white text-xl p-2 disabled:opacity-30"
//               title="Zoom in"
//             >
//               <FaSearchPlus />
//             </button>

//             <button
//               type="button"
//               onClick={handleResetZoom}
//               className="text-white text-xl p-2"
//               title="Reset zoom"
//             >
//               <FaUndo />
//             </button>

//             <a
//               href={imageUrl}
//               download="profile-picture"
//               target="_blank"
//               rel="noopener noreferrer"
//               className="text-white text-xl p-2"
//               title="Download profile picture"
//             >
//               <FaDownload />
//             </a>
//           </div>
//         </div>
//       ),
//         document.body
//       )}
//     </section>
//   );
// };

// export default ProfileCard;













// import { useState } from "react";
// import { FaEdit, FaRegImage } from "react-icons/fa";

// const ProfileCard = ({
//   homePage = false,
//   memberProfile = false,
//   profile = false,
//   today = false,
//   user = [],
//   onClick,
// }) => {
//   const [imageFailed, setImageFailed] = useState(false);
//   const [showImageViewer, setShowImageViewer] = useState(false);
//   const [zoom, setZoom] = useState(1);

//   const imageUrl = user?.image ?? "";

//   useEffect(() => {
//     setImageFailed(false);
//   }, [imageUrl]);

//   useEffect(() => {
//     if (!showImageViewer) return;

//     const handleEscape = (event) => {
//       if (event.key === "Escape") {
//         closeImageViewer();
//       }
//     };

//     window.addEventListener("keydown", handleEscape);

//     document.body.style.overflow = "hidden";

//     return () => {
//       window.removeEventListener("keydown", handleEscape);
//       document.body.style.overflow = "";
//     };
//   }, [showImageViewer]);

//   const backgroundImgStyle = {
//     backgroundImage:
//       imageUrl && !imageFailed ? `url(${imageUrl})` : "none",
//     backgroundSize: "cover",
//     backgroundPosition: "top",
//     backgroundRepeat: "no-repeat",
//   };

//   const firstLetter =
//     user?.name?.trim()?.charAt(0)?.toUpperCase() || "";

//   const imageFallback = firstLetter || <FaRegImage />;

//   const openImageViewer = () => {
//     if (!imageUrl || imageFailed) return;

//     setZoom(1);
//     setShowImageViewer(true);
//   };

//   const closeImageViewer = () => {
//     setShowImageViewer(false);
//     setZoom(1);
//   };

//   const handleZoomIn = () => {
//     setZoom((currentZoom) =>
//       Math.min(currentZoom + 0.25, 3)
//     );
//   };

//   const handleZoomOut = () => {
//     setZoom((currentZoom) =>
//       Math.max(currentZoom - 0.25, 0.5)
//     );
//   };

//   const handleResetZoom = () => {
//     setZoom(1);
//   };

//   const imageClickable =
//     imageUrl && !imageFailed
//       ? "cursor-zoom-in"
//       : "";

//   return (
//     <section className="min-h-36">
//       {imageUrl && (
//         <img
//           src={imageUrl}
//           alt=""
//           className="hidden"
//           onError={() => setImageFailed(true)}
//         />
//       )}

//       <div
//         className={`${
//           memberProfile ? "bg-transparent" : "bg-[#2E5E99]"
//         } min-h-20 rounded-2xl py-5`}
//       >
//         {homePage && (
//           <div className="flex flex-col gap-2 px-4">
//             <div className="flex gap-2 items-center">
//               <div
//                 role={imageUrl && !imageFailed ? "button" : undefined}
//                 tabIndex={imageUrl && !imageFailed ? 0 : undefined}
//                 onClick={openImageViewer}
//                 onKeyDown={(event) => {
//                   if (
//                     event.key === "Enter" ||
//                     event.key === " "
//                   ) {
//                     event.preventDefault();
//                     openImageViewer();
//                   }
//                 }}
//                 className={`h-12 w-12 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] ${imageClickable}`}
//                 style={backgroundImgStyle}
//                 title="View profile picture"
//               >
//                 {(!imageUrl || imageFailed) && imageFallback}
//               </div>

//               <div>
//                 <h1 className="font-semibold text-white text-lg">
//                   {user?.name ?? ""}
//                 </h1>
//               </div>
//             </div>

//             <div className="flex justify-between items-end">
//               <div className="flex flex-col gap-2 text-gray-300">
//                 <p>
//                   He's turning {user?.age ?? ""} next month
//                 </p>
//                 <small className="font-light">
//                   {user?.dob ?? ""}
//                 </small>
//               </div>

//               {today && (
//                 <button
//                   type="button"
//                   onClick={onClick}
//                   className="text-sm bg-[#E9F1FA] px-2 py-0.5 rounded-lg font-semibold text-[#2E5E99]"
//                 >
//                   send wish
//                 </button>
//               )}
//             </div>
//           </div>
//         )}

//         {profile && (
//           <div className="py-5 flex items-center gap-4 px-4">
//             <div
//               role={imageUrl && !imageFailed ? "button" : undefined}
//               tabIndex={imageUrl && !imageFailed ? 0 : undefined}
//               onClick={openImageViewer}
//               onKeyDown={(event) => {
//                 if (
//                   event.key === "Enter" ||
//                   event.key === " "
//                 ) {
//                   event.preventDefault();
//                   openImageViewer();
//                 }
//               }}
//               className={`h-20 w-20 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] relative ${imageClickable}`}
//               style={backgroundImgStyle}
//               title="View profile picture"
//             >
//               {(!imageUrl || imageFailed) && imageFallback}

//               <button
//                 type="button"
//                 onClick={(event) => {
//                   event.stopPropagation();
//                   onClick?.();
//                 }}
//                 className="bg-[#E9F1FA] p-1 rounded-full h-8 w-8 absolute bottom-0 right-0 shadow-sm shadow-gray-600 flex text-xl justify-center items-center"
//                 title="Edit profile picture"
//               >
//                 <FaEdit />
//               </button>
//             </div>

//             <div>
//               <h1 className="font-semibold text-lg text-[#E9F1FA]">
//                 {user?.name ?? ""}
//               </h1>

//               <p className="text-gray-300 font-light">
//                 {user?.email ?? ""}
//               </p>
//             </div>
//           </div>
//         )}

//         {memberProfile && (
//           <div className="flex items-center gap-4 -mt-8">
//             <div
//               role={imageUrl && !imageFailed ? "button" : undefined}
//               tabIndex={imageUrl && !imageFailed ? 0 : undefined}
//               onClick={openImageViewer}
//               onKeyDown={(event) => {
//                 if (
//                   event.key === "Enter" ||
//                   event.key === " "
//                 ) {
//                   event.preventDefault();
//                   openImageViewer();
//                 }
//               }}
//               className={`h-20 w-20 bg-[#2E5E99] rounded-full border-2 border-[#2E5E99] flex justify-center items-center text-3xl text-[#E9F1FA] ${imageClickable}`}
//               style={backgroundImgStyle}
//               title="View profile picture"
//             >
//               {(!imageUrl || imageFailed) && imageFallback}
//             </div>

//             <div>
//               <h1 className="font-bold text-lg text-[#2E5E99]">
//                 {user?.name ?? ""}
//               </h1>

//               <p className="text-gray-600 font-normal">
//                 {user?.gender ?? ""}
//               </p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Full-screen image viewer */}
//       {showImageViewer && createPortal((
//         <div
//           className="fixed inset-0 z-[999999] animate-modal bg-black/95 flex flex-col items-center justify-center"
//           onClick={closeImageViewer}
//         >
//           {/* Top controls */}
//           <div
//             className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-3 bg-black/50"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <p className="text-white text-sm">
//               {user?.name ?? "Profile picture"}
//             </p>

//             <button
//               type="button"
//               onClick={closeImageViewer}
//               className="text-white text-2xl p-2 hover:text-gray-300"
//               title="Close image viewer"
//             >
//               <FaTimes />
//             </button>
//           </div>

//           {/* Image */}
//           <div
//             className="w-full h-full flex items-center justify-center overflow-auto px-4 py-20"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <img
//               src={imageUrl}
//               alt={`${user?.name ?? "User"} profile picture`}
//               className="max-w-full max-h-full object-contain transition-transform duration-200"
//               style={{
//                 transform: `scale(${zoom})`,
//                 transformOrigin: "center",
//               }}
//             />
//           </div>

//           {/* Bottom controls */}
//           <div
//             className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-4 py-4 bg-black/60"
//             onClick={(event) => event.stopPropagation()}
//           >
//             <button
//               type="button"
//               onClick={handleZoomOut}
//               disabled={zoom <= 0.5}
//               className="text-white text-xl p-2 disabled:opacity-30"
//               title="Zoom out"
//             >
//               <FaSearchMinus />
//             </button>

//             <span className="text-white text-sm min-w-12 text-center">
//               {Math.round(zoom * 100)}%
//             </span>

//             <button
//               type="button"
//               onClick={handleZoomIn}
//               disabled={zoom >= 3}
//               className="text-white text-xl p-2 disabled:opacity-30"
//               title="Zoom in"
//             >
//               <FaSearchPlus />
//             </button>

//             <button
//               type="button"
//               onClick={handleResetZoom}
//               className="text-white text-xl p-2"
//               title="Reset zoom"
//             >
//               <FaUndo />
//             </button>

//             <a
//               href={imageUrl}
//               download="profile-picture"
//               target="_blank"
//               rel="noopener noreferrer"
//               className="text-white text-xl p-2"
//               title="Download profile picture"
//             >
//               <FaDownload />
//             </a>
//           </div>
//         </div>
//       ),
//         document.body
//       )}
//     </section>
//   );
// };

// export default ProfileCard;













// // import { useState } from "react";
// // import { FaEdit, FaRegImage } from "react-icons/fa";

// // const ProfileCard = ({
// //   homePage = false,
// //   memberProfile = false,
// //   profile = false,
// //   today = false,
// //   user = [],
// //   onClick,
// // }) => {
// //   const [imageFailed, setImageFailed] = useState(false);

// //   const imageUrl = user?.image ?? "";

// //   const backgroundImgStyle = {
// //     backgroundImage:
// //       imageUrl && !imageFailed ? `url(${imageUrl})` : "none",
// //     backgroundSize: "cover",
// //     backgroundPosition: "top",
// //     backgroundRepeat: "no-repeat",
// //   };

// //   const firstLetter = user?.name?.trim()?.charAt(0)?.toUpperCase() || "";

// //   const imageFallback = firstLetter || <FaRegImage />;

// //   return (
// //     <section className="min-h-36">
// //       {imageUrl && (
// //         <img
// //           src={imageUrl}
// //           alt=""
// //           className="hidden"
// //           onError={() => setImageFailed(true)}
// //         />
// //       )}

// //       <div
// //         className={`${
// //           memberProfile ? "bg-transparent" : "bg-[#2E5E99]"
// //         } min-h-20 rounded-2xl py-5`}
// //       >
// //         {homePage && (
// //           <div className="flex flex-col gap-2 px-4">
// //             <div className="flex gap-2 items-center">
// //               <div
// //                 className="h-12 w-12 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99]"
// //                 style={backgroundImgStyle}
// //               >
// //                 {(!imageUrl || imageFailed) && imageFallback}
// //               </div>
// //               <div>
// //                 <h1 className="font-semibold text-white text-lg">
// //                   {user?.name ?? ""}
// //                 </h1>
// //               </div>
// //             </div>
// //             <div className="flex justify-between items-end">
// //               <div className="flex flex-col gap-2 text-gray-300">
// //                 <p className="font-">
// //                   He's turning {user?.age ?? ""} next month
// //                 </p>
// //                 <small className="font-light">{user?.dob ?? ""}</small>
// //               </div>
// //               {today && (
// //                 <button
// //                   onClick={onClick}
// //                   className="text-sm bg-[#E9F1FA] px-2 py-0.5 rounded-lg font-semibold text-[#2E5E99]"
// //                 >
// //                   send wish
// //                 </button>
// //               )}
// //             </div>
// //           </div>
// //         )}

// //         {profile && (
// //           <div className="py-5 flex items-center gap-4 px-4">
// //        <div
// //           className="h-20 w-20 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] relative"
// //           style={backgroundImgStyle}
// //         >
// //           <div>
// //             {(!imageUrl || imageFailed) && imageFallback}
// //           </div>

// //           <button
// //             onClick={onClick}
// //             className="bg-[#E9F1FA] p-1 rounded-full h-8 w-8 absolute bottom-0 right-0 shadow-sm shadow-gray-600 flex text-xl justify-center items-center"
// //           >
// //             <FaEdit />
// //           </button>
// //         </div>
// //             <div>
// //               <h1 className="font-semibold text-lg text-[#E9F1FA]">
// //                 {user?.name ?? ""}
// //               </h1>
// //               <p className="text-gray-300 font-light">
// //                 {user?.email ?? ""}
// //               </p>
// //             </div>
// //           </div>
// //         )}

// //         {memberProfile && (
// //           <div className="flex items-center gap-4 -mt-8">
// //             <div
// //               className="h-20 w-20 bg-[#2E5E99] rounded-full border-2 border-[#2E5E99] flex justify-center items-center text-3xl text-[#E9F1FA]"
// //               style={backgroundImgStyle}
// //             >
// //               {(!imageUrl || imageFailed) && imageFallback}
// //             </div>
// //             <div>
// //               <h1 className="font-bold text-lg text-[#2E5E99]">
// //                 {user?.name ?? ""}
// //               </h1>
// //               <p className="text-gray-600 font-normal">
// //                 {user?.gender ?? ""}
// //               </p>
// //             </div>
// //           </div>
// //         )}
// //       </div>
// //     </section>
// //   );
// // };

// // export default ProfileCard;

