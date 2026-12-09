import axios from "axios";
import { Config } from "../Config";
import { ZCommon, ZConsole } from "./zFunctions";
import NetInfo from "@react-native-community/netinfo";

const api = axios.create({
  baseURL: Config.baseURLLocal,
  timeout: 30 * 1000,
  headers: {
    DeviceName: Config.DeviceName,
    DeviceId: Config.deviceID,
    IPAddress: Config.IpAddress,
    UniqueReferenceKey: Config.deviceID,
    Token: Config.Token,
    SessionId: Config.deviceID,
    SessionKey: Config.deviceID,
    Accept: "application/json, text/plain, */*",
    "Content-Type": "application/x-www-form-urlencoded",
  },
});

const apiSecurity = axios.create({
  baseURL: Config.baseURLLocal,
  timeout: 30 * 1000,
  headers: {
    "Content-Type": "text/plain",
    Accept: "application/json, text/plain, */*",
  },
});

ZConsole("api interface setup done !");

export const apiPostSecurity = async (endpoint, headers = {}, data = {}) => {
  var response = {};
  ZConsole("apiPostSecurity endpoint", endpoint);
  ZConsole("apiPostSecurity headers", headers);
  ZConsole("apiPostSecurity data", data);
  try {
    const result = await apiSecurity.post(endpoint, data, {
      headers: {
        ...headers,
      },
    });
    response.data = result.data;
    ZConsole(endpoint + " headers", result.config.headers);
    //  ZConsole('Result ', result)
  } catch (error) {
    ZConsole("apiPostSecurity ", error);
    response.error = error;
  }

  return response;
};

//export default api

export { api };
export { apiSecurity };

export const apiPost = async (endpoint, headers = {}, data = null) => {
  var response = {};
  try {
    const result = await api.post(endpoint, data, {
      headers: {
        IPAddress: Config.IpAddress,
        Token: Config.Token,

        ...headers,
      },
    });

    response.data = result.data;
    ZConsole(endpoint + " headers", result.config.headers);
    //ZConsole(endpoint + ' raw Result ', result)
  } catch (error) {
    ZConsole(error);
    response.error = error;
    ZCommon.ShowSnack(response.error.message);
  }

  return response;
};

export const apiPostMedia = async (endpoint, headers = {}, data = null) => {
  var response = {};

  //  ZConsole('endpoint', endpoint)
  // ZConsole('headers', headers)
  //  ZConsole('data', JSON.stringify(data))
  //   'Content-Type': 'multipart/form-data;',

  try {
    const result = await api.post(endpoint, data, {
      headers: {
        IPAddress: Config.IpAddress,
        Token: Config.Token,
        ...headers,
        Accept: "application/json",
        "Content-Type": "application/octet-stream",
      },
    });

    response.data = result.data;
    ZConsole(endpoint + " headers", result.config.headers);
  } catch (error) {
    ZConsole(error);
    response.error = error;
  }

  return response;
};

export const networkConnected = async () => {
  const netState = await NetInfo.fetch();
  const isConnected = netState.isConnected;
  const isInternetReachable = netState.isInternetReachable;
  ZConsole("Is connected?", isConnected);
  ZConsole("Is InternetReachable?", isInternetReachable);
  return isConnected && isInternetReachable;
};

/* 

//wifi network
{
  "bssid": "5c:a6:e6:d7:0c:54",
  "frequency": 5200,
  "ipAddress": "192.168.0.168",
  "isConnectionExpensive": false,
  "linkSpeed": 433,
  "rxLinkSpeed": 6,
  "ssid": "TP-Link_Secure_5G",
  "strength": 99,
  "subnet": "255.255.255.0",
  "txLinkSpeed": 433
}
// Mobile network
{
  "carrier": "",
  "cellularGeneration": "4g",
  "isConnectionExpensive": true
}
   */
export const networkConnected_New = async () => {
  const netState = await NetInfo.fetch();

  const { type, details } = netState;
  ZConsole("type", type);
  ZConsole("details", details);
  ZConsole("cellularGeneration", "" + details.cellularGeneration);

  let isConnection = false;
  const isConnected = netState.isConnected;
  const isInternetReachable = netState.isInternetReachable;
  const isConnectionExpensive = netState.details;
  ZConsole("Is connected?", isConnected);
  ZConsole("Is InternetReachable?", isInternetReachable);
  ZConsole("Is isConnectionExpensive?", isConnectionExpensive);

  if (
    type === "cellular" &&
    details.cellularGeneration &&
    ["2g", "3g"].includes(details.cellularGeneration)
  ) {
    isConnection = true;
    ZConsole("type ", type);
    ZConsole("isConnection ", isConnection);
  } else if (type === "wifi" && details.strength && details.strength <= 50) {
    // WiFi strength below 50% can be considered poor
    isConnection = true;
    ZConsole("type ", type);
    ZConsole("isConnection ", isConnection);
  } else {
    isConnection = false;
    ZConsole("type ", type);
    ZConsole("isConnection ", isConnection);
  }

  //return isConnected && isInternetReachable;
  return isConnection;
};
