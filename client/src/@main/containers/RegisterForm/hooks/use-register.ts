import { registerFetchData } from "@main/store/actions/registrationActions";
import { useStoreDispatch } from "hooks/use-store-dispatch";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import { resendEmailLink } from "services/api/resendLink";


import type { SubmitProps } from "../models";
export const useRegister = () => {
  const dispatch = useStoreDispatch();

  const [searchParams, setSearchParams] = useSearchParams();
  const [errorMessage, setErrorMessage] = useState("");
  const [open, setOpen] = useState(false);
  // Kept separately because the form is reset after success, but "Resend email" still needs the address.
  const [registeredEmail, setRegisteredEmail] = useState("");

  const currentTab = searchParams.get("tab") || "login";

  const navigate = useNavigate();

  const handleNavigate = (path: string) => {
    setSearchParams(searchParameters => {
      searchParameters.set("tab", path);
      return searchParameters;
    });
  };
  // form submit handler
  const handleFormSubmit = async ({ values, resetForm }: SubmitProps) => {
    try {
      await dispatch(registerFetchData(values)).unwrap();

      // Success: show the "verify your email" modal and clear the form.
      setErrorMessage("");
      setRegisteredEmail(values.email);
      setOpen(true);
      resetForm();
    } catch (error: any) {
      setErrorMessage(error.message);
      console.error(error);
    }
  };

  const handleModalClose = () => {
    setOpen(false);
    navigate("/");
  };

  // resend email link handler — uses the address that was just registered
  const handleResendLink = async () => {
    try {
      const response = await resendEmailLink(registeredEmail);

      if (response.status === 200) {
        toast.success("The mail was resent!");
        handleModalClose();
      }
    } catch (error) {
      toast.error("Something went wrong, try again");
      console.error(error);
    }
  };

  return { handleModalClose, handleNavigate, currentTab, handleFormSubmit, open, handleResendLink, errorMessage };
};
