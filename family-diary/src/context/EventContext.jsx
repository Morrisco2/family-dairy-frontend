
import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { useFamily } from "./FamilyContext";
import { apiFetch } from "../utilities/apiRequest";
import baseUrl from "../utilities/BaseURL";

const EventContext = createContext(null);

export const useEvents = () => {
    const context = useContext(EventContext);

    if (!context) {
        throw new Error(
            "useEvents must be used inside an EventProvider."
        );
    }

    return context;
};

export const EventProvider = ({ children }) => {
    const { selectedFamilyId } = useFamily();

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const refreshEvents = useCallback(
        async (showLoader = false) => {
            if (!selectedFamilyId) {
                setEvents([]);
                setLoading(false);
                return [];
            }

            try {
                if (showLoader) {
                    setLoading(true);
                }

                setError("");

                const response = await apiFetch(
                    `${baseUrl}/family/fetch-events?familyId=${encodeURIComponent(selectedFamilyId)}`,
                    { method: "GET" }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result?.message || "Unable to fetch family events."
                    );
                }

                const fetchedEvents =
                    result?.data?.events ||
                    result?.data ||
                    [];
                
                

                if (!Array.isArray(fetchedEvents)) {
                    throw new Error(
                        "Invalid events response from the server."
                    );
                }

                setEvents(fetchedEvents);

                return fetchedEvents;

            } catch (err) {
                setError(
                    err.message || "Failed to fetch family events."
                );

                throw err;

            } finally {
                if (showLoader) {
                    setLoading(false);
                }
            }
        },
        [selectedFamilyId]
    );

    // Fetch events whenever the selected family changes.
    useEffect(() => {
        refreshEvents(true).catch(() => { });
    }, [refreshEvents]);

    const value = {
        events,
        setEvents,
        loading,
        error,
        refreshEvents
    };

    return (
        <EventContext.Provider value={value}>
            {children}
        </EventContext.Provider>
    );
};

export default EventContext;
