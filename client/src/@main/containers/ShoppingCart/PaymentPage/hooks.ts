import { updateOrder } from "@main/store/actions/orders/ordersActions";
import { clearCart } from "@main/store/slices/cart/cartSlice";
import { clearOrderData } from "@main/store/slices/orders/ordersSlice";
import { useStoreDispatch } from "hooks/use-store-dispatch";
import { useUserData } from "hooks/use-user-data";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useStoreSelector } from "shared/hooks/global/use-store-selector";
import { LoadingStatus } from "shared/models/modal.models";
import { SessionStorage } from "utils/session-storage";

import { deleteCart } from "../../../store/actions/cart/cartActions";
import type { SubmitPaymentProps } from "./models";

export const usePaymentPage = () => {
  const dispatch = useStoreDispatch();
  const navigate = useNavigate();

  const [modal, setModal] = useState(false);

  const orderData = useStoreSelector(state => state.orders.data);
  const loadingStatus = useStoreSelector(state => state.orders.status);

  const { user } = useUserData();

  const handleCleanOrder = () => {
    dispatch(clearOrderData());
    SessionStorage.removeDiscountToken();
    SessionStorage.removeActiveDiscount();
    setModal(true);
  };

  const handleCloseModal = () => {
    setModal(false);
    navigate("/");
  };

  // Submit form handler
  const handleSubmit = async ({ resetForm }: SubmitPaymentProps) => {
    // No order to pay for (e.g. page reloaded / session expired) — tell the user instead of doing nothing.
    if (!orderData?.orderId) {
      toast.error("Your order details were not found. Please enter your delivery details again.");
      navigate("/address-details");
      return;
    }

    const response = await dispatch(
      updateOrder({
        orderId: orderData.orderId,
        params: {
          email: user?.email || orderData.orderDetails.email,
          paymentStatus: "paid",
        },
      }),
    );

    // Failed: keep the order, cart and form so the customer can try again.
    if (updateOrder.rejected.match(response)) {
      toast.error(response.payload?.message || "Payment failed. Please try again.");
      return;
    }

    // Succeeded: only now clear the cart and order, and show the thank-you modal.
    if (user) {
      dispatch(deleteCart());
    } else {
      dispatch(clearCart());
    }

    handleCleanOrder();
    resetForm();
  };

  useEffect(
    function handleBodyScroll() {
      if (loadingStatus === LoadingStatus.loading) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }

      return () => {
        document.body.style.overflow = "";
      };
    },
    [loadingStatus],
  );

  return { modal, handleCloseModal, handleSubmit, loadingStatus };
};
