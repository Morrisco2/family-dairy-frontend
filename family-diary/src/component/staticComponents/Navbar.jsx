
import { useLayoutEffect, useRef, useState } from "react";
import {
  FaHome,
  FaUsers,
  FaCalendarCheck,
  FaHistory
} from "react-icons/fa";
import { NavLink, useLocation } from "react-router-dom";

const Navbar = () => {
  const navbarRef = useRef(null);

  const [indicator, setIndicator] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    ready: false
  });

  const location = useLocation();

  useLayoutEffect(() => {
    const navbar = navbarRef.current;

    if (!navbar) return;

    const updateIndicator = () => {
      const activeLink = navbar.querySelector(
        'a[aria-current="page"]'
      );

      if (!activeLink) return;

      const rect = activeLink.getBoundingClientRect();

      setIndicator({
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        ready: true
      });
    };

    updateIndicator();

    const observer = new ResizeObserver(updateIndicator);

    observer.observe(navbar);

    const activeLink = navbar.querySelector(
      'a[aria-current="page"]'
    );

    if (activeLink) observer.observe(activeLink);

    window.addEventListener("resize", updateIndicator);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateIndicator);
    };
  }, [location.pathname]);

  return (
    <div
      ref={navbarRef}
      className="bg-[#D0DDED] w-screen min-h-10 md:min-h-screen md:w-20 fixed bottom-0 z-50 flex md:flex-col md:left-32 lg:left-44 gap-5 justify-center items-center py-2"
    >
      {/* Animated active background */}
      <div
        className="fixed top-0 left-0 z-0 bg-[#2E5E99] rounded-xl pointer-events-none"
        style={{
          width: `${indicator.width}px`,
          height: `${indicator.height}px`,
          transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
          opacity: indicator.ready ? 1 : 0,
          transition:
            "transform 550ms cubic-bezier(0.22, 1, 0.36, 1), width 550ms cubic-bezier(0.22, 1, 0.36, 1), height 550ms cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform, width, height"
        }}
      />

      <div className="flex flex-col gap-1 items-center">
        <NavLink
          to={"/dashboard"}
          end
          className={({ isActive }) =>
            isActive
              ? "relative z-10 bg-transparent rounded-xl text-[#D0DDED] font-semibold border-b-2"
              : "relative z-10 text-[#2E5E99] bg-transparent"
          }>
          <div className="px-3 py-3">
            <FaHome className="text-3xl" />
          </div>
        </NavLink>
        <small className="font-semibold text-[#2E5E99]">Home</small>
      </div>

      <div className="flex flex-col gap-1 items-center">
        <NavLink
          to={"/dashboard/members"}
          className={({ isActive }) =>
            isActive
              ? "relative z-10 bg-transparent rounded-xl text-[#D0DDED] font-semibold border-b-2"
              : "relative z-10 text-[#2E5E99] bg-transparent"
          }>
          <div className="px-3 py-3">
            <FaUsers className="text-3xl" />
          </div>
        </NavLink>
        <small className="font-semibold text-[#2E5E99]">Members</small>
      </div>

      <div className="flex flex-col gap-1 items-center">
        <NavLink
          to={"/dashboard/events"}
          className={({ isActive }) =>
            isActive
              ? "relative z-10 bg-transparent rounded-xl text-[#D0DDED] font-semibold border-b-2"
              : "relative z-10 text-[#2E5E99] bg-transparent"
          }>
          <div className="px-3 py-3">
            <FaCalendarCheck className="text-3xl" />
          </div>
        </NavLink>
        <small className="font-semibold text-[#2E5E99]">Events</small>
      </div>



      <div className="flex flex-col gap-1 items-center">
        <NavLink
          to={"/dashboard/history"}
          className={({ isActive }) =>
            isActive
              ? "relative z-10 bg-transparent rounded-xl text-[#D0DDED] font-semibold border-b-2"
              : "relative z-10 text-[#2E5E99] bg-transparent"
          }>
          <div className="px-3 py-3">
            <FaHistory className="text-3xl" />
          </div>
        </NavLink>
        <small className="font-semibold text-[#2E5E99]">History</small>
      </div>
    </div>
  );
};

export default Navbar;













// import {
//   FaHome,
//   FaUsers,
//   FaCalendarCheck,
//   FaHistory
// } from "react-icons/fa";
// import { NavLink } from "react-router-dom";

// const Navbar = () => {
//   return (
//     <div className="bg-[#D0DDED] w-screen min-h-10 md:min-h-screen md:w-20 fixed bottom-0 z-50 flex md:flex-col md:left-32 lg:left-44  gap-5 justify-center items-center py-2">
//       <div className="flex flex-col gap-1 items-center">
//         <NavLink
//           to={"/dashboard"}
//           end
//           className={({ isActive }) =>
//             isActive
//               ? "bg-[#2E5E99] rounded-xl text-[#D0DDED] font-semibold border-b-2 "
//               : "text-[#2E5E99] bg-transparent "
//           }>
//           <div className="  px-3 py-3 ">
//             <FaHome className="text-3xl  " />
//           </div>
//         </NavLink>
//         <small className="font-semibold text-[#2E5E99]">Home</small>
//       </div>
//       <div className="flex flex-col gap-1 items-center">
//         <NavLink
//           to={"/dashboard/members"}
//           className={({ isActive }) =>
//             isActive
//               ? "bg-[#2E5E99] rounded-xl text-[#D0DDED] font-semibold border-b-2 "
//               : "text-[#2E5E99] bg-transparent "
//           }>
//           <div className="px-3 py-3">
//             <FaUsers className="text-3xl " />
//           </div>
//         </NavLink>
//         <small className="font-semibold text-[#2E5E99]">Members</small>
//       </div>
//       <div className="flex flex-col gap-1 items-center">
//         <NavLink
//           to={"/dashboard/events"}
//           className={({ isActive }) =>
//             isActive
//               ? "bg-[#2E5E99] rounded-xl text-[#D0DDED] font-semibold border-b-2 "
//               : "text-[#2E5E99] bg-transparent "
//           }>
//           <div className="px-3 py-3    ">
//             <FaCalendarCheck className="text-3xl " />
//           </div>
//         </NavLink>
//         <small className="font-semibold text-[#2E5E99]">Events</small>
//       </div>
//       {/* <div className="flex flex-col gap-1 items-center">
//         <NavLink
//           to={"/dashboard/incidence"}
//           className={({ isActive }) =>
//             isActive
//               ? "bg-[#2E5E99] rounded-xl text-[#D0DDED] font-semibold border-b-2 "
//               : "text-[#2E5E99] bg-transparent "
//           }>
//           <div className="px-3 py-3">
//             <FaClipboardList className="text-3xl " />
//           </div>
//         </NavLink>
//         <small className="font-semibold text-[#2E5E99]">Incidents</small>
//       </div> */}
//       <div className="flex flex-col gap-1 items-center">
//         <NavLink
//           to={"/dashboard/history"}
//           className={({ isActive }) =>
//             isActive
//               ? "bg-[#2E5E99] rounded-xl text-[#D0DDED] font-semibold border-b-2 "
//               : "text-[#2E5E99] bg-transparent "
//           }>
//           <div className="px-3 py-3">
//             <FaHistory className="text-3xl " />
//           </div>
//         </NavLink>
//         <small className="font-semibold text-[#2E5E99]">History</small>
//       </div>
//     </div>
//   );
// };

// export default Navbar;
