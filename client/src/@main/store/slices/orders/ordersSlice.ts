import { createSlice } from "@reduxjs/toolkit";
import { AxiosError } from "axios";
import { LoadingStatus } from "shared/models/modal.models";

import { ordersFetchData, updateOrder } from "../../actions/orders/ordersActions";
import type { InitialOrderState, OrderModel } from "./models";

const initialState: InitialOrderState = {
  data: null,
  status: LoadingStatus.idle,
  error: null,
};

const ordersReducer = createSlice({
  name: "orders",
  initialState,

  reducers: {
    clearOrderData: state => {
      state.data = null;
    },
  },

  extraReducers: builder => {
    builder.addCase(ordersFetchData.pending, state => {
      state.status = LoadingStatus.loading;
      state.data = null;
    });

    builder.addCase(ordersFetchData.fulfilled, (state, { payload }: { payload: OrderModel }) => {
      state.status = LoadingStatus.loaded;
      state.data = payload;
      state.error = null;
    });

    builder.addCase(ordersFetchData.rejected, (state, { payload }) => {
      state.status = LoadingStatus.error;

      state.error = payload as AxiosError;
    });

    // Payment: keep the order data while paying, so a failed payment can be retried.
    builder.addCase(updateOrder.pending, state => {
      state.status = LoadingStatus.loading;
      state.error = null;
    });

    builder.addCase(updateOrder.fulfilled, state => {
      state.status = LoadingStatus.loaded;
    });

    builder.addCase(updateOrder.rejected, (state, { payload }) => {
      state.status = LoadingStatus.error;
      state.error = payload as AxiosError;
    });
  },
});

export const { clearOrderData } = ordersReducer.actions;

export default ordersReducer.reducer;
