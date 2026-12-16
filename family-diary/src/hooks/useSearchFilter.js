import { useCallback, useEffect, useRef, useState } from "react";
import baseUrl from "../utilities/BaseURL";
import { apiFetch } from "../utilities/apiRequest";

const useSearchFilter = ({
  endpoint,
  limit = 10,
  debounceMs = 1000,
  initialPage = 1,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(initialPage);
  const [pagination, setPagination] = useState({
    currentPage: initialPage,
    totalPages: 0,
    totalItems: 0,
    limit,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Identifies the latest request to prevent stale responses
  const requestId = useRef(0);

  // Debounce the search input
  useEffect(() => {
    if (searchTerm === debouncedSearchTerm) return;

    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm.trim());
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [searchTerm, debounceMs, debouncedSearchTerm]);

  // Fetch data whenever the debounced search or page changes
  useEffect(() => {
    // Wait until the search term has finished debouncing
    if (searchTerm.trim() !== debouncedSearchTerm) return;

    const fetchId = ++requestId.current;

    const fetchData = async () => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          search: debouncedSearchTerm,
          page: String(page),
          limit: String(limit),
        });

        const response = await apiFetch(
          `${baseUrl}${endpoint}?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const result = await response.json();
        

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to fetch data."
          );
        }

        // Ignore responses from older requests
        if (fetchId !== requestId.current) return;

        setData(Array.isArray(result.data) ? result.data : []);

        setPagination({
          currentPage: result.pagination?.currentPage ?? page,
          totalPages: result.pagination?.totalPages ?? 0,
          totalItems: result.pagination?.totalItems ?? 0,
          limit: result.pagination?.limit ?? limit,
          hasNextPage: result.pagination?.hasNextPage ?? false,
          hasPrevPage: result.pagination?.hasPrevPage ?? false,
        });
      } catch (err) {
        if (fetchId !== requestId.current) return;

        setData([]);
        setError(err.message || "Something went wrong.");
      } finally {
        if (fetchId === requestId.current) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      // Invalidate this request if dependencies change
      requestId.current++;
    };
  }, [endpoint, debouncedSearchTerm, searchTerm, page, limit, refreshKey]);

  // Update search and reset pagination
  const handleSearch = useCallback((value) => {
    setSearchTerm(value);
    setPage(1);
  }, []);

  const clearSearch = useCallback(() => {
    setSearchTerm("");
    setPage(1);
  }, []);

  const nextPage = useCallback(() => {
    setPage((currentPage) =>
      currentPage < pagination.totalPages
        ? currentPage + 1
        : currentPage
    );
  }, [pagination.totalPages]);

  const previousPage = useCallback(() => {
    setPage((currentPage) =>
      currentPage > 1 ? currentPage - 1 : currentPage
    );
  }, []);

  const goToPage = useCallback(
    (newPage) => {
      if (
        Number.isInteger(newPage) &&
        newPage >= 1 &&
        newPage <= pagination.totalPages
      ) {
        setPage(newPage);
      }
    },
    [pagination.totalPages]
  );

  const refetch = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  return {
    data,
    loading,
    error,

    searchTerm,
    setSearchTerm: handleSearch,
    clearSearch,
    refetch,
    isSearching: searchTerm.trim().length > 0,
    isDebouncing: searchTerm.trim() !== debouncedSearchTerm,

    filteredData: data,
    resultCount: pagination.totalItems,
    hasResults: data.length > 0,
    isEmpty: !loading && data.length === 0,

    pagination,
    page,
    limit,
    nextPage,
    previousPage,
    goToPage,
  };
};

export default useSearchFilter;