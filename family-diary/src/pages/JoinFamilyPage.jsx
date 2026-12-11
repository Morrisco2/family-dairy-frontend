
import { useState } from "react";
import Button from "../component/Button";
import EmptyFamilySearch from "../component/EmptyFamilySearch";
import FamilyListCard from "../component/FamilyListCard";
import SearchBar from "../component/SearchBar";
import CreateFamilyForm from "../component/forms/CreateFamilyForm";
import ListSkeleton from "../component/loaders/skeletonComponent/ListSkeleton";
import Pagination from "../component/Pagination";
import useSearchFilter from "../hooks/useSearchFilter";
import { useToast } from "../context/ToastContext";

const JoinFamilyPage = ({ isModal = false, onClose }) => {
  const [createFamily, setCreateFamily] = useState(false);
  const { showToast } = useToast();

  // BACKEND SEARCH AND PAGINATION
  const {
    data,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    clearSearch,
    refetch,
    resultCount,
    isSearching,
    isEmpty,
    pagination,
    goToPage,
  } = useSearchFilter({
    endpoint: "/search/family",
    limit: 3,
    debounceMs: 1000,
    initialPage: 1,
  });

  return (
    <div
      className={
        isModal
          ? "fixed inset-0 z-[1000] bg-black/50 animate-modal flex justify-center items-center p-3"
          : ""
      }
    >
      <div
        className={
          isModal
            ? "relative bg-[#E9F1FA] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl"
            : ""
        }
      >
        {/* MODAL HEADER */}
        {isModal && (
          <div className="sticky top-0 z-20 bg-[#E9F1FA] px-4 pt-4 flex justify-between items-center">
            <h2 className="text-lg font-semibold text-[#2E5E99]">
              Join a Family
            </h2>

            <button
              type="button"
              onClick={onClose}
              className="text-gray-600 text-xl"
            >
              &times;
            </button>
          </div>
        )}

        <div className="flex flex-col gap-8 px-4 py-5 overflow-hidden pb-40">

          {/* PAGE HEADER AND SEARCH */}
          <div className="w-full flex flex-col gap-2">

            <h1 className="text-lg text-[#2E5E99] mt-3">
              Join Or Create New Family
            </h1>

            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search families or family leaders..."
            />

          </div>

          {/* AVAILABLE FAMILIES */}
          <div className="flex flex-col gap-4">

            <div className="flex items-center justify-between">

              <h1 className="text-xl font-semibold">
                Available Families
              </h1>

              {!loading && !error && (
                <span className="text-sm text-gray-500">
                  {isSearching
                    ? `${resultCount} found`
                    : `${resultCount} available`}
                </span>
              )}

            </div>

            {/* LOADING SKELETON */}
            {loading ? (

              <div className="flex flex-col gap-2">

                <ListSkeleton
                  withIcon={false}
                  isDouble={true}
                />

                <ListSkeleton
                  withIcon={false}
                  isDouble={true}
                />

                <ListSkeleton
                  withIcon={false}
                  isDouble={true}
                />

              </div>

            ) : error ? (

              /* ERROR STATE */
              <div className="flex flex-col items-center gap-2 py-8 text-center">

                <p className="text-red-500 text-sm">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={refetch}
                  className="text-sm font-semibold text-[#2E5E99] hover:underline"
                >
                  Try Again
                </button>

              </div>

            ) : isEmpty ? (

              /* NO MATCHING SEARCH RESULTS */
              <div className="flex flex-col items-center gap-3 mt-5 py-5">

                <EmptyFamilySearch />

                <div className="flex flex-col items-center gap-2">

                  <h1 className="text-2xl font-semibold text-[#2E5E99]">
                    {isSearching
                      ? "No Matching Families"
                      : "No Family Found"}
                  </h1>

                  <p className="text-sm text-gray-500 text-center">
                    {isSearching
                      ? `We couldn't find any family matching "${searchTerm}".`
                      : "There are currently no available families. Create a new family instead."}
                  </p>

                </div>

                {isSearching && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="text-sm font-semibold text-[#2E5E99] hover:underline"
                  >
                    Clear Search
                  </button>
                )}

              </div>

            ) : (

              /* DISPLAY FAMILIES */
              <div className="flex flex-col gap-5">

                {data.map((family) => (

                  <FamilyListCard
                    key={family._id}
                    familyName={family.familyName}
                    leaderName={family.leader.name}
                    image={family.leader.imageUrl}
                    familyId={family._id}
                  />

                ))}

              </div>

            )}

            {!loading && !error && data.length > 0 && (
              <Pagination
                pagination={pagination}
                onPageChange={goToPage}
              />
            )}

          </div>

          {/* CREATE FAMILY BUTTON */}
          <div
            className={
              isModal
                ? "sticky bottom-0 flex justify-center w-full py-3 bg-[#E9F1FA]"
                : "fixed bottom-4 left-0 flex justify-center w-full pb-2 overflow-scroll"
            }
          >

            <Button
              primary
              text="Create Family"
              icon
              onClick={() => setCreateFamily(true)}
            />

          </div>

          {/* CREATE FAMILY MODAL */}
          {createFamily && (

            <div className="animate-modal fixed inset-0 z-[1002] bg-black/50 flex px-4 justify-center items-center">

              <div>
                <CreateFamilyForm
                  setCreateFamily={setCreateFamily}
                />
              </div>

            </div>

          )}

        </div>
      </div>
    </div>
  );
};

export default JoinFamilyPage;



















// import { useState } from "react";
// import Button from "../component/Button";
// import EmptyFamilySearch from "../component/EmptyFamilySearch";
// import FamilyListCard from "../component/FamilyListCard";
// import SearchBar from "../component/SearchBar";
// import CreateFamilyForm from "../component/forms/CreateFamilyForm";
// import ListSkeleton from "../component/loaders/skeletonComponent/ListSkeleton";
// import Pagination from "../component/Pagination";
// import useSearchFilter from "../hooks/useSearchFilter";
// import { useToast } from "../context/ToastContext";

// const JoinFamilyPage = ({isModal = false, onClose}) => {
//   const [createFamily, setCreateFamily] = useState(false);
//   const {showToast} = useToast()

  

//   // BACKEND SEARCH AND PAGINATION
//   const {
//     data,
//     loading,
//     error,
//     searchTerm,
//     setSearchTerm,
//     clearSearch,
//     refetch,
//     resultCount,
//     isSearching,
//     isEmpty,
//     pagination,
//     goToPage,
//   } = useSearchFilter({
//     endpoint: "/search/family",
//     limit: 3,
//     debounceMs: 1000,
//     initialPage: 1,
//   });

//   return (
//     <div className="flex flex-col gap-8 px-4 py-5 overflow-hidden pb-40">

//       {/* PAGE HEADER AND SEARCH */}
//       <div className="w-full flex flex-col gap-2">

//         <h1 className="text-lg text-[#2E5E99] mt-3">
//           Join Or Create New Family
//         </h1>

//         <SearchBar
//           value={searchTerm}
//           onChange={setSearchTerm}
//           placeholder="Search families or family leaders..."
//         />

//       </div>

//       {/* AVAILABLE FAMILIES */}
//       <div className="flex flex-col gap-4">

//         <div className="flex items-center justify-between">

//           <h1 className="text-xl font-semibold">
//             Available Families
//           </h1>

//           {!loading && !error && (
//             <span className="text-sm text-gray-500">
//               {isSearching
//                 ? `${resultCount} found`
//                 : `${resultCount} available`}
//             </span>
//           )}

//         </div>

//         {/* LOADING SKELETON */}
//         {loading ? (

//           <div className="flex flex-col gap-2">

//             <ListSkeleton
//               withIcon={false}
//               isDouble={true}
//             />

//             <ListSkeleton
//               withIcon={false}
//               isDouble={true}
//             />

//             <ListSkeleton
//               withIcon={false}
//               isDouble={true}
//             />

//           </div>

//         ) : error ? (

//           /* ERROR STATE */
//           <div className="flex flex-col items-center gap-2 py-8 text-center">

//             <p className="text-red-500 text-sm">
//               {error}
//             </p>

//             <button
//               type="button"
//               onClick={refetch}
//               className="text-sm font-semibold text-[#2E5E99] hover:underline"
//             >
//               Try Again
//             </button>

//           </div>

//         ) : isEmpty ? (

//           /* NO MATCHING SEARCH RESULTS */
//           <div className="flex flex-col items-center gap-3 mt-5 py-5">

//             <EmptyFamilySearch />

//             <div className="flex flex-col items-center gap-2">

//               <h1 className="text-2xl font-semibold text-[#2E5E99]">
//                 {isSearching ? "No Matching Families" : "No Family Found"}
//               </h1>

//               <p className="text-sm text-gray-500 text-center">
//                 {isSearching
//                   ? `We couldn't find any family matching "${searchTerm}".`
//                   : "There are currently no available families. Create a new family instead."}
//               </p>

//             </div>

//             {isSearching && (
//               <button
//                 type="button"
//                 onClick={clearSearch}
//                 className="text-sm font-semibold text-[#2E5E99] hover:underline"
//               >
//                 Clear Search
//               </button>
//             )}

//           </div>

//         ) : (

//           /* DISPLAY FAMILIES */
//           <div className="flex flex-col gap-5">

//             {data.map((family) => (

//               <FamilyListCard
//                 key={family._id}
//                 familyName={family.familyName}
//                 leaderName={family.leader.name}
//                 image={family.leader.imageUrl}

//                 familyId = {family._id}
//               />

//             ))}

//           </div>

//         )}

//         {!loading && !error && data.length > 0 && (
//           <Pagination
//             pagination={pagination}
//             onPageChange={goToPage}
//           />
//         )}

//       </div>

//       {/* CREATE FAMILY BUTTON */}
//       <div className="fixed bottom-4 left-0 flex justify-center w-full pb-2 overflow-scroll">

//         <Button
//           primary
//           text="Create Family"
//           icon
//           onClick={() => setCreateFamily(true)}
//         />

//       </div>

//       {/* CREATE FAMILY MODAL */}
//       {createFamily && (

//         <div className="animate-modal fixed inset-0 bg-black/50 flex px-4 justify-center items-center">

//           <div>
//             <CreateFamilyForm
//               setCreateFamily={setCreateFamily}
//             />
//           </div>

//         </div>

//       )}

//     </div>
//   );
// };

// export default JoinFamilyPage;