import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import {apiFetch} from "../../utilities/apiRequest";
import baseUrl from "../../utilities/BaseURL";

const RequireApprovedFamily = () => {
  const [loading, setLoading] = useState(true);
  const [hasApprovedFamily, setHasApprovedFamily] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const checkMembership = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiFetch(
          `${baseUrl}/family/my-membership`,
          {
            method: "GET",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result?.message || "Unable to verify family membership.",
          );
        }

        if (isMounted) {
          setHasApprovedFamily(
            Boolean(result?.data?.hasFamily),
          );
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to verify membership.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkMembership();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Verifying family membership...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p>{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded bg-blue-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!hasApprovedFamily) {
    return <Navigate to="/join-family" replace />;
  }

  return <Outlet />;
};

export default RequireApprovedFamily;