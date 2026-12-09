import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { Provider } from "react-native-paper";
import { colors, Config } from "@/Config";
import {
  apiContractPendingVerify,
  apiWorkOrderType,
  apiPropertyListForPV,
  apiGetZone,
  apiGetSubZone,
  apiGetBaseUnit,
} from "@/Services/getDBData";
import { SeperatorLine, ZAppButton, ZFormField } from "@/Components/appComps";
import { ZCommon, ZConsole } from "@/Services/zFunctions";
import PVFrom from "./PVFrom";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default PendingVerification = (props) => {
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});
  const insets = useSafeAreaInsets();
  const [workOrderType, setWorkOrderType] = useState([]);
  const [selectWOType, setselectWOType] = useState({});

  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});
  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState({});

  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState({});
  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  /* WorkOrder Type */
  const loadWorkOrderType = async () => {
    ZCommon.ShowLoading(true);
    const params = {};

    ZConsole("calling WorkOrder Type api");
    const response = await apiWorkOrderType(params);
    if (
      response &&
      response.Status === "1" &&
      response?.WorkOrderTypeDetails?.length
    ) {
      const allObj = {
        Active: "True",
        WorkOrderTypeCode: "All",
        WorkOrderTypeName: "All",
        id: "0",
      };
      const arr = response.WorkOrderTypeDetails;

      const updatedArray = [allObj, ...arr];

      setWorkOrderType(updatedArray);
    }
  };

  /* Contract Pending Verify Type */
  const loadContractPendingVerify = async () => {
    const params = {};

    ZConsole("calling Contract Pending Verify api");
    const response = await apiContractPendingVerify(params);
    if (
      response &&
      response.Status === "1" &&
      response?.ContractListForPV?.length
    ) {
      setContract(response.ContractListForPV);
    }

    ZCommon.ShowLoading(false);
  };

  /* Property PV */
  const loadPropertyPV = async (Id) => {
    ZCommon.ShowLoading(true);
    const params = {
      ClientContractId: Id,
    };

    ZConsole("calling WorkOrder Type api");
    const response = await apiPropertyListForPV(params);
    if (
      response &&
      response.Status === "1" &&
      response?.PropertyListForPV?.length
    ) {
      setBuildingList(response.PropertyListForPV);
    }
    ZCommon.ShowLoading(false);
  };

  const LoadZoneList = async (id) => {
    setZone([]);
    setSelectZone("");
    ZCommon.ShowLoading(true);
    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadSubZoneList = async (id) => {
    ZCommon.ShowLoading(true);
    const params = {
      ZoneId: id,
    };
    const response = await apiGetSubZone(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0]?.SubZone;
      if (arr) {
        setSubZone(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadBaseUnit = async (id) => {
    ZCommon.ShowLoading(true);
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiGetBaseUnit(params);
    if (response && response.BaseUnits[0]?.BaseUnit?.length) {
      const arr = response.BaseUnits[0].BaseUnit;
      if (arr) {
        setBaseUnit(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const Validation = () => {
    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack("Please fill Contract !");
      return;
    }

    if (Object.keys(selectWOType).length == 0) {
      ZCommon.ShowSnack("Please fill Workorder Type !");
      return;
    }
    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack("Please fill Property !");
      return;
    }

    if (Object.keys(selectZone).length == 0) {
      PVFrom.Zone = {
        Id: "0",
        ZoneName: "",
      };
    }

    if (Object.keys(selectSubZone).length == 0) {
      PVFrom.SubZone = {
        SubZoneId: "0",
        SubZoneName: "",
      };
    }

    if (Object.keys(selectBaseUnit).length == 0) {
      PVFrom.BaseUnit = {
        BaseUnitCode: "0",
        BaseUnitId: "0",
        BaseUnitName: "0",
      };
    }

    props.navigation.navigate("PendingVerificationWO");
  };

  const PageData = async () => {
    await loadWorkOrderType();
    await loadContractPendingVerify();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.white,
          paddingHorizontal: 15,
        }}
      >
        <ScrollView>
          <ZFormField
            mt={5}
            label={"Contract"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                labelField="ContractName"
                searchField="ContractName"
                valueField="ClientContractId"
                placeholder={"Select Contract"}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                data={contract}
                value={selectContract}
                onChange={(item) => {
                  setSelectContract(item);
                  PVFrom.Contract = item;

                  loadPropertyPV(item.ClientContractId);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Workorder Type"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="WorkOrderTypeName"
                searchField="WorkOrderTypeName"
                valueField="id"
                placeholder={"Select Workorder Type"}
                data={workOrderType}
                value={selectWOType}
                onChange={(item) => {
                  PVFrom.WorkOrderType = item;
                  setselectWOType(item);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Property"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="PropertyName"
                searchField="PropertyName"
                valueField="PropertyId"
                placeholder={"Select Property"}
                data={buildingList}
                value={selectBuilding}
                onChange={(item) => {
                  PVFrom.Property = item;
                  setSelectBuilding(item);
                  LoadZoneList(item.PropertyId);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Zone"}
            mandatory={false}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="ZoneName"
                searchField="ZoneName"
                valueField="Id"
                placeholder={"Select Zone"}
                data={zone}
                value={selectZone}
                onChange={(item) => {
                  PVFrom.Zone = item;
                  setSelectZone(item);
                  LoadSubZoneList(item.Id);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"SubZone"}
            mandatory={false}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="SubZoneName"
                searchField="SubZoneName"
                valueField="SubZoneId"
                placeholder={"Select SubZone"}
                data={subZone}
                value={selectSubZone}
                onChange={(item) => {
                  PVFrom.SubZone = item;
                  setSelectSubZone(item);
                  LoadBaseUnit(item.SubZoneId);
                }}
              />
            }
          />

          <ZFormField
            mt={5}
            label={"Base Unit"}
            mandatory={false}
            valueField={
              <Dropdown
                selectedTextStyle={styles.selectedStyle}
                style={styles.dropdown}
                search
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                labelField="BaseUnitName"
                searchField="BaseUnitName"
                valueField="BaseUnitId"
                placeholder={"Select Base Unit"}
                data={baseUnit}
                value={selectBaseUnit}
                onChange={(item) => {
                  PVFrom.BaseUnit = item;
                  setSelectBaseUnit(item);
                }}
              />
            }
          />
        </ScrollView>

        <SeperatorLine style={{ marginHorizontal: -15 }} />
        <View style={{ paddingBottom: insets.bottom }}>
          <ZAppButton
            style={{ marginVertical: 10 }}
            caption={"Next"}
            onPress={() => {
              Validation();
            }}
          />
        </View>
      </View>
    </Provider>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
