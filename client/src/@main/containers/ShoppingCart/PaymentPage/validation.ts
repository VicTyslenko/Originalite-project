import * as yup from "yup";

// A card is valid until the last day of its expiry month.
const isNotExpired = (month?: string, year?: string) => {
  if (!month || !year) return true; // "required" rules report missing values

  const now = new Date();
  const expiryYear = Number(year);
  const expiryMonth = Number(month);

  return expiryYear > now.getFullYear() || (expiryYear === now.getFullYear() && expiryMonth >= now.getMonth() + 1);
};

export const validationSchema = yup.object({
  card: yup
    .string()
    .required("Card number is required")
    .matches(/^[0-9]{16}$/, "Card number must be 16 digits"),
  cardName: yup
    .string()
    .required("Cardholder's name is required")
    .matches(/^[a-zA-Z\s]+$/, "Cardholder's name must only contain letters"),
  month: yup.string().required("Select the expiry month"),
  year: yup
    .string()
    .required("Select the expiry year")
    .test("not-expired", "This card has expired", function (year) {
      return isNotExpired(this.parent.month, year);
    }),
  cvv: yup
    .string()
    .required("CVV is required")
    .matches(/^[0-9]{3,4}$/, "CVV must be 3 or 4 digits"),
});
