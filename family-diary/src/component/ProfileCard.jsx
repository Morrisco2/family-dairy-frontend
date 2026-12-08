import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  FaEdit,
  FaRegImage,
  FaTimes,
  FaSearchPlus,
  FaSearchMinus,
  FaUndo,
  FaDownload,
} from "react-icons/fa";

const ProfileCard = ({
  homePage = false,
  memberProfile = false,
  profile = false,
  today = false,
  user = [],
  onClick,
}) => {
  const [imageFailed, setImageFailed] = useState(false);
  const [showImageViewer, setShowImageViewer] = useState(false);
  const [zoom, setZoom] = useState(1);

  const imageUrl = user?.image ?? "";

  useEffect(() => {
    setImageFailed(false);
  }, [imageUrl]);

  useEffect(() => {
    if (!showImageViewer) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeImageViewer();
      }
    };

    window.addEventListener("keydown", handleEscape);

    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [showImageViewer]);

  const backgroundImgStyle = {
    backgroundImage:
      imageUrl && !imageFailed ? `url(${imageUrl})` : "none",
    backgroundSize: "cover",
    backgroundPosition: "top",
    backgroundRepeat: "no-repeat",
  };

  const firstLetter =
    user?.name?.trim()?.charAt(0)?.toUpperCase() || "";

  const imageFallback = firstLetter || <FaRegImage />;

  const openImageViewer = () => {
    if (!imageUrl || imageFailed) return;

    setZoom(1);
    setShowImageViewer(true);
  };

  const closeImageViewer = () => {
    setShowImageViewer(false);
    setZoom(1);
  };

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

  const imageClickable =
    imageUrl && !imageFailed
      ? "cursor-zoom-in"
      : "";

  return (
    <section className="min-h-36">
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
        {homePage && (
          <div className="flex flex-col gap-2 px-4">
            <div className="flex gap-2 items-center">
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
                className={`h-12 w-12 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] ${imageClickable}`}
                style={backgroundImgStyle}
                title="View profile picture"
              >
                {(!imageUrl || imageFailed) && imageFallback}
              </div>

              <div>
                <h1 className="font-semibold text-white text-lg">
                  {user?.name ?? ""}
                </h1>
              </div>
            </div>

            <div className="flex justify-between items-end">
              <div className="flex flex-col gap-2 text-gray-300">
                <p>
                  He's turning {user?.age ?? ""} next month
                </p>
                <small className="font-light">
                  {user?.dob ?? ""}
                </small>
              </div>

              {today && (
                <button
                  type="button"
                  onClick={onClick}
                  className="text-sm bg-[#E9F1FA] px-2 py-0.5 rounded-lg font-semibold text-[#2E5E99]"
                >
                  send wish
                </button>
              )}
            </div>
          </div>
        )}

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
                {user?.name ?? ""}
              </h1>

              <p className="text-gray-300 font-light">
                {user?.email ?? ""}
              </p>
            </div>
          </div>
        )}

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
                {user?.name ?? ""}
              </h1>

              <p className="text-gray-600 font-normal">
                {user?.gender ?? ""}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Full-screen image viewer */}
      {showImageViewer && createPortal((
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
              {user?.name ?? "Profile picture"}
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
              alt={`${user?.name ?? "User"} profile picture`}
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

//   const imageUrl = user?.image ?? "";

//   const backgroundImgStyle = {
//     backgroundImage:
//       imageUrl && !imageFailed ? `url(${imageUrl})` : "none",
//     backgroundSize: "cover",
//     backgroundPosition: "top",
//     backgroundRepeat: "no-repeat",
//   };

//   const firstLetter = user?.name?.trim()?.charAt(0)?.toUpperCase() || "";

//   const imageFallback = firstLetter || <FaRegImage />;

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
//                 className="h-12 w-12 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99]"
//                 style={backgroundImgStyle}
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
//                 <p className="font-">
//                   He's turning {user?.age ?? ""} next month
//                 </p>
//                 <small className="font-light">{user?.dob ?? ""}</small>
//               </div>
//               {today && (
//                 <button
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
//        <div
//           className="h-20 w-20 bg-[#E9F1FA] rounded-full border-2 border-[#E9F1FA] flex justify-center items-center text-3xl text-[#2E5E99] relative"
//           style={backgroundImgStyle}
//         >
//           <div>
//             {(!imageUrl || imageFailed) && imageFallback}
//           </div>

//           <button
//             onClick={onClick}
//             className="bg-[#E9F1FA] p-1 rounded-full h-8 w-8 absolute bottom-0 right-0 shadow-sm shadow-gray-600 flex text-xl justify-center items-center"
//           >
//             <FaEdit />
//           </button>
//         </div>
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
//               className="h-20 w-20 bg-[#2E5E99] rounded-full border-2 border-[#2E5E99] flex justify-center items-center text-3xl text-[#E9F1FA]"
//               style={backgroundImgStyle}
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
//     </section>
//   );
// };

// export default ProfileCard;

