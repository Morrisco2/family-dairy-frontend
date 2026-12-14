
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const AlertToaster = ({
  show,
  status = "success",
  message,
  duration = 3000,
  onClose,
}) => {
  useEffect(() => {
    if (!show) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [show, duration, onClose]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -40 }}
          animate={{ opacity: 1, y: 20 }}
          exit={{ opacity: 0, y: -40 }}
          transition={{ duration: 0.3 }}
          className="fixed left-1/2 top-0 z-[99999] -translate-x-1/2"
        >
          <div
            className={`relative flex min-w-72 max-w-96 justify-between overflow-hidden rounded-xl px-4 py-4 shadow-xl ${status === "success"
                ? "bg-green-600 text-white"
                : "bg-red-600 text-white"
              }`}
          >
            <p className="font-medium">
              {typeof message === "string" || typeof message === "number"
                ? message
                : message?.message || message?.text || "Something went wrong."}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="ml-4 text-white/80 hover:text-white"
              aria-label="Close notification"
            >
              &times;
            </button>

            <div className="absolute bottom-0 left-0 h-1 w-full bg-white/20">
              <div
                key={`${message}-${duration}`}
                className="h-full bg-white animate-toast-progress"
                style={{
                  animationDuration: `${duration}ms`,
                }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AlertToaster;







// import { useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";

// const AlertToaster = ({
//   show,
//   status = "success",
//   message,
//   duration = 3000,
//   onClose,
// }) => {
//   useEffect(() => {
//     if (!show) return;

//     const timer = setTimeout(() => {
//       onClose?.();
//     }, duration);

//     return () => clearTimeout(timer);
//   }, [show, duration, onClose]);

//   return (
//     <AnimatePresence>
//       {show && (
//         <motion.div
//           initial={{ opacity: 0, y: -40 }}
//           animate={{ opacity: 1, y: 20 }}
//           exit={{ opacity: 0, y: -40 }}
//           transition={{ duration: 0.3 }}
//           className="fixed left-1/2 top-0 z-9999 -translate-x-1/2">
//           <div
//             className={`relative overflow-hidden min-w-72 max-w-96 rounded-xl px-2 py-4 shadow-xl flex justify-between ${
//               status === "success"
//                 ? "bg-green-600 text-white"
//                 : "bg-red-600 text-white"
//             }`}>
//             <p className="font-medium">{message}</p>

//             {/* Progress Bar */}
//             <div className="absolute bottom-0 left-0 h-1 w-full bg-white/20">
//               <div
//                 className="h-full bg-white animate-toast-progress"
//                 style={{
//                   animationDuration: `${duration}ms`,
//                 }}
//               />
//             </div>
//           </div>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// };

// export default AlertToaster;
