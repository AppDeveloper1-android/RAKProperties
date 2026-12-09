import React, { useState, useEffect } from "react";
import { View, FlatList } from "react-native";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { ZAppButton2 } from "@/Components/appComps";
import Toggle from "react-native-toggle-element";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { navigateAndSimpleReset } from "@/Navigators/utils";
import { api } from "@/Services/api2";
export default Profile = (props) => {
  const arrayPropfile = [
    { category: "First Name", result: Config.userInfo.FirstName },
    { category: "Last Name", result: Config.userInfo.LastName },
    { category: "Mobile", result: Config.userInfo.MobileNumber },
    { category: "Email", result: Config.userInfo.EmailId },
    { category: "Designation", result: Config.userInfo.Designation },
    { category: "Department", result: Config.userInfo.Department },
  ];
  const [toggleValue, setToggleValue] = useState(false);

  const [envionmentEnable, setEnvionmentEnable] = useState(Config.IsUATEnabled);

  const renderItem = ({ item }) => {
    return (
      <View style={{ paddingVertical: 3, paddingHorizontal: 15 }}>
        <ZText style={{ fontWeight: "800", fontSize: 16 }}>
          {item.category}
        </ZText>
        <ZText
          style={{
            borderWidth: 1,
            borderColor: colors.borderclr,
            backgroundColor: colors.textbackgroundclr,
            paddingVertical: 10,
            paddingHorizontal: 10,
            borderRadius: 5,
            marginVertical: 10,
          }}
        >
          {item.result}
        </ZText>
      </View>
    );
  };

  const toggleSwitch = async (newState) => {
    ZConsole("Selected State", newState);
    setToggleValue(newState);
    const appCompany = await AsyncStorage.getItem("selected_key");

    if (appCompany === Config.Lattice) {
      ZCommon.ShowSnack("This functionality not available..!!");
      setToggleValue(false);
    } else {
      pageData();
    }
  };
  const pageData = async () => {
    const appCompany = await AsyncStorage.getItem("selected_key");
    const appKey = await AsyncStorage.getItem("selected_client");

    ZConsole("selected_key", appCompany);
    ZConsole("selected_client", appKey);

    if (appCompany === Config.TG) {
      if (appKey === Config.Live_Key) {
        api.defaults.baseURL =
          "https://tg-techapp-uat.reflexioncafm.com/service.svc/";
        AsyncStorage.setItem(
          "baseUrl",
          "https://tg-techapp-uat.reflexioncafm.com/service.svc/"
        );
        AsyncStorage.setItem("selected_key", Config.TG);
        AsyncStorage.setItem("selected_client", Config.UAT_key);
      } else if (appKey === Config.UAT_key) {
        api.defaults.baseURL =
          "https://tg-techapp.reflexioncafm.com/Service.svc/";
        AsyncStorage.setItem(
          "baseUrl",
          "https://tg-techapp.reflexioncafm.com/Service.svc/"
        );
        AsyncStorage.setItem("selected_key", Config.TG);
        AsyncStorage.setItem("selected_client", Config.Live_Key);
      }
    } else if (appCompany === Config.Emrill) {
      if (appKey === Config.Live_Key) {
        api.defaults.baseURL =
          "https://uatcafmtechapp1.emrill.com/service.svc/";
        AsyncStorage.setItem(
          "baseUrl",
          "https://uatcafmtechapp1.emrill.com/service.svc/"
        );
        AsyncStorage.setItem("selected_key", Config.Emrill);
        AsyncStorage.setItem("selected_client", Config.Live_Key);
      } else if (appKey === Config.UAT_key) {
        api.defaults.baseURL = "https://techappapi2.emrill.com/Service.svc/";
        AsyncStorage.setItem(
          "baseUrl",
          "https://techappapi2.emrill.com/Service.svc/"
        );
        AsyncStorage.setItem("selected_key", Config.Emrill);
        AsyncStorage.setItem("selected_client", Config.UAT_key);
      } else if (appKey === Config.Live_Key_02) {
        api.defaults.baseURL = "https://cafmtechapp1.emrill.com/service.svc/";
        AsyncStorage.setItem(
          "baseUrl",
          "https://cafmtechapp1.emrill.com/service.svc/"
        );
        AsyncStorage.setItem("selected_key", Config.Emrill);
        AsyncStorage.setItem("selected_client", Config.Live_Key_02);
      } else if (appKey === Config.Live_Key_03) {
        api.defaults.baseURL = "https://techappapi3.emrill.com/Service.svc/";
        AsyncStorage.setItem(
          "baseUrl",
          "https://techappapi3.emrill.com/Service.svc/"
        );
        AsyncStorage.setItem("selected_key", Config.Emrill);
        AsyncStorage.setItem("selected_client", Config.Live_Key_03);
      } else if (appKey === Config.Live_Key_04) {
        api.defaults.baseURL = "https://techappapi4.emrill.com/Service.svc/";
        AsyncStorage.setItem(
          "baseUrl",
          "https://techappapi4.emrill.com/Service.svc/"
        );
        AsyncStorage.setItem("selected_key", Config.Emrill);
        AsyncStorage.setItem("selected_client", Config.Live_Key_04);
      }
    }

    navigateAndSimpleReset("login");
  };
  const pageDataLoad = async () => {
    const appCompany = await AsyncStorage.getItem("selected_key");
    const appKey = await AsyncStorage.getItem("selected_client");

    ZConsole("selected_key", appCompany);
    ZConsole("selected_client", appKey);

    if (appCompany === Config.TG && appKey === Config.Live_Key) {
      /* TG Live */

      setToggleValue(false);
    } else if (appCompany === Config.TG && appKey === Config.UAT_key) {
      /* TG UAT */

      setToggleValue(true);
      ZConsole("Link belows to TG UAT");
    } else if (appCompany === Config.Emrill && appKey === Config.Live_Key) {
      /* Emrill Live */

      setToggleValue(false);

      ZConsole("Link belows to EM Live");
    } else if (appCompany === Config.Emrill && appKey === Config.UAT_key) {
      /* Emrill UAT */
      setToggleValue(true);
      ZConsole("Link belows to EM UAT");
    } else if (appCompany === Config.Lattice && appKey === Config.UAT_key) {
      /* Lattice Local 4089 */

      ZConsole("Link belows to Lattice Local");
    }
  };

  useEffect(() => {
    //   pageDataLoad()
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
      }}
    >
      <FlatList
        data={arrayPropfile}
        renderItem={renderItem}
        keyExtractor={(item, index) => " " + index}
      />

      {envionmentEnable ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 15,
            marginVertical: 10,
          }}
        >
          <ZText style={{ fontSize: 16, fontWeight: "800", flex: 1 }}>
            Live Envionment{" "}
          </ZText>
          <Toggle
            value={toggleValue}
            onPress={(newState) => toggleSwitch(newState)}
            leftTitle="ON"
            rightTitle="OFF"
            thumbButton={{
              width: 38,
              height: 38,
              radius: 10,
            }}
            trackBar={{
              activeBackgroundColor: colors.stGreen,
              inActiveBackgroundColor: colors.stRed,
              borderActiveColor: "#86c3d7",
              borderInActiveColor: colors.stFont,
              //  borderWidth: 5,
              width: 100,
              height: 35,
            }}
          />
        </View>
      ) : null}

      <ZAppButton2
        style={{ marginHorizontal: 15, marginVertical: 10 }}
        caption={"Change Password"}
        onPress={() => props.navigation.navigate("ChangePassword")}
      />
      <ZText
        color2="t2"
        style={{
          //  color: 'gray',
          textAlign: "center",
          paddingVertical: 10,
          fontSize: 12,
        }}
      >
        {"Version " + Config.AppVersion}
      </ZText>
    </View>
  );
};
