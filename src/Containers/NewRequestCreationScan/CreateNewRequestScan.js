import React, { useState } from "react";
import { StyleSheet, View, ScrollView, TouchableOpacity } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { ZAppButton, SeperatorLine, ZFormField } from "@/Components/appComps";
import {
  apiGetAreaGroupList,
  apiGetCustomer,
  apiGetLocation,
  apiGetPropertyNewRequest,
  apiGetZone,
  apiZoneByZoneGroupId,
  apiZoneGroupList,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import NewRequest from "../NewRequest";

let clientId;
let MRNumber = 1;
let Isself = 0;
let ServiceProviderId = 0;
let NR_item;
let NR_type;
let Workorderno;
let S_AssetName, S_AssetBarCode;
let S_Area, S_Customer, S_Location, S_Contract, S_Balancecallout;
let S_AreaId;
let baseUnitID;
let S_ClientId,
  S_SubCommunityId,
  S_PropertyName,
  S_ClientName,
  S_SubZoneId,
  S_ZoneId,
  S_ZoneGroupId,
  S_BaseUnitCode,
  S_ClientCode;
let S_BaseUnitId, S_ClientContractId;
let S_SubZoneName, S_ZoneName, S_ZoneGroupName, S_isPhotoRestricted;
let S_ContractEndDate, S_ContractName, S_ContractCode;
let S_IsBulkSignature,
  S_IsCustomerSignature,
  S_IsTechnicianSignature,
  S_IsRequesterNotAvailable;
export default CreateNewRequest = (props) => {
  const { navigation } = props;
  const { isFrom, fromItem } = props.route?.params;
  const insets = useSafeAreaInsets();
  const [dataScan, setdataScan] = useState(fromItem);
  const [nRType, setNRType] = useState(2);
  const [first, setfirst] = useState(false);
  const [area, setArea] = useState([]);
  const [selectArea, setSelectArea] = useState({});
  const [customer, setCustomer] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});

  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});
  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState({});

  const [zoneGroup, setZoneGroup] = useState([]);
  const [selectZoneGroup, setSelectZoneGroup] = useState({});

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

  const [location, setLocation] = useState([]);
  const [selectLocation, setSelectLocation] = useState({});

  const [propertyEnable, setPropertyEnable] = useState(false);
  const [zoneGroupEnable, setZoneGroupEnable] = useState(false);
  const [zoneEnable, setZoneEnable] = useState(false);

  const [reportedBy, setReportedBy] = useState([]);
  const [selectedReportedBy, setSelectedReportedBy] = useState({});

  const loadAreaGroupList = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetAreaGroupList(params);
    ZConsole("loadAreaGroupList ", response);
    if (response && response.Message === "Success") {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setArea(arr);
      } /*  else {
        ZCommon.ShowSnack('No Data Found')
      } */
    }

    ZCommon.ShowLoading(false);
  };

  const LoadCustomer = async (id) => {
    ZCommon.ShowLoading(true);
    const params = {
      AreaId: 0,
      WorkOrderId: 0,
    };
    const response = await apiGetCustomer(params);
    if (response && response.Message === "Success") {
      const arr = response.Customers[0]?.Customerlist;
      if (arr) {
        setCustomer(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }

    ZCommon.ShowLoading(false);
  };

  const LoadUnit = async (props) => {
    ZCommon.ShowLoading(true);
    ZConsole(props);
    const params = {
      SubCommunityId: props.SubCommunityId,
      ClientContractId: "",
      Clientid: props.Id,
      AreaId: clientId,
    };
    ZConsole("load unit", params);
    const response = await apiGetLocation(params);

    if (response && response.Message === "Success") {
      const arr = response.Zones[0]?.ZoneList;
      if (arr) {
        setUnit(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }

    ZCommon.ShowLoading(false);
  };

  const LoadPropertyList = async (id) => {
    ZCommon.ShowLoading(true);
    setBuildingList([]);
    const params = {
      AreaId: 0,
      IsSelf: Isself,
      ClientId: id,
      ClientContractId: NewRequest.Contract.Id,
    };
    const response = await apiGetPropertyNewRequest(params);
    if (response && response.Properties[0]?.Property?.length) {
      const arr = response.Properties[0].Property;
      if (arr) {
        setBuildingList(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadZoneList = async (id) => {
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

  const LoadZoneGroupList = async (id) => {
    setZoneGroup([]);
    setSelectZoneGroup("");
    ZCommon.ShowLoading(true);
    const params = {
      PropertyId: id,
    };
    const response = await apiZoneGroupList(params);
    if (response && response.ZoneGroupList?.length) {
      const arr = response.ZoneGroupList;
      if (arr) {
        setZoneGroup(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadZoneByZoneGroupId = async (id) => {
    setZone([]);
    setSelectZone("");
    ZCommon.ShowLoading(true);
    const params = {
      SubCommunityId: NewRequest.Property.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneByZoneGroupId(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadPageData = async () => {
    await LoadCustomer();
  };

  const Validation = () => {
    /*   if (Object.keys(selectArea).length == 0) {
      ZCommon.ShowSnack("Please fill Area !");
      return;
    }
 */
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack("Please fill Client !");
      return;
    }
    if (Config.CompanyType === "FMD") {
      if (Object.keys(selectedReportedBy).length == 0) {
        ZCommon.ShowSnack("Reported by Field Is Empty !");
        return;
      }
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack("Please fill Property !");
      return;
    }
    if (Config.CompanyType === "FMD") {
      if (Object.keys(selectZoneGroup).length == 0) {
        ZCommon.ShowSnack("Please fill Zone Group !");
        return;
      }
    }
    if (Object.keys(selectZone).length == 0) {
      ZCommon.ShowSnack("Please fill Zone !");
      return;
    }
    ZConsole("going to CreateNewRequest1");

    // props.navigation.navigate('CreateNewRequest1',)

    props.navigation.navigate("CreateNewRequest1", {
      fromItem: dataScan,
      isFrom: isFrom,
      firsts: first,
      nRTypes: nRType,
    });
  };

  const formPress = () => {
    setNRType(1);
    setfirst(!first);
    setArea([]);
    setCustomer([]);
    setBuildingList([]);
    setZone([]);

    setSelectArea({});
    setSelectCustomer({});
    setSelectBuilding({});
    setSelectZone({});
    LoadPageData();
  };

  const LocationLevelValidation = (level) => {
    all_level_check();
    if (level === "1") {
      disable_zone_group();
      disable_zone();
    } else if (level === "2") {
      disable_zone();
    } else {
      all_level_check();
    }
  };

  /* --------------------------------------- */
  /* FMD Validations */

  const all_level_check = () => {
    level_property();
    level_zoneGroup();
    level_zone();
  };
  const level_property = () => {
    setPropertyEnable(true);
  };

  const level_zoneGroup = () => {
    setZoneGroupEnable(true);
  };

  const level_zone = () => {
    setZoneEnable(true);
  };

  const disable_zone_group = () => {
    setZoneGroupEnable(false);
  };
  const disable_zone = () => {
    setZoneEnable(false);
  };

  /* --------------------------------------- */

  React.useEffect(() => {
    if (isFrom === 1) {
      S_AssetName = fromItem.AssetName;
      S_AssetBarCode = fromItem.AssetBarCode;
      S_Area = fromItem.AreaName;
      S_AreaId = fromItem.AreaId;
      S_SubCommunityId = fromItem.PropertyId;
      S_PropertyName = fromItem.PropertyName;
      S_ClientName = fromItem.ClientName;
      S_ClientId = fromItem.ClientId;
      S_ClientCode = fromItem.ClientCode;
      S_ClientContractId = fromItem.ClientContractId;
      S_BaseUnitCode = "";
      S_BaseUnitId = fromItem.BaseUnitId;
      S_SubZoneName = fromItem.SubZoneName;
      S_SubZoneId = fromItem.SubZoneId;
      S_ZoneId = fromItem.ZoneId;
      S_ZoneName = fromItem.ZoneName;
      S_ZoneGroupId = fromItem.ZoneGroupId;
      S_ZoneGroupName = fromItem.ZoneGroupName;
      S_Customer = fromItem.ContractName;
      S_isPhotoRestricted = fromItem.isPhotoRestricted;
      S_ContractCode = "";
      S_ContractEndDate = "";

      NewRequest.Asset = {
        Id: fromItem.Id,
        AssetCode: fromItem.AssetBarCode,
        AssetName: fromItem.AssetName,
      };
    } else {
      S_Area = fromItem.AreaName;
      S_AreaId = fromItem.AreaId;
      S_SubCommunityId = fromItem.propertyid;
      S_PropertyName = fromItem.propertyname;

      S_ClientName = fromItem.ClientName; //
      S_ClientId = fromItem.ClientId;
      S_ClientCode = fromItem.ClientCode; //
      S_ClientContractId = fromItem.ClientContractId;

      S_BaseUnitCode = fromItem.baseunitcode;
      S_BaseUnitId = fromItem.baseunitid;

      S_SubZoneName = fromItem.SubZoneName;
      S_SubZoneId = fromItem.SubZoneId;

      S_ZoneId = fromItem.Zoneid;
      S_ZoneName = fromItem.Zonename;

      S_ZoneGroupId = fromItem.ZoneGroupId;
      S_ZoneGroupName = fromItem.ZoneGroupName;

      S_Customer = fromItem.ContractName;
      S_isPhotoRestricted = fromItem.isPhotoRestricted;
    }

    if (!checkValidString(fromItem.IsTechnicianSignature)) {
      S_IsTechnicianSignature = "False";
    } else {
      S_IsTechnicianSignature = fromItem.IsTechnicianSignature;
    }

    if (!checkValidString(fromItem.IsCustomerSignature)) {
      S_IsCustomerSignature = "False";
    } else {
      S_IsCustomerSignature = fromItem.IsCustomerSignature;
    }

    if (!checkValidString(fromItem.IsBulkSignature)) {
      S_IsBulkSignature = "False";
    } else {
      S_IsBulkSignature = fromItem.IsBulkSignature;
    }

    if (!checkValidString(fromItem.IsRequesterNotAvailable.toString())) {
      S_IsRequesterNotAvailable = false;
    } else {
      S_IsRequesterNotAvailable = fromItem.IsRequesterNotAvailable;
    }
    /* Location Level */
    setLocation([
      {
        ActiveFlag: "True",
        Id: fromItem.LocationTypeId,
        LocationType: fromItem.LocationType,
        LocationTypeDescription: fromItem.LocationTypeDescription,
      },
    ]);
    setSelectLocation({
      ActiveFlag: "True",
      Id: fromItem.LocationTypeId,
      LocationType: fromItem.LocationType,
      LocationTypeDescription: fromItem.LocationTypeDescription,
    });

    NewRequest.LocationLevel = {
      ActiveFlag: "True",
      Id: fromItem.LocationTypeId,
      LocationType: fromItem.LocationType,
      LocationTypeDescription: fromItem.LocationTypeDescription,
    };

    /* Area */
    setArea([
      {
        AreaGroupName: S_Area,
        id: S_AreaId,
      },
    ]);
    setSelectArea({
      AreaGroupName: S_Area,
      id: S_AreaId,
    });

    NewRequest.Area = {
      AreaGroupName: S_Area,
      id: S_AreaId,
    };

    /* Customer */
    setCustomer([
      {
        ClientCode: S_ClientCode,
        ClientName: S_ClientName,
        Id: S_ClientId,
        SubCommunityId: S_SubCommunityId,
      },
    ]);
    setSelectCustomer({
      ClientCode: S_ClientCode,
      ClientName: S_ClientName,
      Id: S_ClientId,
      SubCommunityId: S_SubCommunityId,
    });

    NewRequest.Customer = {
      ClientCode: S_ClientCode,
      ClientName: S_ClientName,
      Id: S_ClientId,
      SubCommunityId: S_SubCommunityId,
    };

    NewRequest.Contract = {
      Balancecallout: "",
      ContractCode: S_ContractCode,
      ContractEndDate: S_ContractEndDate,
      ContractName: S_Customer,
      Id: S_ClientContractId,
      SubCommunityId: S_SubCommunityId,
      isPhotoRestricted: S_isPhotoRestricted,
      IsCustomerSignature: S_IsCustomerSignature,
      IsTechnicianSignature: S_IsTechnicianSignature,
      IsBulkSignature: S_IsBulkSignature,
      IsRequesterNotAvailable: S_IsRequesterNotAvailable,
    };

    setContract([
      {
        Balancecallout: "",
        ContractCode: S_ContractCode,
        ContractEndDate: S_ContractEndDate,
        ContractName: S_Customer,
        Id: S_ClientContractId,
        SubCommunityId: S_SubCommunityId,
        isPhotoRestricted: S_isPhotoRestricted,
        IsCustomerSignature: S_IsCustomerSignature,
        IsTechnicianSignature: S_IsTechnicianSignature,
        IsBulkSignature: S_IsBulkSignature,
        IsRequesterNotAvailable: S_IsRequesterNotAvailable,
      },
    ]);

    setSelectContract({
      Balancecallout: "",
      ContractCode: S_ContractCode,
      ContractEndDate: S_ContractEndDate,
      ContractName: S_Customer,
      Id: S_ClientContractId,
      SubCommunityId: S_SubCommunityId,
      isPhotoRestricted: S_isPhotoRestricted,
      IsCustomerSignature: S_IsCustomerSignature,
      IsTechnicianSignature: S_IsTechnicianSignature,
      IsBulkSignature: S_IsBulkSignature,
      IsRequesterNotAvailable: S_IsRequesterNotAvailable,
    });

    /* Property */
    setBuildingList([
      {
        Id: S_SubCommunityId,
        PropertyCode: "",
        PropertyName: S_PropertyName,
        AreaId: S_AreaId,
        ClientId: S_ClientId,
        ClientContractId: S_ClientContractId,
      },
    ]);
    setSelectBuilding({
      Id: S_SubCommunityId,
      PropertyCode: "",
      PropertyName: S_PropertyName,
      AreaId: S_AreaId,
      ClientId: S_ClientId,
      ClientContractId: S_ClientContractId,
    });
    NewRequest.Property = {
      Id: S_SubCommunityId,
      PropertyCode: "",
      PropertyName: S_PropertyName,
      AreaId: S_AreaId,
      ClientId: S_ClientId,
      ClientContractId: S_ClientContractId,
    };

    setZone([
      {
        Id: S_ZoneId,
        ZoneName: S_ZoneName,
      },
    ]);
    setSelectZone({
      Id: S_ZoneId,
      ZoneName: S_ZoneName,
    });

    NewRequest.Zone = {
      Id: S_ZoneId,
      ZoneName: S_ZoneName,
    };

    setZoneGroup([
      {
        ZoneGroupId: S_ZoneGroupId,
        ZoneGroupName: S_ZoneGroupName,
      },
    ]);
    setSelectZoneGroup({
      ZoneGroupId: S_ZoneGroupId,
      ZoneGroupName: S_ZoneGroupName,
    });

    NewRequest.ZoneGroup = {
      ZoneGroupId: S_ZoneGroupId,
      ZoneGroupName: S_ZoneGroupName,
    };

    LocationLevelValidation(fromItem.LocationTypeId);

    // NewRequest.SubZone = {
    //   Id: S_SubZoneId,
    //   ZoneName: S_ZoneName
    // }

    //LoadPageData()
  }, []);

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener("focus", () => {
      if (Config.CompanyType === "FMD") {
        if (NewRequest.isEnabled) {
          setReportedBy([NewRequest.ReportedBy]);
          setSelectedReportedBy(NewRequest.ReportedBy);
        }
      } else {
        if (!isNullOrEmpty(Config.userInfo.ContactId)) {
          NewRequest.ReportedBy = {
            ContactId: Config.userInfo.ContactId,
            ContactName: Config.userInfo.ContactName,
            ContactTypeid: Config.userInfo.ContactTypeid,
            Email: Config.userInfo.ContactsEmail,
            MobileNumber: Config.userInfo.ContactsMobileNumber,
          };
          setReportedBy([NewRequest.ReportedBy]);
          setSelectedReportedBy(NewRequest.ReportedBy);
        }
      }
    });
    return willFocusSubscription;
  }, [navigation]);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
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

      <ScrollView>
        {isFrom === 1 ? (
          <>
            <ZFormField
              mt={10}
              label={"Asset Details"}
              mandatory={true}
              valueField={
                <View
                  style={{
                    flexDirection: "row",
                    marginVertical: 5,
                    borderColor: "silver",
                    borderWidth: 0.5,
                    borderRadius: 5,
                    paddingHorizontal: 5,
                    backgroundColor: colors.textbackgroundclr,
                    color: "red",
                    paddingVertical: 5,
                  }}
                >
                  <ZText
                    style={[
                      styles.placeholderStyles,
                      {
                        //height: 30,
                        fontSize: 16,
                        color: colors.black,
                        marginVertical: 5,
                        flex: 1,
                      },
                    ]}
                  >
                    {S_AssetName + " - " + S_AssetBarCode}
                  </ZText>
                </View>
              }
            />
          </>
        ) : null}

        {/*     <ZFormField
          mt={5}
          label={"Area"}
          mandatory={true}
          valueField={
            <Dropdown
              disable={!first}
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              data={area}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              searchField="AreaGroupName"
              labelField="AreaGroupName"
              valueField="id"
              placeholder={"Select Area"}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectArea.id}
              onChange={(item) => {
                ZConsole("OnClick");
                setNRType(1);
                clientId = item.id;
                LoadCustomer(item.id);
                NewRequest.Area = item;
                setSelectArea(item);
              }}
            />
          }
        />
 */}
        <ZFormField
          mt={5}
          label={"Client"}
          mandatory={true}
          valueField={
            <Dropdown
              disable={!first}
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              placeholderStyle={styles.placeholderStyles}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              labelField="ClientName"
              searchField="ClientName"
              valueField="Id"
              placeholder={"Select Client"}
              data={customer}
              value={selectCustomer.Id}
              onChange={(item) => {
                //   LoadUnit(item)
                ZConsole("Customer ID ", item.Id);

                LoadPropertyList(item.Id);
                NewRequest.Customer = item;
                setSelectCustomer(item);
              }}
            />
          }
        />

        {Config.CompanyType === "FMD" ? (
          <>
            <ZFormField
              mt={5}
              label={"Location Level"}
              mandatory={true}
              valueField={
                <Dropdown
                  disable={!first}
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
                  labelField="LocationType"
                  searchField="LocationType"
                  valueField="Id"
                  placeholder={"Select Location Level"}
                  data={location}
                  value={selectLocation.Id}
                  onChange={(item) => {
                    NewRequest.LocationLevel = item;
                    let level = item.Id;
                    setSelectLocation(item);
                  }}
                />
              }
            />

            <TouchableOpacity
              onPress={() => {
                props.navigation.navigate("ReportedBySearch", {
                  reportFrom: "1",
                  ClientContractId: NewRequest.Contract.Id,
                });
              }}
            >
              <ZFormField
                mt={5}
                label={"Reported By"}
                mandatory={true}
                valueField={
                  <Dropdown
                    disable={!first}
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
                    labelField="ContactName"
                    searchField="ContactName"
                    valueField="ContactId"
                    placeholder={"Select Reported By"}
                    data={reportedBy}
                    value={selectedReportedBy}
                    onChange={(item) => {
                      NewRequest.ReportedBy = item;
                      setSelectedReportedBy(item);
                    }}
                  />
                }
              />
            </TouchableOpacity>
            <ZFormField
              mt={5}
              label={"Client Contract / Facility"}
              mandatory={true}
              valueField={
                <Dropdown
                  disable={!first}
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
                  labelField="ContractName"
                  searchField="ContractName"
                  valueField="Id"
                  placeholder={"Select Client Contract / Facility"}
                  data={contract}
                  value={selectContract}
                  onChange={(item) => {
                    NewRequest.Contract = item;
                    setSelectContract(item);
                  }}
                />
              }
            />
          </>
        ) : null}

        {propertyEnable ? (
          <ZFormField
            mt={5}
            label={"Property"}
            mandatory={true}
            valueField={
              <Dropdown
                disable={!first}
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
                valueField="Id"
                placeholder={"Select Property"}
                data={buildingList}
                value={selectBuilding}
                onChange={(item) => {
                  NewRequest.Property = item;
                  setSelectBuilding(item);
                  if (Config.CompanyType === "FMC") {
                    LoadZoneList(item.Id);
                  } else {
                    LoadZoneGroupList(item.Id);
                  }
                }}
              />
            }
          />
        ) : null}

        {Config.CompanyType === "FMD" ? (
          zoneGroupEnable ? (
            <ZFormField
              mt={5}
              label={"Zone Group"}
              mandatory={true}
              valueField={
                <Dropdown
                  disable={!first}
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
                  labelField="ZoneGroupName"
                  searchField="ZoneGroupName"
                  valueField="ZoneGroupId"
                  placeholder={"Select Zone Group"}
                  data={zoneGroup}
                  value={selectZoneGroup}
                  onChange={(item) => {
                    NewRequest.ZoneGroup = item;
                    setSelectZoneGroup(item);
                    LoadZoneByZoneGroupId(item.Id);
                  }}
                />
              }
            />
          ) : null
        ) : null}

        {zoneEnable ? (
          <ZFormField
            mt={5}
            mb={5}
            label={"Zone"}
            mandatory={true}
            valueField={
              <Dropdown
                disable={!first}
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
                dropdownPosition="top"
                onChange={(item) => {
                  //  LoadSubZoneList(item.Id)
                  NewRequest.Zone = item;
                  setSelectZone(item);
                }}
              />
            }
          />
        ) : null}
      </ScrollView>

      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={"Continue"}
          onPress={() => {
            Validation();
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    // marginVertical: 3,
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
    color: colors.text2,
    fontFamily: Config.font.regular,
  },
});
