import { useEffect, useState } from "react";
import { PhoneInput } from "react-international-phone";
import { useContext } from "react";
import FamilyContext from "../context/FamilyContext";
import { FaUsers, FaChevronDown } from "react-icons/fa";
import {
  FaCalendarCheck,
  FaEdit,
  FaUnlockAlt,
  FaPhoneAlt,
  FaRegEnvelope,
  FaTimes,
  FaPhone,
  FaEnvelope,
  FaHandsHelping,
  FaDoorOpen,
} from "react-icons/fa";
import ProfileCard from "../component/ProfileCard";
import PageTitleCard from "../component/PageTitleCard";
import ProfileCardSkeleton from "../component/loaders/skeletonComponent/ProfileCardSkeleton";
import Button from "../component/Button";
import { useNavigate } from "react-router-dom";
import { handleImageUpload } from "../utilities/imageUpload";
import baseUrl from "../utilities/BaseURL";
import { apiFetch } from "../utilities/apiRequest";
import ContactSupportForm from "../component/forms/ContactSupportForm";
import { useToast } from "../context/ToastContext";
import ProfileAccountDetailSkeleton from "../component/loaders/skeletonComponent/profileAccountDetailSkeleton";
import JoinFamilyPage from "./JoinFamilyPage";

const MyProfilePage = () => {
  const navigate = useNavigate();

  const {
  families = [],
  activeFamily,
  refreshFamilies,
  } = useContext(FamilyContext);
  
  const [editPicture, setEditPicture] = useState(false);
  const [editDetail, setEditDetail] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState(null);
  const [showAllFamilies, setShowAllFamilies] = useState(false);
  const [switchingFamilyId, setSwitchingFamilyId] = useState(null);

  const [input, setInput] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
  });

  const [profileImage, setProfileImage] = useState({ image: null });
  const { showToast } = useToast()
  const [loading, setLoading] = useState(false)
  const [contactForm, setContactForm] = useState(false)
  const [showJoinFamily, setShowJoinFamily] = useState(false);


  useEffect(() => {
    const fetchUserDetail = async () => {
      try {
        const request = await apiFetch(`${baseUrl}/user/my-profile`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });

        const res = await request.json();

        if (!request.ok || res.success === false) {
          throw new Error(res.message || "Unable to fetch profile details.");
        }

        const userData = res.data?.user || res.data;

        if (!userData) {
          throw new Error("User profile data was not returned.");
        }

        const calculateAge = (dateOfBirth) => {
          if (!dateOfBirth) return "";

          const birthDate = new Date(dateOfBirth);

          if (Number.isNaN(birthDate.getTime())) return "";

          const today = new Date();

          let age = today.getFullYear() - birthDate.getFullYear();

          const hasHadBirthdayThisYear =
            today.getMonth() > birthDate.getMonth() ||
            (today.getMonth() === birthDate.getMonth() &&
              today.getDate() >= birthDate.getDate());

          if (!hasHadBirthdayThisYear) {
            age--;
          }

          return age;
        };

        const formatDateOfBirth = (dateOfBirth) => {
          if (!dateOfBirth) return "";

          const date = new Date(dateOfBirth);

          if (Number.isNaN(date.getTime())) return "";

          const day = String(date.getDate()).padStart(2, "0");

          const month = date.toLocaleDateString("en-US", {
            month: "short",
          });

          const year = date.getFullYear();

          return `${day}, ${month}. ${year}`;
        };

        const userDetail = {
          id: userData._id || userData.id,
          name: userData.name || userData.username || "",
          email: userData.email || "",
          phone: userData.phone || "",
          gender: userData.gender || "",
          dob: formatDateOfBirth(userData.dob),
          rawDob: userData.dob || "",
          image:
            userData.image?.imageUrl ||
            userData.imageUrl ||
            userData.image ||
            "",
          age: calculateAge(userData.dob),
        };

        setProfile(userDetail);

        setInput({
          name: userData.name || userData.username || "",
          email: userData.email || "",
          phone: userData.phone || "",
          dob: userData.dob || "",
        });
      } catch (error) {
        showToast({
          status: "error",
          message: error.message || "Unable to fetch profile details.",
          duration: 5000,
        });
      } finally {
        setLoaded(true);
      }
    };

    fetchUserDetail();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await apiFetch(`${baseUrl}/auth/logout`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to log out. Please try again.");
      showToast({
        status: "success",
        message: "logout successful",
        duration: 5000
      })
      navigate("/login", { replace: true });
    } catch (error) {

      showToast({
        status: "error",
        message: error.message || "Unable to log out. Please try again.",
        duration: 5000
      })
    }
  };

  const handleChangePassword = () => {
    const email = profile?.email;

    if (!email) {
      showToast({
        status: "error",
        message: "Unable to retrieve your email address.",
        duration: 5000,
      });

      return;
    }

    localStorage.setItem("email", email);
    navigate("/forget-password");
  };

  const handleInputChange = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setInput((prev) => ({ ...prev, [name]: value }));
  };

  // handle image submission
  const handleSubmitImage = (event) => {
    event.preventDefault();
    setLoading(true);

    if (profileImage.image == null) {
      showToast({
        status: "error",
        message: "No image selected!",
        duration: 5000,
      });

      setLoading(false);
      return;
    }

    const uploadImage = async () => {
      const formData = new FormData();

      formData.append("image", profileImage.image);

      try {
        const request = await apiFetch(
          `${baseUrl}/user/update-profile-image`,
          {
            method: "PUT",
            body: formData,
          }
        );

        const res = await request.json();

        if (res.status === "success") {
          const updatedImage =
            res.data?.image?.imageUrl ||
            res.data?.imageUrl ||
            res.data?.image ||
            profileImage.image;

          setProfile((prevProfile) => ({
            ...prevProfile,
            image: updatedImage,
          }));

          showToast({
            status: "success",
            message: res.message,
            duration: 5000,
          });

          setLoading(false);
          setEditPicture(false);
          return;
        }

        showToast({
          status: "error",
          message: res.message,
          duration: 5000,
        });

        setLoading(false);
      } catch (error) {
        showToast({
          status: "error",
          message: error.message,
          duration: 5000,
        });

        setLoading(false);
      }
    };

    uploadImage();
  };

  // handle edit profile details submission
  const handleSubmitEditProfile = (event) => {
    event.preventDefault();
    setLoading(true)

    if (
      input.name === profile?.name &&
      input.email === profile?.email &&
      input.phone === profile?.phone &&
      input.dob === profile?.rawDob
    ) {
      showToast({
        status: "error",
        message: "No changes made",
        duration: 5000,
      });

      setLoading(false);
      return;
    }
    const saveEditedProfileChanges = async () => {
      const data = {
        newName: input.name,
        newEmail: input.email,
        newPhoneNumber: input.phone,
        newDob: input.dob
      }

      try {
        const request = await apiFetch(`${baseUrl}/user/edit-profile`, {
          method: "PUT",
          headers: {
            "content-Type": "application/json"
          },
          body: JSON.stringify(data)
        })

        const res = await request.json();

        if (res.status === "success") {
          location.reload()

          showToast({
            status: "success",
            message: res.message,
            duration: 5000
          })
          setLoading(false)
          return
        }


        showToast({
          status: "error",
          message: res.message,
          duration: 5000
        })
        setLoading(false)
        return

      } catch (error) {
        showToast({
          status: "error",
          message: error.message,
          duration: 5000
        })

        setLoading(false)
        return
      }
    }

    saveEditedProfileChanges()

  }


  // SWITCH FAMILY HANDLER
  const handleSwitchFamily = async (familyId) => {
  if (
    !familyId ||
    String(familyId) === String(activeFamily?._id) ||
    switchingFamilyId
  ) {
    return;
  }

  setSwitchingFamilyId(String(familyId));

  try {
    const request = await apiFetch(
      `${baseUrl}/family/switch-family`,
      {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ familyId }),
      }
    );

    const res = await request.json();

    if (
      !request.ok ||
      res.success === false ||
      res.status === "error"
    ) {
      throw new Error(
        res.message || "Unable to switch family. Please try again."
      );
    }

    await refreshFamilies("", false);

    showToast({
      status: "success",
      message: res.message || "Active family switched successfully.",
      duration: 5000,
    });

  } catch (error) {
    showToast({
      status: "error",
      message: error.message || "Unable to switch family.",
      duration: 5000,
    });
  } finally {
    setSwitchingFamilyId(null);
  }
};

  return (
    <div className="px-4 py-5 pb-44 md:pb-10 flex flex-col gap-5">
      <div>
        <div className="flex items-start justify-between ">
          <PageTitleCard forProfile title="My Profile" />
          <button onClick={handleLogout} className="flex flex-col items-center ">
            <div className="bg-red-600 text-gray-200 p-1 rounded-full">
              <FaDoorOpen className="text-xl " />
            </div>
            <span className="text-sm font-extralight text-gray-500"><small>Logout</small></span>
          </button>
        </div>

        {loaded ? (
          <div className="-mt-13">
            <ProfileCard
              profile
              user={profile}
              onClick={() => setEditPicture(true)}
            />
          </div>
        ) : (
          <div className="-mt-13">
            <ProfileCardSkeleton />
          </div>
        )}
      </div>


      {/* FAMILIES SECTION */}


      <div className="flex flex-col gap-5 mt-5">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-semibold text-[#2E5E99]">
            Families
          </h1>

          <FaUsers className="text-xl text-[#2E5E99]" />
        </div>

        {!loaded ? (
          <ProfileAccountDetailSkeleton />
        ) : (
          <div className="flex flex-col gap-7 bg-[#D0DDED] px-4 py-5 rounded-2xl">

            {/* ACTIVE FAMILY */}

            <div>
              <div className="flex justify-between items-center">
                <p className="text-sm font-semibold text-[#2E5E99]">
                  Active Family
                </p>

                <span className="text-xs bg-[#2E5E99] text-white px-3 py-1 rounded-full">
                  Active
                </span>
              </div>

              {activeFamily ? (
                <div>
                  <h2 className="text-lg font-semibold text-gray-700">
                    {activeFamily.familyName}
                  </h2>

                  <p className="text-xs text-gray-500 mt-1">
                    You are currently viewing this family.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-gray-600">
                  No active family selected.
                </p>
              )}
            </div>

            {/* OTHER FAMILIES */}

            <div className="flex flex-col gap-3">
              <h2 className="font-semibold text-[#2E5E99]">
                Other Families
              </h2>

              {(() => {
               const otherFamilies = families.filter(
                  (family) => String(family._id) !== String(activeFamily?._id)
                );

                const shouldCollapse = otherFamilies.length > 3;

                const visibleFamilies = shouldCollapse
                  ? otherFamilies.slice(0, 2)
                  : otherFamilies;

                const remainingFamilies = shouldCollapse
                  ? otherFamilies.slice(2)
                  : [];

                const renderFamilyCard = (family) => (
                  <div
                    key={family._id}
                    className=" flex justify-between items-center gap-3  py-4 rounded-2xl"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="bg-[#2E5E99] text-white rounded-full w-10 h-10 flex items-center justify-center shrink-0">
                        <FaUsers />
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-700 truncate">
                          {family.familyName}
                        </h3>

                        <p className="text-xs text-gray-500">
                          {String(family.leader?.id) === String(profile?.id)
                            ? "Family leader"
                            : "Family member"}
                        </p>
                      </div>
                    </div>

                    <Button
                      long={false}
                      primary
                      text={`${switchingFamilyId === String(family._id)?"switching...":"Switch"}`}
                      loading={switchingFamilyId === String(family._id)}
                      onClick={() => handleSwitchFamily(family._id)}
                    />
                  </div>
                );

                return otherFamilies.length > 0 ? (
                  <>
                    {/* ALWAYS VISIBLE FAMILIES */}

                    <div className="flex flex-col gap-3">
                      {visibleFamilies.map(renderFamilyCard)}
                    </div>

                    {/* COLLAPSIBLE FAMILIES */}

                    {shouldCollapse && (
                      <div
                        className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${showAllFamilies
                            ? "grid-rows-[1fr]"
                            : "grid-rows-[0fr]"
                          }`}
                      >
                        <div className="overflow-hidden min-h-0">
                          <div
                            className={`flex flex-col gap-3 transition-all duration-500 ${showAllFamilies
                                ? "opacity-100 translate-y-0"
                                : "opacity-0 -translate-y-3"
                              }`}
                          >
                            {remainingFamilies.map(renderFamilyCard)}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* VIEW ALL / SHOW LESS */}

                    {shouldCollapse && (
                      <button
                        type="button"
                        onClick={() =>
                          setShowAllFamilies((previous) => !previous)
                        }
                        className="self-center flex items-center gap-2 text-xs font-semibold text-[#2E5E99] bg-white/60 hover:bg-white px-4 py-2 rounded-full transition-all duration-300 hover:shadow-sm active:scale-95"
                      >
                        {showAllFamilies
                          ? "Show less"
                          : `View all ${otherFamilies.length} families`}

                        <FaChevronDown
                          className={`transition-transform duration-500 ${showAllFamilies ? "rotate-180" : "rotate-0"
                            }`}
                        />
                      </button>
                    )}
                  </>
                ) : (
                  <small className="text-xs text-gray-500">
                    You don't have any other families.
                  </small>
                );
              })()}
            </div>

            {/* JOIN NEW FAMILY */}

            <div className="py-4 rounded-2xl flex justify-between items-center gap-3">
              <div>
                <h3 className="font-semibold text-[#2E5E99]">
                  Join a New Family
                </h3>

                <p className="text-xs text-gray-500 mt-1">
                  Connect with another family.
                </p>
              </div>

              <Button
                long={false}
                primary
                text="Join family"
                onClick={() => setShowJoinFamily(true)}
              />
            </div>

          </div>
        )}
      </div>


      <div className="flex flex-col gap-5 mt-5">
        <div className="flex justify-between">
          <h1 className="text-xl font-semibold text-[#2E5E99]">
            Account Details
          </h1>

          <button
            onClick={() => setEditDetail(true)}
            className="bg-[#2E5E99] text-gray-50 p-2 px-3 text-xl"
          >
            <FaEdit />
          </button>
        </div>

        {!loaded ? (
          <ProfileAccountDetailSkeleton />
        ) : profile ? (
          <div className="bg-[#D0DDED] flex flex-col gap-2 px-4 py-5 rounded-2xl">
            <p className="flex items-center gap-3 text-gray-600">
              <FaRegEnvelope className="text-lg" />
              {profile.email || "Not provided"}
            </p>

            <p className="flex items-center gap-3 text-gray-600">
              <FaPhoneAlt className="text-lg" />
              {profile.phone || "Not provided"}
            </p>

            <p className="flex items-center gap-3 text-gray-600">
              <FaCalendarCheck className="text-lg" />
              {profile.dob || "Not provided"}
            </p>
          </div>
        ) : (
          <div className="bg-[#D0DDED] px-4 py-5 rounded-2xl text-gray-600">
            Unable to load account details.
          </div>
        )}
      </div>
      <div className="flex flex-col gap-5 mt-5">
        <div className="flex justify-between">
          <h1 className="text-xl font-semibold text-[#2E5E99]">
            Security Setting
          </h1>
        </div>

        {!loaded ? (
          <ProfileAccountDetailSkeleton single />
        ) : (
          <div className="bg-[#D0DDED] flex justify-between gap-2 px-4 py-5 rounded-2xl">
            <p className="flex items-center gap-3 text-gray-600">
              <FaUnlockAlt className="text-lg" />
              Change Password
            </p>

            <div>
              <Button
                long={false}
                primary
                text="Change"
                onClick={handleChangePassword}
              />
            </div>
          </div>
        )}
      </div>

      {/* CONTACT SUPPORT SECTION */}

      <div className="flex flex-col gap-5 mt-5">
        <div className="flex justify-between">
          <h1 className="text-xl font-semibold text-[#2E5E99]">
            You Need Help?
          </h1>
        </div>

        {!loaded ? (
          <ProfileAccountDetailSkeleton />
        ) : (
          <div className="bg-[#D0DDED] flex flex-col gap-4 px-4 py-5 rounded-2xl">
            <div className="flex justify-between gap-2 pb-5 rounded-2xl">
              <p className="flex items-center gap-3 text-gray-600">
                <FaHandsHelping className="text-lg" />
                Contact Support
              </p>

              <Button
                long={false}
                primary
                text="Contact"
                onClick={() => setContactForm(true)}
              />
            </div>

            <div className="flex w-full justify-between">
              <p className="flex items-center gap-3 text-gray-600">
                <FaPhone className="text-lg" />

                <a href="tel:+2348059294675">
                  +234 80 5929 4675
                </a>
              </p>
            </div>

            <div className="flex w-full justify-between">
              <p className="flex items-center gap-3 text-gray-600">
                <FaEnvelope className="text-lg" />

                <a href="mailto:morriscotech@gmail.com">
                  morriscotech@gmail.com
                </a>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* MY EDIT PROFILE PICTURE MODALS STARTS FROM HERE */}
      {editPicture && (
        <div className="fixed inset-0 bg-black/50 md:px-98 z-999 animate-modal px-4 flex justify-center items-center ">
          <div className="bg-[#E9F1FA]  rounded-2xl px-4 py-5 flex flex-col gap-5">
            <div className="text-2xl flex justify-between mb-4">
              <h1 className="text-xl font-semibold text-[#2E5E99]">
                Update Profile Picture
              </h1>
              <button onClick={() => setEditPicture(false)}>
                <FaTimes />
              </button>
            </div>
            <form className="flex flex-col gap-6" onSubmit={handleSubmitImage}>
              <div className="relative w-80">
                <label className="font-semibold " htmlFor="image">
                  Upload Image
                </label>

                <input
                  id="image"
                  type="file"
                  name="image"
                  onChange={(e) => handleImageUpload(e, setProfileImage, showToast)}
                  className="mt-2 w-full md:w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md text-gray-400 flex "
                />
              </div>
              <div>
                <Button primary text="Upload" type="submit" loading={loading} />
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT DETAIL MODAL */}

      {editDetail && (
        <div className="fixed inset-0 bg-black/50 md:px-98 z-999 animate-modal px-4 flex justify-center items-center ">
          <div className="bg-[#E9F1FA] md:justify-center md:items-center rounded-2xl px-4 py-5 flex flex-col gap-5">
            <div className="text-2xl  w-full flex justify-between mb-4">
              <h1 className="text-xl font-semibold text-[#2E5E99]">
                Update Details
              </h1>
              <button onClick={() => setEditDetail(false)}>
                <FaTimes />
              </button>
            </div>
            <form className="flex flex-col gap-6" onSubmit={handleSubmitEditProfile}>
              <div className="relative w-80">
                <input
                  type="text"
                  id="fullName"
                  name="name"
                  value={input.name}
                  onChange={handleInputChange}
                  placeholder=" "
                  className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
                />

                <label
                  htmlFor="fullName"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
                  peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
                  peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
                  peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
                  Full Name
                </label>
              </div>
              <div className="relative w-80">
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={input.email}
                  onChange={handleInputChange}
                  placeholder=" "
                  className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
                />

                <label
                  htmlFor="email"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
                  peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
                  peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
                  peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
                  Email Address
                </label>
              </div>
              <div className="relative w-80">
                <label className="font-semibold" htmlFor="phone">
                  Phone
                </label>
                <PhoneInput
                  defaultCountry="ng"
                  id="phone"
                  name="phone"
                  value={input.phone}
                  onChange={(phone) => setInput((prev) => ({ ...prev, phone, }))}
                  inputClassName="!w-full !h-12 !bg-[#D0DDED] !border-none !outline-none !pl-3 !text-sm"
                  countrySelectorStyleProps={{
                    buttonClassName: "!bg-[#D0DDED] !border-none !h-12",
                  }}
                />
              </div>
              <div className="flex w-80 justify-between gap-4  items-end">
                <div className="relative flex w-full    flex-col">
                  <label className="font-semibold" htmlFor="dob">
                    D.O.B
                  </label>
                  <input
                    type="date"
                    name="dob"
                    value={input.dob}
                    onChange={handleInputChange}
                    className="bg-[#D0DDED] h-12 px-3 "
                    id="dob"
                  />
                </div>


              </div>

              <div>
                <Button primary text="Save Change" type="submit" loading={loading} />
              </div>
            </form>
          </div>

        </div>
      )}
      {contactForm && (
        <div className="fixed inset-0 bg-black/50 px-10 z-999 animate-modal flex justify-center items-center ">
          <ContactSupportForm setContactForm={setContactForm} />
        </div>
      )}
      {showJoinFamily && (
        <div >
          <JoinFamilyPage
            isModal
            onClose={() => setShowJoinFamily(false)}
          />
        </div>
      )}
    </div>
  );
};

export default MyProfilePage;






















// import { useEffect, useState } from "react";
// import { PhoneInput } from "react-international-phone";
// import { useContext } from "react";
// import FamilyContext from "../context/FamilyContext";
// import { FaUsers, FaChevronDown } from "react-icons/fa";
// import {
//   FaCalendarCheck,
//   FaEdit,
//   FaUnlockAlt,
//   FaPhoneAlt,
//   FaRegEnvelope,
//   FaTimes,
//   FaPhone,
//   FaEnvelope,
//   FaHandsHelping,
//   FaDoorOpen,
// } from "react-icons/fa";
// import ProfileCard from "../component/ProfileCard";
// import PageTitleCard from "../component/PageTitleCard";
// import ProfileCardSkeleton from "../component/loaders/skeletonComponent/ProfileCardSkeleton";
// import Button from "../component/Button";
// import { useNavigate } from "react-router-dom";
// import { handleImageUpload } from "../utilities/imageUpload";
// import baseUrl from "../utilities/BaseURL";
// import { apiFetch } from "../utilities/apiRequest";
// import ContactSupportForm from "../component/forms/ContactSupportForm";
// import { useToast } from "../context/ToastContext";
// import ProfileAccountDetailSkeleton from "../component/loaders/skeletonComponent/profileAccountDetailSkeleton";
// import JoinFamilyPage from "./JoinFamilyPage";

// const MyProfilePage = () => {
//   const navigate = useNavigate();
//   const {
//     families = [],
//     selectedFamilyId,
//     setSelectedFamilyId,
//     selectedFamily,
//   } = useContext(FamilyContext);
//   const [editPicture, setEditPicture] = useState(false);
//   const [editDetail, setEditDetail] = useState(false);
//   const [loaded, setLoaded] = useState(false);
//   const [profile, setProfile] = useState(null);
//   const [showAllFamilies, setShowAllFamilies] = useState(false);

//   const [input, setInput] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     dob: "",
//   });

//   const [profileImage, setProfileImage] = useState({ image: null });
//   const { showToast } = useToast()
//   const [loading, setLoading] = useState(false)
//   const [contactForm, setContactForm] = useState(false)
//   const [showJoinFamily, setShowJoinFamily] = useState(false);


//   useEffect(() => {
//     const fetchUserDetail = async () => {
//       try {
//         const request = await apiFetch(`${baseUrl}/user/my-profile`, {
//           method: "GET",
//           credentials: "include",
//           headers: {
//             "Content-Type": "application/json",
//           },
//         });

//         const res = await request.json();

//         if (!request.ok || res.success === false) {
//           throw new Error(res.message || "Unable to fetch profile details.");
//         }

//         const userData = res.data?.user || res.data;

//         if (!userData) {
//           throw new Error("User profile data was not returned.");
//         }

//         const calculateAge = (dateOfBirth) => {
//           if (!dateOfBirth) return "";

//           const birthDate = new Date(dateOfBirth);

//           if (Number.isNaN(birthDate.getTime())) return "";

//           const today = new Date();

//           let age = today.getFullYear() - birthDate.getFullYear();

//           const hasHadBirthdayThisYear =
//             today.getMonth() > birthDate.getMonth() ||
//             (today.getMonth() === birthDate.getMonth() &&
//               today.getDate() >= birthDate.getDate());

//           if (!hasHadBirthdayThisYear) {
//             age--;
//           }

//           return age;
//         };

//         const formatDateOfBirth = (dateOfBirth) => {
//           if (!dateOfBirth) return "";

//           const date = new Date(dateOfBirth);

//           if (Number.isNaN(date.getTime())) return "";

//           const day = String(date.getDate()).padStart(2, "0");

//           const month = date.toLocaleDateString("en-US", {
//             month: "short",
//           });

//           const year = date.getFullYear();

//           return `${day}, ${month}. ${year}`;
//         };

//         const userDetail = {
//           id: userData._id || userData.id,
//           name: userData.name || userData.username || "",
//           email: userData.email || "",
//           phone: userData.phone || "",
//           gender: userData.gender || "",
//           dob: formatDateOfBirth(userData.dob),
//           rawDob: userData.dob || "",
//           image:
//             userData.image?.imageUrl ||
//             userData.imageUrl ||
//             userData.image ||
//             "",
//           age: calculateAge(userData.dob),
//         };

//         setProfile(userDetail);

//         setInput({
//           name: userData.name || userData.username || "",
//           email: userData.email || "",
//           phone: userData.phone || "",
//           dob: userData.dob || "",
//         });
//       } catch (error) {
//         showToast({
//           status: "error",
//           message: error.message || "Unable to fetch profile details.",
//           duration: 5000,
//         });
//       } finally {
//         setLoaded(true);
//       }
//     };

//     fetchUserDetail();
//   }, []);

//   const handleLogout = async () => {
//     try {
//       const response = await apiFetch(`${baseUrl}/auth/logout`, { method: "POST" });
//       const result = await response.json();
//       if (!response.ok) throw new Error(result.message || "Unable to log out. Please try again.");
//       showToast({
//         status: "success",
//         message: "logout successful",
//         duration: 5000
//       })
//       navigate("/login", { replace: true });
//     } catch (error) {

//       showToast({
//         status: "error",
//         message: error.message || "Unable to log out. Please try again.",
//         duration: 5000
//       })
//     }
//   };

//   const handleChangePassword = () => {
//     const email = profile?.email;

//     if (!email) {
//       showToast({
//         status: "error",
//         message: "Unable to retrieve your email address.",
//         duration: 5000,
//       });

//       return;
//     }

//     localStorage.setItem("email", email);
//     navigate("/forget-password");
//   };

//   const handleInputChange = (event) => {
//     const name = event.target.name;
//     const value = event.target.value;
//     setInput((prev) => ({ ...prev, [name]: value }));
//   };

//   // handle image submission
//   const handleSubmitImage = (event) => {
//     event.preventDefault();
//     setLoading(true);

//     if (profileImage.image == null) {
//       showToast({
//         status: "error",
//         message: "No image selected!",
//         duration: 5000,
//       });

//       setLoading(false);
//       return;
//     }

//     const uploadImage = async () => {
//       const formData = new FormData();

//       formData.append("image", profileImage.image);

//       try {
//         const request = await apiFetch(
//           `${baseUrl}/user/update-profile-image`,
//           {
//             method: "PUT",
//             body: formData,
//           }
//         );

//         const res = await request.json();

//         if (res.status === "success") {
//           const updatedImage =
//             res.data?.image?.imageUrl ||
//             res.data?.imageUrl ||
//             res.data?.image ||
//             profileImage.image;

//           setProfile((prevProfile) => ({
//             ...prevProfile,
//             image: updatedImage,
//           }));

//           showToast({
//             status: "success",
//             message: res.message,
//             duration: 5000,
//           });

//           setLoading(false);
//           setEditPicture(false);
//           return;
//         }

//         showToast({
//           status: "error",
//           message: res.message,
//           duration: 5000,
//         });

//         setLoading(false);
//       } catch (error) {
//         showToast({
//           status: "error",
//           message: error.message,
//           duration: 5000,
//         });

//         setLoading(false);
//       }
//     };

//     uploadImage();
//   };

//   // handle edit profile details submission
//   const handleSubmitEditProfile = (event) => {
//     event.preventDefault();
//     setLoading(true)

//     if (
//       input.name === profile?.name &&
//       input.email === profile?.email &&
//       input.phone === profile?.phone &&
//       input.dob === profile?.rawDob
//     ) {
//       showToast({
//         status: "error",
//         message: "No changes made",
//         duration: 5000,
//       });

//       setLoading(false);
//       return;
//     }
//     const saveEditedProfileChanges = async () => {
//       const data = {
//         newName: input.name,
//         newEmail: input.email,
//         newPhoneNumber: input.phone,
//         newDob: input.dob
//       }

//       try {
//         const request = await apiFetch(`${baseUrl}/user/edit-profile`, {
//           method: "PUT",
//           headers: {
//             "content-Type": "application/json"
//           },
//           body: JSON.stringify(data)
//         })

//         const res = await request.json();

//         if (res.status === "success") {
//           location.reload()

//           showToast({
//             status: "success",
//             message: res.message,
//             duration: 5000
//           })
//           setLoading(false)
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
//           message: error.message,
//           duration: 5000
//         })

//         setLoading(false)
//         return
//       }
//     }

//     saveEditedProfileChanges()

//   }

//   return (
//     <div className="px-4 py-5 pb-44 md:pb-10 flex flex-col gap-5">
//       <div>
//         <div className="flex items-start justify-between ">
//           <PageTitleCard forProfile title="My Profile" />
//           <button onClick={handleLogout} className="flex flex-col items-center ">
//             <div className="bg-red-600 text-gray-200 p-1 rounded-full">
//               <FaDoorOpen className="text-xl " />
//             </div>
//             <span className="text-sm font-extralight text-gray-500"><small>Logout</small></span>
//           </button>
//         </div>

//         {loaded ? (
//           <div className="-mt-13">
//             <ProfileCard
//               profile
//               user={profile}
//               onClick={() => setEditPicture(true)}
//             />
//           </div>
//         ) : (
//           <div className="-mt-13">
//             <ProfileCardSkeleton />
//           </div>
//         )}
//       </div>


//       {/* FAMILIES SECTION */}


//       <div className="flex flex-col gap-5 mt-5">
//         <div className="flex justify-between items-center">
//           <h1 className="text-xl font-semibold text-[#2E5E99]">
//             Families
//           </h1>

//           <FaUsers className="text-xl text-[#2E5E99]" />
//         </div>

//         {!loaded ? (
//           <ProfileAccountDetailSkeleton />
//         ) : (
//           <div className="flex flex-col gap-7 bg-[#D0DDED] px-4 py-5 rounded-2xl">

//             {/* ACTIVE FAMILY */}

//             <div>
//               <div className="flex justify-between items-center">
//                 <p className="text-sm font-semibold text-[#2E5E99]">
//                   Active Family
//                 </p>

//                 <span className="text-xs bg-[#2E5E99] text-white px-3 py-1 rounded-full">
//                   Active
//                 </span>
//               </div>

//               {selectedFamily ? (
//                 <div>
//                   <h2 className="text-lg font-semibold text-gray-700">
//                     {selectedFamily.familyName}
//                   </h2>

//                   <p className="text-xs text-gray-500 mt-1">
//                     You are currently viewing this family.
//                   </p>
//                 </div>
//               ) : (
//                 <p className="text-xs text-gray-600">
//                   No active family selected.
//                 </p>
//               )}
//             </div>

//             {/* OTHER FAMILIES */}

//             <div className="flex flex-col gap-3">
//               <h2 className="font-semibold text-[#2E5E99]">
//                 Other Families
//               </h2>

//               {(() => {
//                 const otherFamilies = families.filter(
//                   (family) => family._id !== selectedFamilyId
//                 );

//                 const shouldCollapse = otherFamilies.length > 3;

//                 const visibleFamilies = shouldCollapse
//                   ? otherFamilies.slice(0, 2)
//                   : otherFamilies;

//                 const remainingFamilies = shouldCollapse
//                   ? otherFamilies.slice(2)
//                   : [];

//                 const renderFamilyCard = (family) => (
//                   <div
//                     key={family._id}
//                     className=" flex justify-between items-center gap-3 px-4 py-4 rounded-2xl"
//                   >
//                     <div className="flex items-center gap-3 min-w-0">
//                       <div className="bg-[#2E5E99] text-white rounded-full w-10 h-10 flex items-center justify-center shrink-0">
//                         <FaUsers />
//                       </div>

//                       <div className="min-w-0">
//                         <h3 className="font-semibold text-gray-700 truncate">
//                           {family.familyName}
//                         </h3>

//                         <p className="text-xs text-gray-500">
//                           {String(family.leader?.id) === String(profile?.id)
//                             ? "Family leader"
//                             : "Family member"}
//                         </p>
//                       </div>
//                     </div>

//                     <Button
//                       long={false}
//                       primary
//                       text="Switch To"
//                       onClick={() => setSelectedFamilyId(family._id)}
//                     />
//                   </div>
//                 );

//                 return otherFamilies.length > 0 ? (
//                   <>
//                     {/* ALWAYS VISIBLE FAMILIES */}

//                     <div className="flex flex-col gap-3">
//                       {visibleFamilies.map(renderFamilyCard)}
//                     </div>

//                     {/* COLLAPSIBLE FAMILIES */}

//                     {shouldCollapse && (
//                       <div
//                         className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${showAllFamilies
//                             ? "grid-rows-[1fr]"
//                             : "grid-rows-[0fr]"
//                           }`}
//                       >
//                         <div className="overflow-hidden min-h-0">
//                           <div
//                             className={`flex flex-col gap-3 transition-all duration-500 ${showAllFamilies
//                                 ? "opacity-100 translate-y-0"
//                                 : "opacity-0 -translate-y-3"
//                               }`}
//                           >
//                             {remainingFamilies.map(renderFamilyCard)}
//                           </div>
//                         </div>
//                       </div>
//                     )}

//                     {/* VIEW ALL / SHOW LESS */}

//                     {shouldCollapse && (
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setShowAllFamilies((previous) => !previous)
//                         }
//                         className="self-center flex items-center gap-2 text-xs font-semibold text-[#2E5E99] bg-white/60 hover:bg-white px-4 py-2 rounded-full transition-all duration-300 hover:shadow-sm active:scale-95"
//                       >
//                         {showAllFamilies
//                           ? "Show less"
//                           : `View all ${otherFamilies.length} families`}

//                         <FaChevronDown
//                           className={`transition-transform duration-500 ${showAllFamilies ? "rotate-180" : "rotate-0"
//                             }`}
//                         />
//                       </button>
//                     )}
//                   </>
//                 ) : (
//                   <small className="text-xs text-gray-500">
//                     You don't have any other families.
//                   </small>
//                 );
//               })()}
//             </div>

//             {/* JOIN NEW FAMILY */}

//             <div className="py-4 rounded-2xl flex justify-between items-center gap-3">
//               <div>
//                 <h3 className="font-semibold text-[#2E5E99]">
//                   Join a New Family
//                 </h3>

//                 <p className="text-xs text-gray-500 mt-1">
//                   Connect with another family.
//                 </p>
//               </div>

//               <Button
//                 long={false}
//                 primary
//                 text="Join family"
//                 onClick={() => setShowJoinFamily(true)}
//               />
//             </div>

//           </div>
//         )}
//       </div>


//       <div className="flex flex-col gap-5 mt-5">
//         <div className="flex justify-between">
//           <h1 className="text-xl font-semibold text-[#2E5E99]">
//             Account Details
//           </h1>

//           <button
//             onClick={() => setEditDetail(true)}
//             className="bg-[#2E5E99] text-gray-50 p-2 px-3 text-xl"
//           >
//             <FaEdit />
//           </button>
//         </div>

//         {!loaded ? (
//           <ProfileAccountDetailSkeleton />
//         ) : profile ? (
//           <div className="bg-[#D0DDED] flex flex-col gap-2 px-4 py-5 rounded-2xl">
//             <p className="flex items-center gap-3 text-gray-600">
//               <FaRegEnvelope className="text-lg" />
//               {profile.email || "Not provided"}
//             </p>

//             <p className="flex items-center gap-3 text-gray-600">
//               <FaPhoneAlt className="text-lg" />
//               {profile.phone || "Not provided"}
//             </p>

//             <p className="flex items-center gap-3 text-gray-600">
//               <FaCalendarCheck className="text-lg" />
//               {profile.dob || "Not provided"}
//             </p>
//           </div>
//         ) : (
//           <div className="bg-[#D0DDED] px-4 py-5 rounded-2xl text-gray-600">
//             Unable to load account details.
//           </div>
//         )}
//       </div>
//       <div className="flex flex-col gap-5 mt-5">
//         <div className="flex justify-between">
//           <h1 className="text-xl font-semibold text-[#2E5E99]">
//             Security Setting
//           </h1>
//         </div>

//         {!loaded ? (
//           <ProfileAccountDetailSkeleton single />
//         ) : (
//           <div className="bg-[#D0DDED] flex justify-between gap-2 px-4 py-5 rounded-2xl">
//             <p className="flex items-center gap-3 text-gray-600">
//               <FaUnlockAlt className="text-lg" />
//               Change Password
//             </p>

//             <div>
//               <Button
//                 long={false}
//                 primary
//                 text="Change"
//                 onClick={handleChangePassword}
//               />
//             </div>
//           </div>
//         )}
//       </div>

//       {/* CONTACT SUPPORT SECTION */}

//       <div className="flex flex-col gap-5 mt-5">
//         <div className="flex justify-between">
//           <h1 className="text-xl font-semibold text-[#2E5E99]">
//             You Need Help?
//           </h1>
//         </div>

//         {!loaded ? (
//           <ProfileAccountDetailSkeleton />
//         ) : (
//           <div className="bg-[#D0DDED] flex flex-col gap-4 px-4 py-5 rounded-2xl">
//             <div className="flex justify-between gap-2 pb-5 rounded-2xl">
//               <p className="flex items-center gap-3 text-gray-600">
//                 <FaHandsHelping className="text-lg" />
//                 Contact Support
//               </p>

//               <Button
//                 long={false}
//                 primary
//                 text="Contact"
//                 onClick={() => setContactForm(true)}
//               />
//             </div>

//             <div className="flex w-full justify-between">
//               <p className="flex items-center gap-3 text-gray-600">
//                 <FaPhone className="text-lg" />

//                 <a href="tel:+2348059294675">
//                   +234 80 5929 4675
//                 </a>
//               </p>
//             </div>

//             <div className="flex w-full justify-between">
//               <p className="flex items-center gap-3 text-gray-600">
//                 <FaEnvelope className="text-lg" />

//                 <a href="mailto:morriscotech@gmail.com">
//                   morriscotech@gmail.com
//                 </a>
//               </p>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* MY EDIT PROFILE PICTURE MODALS STARTS FROM HERE */}
//       {editPicture && (
//         <div className="fixed inset-0 bg-black/50 md:px-98 z-999 animate-modal px-4 flex justify-center items-center ">
//           <div className="bg-[#E9F1FA]  rounded-2xl px-4 py-5 flex flex-col gap-5">
//             <div className="text-2xl flex justify-between mb-4">
//               <h1 className="text-xl font-semibold text-[#2E5E99]">
//                 Update Profile Picture
//               </h1>
//               <button onClick={() => setEditPicture(false)}>
//                 <FaTimes />
//               </button>
//             </div>
//             <form className="flex flex-col gap-6" onSubmit={handleSubmitImage}>
//               <div className="relative w-80">
//                 <label className="font-semibold " htmlFor="image">
//                   Upload Image
//                 </label>

//                 <input
//                   id="image"
//                   type="file"
//                   name="image"
//                   onChange={(e) => handleImageUpload(e, setProfileImage, showToast)}
//                   className="mt-2 w-full md:w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md text-gray-400 flex "
//                 />
//               </div>
//               <div>
//                 <Button primary text="Upload" type="submit" loading={loading} />
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* EDIT DETAIL MODAL */}

//       {editDetail && (
//         <div className="fixed inset-0 bg-black/50 md:px-98 z-999 animate-modal px-4 flex justify-center items-center ">
//           <div className="bg-[#E9F1FA] md:justify-center md:items-center rounded-2xl px-4 py-5 flex flex-col gap-5">
//             <div className="text-2xl  w-full flex justify-between mb-4">
//               <h1 className="text-xl font-semibold text-[#2E5E99]">
//                 Update Details
//               </h1>
//               <button onClick={() => setEditDetail(false)}>
//                 <FaTimes />
//               </button>
//             </div>
//             <form className="flex flex-col gap-6" onSubmit={handleSubmitEditProfile}>
//               <div className="relative w-80">
//                 <input
//                   type="text"
//                   id="fullName"
//                   name="name"
//                   value={input.name}
//                   onChange={handleInputChange}
//                   placeholder=" "
//                   className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
//                 />

//                 <label
//                   htmlFor="fullName"
//                   className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
//                   peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
//                   peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
//                   peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
//                   Full Name
//                 </label>
//               </div>
//               <div className="relative w-80">
//                 <input
//                   type="email"
//                   id="email"
//                   name="email"
//                   value={input.email}
//                   onChange={handleInputChange}
//                   placeholder=" "
//                   className="peer w-full h-12 px-3 bg-[#D0DDED] font-light outline-none border border-transparent  rounded-md"
//                 />

//                 <label
//                   htmlFor="email"
//                   className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 transition-all duration-200 pointer-events-none
//                   peer-focus:top-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-blue-500  peer-focus:px-1 peer-focus:-translate-y-1/2
//                   peer-not-placeholder-shown:top-0 peer-not-placeholder-shown:text-xs peer-not-placeholder-shown:font-semibold peer-not-placeholder-shown:text-blue-500
//                   peer-not-placeholder-shown:px-1 peer-not-placeholder-shown:-translate-y-1/2">
//                   Email Address
//                 </label>
//               </div>
//               <div className="relative w-80">
//                 <label className="font-semibold" htmlFor="phone">
//                   Phone
//                 </label>
//                 <PhoneInput
//                   defaultCountry="ng"
//                   id="phone"
//                   name="phone"
//                   value={input.phone}
//                   onChange={(phone) => setInput((prev) => ({ ...prev, phone, }))}
//                   inputClassName="!w-full !h-12 !bg-[#D0DDED] !border-none !outline-none !pl-3 !text-sm"
//                   countrySelectorStyleProps={{
//                     buttonClassName: "!bg-[#D0DDED] !border-none !h-12",
//                   }}
//                 />
//               </div>
//               <div className="flex w-80 justify-between gap-4  items-end">
//                 <div className="relative flex w-full    flex-col">
//                   <label className="font-semibold" htmlFor="dob">
//                     D.O.B
//                   </label>
//                   <input
//                     type="date"
//                     name="dob"
//                     value={input.dob}
//                     onChange={handleInputChange}
//                     className="bg-[#D0DDED] h-12 px-3 "
//                     id="dob"
//                   />
//                 </div>


//               </div>

//               <div>
//                 <Button primary text="Save Change" type="submit" loading={loading} />
//               </div>
//             </form>
//           </div>

//         </div>
//       )}
//       {contactForm && (
//         <div className="fixed inset-0 bg-black/50 px-10 z-999 animate-modal flex justify-center items-center ">
//           <ContactSupportForm setContactForm={setContactForm} />
//         </div>
//       )}
//       {showJoinFamily && (
//         <div >
//           <JoinFamilyPage
//             isModal
//             onClose={() => setShowJoinFamily(false)}
//           />
//         </div>
//       )}
//     </div>
//   );
// };

// export default MyProfilePage;