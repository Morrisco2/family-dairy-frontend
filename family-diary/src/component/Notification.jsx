import React, { useState } from "react";
import { FaEllipsisH, FaTimes } from "react-icons/fa";
import { dismissNotification, markNotificationRead } from "../utilities/notificationFetch";
import baseUrl from "../utilities/BaseURL";
import { apiFetch } from "../utilities/apiRequest";
import { useToast } from "../context/ToastContext";
import { useFamily } from "../context/FamilyContext";

const Notification = ({ notification, onRead, onDismiss }) => {
  const {refreshFamilies} = useFamily()
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmMember, setConfirmMember] = useState(false)
  const [rejectMember, setRejectMember] = useState(false)
  const [senderId, setSenderId] = useState({ senderId: null })


  const {showToast} = useToast()


  const created = notification.createdAt ? new Date(notification.createdAt).toLocaleString() : "";
  const openDetails = async () => {
    setOpen(true);
    if (notification.status !== "read") {
      try {
        await markNotificationRead(notification.id);
        onRead?.(notification.id);
      } catch (e) { console.error(e); }
    }
  };

  const remove = async () => {
    try {
      setBusy(true);
      await dismissNotification(notification.id);
      onDismiss?.(notification.id);
      setConfirmDelete(false);
      setOpen(false);
    } catch (e) { console.error(e); } finally { setBusy(false); }
  };

  const handleRejectMember = async () => {
    setBusy(true);
    const senderId = notification.sender;

    const data = {
      familyId: notification.relatedId,
      memberId: notification.sender,

    }
    console.log(notification);
    
    
    const reject = await apiFetch(
      `${baseUrl}/family/leader/reject-member`,
      {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data)
      }
    )

    const res = await reject.json();

    if (!res.success ) {
      setBusy(false)
      showToast({
        status: "error",
        message: res.message,
        duration: 5000
      })

      setRejectMember(false)
      return
    }
    

    showToast({
      status: "success",
      message: res.message,
      duration:5000
    })

    setBusy(false);
    setRejectMember(false);
    setOpen(false)
    return
    
  }

  const handleConfirmMember = async () => {
    try {
      setBusy(true);

      const senderId = notification.sender;
      
      const data = {
        senderId,
        notificationId: notification._id,
        familyId: notification.relatedId
      }
      

      const confirm = await apiFetch(
        `${baseUrl}/family/leader/confirm-member`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const res = await confirm.json();

      console.log("Response from confirming member:", res);

      if (res.status === 'success') {
        setConfirmMember(false);
        setOpen(false);

        refreshFamilies(res.data.family._id)
        showToast({
          status: 'success',
          message: res.message,
          duration: 5000
        })

        return


      }

        showToast({
          status: "error",
          message: res.message,
          duration: 5000
      })
      
    } catch (error) {
      console.error("Error confirming member:", error);
      showToast({
          status: "error",
          message: error.message,
          duration: 5000
      })


    } finally {
      setBusy(false);
    }
  };
  return <div>
    <div className={`px-3 py-4 flex flex-col gap-2 rounded-2xl 
      ${notification.status === "read" ? "bg-transparent" : "bg-[#D0DDED]"}`}
    >
      <div className="flex justify-between items-start gap-3">
        <button type="button" className="text-left flex-1" onClick={openDetails}>
          <b>{notification.title}</b> <br />
          <small className="text-gray-600 mt-1">
            {notification.text.length > 55 ? `${notification.text.slice(0, 55)}...` : notification.text}
          </small><br />
          <small className="text-gray-400 text-sm mt-1">{created}</small>
        </button>
        <button type="button" aria-label="Open notification" className="text-xl" onClick={openDetails}>
          <FaEllipsisH />
        </button>
      </div>
    </div>
    {open && <div className="fixed inset-0 bg-black/50 z-[999] animate-modal flex justify-center items-center px-4" role="dialog" aria-modal="true">
      <div className="bg-[#E9F1FA] py-4 px-4 w-full max-w-sm rounded-2xl flex flex-col gap-4">
        <div className="flex justify-between">
          <h2 className="text-lg font-semibold text-[#2E5E99]">{notification.title}</h2>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)}><FaTimes /></button>
        </div>
        <p className="text-gray-600 whitespace-pre-wrap">{notification.text}</p>
        <div className="flex justify-between items-center">
          <small className="text-gray-500">{created}</small>
          {!notification.confirmMember && (
            <button type="button" onClick={() => setConfirmDelete(true)} className="bg-red-500 text-white px-3 py-1 rounded-lg">Delete</button>
          )}
          {notification.confirmMember && (
            <div className="flex gap-3">
              <button type="button" onClick={() => setRejectMember(true)} className="bg-red-500 text-white px-3 py-1 rounded-lg">Reject</button>
              <button type="button" onClick={() => setConfirmMember(true)} className="bg-[#2E5E99] text-white px-3 py-1 rounded-lg">Confirm</button>
            </div>
          )}
        </div>
      </div>
    </div>}
    {confirmDelete && <div className="fixed animate-modal inset-0 bg-black/60 z-[1000] flex justify-center items-center px-5">
      <div className="bg-[#E9F1FA] p-4 rounded-2xl w-full max-w-sm flex flex-col gap-4">
        <p className="text-gray-600">Are you sure you want to delete this notification?</p>
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => setConfirmDelete(false)} className="bg-[#D0DDED] text-[#2E5E99] px-3 py-1 rounded-lg">Cancel</button>
          <button type="button" disabled={busy} onClick={remove} className="bg-red-500 text-white px-3 py-1 rounded-lg disabled:opacity-50">{busy ? "Deleting..." : "Continue"}</button>
        </div>
      </div>
    </div>}
    {rejectMember && <div className="fixed animate-modal inset-0 bg-black/60 z-[1000] flex justify-center items-center px-5">
      <div className="bg-[#E9F1FA] p-4 rounded-2xl w-full max-w-sm flex flex-col gap-4">
        <p className="text-gray-600">Are you sure you want to reject this member?</p>
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => setRejectMember(false)} className="bg-[#D0DDED] text-[#2E5E99] px-3 py-1 rounded-lg">Cancel</button>
          <button type="button" disabled={busy} onClick={handleRejectMember} className="bg-red-500 text-white px-3 py-1 rounded-lg disabled:opacity-50">{busy ? "Rejecting..." : "Reject"}</button>
        </div>
      </div>
    </div>}
    {confirmMember && <div className="fixed animate-modal inset-0 bg-black/60 z-[1000] flex justify-center items-center px-5">
      <div className="bg-[#E9F1FA] p-4 rounded-2xl w-full max-w-sm flex flex-col gap-4">
        <p className="text-gray-600">Are you sure you want to add this member to your family?</p>
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => setConfirmMember(false)} className="bg-[#D0DDED] text-[#2E5E99] px-3 py-1 rounded-lg">Cancel</button>
          <button type="button" disabled={busy} onClick={handleConfirmMember} className="bg-[#2E5E99] text-white px-3 py-1 rounded-lg disabled:opacity-50">{busy ? "Adding..." : "Add Member"}</button>
        </div>
      </div>
    </div>}

   

  </div>;
};
export default Notification;













// import React, { useState } from "react";
// import { FaEllipsisH, FaTimes } from "react-icons/fa";
// import { dismissNotification, markNotificationRead } from "../utilities/notificationFetch";
// import baseUrl from "../utilities/BaseURL";
// import { apiFetch } from "../utilities/apiRequest";
// import { useToast } from "../context/ToastContext";

// const Notification = ({ notification, onRead, onDismiss }) => {
//   const [open, setOpen] = useState(false);
//   const [confirmDelete, setConfirmDelete] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [confirmMember, setConfirmMember] = useState(false)
//   const [rejectMember, setRejectMember] = useState(false)
//   const [senderId, setSenderId] = useState({ senderId: null })


//   const {showToast} = useToast()


//   const created = notification.createdAt ? new Date(notification.createdAt).toLocaleString() : "";
//   const openDetails = async () => {
//     setOpen(true);
//     if (notification.status !== "read") {
//       try {
//         await markNotificationRead(notification.id);
//         onRead?.(notification.id);
//       } catch (e) { console.error(e); }
//     }
//   };

//   const remove = async () => {
//     try {
//       setBusy(true);
//       await dismissNotification(notification.id);
//       onDismiss?.(notification.id);
//       setConfirmDelete(false);
//       setOpen(false);
//     } catch (e) { console.error(e); } finally { setBusy(false); }
//   };

//   const handleRejectMember = async () => {
//     setBusy(true);
//     const senderId = notification.sender;

//     const data = {
//       familyId: notification.relatedId,
//       memberId: notification.sender,

//     }
//     console.log(notification);
    
    
//     const reject = await apiFetch(
//       `${baseUrl}/family/leader/reject-member`,
//       {
//         method: "DELETE",
//         credentials: "include",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(data)
//       }
//     )

//     const res = await reject.json();

//     if (!res.success ) {
//       setBusy(false)
//       showToast({
//         status: "error",
//         message: res.message,
//         duration: 5000
//       })

//       setRejectMember(false)
//       return
//     }
    

//     showToast({
//       status: "success",
//       message: res.message,
//       duration:5000
//     })

//     setBusy(false);
//     setRejectMember(false);
//     setOpen(false)
//     return
    
//   }

//   const handleConfirmMember = async () => {
//     try {
//       setBusy(true);

//       const senderId = notification.sender;
//       const data = {
//         senderId,
//         notificationId: notification._id
//       }
      

//       const confirm = await apiFetch(
//         `${baseUrl}/family/leader/confirm-member`,
//         {
//           method: "POST",
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify(data),
//         }
//       );

//       const res = await confirm.json();

//       console.log("Response from confirming member:", res);

//       if (res.status === 'success') {
//         setConfirmMember(false);
//         setOpen(false);


//         showToast({
//           status: 'success',
//           message: res.message,
//           duration: 5000
//         })

//         return


//       }

//         showToast({
//           status: "error",
//           message: res.message,
//           duration: 5000
//       })
      
//     } catch (error) {
//       console.error("Error confirming member:", error);
//       showToast({
//           status: "error",
//           message: error.message,
//           duration: 5000
//       })


//     } finally {
//       setBusy(false);
//     }
//   };
//   return <div>
//     <div className={`px-3 py-4 flex flex-col gap-2 rounded-2xl 
//       ${notification.status === "read" ? "bg-transparent" : "bg-[#D0DDED]"}`}
//     >
//       <div className="flex justify-between items-start gap-3">
//         <button type="button" className="text-left flex-1" onClick={openDetails}>
//           <b>{notification.title}</b> <br />
//           <small className="text-gray-600 mt-1">
//             {notification.text.length > 55 ? `${notification.text.slice(0, 55)}...` : notification.text}
//           </small><br />
//           <small className="text-gray-400 text-sm mt-1">{created}</small>
//         </button>
//         <button type="button" aria-label="Open notification" className="text-xl" onClick={openDetails}>
//           <FaEllipsisH />
//         </button>
//       </div>
//     </div>
//     {open && <div className="fixed inset-0 bg-black/50 z-[999] animate-modal flex justify-center items-center px-4" role="dialog" aria-modal="true">
//       <div className="bg-[#E9F1FA] py-4 px-4 w-full max-w-sm rounded-2xl flex flex-col gap-4">
//         <div className="flex justify-between">
//           <h2 className="text-lg font-semibold text-[#2E5E99]">{notification.title}</h2>
//           <button type="button" aria-label="Close" onClick={() => setOpen(false)}><FaTimes /></button>
//         </div>
//         <p className="text-gray-600 whitespace-pre-wrap">{notification.text}</p>
//         <div className="flex justify-between items-center">
//           <small className="text-gray-500">{created}</small>
//           {!notification.confirmMember && (
//             <button type="button" onClick={() => setConfirmDelete(true)} className="bg-red-500 text-white px-3 py-1 rounded-lg">Delete</button>
//           )}
//           {notification.confirmMember && (
//             <div className="flex gap-3">
//               <button type="button" onClick={() => setRejectMember(true)} className="bg-red-500 text-white px-3 py-1 rounded-lg">Reject</button>
//               <button type="button" onClick={() => setConfirmMember(true)} className="bg-[#2E5E99] text-white px-3 py-1 rounded-lg">Confirm</button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>}
//     {confirmDelete && <div className="fixed animate-modal inset-0 bg-black/60 z-[1000] flex justify-center items-center px-5">
//       <div className="bg-[#E9F1FA] p-4 rounded-2xl w-full max-w-sm flex flex-col gap-4">
//         <p className="text-gray-600">Are you sure you want to delete this notification?</p>
//         <div className="flex gap-3 justify-end">
//           <button type="button" onClick={() => setConfirmDelete(false)} className="bg-[#D0DDED] text-[#2E5E99] px-3 py-1 rounded-lg">Cancel</button>
//           <button type="button" disabled={busy} onClick={remove} className="bg-red-500 text-white px-3 py-1 rounded-lg disabled:opacity-50">{busy ? "Deleting..." : "Continue"}</button>
//         </div>
//       </div>
//     </div>}
//     {rejectMember && <div className="fixed animate-modal inset-0 bg-black/60 z-[1000] flex justify-center items-center px-5">
//       <div className="bg-[#E9F1FA] p-4 rounded-2xl w-full max-w-sm flex flex-col gap-4">
//         <p className="text-gray-600">Are you sure you want to reject this member?</p>
//         <div className="flex gap-3 justify-end">
//           <button type="button" onClick={() => setRejectMember(false)} className="bg-[#D0DDED] text-[#2E5E99] px-3 py-1 rounded-lg">Cancel</button>
//           <button type="button" disabled={busy} onClick={handleRejectMember} className="bg-red-500 text-white px-3 py-1 rounded-lg disabled:opacity-50">{busy ? "Rejecting..." : "Reject"}</button>
//         </div>
//       </div>
//     </div>}
//     {confirmMember && <div className="fixed animate-modal inset-0 bg-black/60 z-[1000] flex justify-center items-center px-5">
//       <div className="bg-[#E9F1FA] p-4 rounded-2xl w-full max-w-sm flex flex-col gap-4">
//         <p className="text-gray-600">Are you sure you want to add this member to your family?</p>
//         <div className="flex gap-3 justify-end">
//           <button type="button" onClick={() => setConfirmMember(false)} className="bg-[#D0DDED] text-[#2E5E99] px-3 py-1 rounded-lg">Cancel</button>
//           <button type="button" disabled={busy} onClick={handleConfirmMember} className="bg-[#2E5E99] text-white px-3 py-1 rounded-lg disabled:opacity-50">{busy ? "Adding..." : "Add Member"}</button>
//         </div>
//       </div>
//     </div>}

   

//   </div>;
// };
// export default Notification;
