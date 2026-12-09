import { createSlice } from "@reduxjs/toolkit";
import { colorsDarkMode } from "@/Config";

const initState = {
  appLoading: false,
  loginLoading: false,
  darkMode2: false,
  offline: false,
  checkInternet:false,
  theme2: { ...colorsDarkMode.false },
  timeStampImgURI: "",
  pushToken: "",
  mTRList: [],
};

const slice = createSlice({
  name: "global",
  initialState: initState,
  reducers: {
    setLoginLoading: (state, payload) => {
      state.loginLoading = payload.payload;
    },
    setAppLoading: (state, payload) => {
      state.appLoading = payload.payload;
    },
    setDarkMode: (state, payload) => {
      state.darkMode2 = payload.payload;
      state.theme2 = colorsDarkMode[payload.payload];
    },
    /*setDefaultTheme: (state, { payload: { theme, darkMode } }) => {
      if (!state.theme) {
        state.theme = theme
        state.darkMode = darkMode
      }
    },*/
    setOffline: (state, payload) => {
      state.offline = payload.payload;
    },
    setPushToken: (state, payload) => {
      state.pushToken = payload.payload;
    },
    setTimeStampImgURI: (state, payload) => {
      state.offline = payload.payload;
    },
    setMTRList: (state, payload) => {
      state.mTRList = payload.payload;
    },
    setCheckInternet: (state, payload) => {
      state.checkInternet = payload.payload;
    },
  },
});

export const {
  setLoginLoading,
  setAppLoading,
  setDarkMode,
  setOffline,
  setTimeStampImgURI,
  setPushToken,
  setMTRList,
  setCheckInternet,
} = slice.actions;

export default slice.reducer;
