import {
  createBrowserRouter,
  createRoutesFromElements,
  RouterProvider,
  Route,
} from "react-router-dom";
import { ToastProvider, useToast } from "./context/ToastContext";
import AlertToaster from "./component/toasters/AlertToaster";

import NetworkProvider from "./component/network/NetworkProvider";

import AnimatedLayout from "./layouts/AnimatedLayout";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import JoinFamilyPage from "./pages/JoinFamilyPage";
import HomePage from "./pages/HomePage";
import FogorttenPassword from "./component/forms/FogorttenPassword";
import ResetPAssword from "./component/forms/ResetPAssword";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./layouts/DashboardLayout";
import FamilyMemberPage from "./pages/FamilyMemberPage";
import EventsPage from "./pages/EventsPage";
import AddFamilyMember from "./component/AddFamilyMember";
import NotificationPage from "./pages/NotificationPage";
import HistoryPage from "./pages/HistoryPage";
import MyProfilePage from "./pages/MyProfilePage";
import NetworkBanner from "./component/network/NetworkBanner";
import LegalAndPolicies from "./pages/legal/LegalAndPolicies";
import RequireNoFamily from "./component/guards/RequireNoFamily";
import RequireApprovedFamily from "./component/guards/RequireApprovedFamily";

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route>
      <Route element={<AnimatedLayout />}>
        <Route path="/" index element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forget-password" element={<FogorttenPassword />} />
        <Route path="/reset-password" element={<ResetPAssword />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route element={<RequireNoFamily />}>
          <Route path="/join-family" element={<JoinFamilyPage />} />
        </Route>
        <Route path="/legal" element={<LegalAndPolicies />} />
      </Route>
      <Route element={<RequireApprovedFamily />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route element={<AnimatedLayout />}>
            <Route index element={<HomePage />} />
            <Route path="members" element={<FamilyMemberPage />} />
            <Route path="events" element={<EventsPage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="add-member" element={<AddFamilyMember />} />
            <Route path="notification" element={<NotificationPage />} />
            <Route path="my-profile" element={<MyProfilePage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
);

function GlobalAlertToaster() {
  const { toast, closeToast } = useToast();

  return (
    <AlertToaster
      show={toast.show}
      status={toast.status}
      message={toast.message}
      duration={toast.duration}
      onClose={closeToast}
    />
  );
}


function App() {
  return (
    <NetworkProvider>
      <ToastProvider>
        <NetworkBanner />

        <GlobalAlertToaster />

        <div className=" min-h-screen touch-pan-y md:px-52 lg:px-80 flex justify-center">
          <RouterProvider router={router} />
        </div>
      </ToastProvider>
    </NetworkProvider>
  );
}


export default App;

// import { useState } from "react";
// import {
//   Route,
//   createBrowserRouter,
//   createRoutesFromElements,
//   RouterProvider,
// } from "react-router-dom";

// import LandingPage from "./pages/LandingPage";
// import EmptyState from "./EmptyState";
// import LoginPage from "./pages/LoginPage";
// import RegisterPage from "./pages/RegisterPage";
// import JoinFamilyPage from "./pages/JoinFamilyPage";
// import HomePage from "./pages/HomePage";
// import AnimatedRoutes from "./utilities/AnimatedRoutes";

// function App() {
//   const router = createBrowserRouter(
//     createRoutesFromElements(
//       <Route element={<AnimatedRoutes />}>
//         <Route path="/">
//           <Route index element={<LandingPage />} />
//           <Route path="login" element={<LoginPage />} />
//           <Route path="register" element={<RegisterPage />} />
//           <Route path="join-family" element={<JoinFamilyPage />} />
//           <Route path="home" element={<HomePage />} />
//         </Route>
//       </Route>,
//     ),
//   );

//   return (
//     <RouterProvider router={router} />
//   );
// }

// export default App;
