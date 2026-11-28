import type { AddressProps } from "@profile/containers/AdressDetails/models";
import type { ProductModels } from "shared/models/products.models";

export type OrdersParamsProps = {
  customerId: string | null;
  products: ProductModels[];
  orderId: string;
  totalSum: number;
} & AddressProps;

export type SubmitProps = {
  values: AddressProps;
  resetForm: () => void;
};

export type UpdateOrderProps = {
  orderId: string;
  // The confirmation email is built on the server (letterSubject/letterHtml are ignored there).
  params: {
    email?: string;
    paymentStatus: string;
  };
};
