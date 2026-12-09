import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import {
  apiSecurityBaseUnit,
  apiSecurityContract,
  apiSecurityCustomer,
  apiSecurityMasterCommunity,
  apiSecuritySubCommunity,
  apiSecuritySubZone,
  apiSecurityZone,
} from "@/Services/getDBData";
import IncidentForm from "./IncidentForm";
import {
  ZAppButton,
  SeperatorLine,
  ZFldTextBox2,
  ZFormField,
} from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, Config } from "@/Config";
import { ZConsole, ZCommon } from "@/Services/zFunctions";

export default IncidentLocation = (props) => {
  const insets = useSafeAreaInsets();

  /* Customer */
  const [Customer, setCustomer] = useState([]);
  const [selectCustomer, setselectCustomer] = useState({});

  /* Contract */
  const [Contract, setContract] = useState([]);
  const [selectContract, setselectContract] = useState({});

  /* Master Community */

  const [MasterCommunity, setMasterCommunity] = useState([]);
  const [selectedMasCommunity, setselectedMasCommunity] = useState({});

  /* Sub Community */
  const [SubCommunity, setSubCommunity] = useState([]);
  const [selectedSubCommunity, setselectedSubCommunity] = useState({});

  /* Zone */
  const [Zone, setZone] = useState([]);
  const [selectedZone, setselectedZone] = useState({});

  /* Sub Zone */
  const [SubZone, setSubZone] = useState([]);
  const [selectedSubZone, setselectedSubZone] = useState({});

  /* Base Unit */
  const [BaseUnit, setBaseUnit] = useState([]);
  const [selectedBaseUnit, setselectedBaseUnit] = useState({});

  const [locationdescription, setLocationDescription] = useState("");

  const [issuedescription, setIssueDescription] = useState("");

  const loadSecurityCustomer = async () => {
    ZCommon.ShowLoading(true);
    const response = await apiSecurityCustomer();
    if (response && response.Status === "true") {
      const arr = response?.Customer_Details?.length;
      if (arr) {
        const arr1 = response?.Customer_Details;
        const arr2 = arr1.map((ele) => {
          const obj = {
            ...ele,
            Client: ele.ClientName + " " + ele.ClientCode,
          };
          return obj;
        });
        setCustomer(arr2);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
  };

  const loadSecurityContract = async (clientId) => {
    ZCommon.ShowLoading(true);
    const params = {
      ClientId: clientId,
    };
    const response = await apiSecurityContract(params);
    if (response && response.Status === "true") {
      const arr = response?.CustomerContract_Details?.length;
      if (arr) {
        const arr1 = response?.CustomerContract_Details;
        const arr2 = arr1.map((ele) => {
          const obj = {
            ...ele,
            Contract: ele.ContractName + " " + ele.ContractCode,
          };
          return obj;
        });
        setContract(arr2);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
  };

  const loadSecurityMasterCommunity = async (clientContractId) => {
    ZCommon.ShowLoading(true);
    const params = {
      ClientContractId: clientContractId,
    };
    const response = await apiSecurityMasterCommunity(params);
    if (response && response.Status === "true") {
      const arr = response?.MasterCommunity_Details?.length;
      if (arr) {
        setMasterCommunity(response?.MasterCommunity_Details);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
  };

  const loadSecuritySubCommunity = async (masterCommunityId) => {
    ZCommon.ShowLoading(true);
    const params = {
      masterCommunityId: masterCommunityId,
    };
    const response = await apiSecuritySubCommunity(params);
    if (response && response.Status === "true") {
      const arr = response?.SubCommunity_Details?.length;
      if (arr) {
        setSubCommunity(response?.SubCommunity_Details);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
  };

  const loadSecurityZone = async (subCommunityId) => {
    ZCommon.ShowLoading(true);
    const params = {
      subCommunityId: subCommunityId,
    };
    const response = await apiSecurityZone(params);
    if (response && response.Status === "true") {
      const arr = response?.Zone_Details?.length;
      if (arr) {
        setZone(response?.Zone_Details);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
  };

  const loadSecuritySubZone = async (zoneId) => {
    ZCommon.ShowLoading(true);
    const params = {
      zoneId: zoneId,
    };
    const response = await apiSecuritySubZone(params);
    if (response && response.Status === "true") {
      const arr = response?.SubZone_Details?.length;
      if (arr) {
        setSubZone(response?.SubZone_Details);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
  };

  const loadSecurityBaseUnit = async (subZoneId) => {
    ZCommon.ShowLoading(true);
    const params = {
      subZoneId: subZoneId,
    };
    const response = await apiSecurityBaseUnit(params);
    if (response && response.Status === "true") {
      const arr = response?.BaseUnit_Details?.length;
      if (arr) {
        setBaseUnit(response?.BaseUnit_Details);
      }
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
  };

  const Validation = () => {
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack("Please select Customer !");
      return;
    }

    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack("Please select Contract !");
      return;
    }
    if (Object.keys(selectedMasCommunity).length == 0) {
      ZCommon.ShowSnack("Please select Master Community !");
      return;
    }
    if (Object.keys(selectedSubCommunity).length == 0) {
      ZCommon.ShowSnack("Please select Sub Community !");
      return;
    }
    if (Object.keys(selectedZone).length == 0) {
      ZCommon.ShowSnack("Please select Zone !");
      return;
    }
    if (Object.keys(selectedSubZone).length == 0) {
      ZCommon.ShowSnack("Please select Sub Zone !");
      return;
    }
    if (Object.keys(selectedBaseUnit).length == 0) {
      ZCommon.ShowSnack("Please select Base Unit !");
      return;
    }

    IncidentForm.isEnabled = true;
    props.navigation.pop();
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadSecurityCustomer();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 5,
        backgroundColor: colors.mainBackground,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps={"handled"}
        contentContainerStyle={{
          paddingVertical: 10,
          paddingHorizontal: 10,
        }}
      >
        <ZFormField
          label={"Customer"}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={Customer}
              labelField="Client"
              searchField="Client"
              valueField="Id"
              placeholder={"Customer"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectCustomer}
              onChange={(item) => {
                ZConsole("Customer", item);
                setselectCustomer(item);
                IncidentForm.incidentCustomer = item;
                loadSecurityContract(item.Id);
              }}
            />
          }
        />

        <ZFormField
          label={"Contract"}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={Contract}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              labelField="Contract"
              searchField="Contract"
              valueField="Id"
              placeholder={"Contract"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectContract}
              onChange={(item) => {
                ZConsole("Contract", item);
                setselectContract(item);
                IncidentForm.incidentContract = item;
                loadSecurityMasterCommunity(item.Id);
              }}
            />
          }
        />

        <ZFormField
          label={"Master Community"}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={MasterCommunity}
              labelField="AreaName"
              searchField="AreaName"
              valueField="AreaId"
              placeholder={"Master Community"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedMasCommunity}
              onChange={(item) => {
                ZConsole("Master Community", item);
                setselectedMasCommunity(item);
                IncidentForm.incidentMaseterCom = item;
                loadSecuritySubCommunity(item.AreaId);
              }}
            />
          }
        />

        <ZFormField
          label={"Sub Community"}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={SubCommunity}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              labelField="SubCommunity"
              searchField="SubCommunity"
              valueField="SubCommunityId"
              placeholder={"Sub Community"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedSubCommunity}
              onChange={(item) => {
                ZConsole("Sub Community", item);
                setselectedSubCommunity(item);
                IncidentForm.incidentSubCom = item;
                loadSecurityZone(item.SubCommunityId);
              }}
            />
          }
        />

        <ZFormField
          label={"Zone"}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={Zone}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              labelField="ZoneName"
              searchField="ZoneName"
              valueField="ZoneId"
              placeholder={"Zone"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedZone}
              onChange={(item) => {
                ZConsole("Zone", item);
                setselectedZone(item);
                IncidentForm.incidentZone = item;
                loadSecuritySubZone(item.ZoneId);
              }}
            />
          }
        />

        <ZFormField
          label={"Sub Zone"}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={SubZone}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              labelField="SubZoneName"
              searchField="SubZoneName"
              valueField="SubZoneId"
              placeholder={"Sub Zone"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedSubZone}
              onChange={(item) => {
                ZConsole("Sub Zone", item);
                setselectedSubZone(item);
                IncidentForm.incidentSubZone = item;
                loadSecurityBaseUnit(item.SubZoneId);
              }}
            />
          }
        />

        <ZFormField
          label={"Base Unit"}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={BaseUnit}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              labelField="BaseUnitName"
              searchField="BaseUnitName"
              valueField="BaseUnitId"
              placeholder={"Base Unit"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedBaseUnit}
              onChange={(item) => {
                ZConsole("Base Unit", item);
                IncidentForm.incidentBaseUnit = item;
                setselectedBaseUnit(item);
              }}
            />
          }
        />

        <ZFldTextBox2
          style={{ backgroundColor: colors.textbackgroundclr }}
          label={"Additional Location Details"}
          mandatory={false}
          onChangeText={setLocationDescription}
          value={locationdescription}
          placeholder={"Location Details"}
        />
        <ZFldTextBox2
          style={{ backgroundColor: colors.textbackgroundclr }}
          label={"Issue Details"}
          mandatory={false}
          onChangeText={setIssueDescription}
          value={issuedescription}
          placeholder={"Issue Details"}
        />
      </ScrollView>
      <SeperatorLine />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Submit"}
          onPress={() => Validation()}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    color: colors.black,
  },
  activeColor: {
    color: colors.black,
  },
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
});
