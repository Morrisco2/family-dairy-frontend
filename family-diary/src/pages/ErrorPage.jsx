import { useEffect } from "react";
import {
  useNavigate,
  useRouteError,
  isRouteErrorResponse,
} from "react-router-dom";
import Button from "../component/Button";

const ErrorPage = () => {
  const error = useRouteError();
  const navigate = useNavigate();



  useEffect(() => {
    // Keep technical error details available for debugging.
    console.error("Family Diary Application Error:", error);
  }, [error]);

  let statusCode = 500;
  let errorTitle = "Something went wrong";
  let errorMessage =
    "We're sorry, but something unexpected happened. Please try again.";

  if (isRouteErrorResponse(error)) {
    statusCode = error.status;

    if (error.status === 404) {
      errorTitle = "Page not found";
      errorMessage =
        "The page you're looking for doesn't exist or may have been moved.";
    } else if (error.status === 403) {
      errorTitle = "Access denied";
      errorMessage =
        "You don't have permission to access this page.";
    } else if (error.status === 401) {
      errorTitle = "Authentication required";
      errorMessage =
        "Your session may have expired. Please sign in again.";
    } else {
      errorTitle = error.statusText || "Something went wrong";
      errorMessage =
        "We couldn't complete your request. Please try again.";
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-xl text-center">

        {/* Application Logo */}
        <div className="flex justify-center mb-10">
          <div className="flex items-center gap-2 flex-col">
            <div className="p-5 bg-gray-50 w-30 rounded-full shadow-xl shadow-gray-100 flex justify-center items-center">
              <img src="./public/images/logo.png" alt="" className="h-16" />
            </div>
            <span className="text-2xl font-bold text-slate-800">
              Family <span className="text-[#2E5E99]">Diary</span>
            </span>
          </div>
        </div>


        {/* Error Information */}
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-800 mb-4">
          {errorTitle}
        </h1>

        <p className="text-slate-500 text-base sm:text-lg leading-relaxed max-w-md mx-auto mb-8">
          {errorMessage}
        </p>

        {/* Technical information for development only */}
        {import.meta.env.DEV && error && (
          <div className="text-left mb-8 p-4 rounded-xl bg-slate-100 border border-slate-200">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              DEVELOPMENT ERROR DETAILS
            </p>

            <p className="text-sm text-red-600 break-words">
              {error.message || error.statusText || "Unknown error"}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">

     
          <div className=" w-full">
            <Button long={true} text="Go back" primary  onClick={() => navigate("/dashboard")} />
          </div>
          <div className=" w-full">
            <Button long={true} text="Try Again" onClick={() => window.location.reload()}/>
          </div>
        </div>

        <p className="text-sm text-slate-400 mt-12">
          If this problem persists, please contact the Family Diary support team.
        </p>

      </div>
    </div>
  );
};

export default ErrorPage;