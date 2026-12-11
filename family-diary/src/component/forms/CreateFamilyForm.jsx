
import { useState, useContext } from "react";
import { FaTimes } from "react-icons/fa";
import Button from "../Button";
import { useNavigate } from "react-router-dom";
import baseUrl from "../../utilities/BaseURL";
import { apiFetch } from "../../utilities/apiRequest";
import { useToast } from "../../context/ToastContext";
import FamilyContext from "../../context/FamilyContext";

const CreateFamilyForm = ({ setCreateFamily }) => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState({ familyName: "" });

  const { showToast } = useToast();

  // The context may not exist when this form is opened
  // by a user who does not yet belong to a family.
  const familyContext = useContext(FamilyContext);

  const refreshFamilies = familyContext?.refreshFamilies;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setInput((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!input.familyName.trim()) {
      showToast({
        status: "error",
        message: "Please enter family name!",
        duration: 5000,
      });

      return;
    }

    if (!input.familyName.toLowerCase().includes("family")) {
      showToast({
        status: "error",
        message: "Name must include the word 'Family'!",
        duration: 5000,
      });

      return;
    }

    if (input.familyName.trim().toLowerCase() === "family") {
      showToast({
        status: "error",
        message: "Name can't be the word 'Family' alone.",
        duration: 5000,
      });

      return;
    }

    try {
      setLoading(true);

      const request = await apiFetch(
        `${baseUrl}/family/create-family`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            familyName: input.familyName.trim(),
          }),
        }
      );

      const res = await request.json();

      if (!request.ok || res.status !== "success") {
        throw new Error(
          res.message || "Unable to create family."
        );
      }

      // Get the newly created family from the response.
      const createdFamily =
        res.data?.family ||
        res.data?.data?.family ||
        res.data?.data ||
        res.data;

      const createdFamilyId =
        createdFamily?._id || createdFamily?.id;

      // Refresh the context and make the new family active.
      if (refreshFamilies) {
        await refreshFamilies(createdFamilyId);
      }

      showToast({
        status: "success",
        message: res.message || "Family created successfully.",
        duration: 5000,
      });

      setCreateFamily(false);

      navigate("/dashboard");

    } catch (error) {
      showToast({
        status: "error",
        message: error.message || "Failed to create family.",
        duration: 5000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#E9F1FA] py-5 flex flex-col gap-6 px-5 rounded-2xl overflow-hidden">
      <div className="text-[#2E5E99] text-xl flex items-center justify-end">
        <button
          type="button"
          onClick={() => setCreateFamily(false)}
        >
          <FaTimes />
        </button>
      </div>

      <div className="flex flex-col gap-2 items-center">
        <h1 className="text-2xl text-[#2E5E99] font-semibold">
          Create New Family
        </h1>

        <img
          src="/images/happy-big-family-standing-together-illustration_179970-403-removebg-preview.png"
          alt="Happy family illustration"
          className="h-46"
        />
      </div>

      <form
        className="flex flex-col gap-6"
        onSubmit={handleSubmit}
      >
        <div className="relative w-80 mt-4 mb-3">
          <input
            onChange={handleChange}
            value={input.familyName}
            name="familyName"
            type="text"
            id="familyName"
            placeholder=" "
            className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent rounded-md"
          />

          <label
            htmlFor="familyName"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
            peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500 peer-focus:px-1 peer-focus:-translate-y-1/2
            peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
            peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2"
          >
            Family Name. (e.g: Morrison's Family)
          </label>
        </div>

        <div>
          <Button
            primary
            text={loading ? "Creating..." : "Create"}
            icon
            loading={loading}
            type="submit"
          />
        </div>
      </form>
    </div>
  );
};

export default CreateFamilyForm;










// import { useState } from "react";
// import { FaTimes } from "react-icons/fa";
// import Button from "../Button";
// import { useNavigate } from "react-router-dom";
// import baseUrl from "../../utilities/BaseURL";
// import { apiFetch } from "../../utilities/apiRequest";
// import { useToast } from "../../context/ToastContext";

// const CreateFamilyForm = ({ setCreateFamily }) => {
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(false);
//   const [input, setInput] = useState({ familyName: "" });

//   const {showToast} = useToast()

//   const handleChange = (event) => {
//     const name = event.target.name;
//     const value = event.target.value;
//     setInput((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = (event) => {
//     event.preventDefault();
//     setLoading(true);

//     if (!input.familyName) {


//       showToast({
//         status: "error",
//         message: "please enter family name!",
//         duration: 5000
//       })
//       setLoading(false);

//       return
//     }

//     if (!input.familyName.toLowerCase().includes("family")) {


//       showToast({
//         status: "error",
//         message: "name must include the word 'Family' !",
//         duration: 5000
//       })      
      

//       setLoading(false);
//       return
//     }

//     if (input.familyName.toLowerCase() === "family") {

//       showToast({
//         status: "error",
//         message: "name can't be the word 'family' alone",
//         duration: 5000
//       })
//       setLoading(false);
//       return
//     }


//     const createFamily = async ()=>{
//       try {
//         const request = await apiFetch(`${baseUrl}/family/create-family`, {
//           method: "POST",
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json"
//           },
//           body: JSON.stringify(input)
//         })

//         const res = await request.json();

//         if (res.status === "success") {

//           showToast({
//             status: "success",
//             message: res.message,
//             duration: 5000
//           })
//           // navigate("/dashboard")
//           return
//         }

//         showToast({
//           status: "error",
//           message: res.message,
//           duration: 5000
//         })
//         setLoading(false)
//         return
//       } catch (error) {
        
//         showToast({
//           status: "error",
//           message: res.message,
//           duration: 5000
//         })
//         setLoading(false)
//         return
//       }
//     }


//     createFamily()
//     setLoading(false)
//     setCreateFamily(false)

//     navigate("/dashboard");
//   };
//   return (
//     <div
//       className={`bg-[#E9F1FA] py-5 flex  flex-col gap-6 px-5 rounded-2xl overflow-hidden `}>
//       <div className="text-[#2E5E99] text-xl  flex items-center justify-end">

//         <button onClick={() => setCreateFamily(false)}>
//           <FaTimes />
//         </button>
//       </div>
//       <div className="flex flex-col gap-2 items-center">
//         <h1 className="text-2xl text-[#2E5E99] font-semibold">
//           Create New Family
//         </h1>
//         <img
//           src="/images/happy-big-family-standing-together-illustration_179970-403-removebg-preview.png"
//           alt=""
//           className="h-46"
//         />
//       </div>
//       <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
//         <div className="relative w-80 mt-4 mb-3">
//           <input
//             onChange={handleChange}
//             value={input.familyName}
//             name="familyName"
//             // value={}
//             // onChange={}
//             type="text"
//             id="familyName"
//             placeholder=" "
//             className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
//           />

//           <label
//             htmlFor="familyName"
//             className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
//                   peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
//                   peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
//                   peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
//             Family Name. (e.g: Morrison's Family)
//           </label>
//         </div>
//         <div>
//           <Button
//             primary
//             text={`${loading ? "Creating.." : "Create"}`}
//             icon
//             loading={loading}
//             type="submit"
//           />
//         </div>
//       </form>
     
//     </div>
//   );
// };

// export default CreateFamilyForm;