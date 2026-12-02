import {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState({
    show: false,
    status: "success",
    message: "",
    duration: 3000,
  });

  const showToast = useCallback(
    ({
      status = "success",
      message = "",
      duration = 3000,
    }) => {
      setToast({
        show: true,
        status,
        message,
        duration,
      });
    },
    []
  );

  const closeToast = useCallback(() => {
    setToast((previous) => ({
      ...previous,
      show: false,
    }));
  }, []);

  return (
    <ToastContext.Provider
      value={{
        toast,
        showToast,
        closeToast,
      }}
    >
      {children}
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error(
      "useToast must be used within a ToastProvider"
    );
  }

  return context;
};
