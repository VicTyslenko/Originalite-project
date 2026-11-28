import { clearDataAuth, setAuth } from "@main/store/slices/auth/authSlice";
import { type Breakpoint, useMediaQuery, useTheme } from "@mui/material";
import { publicInstance } from "services/api/axios";
import { LocalStorage } from "utils/local-storage";

export const useGetMobileSize = (size: number | Breakpoint) => {
  const theme = useTheme();

  const isMobile = useMediaQuery(theme.breakpoints.down(size));

  return { isMobile };
};

// Sends the refresh-token cookie and returns a new access token, or null if the session has ended.
// Never throws, so callers (axios interceptor, auto-login) only need to check for null.
export const refreshToken = async (): Promise<string | null> => {
  //avoiding a circular imports:
  const { store } = require("../store/index");

  const authData = store.getState().auth.data;
  try {
    const response = await publicInstance.get("customers/refresh");

    if (response.data) {
      const accessToken = response.data.accessToken;
      store.dispatch(
        setAuth({
          ...authData,
          accessToken,
        }),
      );

      return accessToken;
    }

    return null;
  } catch (error) {
    // Refresh token missing/expired: clear the stale session so the UI shows the user as logged out.
    LocalStorage.removeKeepSignIn();
    store.dispatch(clearDataAuth());
    console.error(error);

    return null;
  }
};
