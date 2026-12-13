import React, { useCallback, useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import { apiFetch } from "../../utilities/apiRequest";
import baseUrl from "../../utilities/BaseURL";
import FamilyContext from "../../context/FamilyContext";
import SpinLoader from "../loaders/SpinLoader";
import { EventProvider } from "../../context/EventContext.jsx";

const RequireApprovedFamily = () => {
    const [loading, setLoading] = useState(true);
    const [approvedFamilies, setApprovedFamilies] = useState([]);
    const [selectedFamilyId, setSelectedFamilyId] = useState("");
    const [error, setError] = useState("");

    const refreshFamilies = useCallback(
        async (_preferredFamilyId = "", showLoader = false) => {
            try {
                if (showLoader) {
                    setLoading(true);
                }

                setError("");

                const response = await apiFetch(
                    `${baseUrl}/family/my-membership`,
                    { method: "GET" }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result?.message ||
                        "Unable to verify family membership."
                    );
                }

                const userId = result?.data?.userId;
                const families = result?.data?.families || [];

                if (!userId) {
                    throw new Error(
                        "Authenticated user ID was not returned."
                    );
                }

                // Handles both plain IDs and populated user objects.
                const getId = (value) => {
                    if (!value) return "";

                    if (typeof value === "object") {
                        return String(value._id || value.id || "");
                    }

                    return String(value);
                };

                // Keep families where the user is a leader
                // or an approved member.
                const userFamilies = families.filter((family) => {
                    const leaderId = getId(family?.leader?.id);

                    if (leaderId === String(userId)) {
                        return true;
                    }

                    return family?.members?.some((member) => {
                        return (
                            getId(member?.user) === String(userId) &&
                            member?.status === "approved"
                        );
                    });
                });

                setApprovedFamilies(userFamilies);

                // Find the family marked active by the backend.
                const activeFamily = userFamilies.find((family) => {
                    return family?.members?.some((member) => {
                        return (
                            getId(member?.user) === String(userId) &&
                            member?.status === "approved" &&
                            member?.activeFamily === "active"
                        );
                    });
                });

                // The backend determines the selected family.
                setSelectedFamilyId(
                    activeFamily ? getId(activeFamily._id) : ""
                );

                return userFamilies;

            } catch (err) {
                setError(
                    err.message || "Failed to verify membership."
                );

                throw err;

            } finally {
                if (showLoader) {
                    setLoading(false);
                }
            }
        },
        []
    );

    useEffect(() => {
        refreshFamilies("", true).catch(() => {});
    }, [refreshFamilies]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <SpinLoader text="Verifying family membership..." />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4">
                <p>{error}</p>

                <button
                    onClick={() => refreshFamilies("", true).catch(() => {})}
                    className="rounded bg-blue-600 px-4 py-2 text-white"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!approvedFamilies.length) {
        return <Navigate to="/join-family" replace />;
    }

    // Get the active family from the backend-approved status.
    const activeFamily =
        approvedFamilies.find(
            (family) =>
                String(family._id) === String(selectedFamilyId)
        ) || null;

    // return (
    //     <FamilyContext.Provider
    //         value={{
    //             families: approvedFamilies,

    //             activeFamily,
    //             selectedFamilyId,
    //             setSelectedFamilyId,
    //             selectedFamily: activeFamily,

    //             refreshFamilies,
    //         }}
    //     >
    //         <Outlet />
    //     </FamilyContext.Provider>
    // );



    return (
        <FamilyContext.Provider
            value={{
                families: approvedFamilies,
                activeFamily,
                selectedFamilyId,
                setSelectedFamilyId,
                selectedFamily: activeFamily,
                refreshFamilies,
            }}
        >
            <EventProvider>
                <Outlet />
            </EventProvider>
        </FamilyContext.Provider>
    );

};

export default RequireApprovedFamily;
