// Values are strings to match the form state (Formik keeps Select values as strings).
export const monthOptions = Array.from({ length: 12 }, (_, i) => {
  const month = String(i + 1).padStart(2, "0");
  return { label: month, value: String(i + 1) };
});

// Current year + the next 10, so the list never goes out of date.
const YEARS_AHEAD = 10;
const currentYear = new Date().getFullYear();

export const yearOptions = Array.from({ length: YEARS_AHEAD + 1 }, (_, i) => {
  const year = String(currentYear + i);
  return { label: year, value: year };
});
