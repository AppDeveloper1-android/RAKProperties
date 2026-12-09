import React, { useState, useEffect } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import {
  apiMTRStoreList,
  apiMTRVoucherCode,
  apiMTRDrops,
  apiRequestingStoreList,
  apiSupplyingStoreList,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Provider } from "react-native-paper";
import MTRBooking from "./MTRBooking";
import { ZText } from "@/Components/zComps";
import { colors } from "@/Config";
import moment from "moment";
import { SeperatorLine, ZFldDropDown } from "@/Components/appComps";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
var ZBMData = {};
let Qty = 0;
var ImageFileName;

export default MTRForm1 = (props) => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const [DocNo, setDocNo] = useState("");
  const [DocDate, setDocDate] = useState("");

  // Store
  const [store, setStore] = useState([]);
  const [storeSelected, setStoreSelected] = useState({});

  // Supply
  const [supply, setSupply] = useState([]);
  const [supplySelected, setSupplySelected] = useState({});

  // Priority
  const [priority, setPriority] = useState([]);
  const [selectedPriority, setselectedPriority] = useState({});

  //MTR Category
  const [MTRCategory1, setMTRCategory1] = useState([]);
  const [MTRCategory2, setMTRCategory2] = useState([]);
  const [MTRCategory3, setMTRCategory3] = useState([]);

  //MTR Category Select
  const [selectMTRCategory1, setselectMTRCategory1] = useState({});
  const [selectMTRCategory2, setselectMTRCategory2] = useState({});
  const [selectMTRCategory3, setselectMTRCategory3] = useState({});

  const loadPriority = async () => {
    const params = {
      ConfigurationType: "Priority",
    };
    ZConsole("calling Material Booking api");
    const response = await apiMTRDrops(params);
    if (response && response?.Status === "1") {
      setPriority(response.MTRPriorityandCategoryList);
    }
  };

  const loadMTR1 = async () => {
    const params = {
      ConfigurationType: "MTR Category 1",
    };
    ZConsole("calling Material Booking api");
    const response = await apiMTRDrops(params);
    if (response && response?.Status === "1") {
      setMTRCategory1(response.MTRPriorityandCategoryList);
    }
  };

  const loadMTR2 = async () => {
    const params = {
      ConfigurationType: "MTR Category 2",
    };
    ZConsole("calling Material Booking api");
    const response = await apiMTRDrops(params);
    if (response && response?.Status === "1") {
      setMTRCategory2(response.MTRPriorityandCategoryList);
    }
  };

  const loadMTR3 = async () => {
    const params = {
      ConfigurationType: "MTR Category 3",
    };
    ZConsole("calling Material Booking api");
    const response = await apiMTRDrops(params);
    if (response && response?.Status === "1") {
      setMTRCategory3(response.MTRPriorityandCategoryList);
    }
  };

  /* {
  "Error": null,
  "Message": "Success",
  "Status": "1",
  "StoreLists": [
    {
      "StoreList": [
        {
          "Active": "True",
          "StoreCode": "10",
          "StoreId": "1",
          "StoreName": "Central Store"
        }, */
  /* Store List */
  const loadStore = async () => {
    const params = {};
    ZConsole("calling Material Booking api");
    const response = await apiMTRStoreList(params);
    if (response && response.Message === "Success") {
      if (response.StoreLists[0]?.StoreList?.length) {
        setStore(response.StoreLists[0].StoreList);
      }
    }
  };

  const loadRequestStore = async () => {
    const params = {};
    ZConsole("calling Material Booking api");
    const response = await apiRequestingStoreList(params);
    if (response && response.Message === "Success") {
      if (response.RequestingStoreList?.length) {
        setStore(response.RequestingStoreList);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const loadSupplyStore = async () => {
    const params = {};
    ZConsole("calling Material Booking api");
    const response = await apiSupplyingStoreList(params);
    if (response && response.Message === "Success") {
      if (response.SupplyingStoreList?.length) {
        setSupply(response.SupplyingStoreList);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  /* Doc Details */
  const loadDocDetails = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    ZConsole("calling Material Transfer Request api");
    const response = await apiMTRVoucherCode(params);

    ZConsole("apiMBDocDetailsAPI ", JSON.stringify(response));
    if (response && response.Message === "Success") {
      if (response.NextVoucherCodes[0]?.NextVoucherCode?.length) {
        MTRBooking.VDocDate =
          response.NextVoucherCodes[0]?.NextVoucherCode[0].DocDate;
        const dates = moment(
          response.NextVoucherCodes[0]?.NextVoucherCode[0].DocDate,
          "YYYY-MM-DD h:mm:ss A"
        ).format("DD MMM yyyy");
        setDocDate(dates);
        setDocNo(response.NextVoucherCodes[0]?.NextVoucherCode[0].Id);

        MTRBooking.DocDate = dates;
        MTRBooking.DocNo = response.NextVoucherCodes[0]?.NextVoucherCode[0].Id;
      }
    }

    //await loadStore()
    await loadRequestStore();
    await loadSupplyStore();
    await loadPriority();
    await loadMTR1();
    await loadMTR2();
    await loadMTR3();

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    MTRBooking.imgList = [];
    await loadDocDetails();
  };

  const Validation = async () => {
    if (Object.keys(storeSelected).length == 0) {
      ZCommon.ShowSnack("Please fill the Requesting Store");
      return;
    }

    if (Object.keys(supplySelected).length == 0) {
      ZCommon.ShowSnack("Please fill the Supplying Store");
      return;
    }

    if (Object.keys(selectedPriority).length == 0) {
      ZCommon.ShowSnack("Please fill the Priority !");
      return;
    }

    if (Object.keys(selectMTRCategory1).length == 0) {
      MTRBooking.MTRCategory1 = {
        Id: "0",
        Name: "",
      };
    }

    if (Object.keys(selectMTRCategory2).length == 0) {
      MTRBooking.MTRCategory2 = {
        Id: "0",
        Name: "",
      };
    }

    if (Object.keys(selectMTRCategory3).length == 0) {
      MTRBooking.MTRCategory3 = {
        Id: "0",
        Name: "",
      };
    }

    props.navigation.navigate("mtrForm2");
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
        <View style={{ flexDirection: "row", marginVertical: 10 }}>
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: colors.black,
              paddingVertical: 3,
              marginVertical: 10,
              borderRadius: 5,
              marginHorizontal: 10,
            }}
          />
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "#D5D9DA",
              paddingVertical: 3,
              marginVertical: 10,
              borderRadius: 5,
              marginHorizontal: 10,
            }}
          />
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: "#D5D9DA",
              paddingVertical: 3,
              marginVertical: 10,
              borderRadius: 5,
              marginHorizontal: 10,
            }}
          />
        </View>
        <SeperatorLine style={{ marginHorizontal: -15 }} />

        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View
            style={{
              backgroundColor: colors.pagebackground,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 10,
                paddingVertical: 10,
                backgroundColor: "#F4F8FB",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="calendar-outline" size={18} color={"gray"} />
                <ZText style={{ fontSize: 14, paddingLeft: 10 }}>
                  {DocDate}
                </ZText>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="document-outline" size={18} color={"gray"} />
                <ZText style={{ fontSize: 14, paddingLeft: 10 }}>{DocNo}</ZText>
              </View>
            </View>

            <View style={{ paddingHorizontal: 15 }}>
              <ZFldDropDown
                mt={10}
                mb={5}
                ddSearchProp={"StoreName"}
                ddLabelProp={"StoreName"}
                ddValueProp={"StoreName"}
                label={"Requesting Store"}
                mandatory={true}
                list={store}
                value={storeSelected}
                placeholder={"Select Requesting Store"}
                onChange={(item) => {
                  MTRBooking.Store = item;
                  setStoreSelected(item);
                }}
              />

              <ZFldDropDown
                mt={10}
                mb={5}
                ddSearchProp={"StoreName"}
                ddLabelProp={"StoreName"}
                ddValueProp={"StoreName"}
                label={"Supplying Store"}
                mandatory={true}
                list={supply}
                value={supplySelected}
                placeholder={"Select Supplying Store"}
                onChange={(item) => {
                  MTRBooking.Supply = item;
                  setSupplySelected(item);
                }}
              />

              <ZFldDropDown
                mb={5}
                ddSearchProp={"Name"}
                ddLabelProp={"Name"}
                ddValueProp={"Name"}
                label={"Priority"}
                mandatory={true}
                list={priority}
                value={selectedPriority}
                placeholder={"Select Priority"}
                onChange={(item) => {
                  setselectedPriority(item);
                  MTRBooking.Priority = item;
                }}
              />

              <ZFldDropDown
                mb={5}
                ddSearchProp={"Name"}
                ddLabelProp={"Name"}
                ddValueProp={"Name"}
                label={"MTR Category 1"}
                mandatory={false}
                list={MTRCategory1}
                value={selectMTRCategory1}
                placeholder={"MTR Category 1"}
                onChange={(item) => {
                  setselectMTRCategory1(item);
                  MTRBooking.MTRCategory1 = item;
                }}
              />

              <ZFldDropDown
                mb={5}
                ddSearchProp={"Name"}
                ddLabelProp={"Name"}
                ddValueProp={"Name"}
                label={"MTR Category 2"}
                mandatory={false}
                list={MTRCategory2}
                value={selectMTRCategory2}
                placeholder={"MTR Category 2"}
                onChange={(item) => {
                  setselectMTRCategory2(item);
                  MTRBooking.MTRCategory2 = item;
                }}
              />

              <ZFldDropDown
                mb={5}
                ddSearchProp={"Name"}
                ddLabelProp={"Name"}
                ddValueProp={"Name"}
                label={"MTR Category 3"}
                mandatory={false}
                list={MTRCategory3}
                value={selectMTRCategory3}
                placeholder={"MTR Category 3"}
                onChange={(item) => {
                  setselectMTRCategory3(item);
                  MTRBooking.MTRCategory3 = item;
                }}
              />
            </View>
          </View>
        </ScrollView>
        <SeperatorLine style={{ marginHorizontal: -15 }} />
        <View style={{ paddingBottom: insets.bottom }}>
          <View
            style={{
              paddingHorizontal: 10,
              flexDirection: "row",
              marginVertical: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => Validation()}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: colors.button,
                paddingHorizontal: 10,
                paddingVertical: 10,
                borderRadius: 5,
                flex: 1,
              }}
            >
              <ZText style={{ marginLeft: 10, color: colors.white }}>
                Continue
              </ZText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Provider>
  );
};

const styles = StyleSheet.create({
  rateLable: {
    color: colors.txtColor,
    marginTop: 3,
    fontSize: 12,
  },
  rateValue: {
    fontSize: 12,
    color: colors.black,
    marginTop: 3,
  },
  placeholderStyles: {
    color: "#A9AFB3",
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: "lightgray",
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: "#ECEFF1",
  },
});
