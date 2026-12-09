import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Keyboard,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  apiMainGroupList,
  apiSubGroupList,
  apiItemMasterList,
  apiItemStoresList,
  apiMTRBillable,
} from "@/Services/getDBData";
import { Provider } from "react-native-paper";
import MTRBooking from "./MTRBooking";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { SeperatorLine, ZAppButton, ZFldDropDown } from "@/Components/appComps";
import { ZConsole, ZCommon } from "@/Services/zFunctions";
var ZBMData = {};
let Qty = 0;
var ImageFileName;

export default MTRForm2 = (props) => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const [num, setNum] = useState(0);

  // Item Category
  const [category, setCategory] = useState([]);
  const [categorySelected, setCategorySelected] = useState({});

  // Item Sub Category
  const [subcategory, setSubCategory] = useState([]);
  const [subcategorySelected, setSubCategorySelected] = useState({});

  // Item Name
  const [name, setName] = useState([]);
  const [nameSelected, setNameSelected] = useState({});

  // Billing
  const [billing, setBilling] = useState([]);
  const [selectBillType, setselectBillType] = useState({});

  //const [description, setDescription] = useState('')

  const [bookedMaterial, setBookedMaterial] = useState([]);

  /* {
    "Error": null,
    "MainGroupLists": [
      {
        "MainGroupList": [
          {
            "Active": "True",
            "MainGroupCode": "CH",
            "MainGroupId": "5",
            "MainGroupName": "CHEMICALS"
          }, */
  /* Item Category List */
  const loadMainGroup = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiMainGroupList(params);
    if (response && response.Status === "1") {
      if (response.MainGroupLists[0]?.MainGroupList?.length) {
        setCategory(response.MainGroupLists[0].MainGroupList);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* {
    "Error": null,
    "Message": "Success",
    "Status": "1",
    "SubGroupLists": [
      {
        "SubGroupList": [
          {
            "Active": "True",
            "MainGroupId": "5",
            "SubGroupCode": "PO79",
            "SubGroupId": "84",
            "SubGroupName": "Pool Chemical"
          }, */
  /* Item Sub Category List */
  const loadSubGroup = async (Id) => {
    setSubCategory([]);
    setSubCategorySelected([]);

    ZCommon.ShowLoading(true);
    const params = {
      MainGroupId: Id,
    };

    const response = await apiSubGroupList(params);
    if (response && response.Status === "1") {
      if (response.SubGroupLists[0]?.SubGroupList?.length) {
        setSubCategory(response.SubGroupLists[0].SubGroupList);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* {
      "Error": null,
      "ItemMasterLists": [
        {
          "ItemMasterList": [
            {
              "ItemCode": "CH12341001",
              "ItemMasterId": "20304",
              "ItemName": "TERRY TEST",
              "ItemSubGroupId": "138",
              "ItemTypeId": "1",
              "Quantity": "51.00"
            }, */
  /* Item Name List */
  const loadItemNameOld = async (Id) => {
    setName([]);
    setNameSelected([]);

    ZConsole("loadItemName ", Id);
    ZCommon.ShowLoading(true);
    const params = {
      StoreId: MTRBooking.Store.Id,
      ItemSubGroupId: Id,
    };

    ZConsole("loadItemName ", JSON.stringify(params));

    const response = await apiItemMasterList(params);
    if (response && response.Message === "Success") {
      if (response.ItemMasterLists[0]?.ItemMasterList?.length) {
        var arr = response.ItemMasterLists[0].ItemMasterList;
        arr = arr.map((ele) => {
          const valueToRemove = ".00";
          const Qty = ele.Quantity.replace(valueToRemove, "");
          const Rate = ele.Rate.replace(valueToRemove, "");
          return {
            ...ele,
            BQty: Number(Qty),
            BRate: Number(Rate),
          };
        });
        setName(arr);
        ZConsole("New Array ", arr);
      }
    }

    ZCommon.ShowLoading(false);
  };

  /* Item Name List */
  const loadItemName = async (Id) => {
    setName([]);
    setNameSelected([]);

    ZConsole("loadItemName ", Id);
    ZCommon.ShowLoading(true);
    const params = {
      SubGroupId: Id,
      ReqStoreId: MTRBooking.Store.Id,
      SupStoreId: MTRBooking.Supply.Id,
    };

    ZConsole("loadItemName ", JSON.stringify(params));

    const response = await apiItemStoresList(params);
    if (response && response.Status === "1") {
      if (response.ItemList?.length) {
        var arr = response.ItemList;
        arr = arr.map((ele) => {
          const valueToRemove = ".00";
          const Qty = ele.ReqBalance.replace(valueToRemove, "");
          const Rate = ele.Rate.replace(valueToRemove, "");
          return {
            ...ele,
            BQty: Number(Qty),
            BRate: Number(Rate),
          };
        });
        setName(arr);
        ZConsole("New Array ", arr);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }

    ZCommon.ShowLoading(false);
  };

  /* Billing Type */
  const loadBillable = async (Id) => {
    const params = {
      MainGroupId: Id,
    };

    const response = await apiMTRBillable(params);
    if (response && response.Status === "1") {
      if (response.BillableList?.length) {
        setBilling(response.BillableList);
      }
    }
  };

  const incNum = () => {
    // if (num < 10) {
    setNum(num + 1);
    /// } else {
    //  alert('Value should not be greater than 10')
    // }
  };

  const decNum = () => {
    if (num > 0) {
      setNum(num - 1);
    } else {
      alert("Value Should not be less than 0");
    }
  };

  const Validation = async () => {
    Keyboard.dismiss();
    if (Object.keys(categorySelected).length == 0) {
      ZCommon.ShowSnack("Please fill the Item Category !");
      return;
    }

    if (Object.keys(subcategorySelected).length == 0) {
      ZCommon.ShowSnack("Please fill the Item Sub Category !");
      return;
    }

    if (Object.keys(nameSelected).length == 0) {
      ZCommon.ShowSnack("Please fill the Item Name !");
      return;
    }

    //ZConsole('Success')
    await onBookingSubmit();
  };

  const onBookingSubmit = async () => {
    if (Number(num) > 0) {
      if (Number(num) <= nameSelected.BQty) {
        ZConsole("Store Id", MTRBooking.Store.Id);
        ZConsole("Store Name", MTRBooking.Store.StoreName);

        ZConsole("Item Main Category Id", MTRBooking.ItemCategory.MainGroupId);
        ZConsole(
          "Item Main Category Name",
          MTRBooking.ItemCategory.MainGroupName
        );

        ZConsole("Item Sub Category Id", MTRBooking.ItemSubCategory.SubGroupId);
        ZConsole(
          "Item Sub Category Name",
          MTRBooking.ItemSubCategory.SubGroupName
        );

        ZConsole("ItemNames Master Id", MTRBooking.ItemNames.Id);
        ZConsole("ItemNames Name", MTRBooking.ItemNames.Description);
        ZConsole("ItemNames Quantity", MTRBooking.ItemNames.SupBalance);

        ZConsole("ItemNames ItemUnitId", MTRBooking.ItemNames.UnitId);
        ZConsole("ItemNames Unit", MTRBooking.ItemNames.UnitName);

        ZConsole("Entered Quantity", Number(num));
        ZConsole("Rate", Number(MTRBooking.ItemNames.BRate));
        ZConsole("Net Value", Number(num) * Number(MTRBooking.ItemNames.BRate));

        let netValue = Number(num) * Number(MTRBooking.ItemNames.BRate);

        const arr = [...bookedMaterial];

        const mbookingObj = {
          StoreId: MTRBooking.Store.Id,
          StoreName: MTRBooking.Store.StoreName,
          ItemCategoryId: MTRBooking.ItemCategory.MainGroupId,
          ItemCategoryName: MTRBooking.ItemCategory.MainGroupName,
          ItemSubCategoryId: MTRBooking.ItemSubCategory.SubGroupId,
          ItemSubCategoryName: MTRBooking.ItemSubCategory.SubGroupName,
          ItemId: MTRBooking.ItemNames.Id,
          ItemName: MTRBooking.ItemNames.Description,
          Quantity: num.toString(),
          Rate: Number(MTRBooking.ItemNames.BRate).toString(),
          NetValue: netValue,
          AvailableQty: MTRBooking.ItemNames.SupBalance,
          Billable: MTRBooking.Billable.Id,
          ItemUnitId: MTRBooking.ItemNames.UnitId,
          ItemUnitName: MTRBooking.ItemNames.UnitName,
        };

        arr.push(mbookingObj);
        setNum(0);
        // setDescription('')
        setBookedMaterial(arr);

        ZConsole("Booked Materials ", arr);
        ZCommon.ShowSnack("Item Added");
      } else {
        ZCommon.ShowSnack(
          "Booking quantity cannot be more than current stock."
        );
      }
    } else {
      ZCommon.ShowSnack("Add minimum requested quantity !");
    }
  };

  const delect = (name) => {
    const temparr = bookedMaterial.slice();
    const index = temparr.findIndex((ele) => ele.Description === name);
    ZConsole("Name  " + name + " " + index);
    temparr.splice(index, 1);

    setBookedMaterial(temparr);
  };

  const PageData = async () => {
    await loadMainGroup();
    await loadBillable();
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
        </View>
        <ScrollView
          keyboardShouldPersistTaps={"handled"}
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View
            style={{
              backgroundColor: colors.pagebackground,
              paddingHorizontal: 15,
            }}
          >
            <ZFldDropDown
              mt={10}
              mb={5}
              ddLabelProp={"MainGroupName"}
              ddValueProp={"MainGroupName"}
              ddSearchProp={"MainGroupName"}
              label={"Item Category"}
              mandatory={true}
              list={category}
              value={categorySelected}
              placeholder={"Select Item Category"}
              onChange={(item) => {
                setCategorySelected(item);
                MTRBooking.ItemCategory = item;

                loadSubGroup(item.MainGroupId);
              }}
            />
            <ZFldDropDown
              mt={5}
              mb={5}
              ddLabelProp={"SubGroupName"}
              ddValueProp={"SubGroupName"}
              ddSearchProp={"SubGroupName"}
              label={"Item Sub Category"}
              mandatory={true}
              list={subcategory}
              value={subcategorySelected}
              placeholder={"Select Item Sub Category"}
              onChange={(item) => {
                setSubCategorySelected(item);
                MTRBooking.ItemSubCategory = item;

                ZConsole("SubCategorySelected ", item.SubGroupId);
                loadItemName(item.SubGroupId);
              }}
            />

            <ZFldDropDown
              mt={5}
              mb={5}
              ddLabelProp={"Description"}
              ddValueProp={"Description"}
              ddSearchProp={"Description"}
              label={"Item Name"}
              mandatory={true}
              list={name}
              value={nameSelected}
              placeholder={"Select Item Name"}
              onChange={(item) => {
                Qty = item.SupBalance;
                setNameSelected(item);
                MTRBooking.ItemNames = item;
              }}
            />
            <ZFldDropDown
              mt={5}
              mb={5}
              ddLabelProp={"Name"}
              ddSearchProp={"Name"}
              ddValueProp={"Name"}
              label={"Billing Type"}
              mandatory={true}
              list={billing}
              value={selectBillType}
              placeholder={"Select Billing Type"}
              onChange={(item) => {
                setselectBillType(item);
                MTRBooking.Billable = item;
              }}
            />

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginVertical: 10,
              }}
            >
              <ZText style={{ fontSize: 16, fontWeight: "bold" }}>
                Booking Quantity{" "}
                <ZText
                  style={{ fontSize: 16, fontWeight: "bold", color: "red" }}
                >
                  *
                </ZText>
              </ZText>
              <ZText style={{ fontSize: 12 }}>
                Current Stock: {nameSelected.BQty}
              </ZText>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                //justifyContent: 'space-evenly',
                marginVertical: 10,
              }}
            >
              <TextInput
                keyboardType="number-pad"
                maxLength={5}
                placeholder="0"
                placeholderTextColor={"gray"}
                onChangeText={(txt) => setNum(txt)}
                value={num}
                style={{
                  borderWidth: 1,
                  width: "50%",
                  textAlign: "center",
                  borderColor: colors.borderclr,
                  fontFamily: Config.font.regular,
                  paddingHorizontal: 15,
                  paddingVertical: 7,
                  borderRadius: 5,
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.black,
                }}
              ></TextInput>
              <View style={{ width: 5 }} />

              <ZAppButton
                style={{ width: "50%" }}
                caption={"+ Add"}
                onPress={() => Validation()}
              />
            </View>

            {Number(num) <= Qty ? null : (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FFEBEE",
                  paddingVertical: 5,
                  marginVertical: 10,
                  borderRadius: 20,
                  paddingHorizontal: 10,
                }}
              >
                <Ionicons
                  name="information-circle-outline"
                  size={15}
                  color={"#B71C1C"}
                />
                <ZText
                  style={{ fontSize: 10, color: "#B71C1C", paddingLeft: 10 }}
                >
                  Booking quantity cannot be more than current stock.
                </ZText>
              </View>
            )}
          </View>
        </ScrollView>
        {bookedMaterial?.length ? (
          <>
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
                  onPress={() => {
                    MTRBooking.bookingList = bookedMaterial;
                    props.navigation.navigate("mtrForm3");
                  }}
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
          </>
        ) : null}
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
