import { FormHelperText, MenuItem, Select, TextField, Tooltip } from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";
import { Container } from "@mui/system";
import { Formik } from "formik";
import { LoadingStatus } from "shared/models/modal.models";

import PaymentModal from "../Modal/PaymentModal";
import SVG from "../SVG/SVG";
import SVGMaestro from "../SVG/SVGMaestro";
import SVGPayPall from "../SVG/SVGPayPall";
import { CardsWrapper, LoadingWrapper, PaymentWrapper, StyledButton, Title } from "./StyledPaymentPage";
import { monthOptions, yearOptions } from "./data";
import { usePaymentPage } from "./hooks";
import type { InitialProps } from "./models";
import { validationSchema } from "./validation";

const PaymentPage = () => {
  const { modal, handleCloseModal, handleSubmit, loadingStatus } = usePaymentPage();

  return (
    <>
      {loadingStatus === LoadingStatus.loading && (
        <>
          <LoadingWrapper>
            <CircularProgress />
            Processing your payment...
          </LoadingWrapper>
        </>
      )}

      <Container
        maxWidth="lg"
        sx={{
          display: "flex",
          justifyContent: "center",
        }}
      >
        <PaymentWrapper>
          <Title>Please select your payment method</Title>
          <p className="total-payment">Total payment amount</p>
          <CardsWrapper>
            <SVG />
            <SVGPayPall />
            <SVGMaestro />
          </CardsWrapper>

          <Formik<InitialProps>
            initialValues={{
              card: "",
              cardName: "",
              // Empty so the customer has to pick a date (a pre-filled date was silently submitted).
              month: "",
              year: "",
              cvv: "",
            }}
            validationSchema={validationSchema}
            onSubmit={(values, { resetForm }) => handleSubmit({ values, resetForm })}
          >
            {props => {
              // Show "card has expired" (on year) or a missing month/year as one message under the dates.
              const monthError = props.touched.month && props.errors.month;
              const yearError = props.touched.year && props.errors.year;
              const expiryError = monthError || yearError;

              return (
                <form onSubmit={props.handleSubmit}>
                  <div className="flex-block">
                    <span className="info">Card number</span>
                    <TextField
                      variant="standard"
                      value={props.values.card}
                      onChange={props.handleChange}
                      name="card"
                      onBlur={props.handleBlur}
                      error={props.touched.card && Boolean(props.errors.card)}
                      helperText={props.touched.card && props.errors.card}
                    />
                  </div>

                  <div className="flex-block">
                    <span className="info">Card holder name</span>
                    <TextField
                      variant="standard"
                      value={props.values.cardName}
                      onChange={props.handleChange}
                      name="cardName"
                      onBlur={props.handleBlur}
                      error={props.touched.cardName && Boolean(props.errors.cardName)}
                      helperText={props.touched.cardName && props.errors.cardName}
                    />
                  </div>

                  <div className="flex-select">
                    <span className="info"> Card Expiry Date </span>
                    <Select
                      value={props.values.month}
                      name="month"
                      onChange={props.handleChange}
                      onBlur={props.handleBlur}
                      // Also red when the year is picked but the month/year combination has expired
                      error={Boolean(monthError) || (Boolean(yearError) && Boolean(props.values.year))}
                      displayEmpty
                      renderValue={value => (value ? String(value).padStart(2, "0") : "MM")}
                    >
                      {monthOptions.map(month => (
                        <MenuItem key={month.value} value={month.value}>
                          {month.label}
                        </MenuItem>
                      ))}
                    </Select>{" "}
                    /
                    <Select
                      value={props.values.year}
                      name="year"
                      onChange={props.handleChange}
                      onBlur={props.handleBlur}
                      error={Boolean(yearError)}
                      displayEmpty
                      renderValue={value => value || "YYYY"}
                    >
                      {yearOptions.map(year => (
                        <MenuItem key={year.value} value={year.value}>
                          {year.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </div>
                  {expiryError && (
                    <FormHelperText error className="expiry-error">
                      {expiryError}
                    </FormHelperText>
                  )}

                  <div className="cvv">
                    <span className="info">CVC/CVV/CID </span>
                    <TextField
                      variant="standard"
                      sx={{
                        width: "50px",
                        paddingRight: "60px",
                      }}
                      value={props.values.cvv}
                      name="cvv"
                      onChange={props.handleChange}
                      onBlur={props.handleBlur}
                      error={props.touched.cvv && Boolean(props.errors.cvv)}
                      helperText={props.touched.cvv && props.errors.cvv}
                    />

                    <Tooltip
                      title="CVV (Card Verification Value) is a 3 or 4-digit security code on your credit or debit card used to verify your identity during online or phone transactions."
                      placement="top"
                    >
                      <span className="tooltip-cvv">cvv</span>
                    </Tooltip>
                  </div>
                  <StyledButton type="submit">Pay</StyledButton>
                </form>
              );
            }}
          </Formik>

          <PaymentModal
            open={modal && loadingStatus === LoadingStatus.loaded}
            close={handleCloseModal}
            text="Thank you for choosing our shop!"
            confirm={handleCloseModal}
            customStyles={{
              minWidth: "520px",
            }}
          />
        </PaymentWrapper>
      </Container>
    </>
  );
};

export default PaymentPage;
