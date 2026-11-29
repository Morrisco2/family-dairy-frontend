
import { useEffect, useState } from "react";
import { Navigate, Outlet, useNavigate } from "react-router-dom";

import { FaEnvelope, FaPhone, FaTimes } from "react-icons/fa";
import { apiFetch } from "../../utilities/apiRequest";
import baseUrl from "../../utilities/BaseURL";
import Button from "../Button";
import AlertToaster from "../toasters/AlertToaster";

const RequireNoFamily = () => {
    const [status, setStatus] = useState("checking");
    const [attempt, setAttempt] = useState(0);
    const [error, setError] = useState("");
    const [leaders, setLeaders] = useState({});
    const [cancel, setCancel] = useState(false);
    const [showAlert, setShowAlert] = useState({
        show: false,
        status: "",
        message: ""
    })

    const navigate = useNavigate();

    useEffect(() => {
        let ignore = false;

        const checkMembership = async () => {
            try {
                setStatus("checking");
                setError("");

                const response = await apiFetch(
                    `${baseUrl}/family/my-membership`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: {
                            "Content-Type": "application/json"
                        }
                    }
                );

                const result = await response.json();

                console.log("RequireNoFamily response:", result);

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to verify family membership"
                    );
                }

                const userId = result.data?.userId?.toString();
                const families = result.data?.families || [];

                if (!userId) {
                    throw new Error("Authenticated user ID was not returned.");
                }

                // Find families where the authenticated user
                // is either the leader or a member.
                const userFamilies = families.filter((family) => {
                    const leaderId = family?.leader?.id?.toString();

                    const isLeader = leaderId === userId;

                    const isMember = family?.members?.some((member) => {
                        const memberId = (
                            typeof member?.user === "object"
                                ? member?.user?._id || member?.user?.id
                                : member?.user
                        )?.toString();

                        return memberId === userId;
                    });

                    return isLeader || isMember;
                });

                // 1. Check whether the authenticated user
                //    is a leader or an approved member.
                const approvedFamily = userFamilies.find((family) => {
                    const leaderId = family?.leader?.id?.toString();

                    if (leaderId === userId) {
                        return true;
                    }

                    return family?.members?.some((member) => {
                        const memberId = (
                            typeof member?.user === "object"
                                ? member?.user?._id || member?.user?.id
                                : member?.user
                        )?.toString();

                        return (
                            memberId === userId &&
                            member?.status === "approved"
                        );
                    });
                });

                // 2. Find all families where the authenticated
                //    user's membership is still pending.
                const pendingFamilies = userFamilies.filter((family) => {
                    return family?.members?.some((member) => {
                        const memberId = (
                            typeof member?.user === "object"
                                ? member?.user?._id || member?.user?.id
                                : member?.user
                        )?.toString();

                        return (
                            memberId === userId &&
                            member?.status === "pending"
                        );
                    });
                });

                if (!ignore) {
                    if (approvedFamily) {
                        setStatus("member");
                    } else if (pendingFamilies.length > 0) {
                        // Build an object keyed by family ID
                        // containing the relevant pending leader data.
                        const pendingLeadersMap = pendingFamilies.reduce(
                            (acc, family) => {
                                if (family.leader) {
                                    const userMembership =
                                        family.members?.find((member) => {
                                            const memberId = (
                                                typeof member?.user === "object"
                                                    ? member?.user?._id || member?.user?.id
                                                    : member?.user
                                            )?.toString();

                                            return memberId === userId;
                                        });

                                    acc[family._id] = {
                                        ...family.leader,
                                        familyName: family.familyName,
                                        requestedAt: userMembership?.requestedAt
                                    };
                                }

                                return acc;
                            },
                            {}
                        );

                        setLeaders(pendingLeadersMap);
                        setStatus("pending");
                    } else {
                        setStatus("not-member");
                    }
                }

            } catch (error) {
                console.error("Membership check failed:", error);

                if (!ignore) {
                    setError(error.message);
                    setStatus("error");
                }
            }
        };

        checkMembership();

        return () => {
            ignore = true;
        };
    }, [attempt]);


    const handleCancelRequest = async (familyId, familyName) => {
        const familyDetails = {
            familyId, familyName
        }

        try {
            const cancelRequest = await apiFetch(`${baseUrl}/family/cancel-request`,
            {
                method: 'DELETE',
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(familyDetails)
            }
        );


        const res = await cancelRequest.json();

        if (res.ok) {
            setShowAlert((prev) => ({
                ...prev, show: true,
                status: "success",
                message: res.message
            }))
        }
        setCancel(false)
        setAttempt((prev) => prev + 1)

        return
            
        } catch (error) {
            setShowAlert((prev) => ({
                ...prev, show: true,
                status: 'failed',
                message: error.message
            }))
        }

        
        
    }

    // Loading state
    if (status === "checking") {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-4 border-[#2E5E99] border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500">
                    Checking your family membership...
                </p>
            </div>
        );
    }

    // Redirect approved members and leaders
    if (status === "member") {
        return <Navigate to="/dashboard" replace />;
    }

    // Pending membership state
    if (status === "pending") {
        return (
            <div className="min-h-screen flex flex-col py-5 items-center justify-center gap-5 px-5 text-center bg-[#E9F1FA]">
                <h2 className="text-lg font-semibold text-[#2E5E99]">
                    Request Pending
                </h2>

                <p className="text-sm text-gray-600 max-w-md">
                    Your request to join is still pending approval from the
                    family leader. You can reach out to them directly below:
                </p>

                <div className="w-full max-w-sm flex flex-col gap-3">
                    {Object.entries(leaders).map(([familyId, leaderInfo]) => {
                        const leaderImage =
                            leaderInfo.imageUrl ||
                            leaderInfo.avatar ||
                            leaderInfo.profilePicture;

                        const leaderName =
                            leaderInfo.name ||
                            `${leaderInfo.firstName || ""} ${
                                leaderInfo.lastName || ""
                            }`.trim();

                        const leaderPhone =
                            leaderInfo.phone || leaderInfo.phoneNumber;

                        return (
                          
                                <div
                                    key={familyId}
                                    className="group w-full rounded-2xl border border-slate-200/80 bg-[#D0DDED] p-5 text-left transition-all duration-200 hover:border-[#2E5E99]/30 hover:shadow-md"
                                >
                                    {/* Family identity */}
                                    <div className="flex items-start gap-4">
                                        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#2E5E99]/60 text-[#E9F1FA]">
                                            <span className="text-xl font-semibold">
                                                {leaderName?.trim()?.charAt(0)?.toUpperCase() || "L"}
                                            </span>

                                            {leaderImage && (
                                                <img
                                                    src={leaderImage}
                                                    alt={leaderName || "Family leader"}
                                                    className="absolute inset-0 h-full w-full object-cover"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = "none";
                                                    }}
                                                />
                                            )}
                                        </div>

                                        {/* Family and leader details */}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h1 className="truncate  font-semibold text-slate-900 text-xl">
                                                    {leaderInfo.familyName}
                                                </h1>

                                                {/* <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                                                    Pending
                                                </span> */}
                                            </div>

                                            <p className="mt-1  text-slate-600">
                                                {leaderName}
                                            </p>

                                            <p className="text-xs text-slate-400">
                                                Family leader
                                            </p>
                                        </div>
                                    </div>

                                    {/* Contact information */}
                                    {(leaderInfo.email || leaderPhone) && (
                                        <div className="mt-5 space-y-3 border-t border-[#2E5E99]/40 pt-4">
                                            {leaderInfo.email && (
                                                <a
                                                    href={`mailto:${leaderInfo.email}`}
                                                    className="flex min-w-0 items-center gap-3 text-sm text-slate-600 transition-colors hover:text-[#2E5E99]"
                                                >
                                                    <FaEnvelope className="shrink-0 text-[#2E5E99]" />
                                                    <span className="truncate">
                                                        {leaderInfo.email}
                                                    </span>
                                                </a>
                                            )}

                                            {leaderPhone && (
                                                <a
                                                    href={`tel:${leaderPhone}`}
                                                    className="flex items-center gap-3 text-sm text-slate-600 transition-colors hover:text-[#2E5E99]"
                                                >
                                                    <FaPhone className="shrink-0 text-[#2E5E99]" />
                                                    <span>{leaderPhone}</span>
                                                </a>
                                            )}
                                        </div>
                                    )}

                                    {/* Cancel request action */}
                                    <div className="mt-5 flex justify-end border-t  border-[#2E5E99]/40 pt-4">
                                        <button
                                        type="button"
                                        onClick={()=>setCancel(true)}
                                            className="rounded-lg px-3 py-2 text-sm font-medium shadow-xs shadow-red-200 bg-red-100 text-red-600 transition-colors hover:bg-red-50 active:bg-red-100"
                                        >
                                            Cancel request
                                        </button>
                                </div>
                                
                                {cancel && (
                                    <div className="fixed inset-0 bg-black/50 animate-modal px-4  flex justify-center items-center">
                                        <div className="bg-[#E9F1FA] w-sm md:w-sm px-4 rounded-2xl py-5 text-gray-500 flex flex-col gap-4">
                                            <div className="flex  justify-end"><button onClick={()=>setCancel(false)} className=" p-1 text-zinc-950 hover:bg-red-50 rounded-full transition-colors duration-200 ease-in"><FaTimes/></button></div>
                                            <p>Are you sure you want to cancel your request to joing {leaderInfo.familyName}</p>
                                            <div className="flex justify-end mt-3">
                                                <button
                                                    onClick={()=>handleCancelRequest(familyId, leaderInfo.familyName)}
                                                    className="bg-red-500 text-gray-50 px-4 rounded-xl py-2 hover:bg-red-600 transition-colors duration-300 ease-in  shadow-xl shadow-red-300 ">Proceed</button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                </div>

                        );
                    })}
                </div>

                <div className="flex gap-5 justify-center py-5">
                    <Button
                        primary
                        long={false}
                        text="Go Back"
                        onClick={() => navigate("/login")}
                    />

                    <button
                        onClick={() => setAttempt((prev) => prev + 1)}
                        className="mt-2 text-[#2E5E99] font-semibold text-sm hover:underline border-2  border-[#2E5E99]/40 px-3 py-1 rounded-2xl"
                    >
                        Refresh Status
                    </button>
                </div>

                {
                    showAlert.show && (
                        <AlertToaster
                            show={showAlert.show}
                            status={showAlert.status}
                            message={showAlert.message}
                            duration={5000}
                            onClose={()=>setShowAlert((prev)=>({...prev, show:false}))}
                        />
                    )
                }
            </div>
        );
    }

    // Error state
    if (status === "error") {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-5 text-center">
                <p className="text-red-500 text-sm">
                    {error}
                </p>

                <button
                    onClick={() => setAttempt((prev) => prev + 1)}
                    className="text-[#2E5E99] font-semibold text-sm"
                >
                    Try Again
                </button>
            </div>
        );
    }

    // Allow users who have no approved or pending membership
    return <Outlet />;
};

export default RequireNoFamily;





















// import { useEffect, useState } from "react";
// import { Navigate, Outlet, useNavigate } from "react-router-dom";

// import { apiFetch } from "../../utilities/apiRequest";
// import baseUrl from "../../utilities/BaseURL";
// import { FaEnvelope, FaPhone } from "react-icons/fa";
// import Button from "../Button";

// const RequireNoFamily = () => {
//     const [status, setStatus] = useState("checking");
//     const [attempt, setAttempt] = useState(0);
//     const [error, setError] = useState("");
//     const [leaders, setLeaders] = useState({});

//     const navigate = useNavigate()

//     useEffect(() => {
//         let ignore = false;

//         const checkMembership = async () => {
//             try {
//                 setStatus("checking");
//                 setError("");

//                 const response = await apiFetch(
//                     `${baseUrl}/family/my-membership`,
//                     {
//                         method: "GET",
//                         credentials: "include",
//                         headers: {
//                             "Content-Type": "application/json"
//                         }
//                     }
//                 );

//                 const result = await response.json();



//                 if (!response.ok || !result.success) {
//                     throw new Error(
//                         result.message || "Unable to verify family membership"
//                     );
//                 }

//                 const families = result.data?.families || [];

//                 // 1. Check for an approved family first
//                 const approvedFamily = families.find(
//                     (family) => family.members?.[0]?.status === "approved"
//                 );

//                 // 2. Filter ALL families with a pending status
//                 const pendingFamilies = families.filter(
//                     (family) => family.members?.[0]?.status === "pending"
//                 );

//                 if (!ignore) {
//                     if (approvedFamily) {
//                         setStatus("member");
//                     } else if (pendingFamilies.length > 0) {
//                         // Build an object of objects keyed by family._id
//                         const pendingLeadersMap = pendingFamilies.reduce((acc, family) => {
//                             if (family.leader) {
//                                 acc[family._id] = {
//                                     ...family.leader,
//                                     familyName: family.familyName,
//                                     requestedAt: family.members?.[0]?.requestedAt
//                                 };
//                             }
//                             return acc;
//                         }, {});

//                         setLeaders(pendingLeadersMap);
//                         setStatus("pending");
//                     } else {
//                         setStatus("not-member");
//                     }
//                 }

//             } catch (error) {
//                 console.error("Membership check failed:", error);

//                 if (!ignore) {
//                     setError(error.message);
//                     setStatus("error");
//                 }
//             }
//         };

//         checkMembership();

//         return () => {
//             ignore = true;
//         };
//     }, [attempt]);

//     // Loading state
//     if (status === "checking") {
//         return (
//             <div className="min-h-screen flex flex-col items-center justify-center gap-3">
//                 <div className="w-8 h-8 border-4 border-[#2E5E99] border-t-transparent rounded-full animate-spin" />
//                 <p className="text-sm text-gray-500">
//                     Checking your family membership...
//                 </p>
//             </div>
//         );
//     }

//     // Redirect existing approved family members
//     if (status === "member") {
//         return <Navigate to="/dashboard" replace />;
//     }

//     // Pending state
//     // Pending state
//     if (status === "pending") {
//         return (
//             <div className="min-h-screen flex flex-col py-5 items-center justify-center gap-5 px-5 text-center bg-[#E9F1FA]">
//                 <h2 className="text-lg font-semibold text-[#2E5E99]">
//                     Request Pending
//                 </h2>
//                 <p className="text-sm text-gray-600 max-w-md">
//                     Your request to join is still pending approval from the family leader. You can reach out to them directly below:
//                 </p>

//                 {/* Render each pending leader object */}
//                 <div className="w-full max-w-sm flex flex-col gap-3">
//                     {Object.entries(leaders).map(([familyId, leaderInfo]) => {
//                         // Support common field names from your User schema
//                         const leaderImage = leaderInfo.imageUrl || leaderInfo.avatar || leaderInfo.profilePicture;
//                         const leaderName = leaderInfo.name || `${leaderInfo.firstName || ""} ${leaderInfo.lastName || ""}`.trim();
//                         const leaderPhone = leaderInfo.phone || leaderInfo.phoneNumber;

//                         return (
//                             <div
//                                 key={familyId}
//                                 className="flex items-start gap-3 p-4 border border-gray-200 rounded-xl bg-[#D0DDED] shadow-sm text-left"
//                             >
//                                 {/* Leader Profile Image (with fallback initials) */}
//                                 {leaderImage ? (
//                                     <img
//                                         src={leaderImage}
//                                         alt={leaderName}
//                                         className="w-12 h-12 rounded-full object-cover border border-gray-200 shrink-0"
//                                     />
//                                 ) : (
//                                     <div className="w-12 h-12 rounded-full bg-[#2E5E99]/10 text-[#2E5E99] flex items-center justify-center font-semibold text-base shrink-0">
//                                         {leaderName?.charAt(0)?.toUpperCase() || "L"}
//                                     </div>
//                                 )}

//                                 {/* Family Name, Leader Name & Contact Info */}
//                                 <div className="flex flex-col gap-1 min-w-0 flex-1">
//                                     <div className="mb-3 flex flex-col gap-1">
//                                         <p className="text-sm font-semibold text-gray-900 truncate">
//                                             {leaderInfo.familyName}
//                                         </p>
//                                         <p className="text-xs font-medium text-gray-700">
//                                             {leaderName} (Leader)
//                                         </p>

//                                     </div>
//                                     <div className="flex flex-col gap-2">
//                                         {leaderInfo.email && (
//                                             <div className="flex gap-2">
//                                                 <FaEnvelope className="text-[#2E5E99]" />
//                                                 <a
//                                                     href={`mailto:${leaderInfo.email}`}
//                                                     className="text-xs text-[#2E5E99] hover:underline truncate"
//                                                 >
//                                                     {leaderInfo.email}
//                                                 </a>
//                                             </div>
//                                         )}

//                                         {leaderPhone && (

//                                             <div className="flex gap-2">
//                                                 <FaPhone className="text-[#2E5E99]" />
//                                                 <a
//                                                     href={`tel:${leaderPhone}`}
//                                                     className="text-xs text-[#2E5E99] hover:underline"
//                                                 >
//                                                     {leaderPhone}
//                                                 </a>
//                                             </div>
//                                         )}
//                                     </div>
//                                 </div>
//                             </div>
//                         );
//                     })}
//                 </div >
//                 <div className="flex gap-5 justify-center py-5">
//                     <Button primary long={false} text="Go Back" onClick={()=>navigate('/login')} />

//                 <button
//                     onClick={() => setAttempt((prev) => prev + 1)}
//                     className="mt-2 text-[#2E5E99] font-semibold text-sm hover:underline"
//                 >
//                     Refresh Status
//                 </button>
//                 </div>

//             </div>
//         );
//     }


//     // Error state
//     if (status === "error") {
//         return (
//             <div className="min-h-screen flex flex-col items-center justify-center gap-3 px-5 text-center">
//                 <p className="text-red-500 text-sm">
//                     {error}
//                 </p>
//                 <button
//                     onClick={() => setAttempt((prev) => prev + 1)}
//                     className="text-[#2E5E99] font-semibold text-sm"
//                 >
//                     Try Again
//                 </button>
//             </div>
//         );
//     }

//     // Allow users without an approved or pending family membership
//     return <Outlet />;
// };

// export default RequireNoFamily;