import { createAsyncThunk } from "@reduxjs/toolkit";
import { publicInstance } from "services/api/axios";
import privateInstance from "services/api/axios";

import type { OrderModel } from "../../slices/orders/models";
import type { OrdersParamsProps, UpdateOrderProps } from "./models";

export const ordersFetchData = createAsyncThunk<OrderModel, OrdersParamsProps>(
  "orders/actionFetchData",
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await privateInstance.post("/orders/", params);

      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data ?? { message: err.message });
    }
  },
);

// Own action type: sharing "orders/actionFetchData" made the slice treat a payment like placing a
// new order (wiping order data on pending and storing the wrong payload on success).
export const updateOrder = createAsyncThunk<OrderModel, UpdateOrderProps, { rejectValue: { message: string } }>(
  "orders/updateOrder",
  async ({ orderId, params }, { rejectWithValue }) => {
    try {
      const { data } = await privateInstance.put(`/orders/${orderId}`, params);

      return data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data ?? { message: error.message });
    }
  },
);
