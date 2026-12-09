import React, { useState } from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { colors, Config } from "@/Config";
import { ZAppButton, SeperatorLine, ZFormField } from "@/Components/appComps";
import {
  apiContactsList,
  apiGetAreaGroupList,
  apiGetCustomer,
  apiGetCustomerContractNew,
  apiGetLocation,
  apiGetPropertyNewRequest,
  apiGetZone,
  apiLocationLevel,
  apiZoneByZoneGroupId,
  apiZoneGroupList,
  apiLocationSearch,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";
import NewRequest from "../NewRequest";
import { Modal, Provider, Portal } from "react-native-paper";
let clientId;
let MRNumber = 1;
let Isself = 0;
let ServiceProviderId = 0;
let NR_item;
let NR_type;
let Workorderno;
let S_Area, S_Customer, S_Location, S_Contract, S_Balancecallout;
let S_AreaId;
let baseUnitID;
let S_ClientId,
  S_SubCommunityId,
  S_ClientName,
  S_SubZoneId,
  S_ZoneId,
  S_BaseUnitCode,
  S_ClientCode;
let S_BaseUnitId, S_ClientContractId;

export default CreateNewRequest = (props) => {
  const insets = useSafeAreaInsets();
  const { navigation } = props;
  const [area, setArea] = useState([]);
  const [selectArea, setSelectArea] = useState({});
  const [customer, setCustomer] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});

  const [isPhotoRestricted_flag, setIsPhotoRestricted_flag] = useState(false);

  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});
  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState({});

  const [zoneGroup, setZoneGroup] = useState([]);
  const [selectZoneGroup, setSelectZoneGroup] = useState({});

  const [location, setLocation] = useState([]);
  const [selectLocation, setSelectLocation] = useState({});

  const [propertyEnable, setPropertyEnable] = useState(false);
  const [zoneGroupEnable, setZoneGroupEnable] = useState(false);
  const [zoneEnable, setZoneEnable] = useState(false);

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

  const [reportedBy, setReportedBy] = useState([]);
  const [selectedReportedBy, setSelectedReportedBy] = useState({});

  const [locationSearch, setLocationSearch] = useState([]);

  /*  const [locationSearch, setLocationSearch] = useState([
    {
      LocationId: "22",
      LocationName:
        "Academic Tower / sample4 / Building 14 / Basement 1 / DHCC-AMC-B14-B1-AHU Room ",
      PropertyId: "207",
      PropertyName: "The Academic Tower",
      AreaId: "199",
      ClientId: "32286",
      ClientContractId: "10",
      isPhotoRestricted: "False",
      ZoneGroupId: "4",
      ZoneGroupName: "sample4",
      ZoneId: "1008",
      ZoneName: "Building 14",
      SubZoneId: "6319",
      SubZoneName: "Basement 1",
      BaseUnitCode: "DHCC-BU000634",
      BaseUnitId: "84353",
      BaseUnitName: "DHCC-AMC-B14-B1-AHU Room",
      isPhotoRestricted: "False",
    },
  ]); */
  const [selectLocationSearch, setSelectLocationSearch] = useState({});

  const LoadLocationSearch = async (id) => {
    NewRequest.IsfromLocationSearch = false;
    setLocationSearch([]);

    const params = {
      LocationTypeId: id,
      ClientContractId: NewRequest.Contract.Id,
      AreaId: NewRequest.Area.id,
    };
    const response = await apiLocationSearch(params);
    if (response && response.Message === "Success") {
      const arr = response.LocationDetailsSearch;
      if (arr) {
        setLocationSearch(arr);
      }
    }
  };

  const loadAreaGroupList = async () => {
    //ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetAreaGroupList(params);
    ZConsole("loadAreaGroupList ", response);
    if (response && response.Message === "Success") {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setArea(arr);
        if (arr.length === 1) {
          clientId = arr[0].id;
          NewRequest.Area = arr[0];
          setSelectArea(arr[0]);
          LoadCustomer(arr[0].id);
        }
      }
    }

    //ZCommon.ShowLoading(false);
  };

  const LoadContactsList = async () => {
    const params = {};
    const response = await apiContactsList(params);
    if (response && response.Message === "Success") {
      const arr = response.ContactsList;
      if (arr) {
        setReportedBy(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const LoadCustomer = async (id) => {
    //ZCommon.ShowLoading(true);
    const params = {
      AreaId: "0",
      WorkOrderId: 0,
    };
    const response = await apiGetCustomer(params);
    if (response && response.Message === "Success") {
      const arr = response.Customers[0]?.Customerlist;
      if (arr) {
        setCustomer(arr);

        if (arr.length === 1) {
          NewRequest.Customer = arr[0];
          setSelectCustomer(arr[0]);
          if (Config.CompanyType === "FMD") {
            LoadContract();
          } else {
            LoadPropertyList(arr[0].Id);
          }
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }

    // ZCommon.ShowLoading(false);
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
    setBuildingList([]);
    setSelectBuilding({});

    setZoneGroup([]);
    setSelectZoneGroup({});

    setZone([]);
    setSelectZone({});

    const params = {
      AreaId: 0,
      IsSelf: Isself,
      ClientId: id,
      ClientContractId: NewRequest.Contract.Id,
    };

    ZConsole("LoadPropertyList ", params);
    const response = await apiGetPropertyNewRequest(params);
    if (response && response?.Properties[0]?.Property?.length) {
      const arr = response.Properties[0].Property;

      if (arr && arr.length) {
        setBuildingList(arr);
        if (arr.length === 1) {
          NewRequest.Property = arr[0];
          setSelectBuilding(arr[0]);
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.Property.isPhotoRestricted === "True") {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }

          if (NewRequest.LocationLevel.Id !== "1") {
            if (Config.CompanyType === "FMC") {
              await LoadZoneList(arr[0].Id);
            } else {
              await LoadZoneGroupList(arr[0].Id);
            }
          }
        }
      }
    }
  };

  const SearchProperty = async (id) => {
    const params = {
      AreaId: "0",
      IsSelf: Isself,
      ClientId: id,
      ClientContractId: NewRequest.Contract.Id,
    };

    ZConsole("LoadPropertyList ", params);
    const response = await apiGetPropertyNewRequest(params);
    if (response && response?.Properties[0]?.Property?.length) {
      const arr = response.Properties[0].Property;

      if (arr && arr.length) {
        setBuildingList(arr);
      }
    }
  };

  const LoadZoneList = async (id) => {
    setZone([]);
    setSelectZone({});
    if (Config.CompanyType === "FMC") {
      setSelectZone("");
    }

    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response?.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
        if (arr.length === 1) {
          NewRequest.Zone = arr[0];
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.Zone.isPhotoRestricted === "True") {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }
          setSelectZone(arr[0]);
        }
      }
    }
  };

  const SearchZone = async (id) => {
    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response?.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
      }
    }
  };

  const LoadZoneGroupList = async (id) => {
    setZoneGroup([]);
    setSelectZoneGroup({});

    setZone([]);
    setSelectZone({});

    if (Config.CompanyType === "FMC") {
      setSelectZoneGroup("");
    }

    const params = {
      PropertyId: id,
    };
    const response = await apiZoneGroupList(params);
    if (response && response?.ZoneGroupList?.length) {
      const arr = response.ZoneGroupList;
      if (arr) {
        setZoneGroup(arr);
        if (arr.length === 1) {
          NewRequest.ZoneGroup = arr[0];
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.ZoneGroup.isPhotoRestricted === "True") {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }

          setSelectZoneGroup(arr[0]);

          if (NewRequest.LocationLevel.Id !== "2") {
            await LoadZoneByZoneGroupId(arr[0].ZoneGroupId);
          }
        }
      }
    }
  };

  const SearchZoneGroup = async (id) => {
    const params = {
      PropertyId: id,
    };
    const response = await apiZoneGroupList(params);
    if (response && response?.ZoneGroupList?.length) {
      const arr = response.ZoneGroupList;
      if (arr) {
        setZoneGroup(arr);
      }
    }
  };

  const SearchZoneByZoneGroupId = async (id) => {
    const params = {
      SubCommunityId: NewRequest.Property.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneByZoneGroupId(params);
    if (response && response?.Zones[0]?.Zone?.length) {
      const arr = response?.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
      }
    }
  };

  const LoadZoneByZoneGroupId = async (id) => {
    setZone([]);
    setSelectZone({});
    if (Config.CompanyType === "FMC") {
      setSelectZone("");
    }

    const params = {
      SubCommunityId: NewRequest.Property.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneByZoneGroupId(params);
    if (response && response?.Zones[0]?.Zone?.length) {
      const arr = response?.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);

        if (arr.length === 1) {
          NewRequest.Zone = arr[0];
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.Zone.isPhotoRestricted === "True") {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }

          setSelectZone(arr[0]);
        }
      }
    }
  };

  const LoadPageData = async () => {
    // await loadAreaGroupList();
    await LoadCustomer();
    if (Config.CompanyType === "FMD") {
      /// await LoadLocationLevel();
      // await LoadContactsList();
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
    } else {
      setPropertyEnable(true);
      setZoneGroupEnable(true);
      setZoneEnable(true);
    }
  };

  const LoadContract = async () => {
    //ZCommon.ShowLoading(false);
    setContract([]);
    setSelectContract("");
    setIsPhotoRestricted_flag(false);

    const params = {
      CustomerId: NewRequest.Customer.Id,
    };
    ZConsole("params", params);
    const response = await apiGetCustomerContractNew(params);
    if (response && response.Message === "Success") {
      const arr = response.CustomerContractNewList;
      if (arr) {
        setContract(arr);

        if (arr.length === 1) {
          NewRequest.Contract = arr[0];

          if (isPhotoRestricted_flag === false) {
            if (NewRequest.Contract.isPhotoRestricted === "True") {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }

          setSelectContract(arr[0]);
          await LoadPropertyList(NewRequest.Customer.Id);
          await LoadLocationLevel();
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    //  ZCommon.ShowLoading(false);
  };

  const LoadLocationLevel = async () => {
    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === "Success") {
      const arr = response.LocationLevel;
      if (arr) {
        //arrfilter = arr.filter((item) => item.LocationType !== "SubUnit");
        const defaultSelected = arr.find(
          (item) => item.DefaultSelected === "True"
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === "True") {
          setSelectLocation(defaultSelected);
          NewRequest.LocationLevel = defaultSelected;
          LocationLevelValidation(defaultSelected.Id);
          LoadLocationSearch(defaultSelected.Id);
        }
      }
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
    setSelectZoneGroup("");
  };

  const level_zone = () => {
    setZoneEnable(true);
    setSelectZone("");
  };

  const disable_zone_group = () => {
    setZoneGroupEnable(false);
    NewRequest.ZoneGroup = {
      ZoneGroupCode: "0",
      ZoneGroupId: "0",
      ZoneGroupName: "",
    };
    setSelectZoneGroup({
      ZoneGroupCode: "0",
      ZoneGroupId: "0",
      ZoneGroupName: "",
    });
  };
  const disable_zone = () => {
    setZoneEnable(false);
    NewRequest.Zone = {
      Id: "0",
      ZoneName: "",
    };
    setSelectZone({
      Id: "0",
      ZoneName: "",
    });
  };

  /* --------------------------------------- */

  const Validation = () => {
    /*   if (Object.keys(selectArea).length == 0) {
      ZCommon.ShowSnack("Please fill Area !");
      return;
    } */

    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack("Please fill Client !");
      return;
    }
    if (Config.CompanyType === "FMD") {
      if (Object.keys(selectLocation).length == 0) {
        ZCommon.ShowSnack("Please select Location level to proceed !");
        return;
      }

      if (Object.keys(selectContract).length == 0) {
        ZCommon.ShowSnack("Please fill Client Contract / Facility !");
        return;
      }

      if (Object.keys(selectedReportedBy).length == 0) {
        ZCommon.ShowSnack("Please fill Reported By !");
        return;
      }
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack("Please fill Property !");
      return;
    }

    if (Config.CompanyType === "FMD") {
      if (zoneGroupEnable) {
        if (Object.keys(selectZoneGroup).length == 0) {
          ZCommon.ShowSnack("Please fill Zone Group !");
          return;
        }
      } else {
        NewRequest.ZoneGroup = {
          BaseUnitId: "0",
          ZoneGroupCode: "",
          ZoneGroupId: "0",
          ZoneGroupName: "",
          isPhotoRestricted: "False",
        };
      }
    }

    if (zoneEnable) {
      if (Object.keys(selectZone).length == 0) {
        ZCommon.ShowSnack("Please fill Zone !");
        return;
      }
    } else {
      NewRequest.Zone = {
        Id: "0",
        ZoneName: "",
        BaseUnitId: "0",
        isPhotoRestricted: "False",
      };
    }

    NewRequest.PhotoRestricted = isPhotoRestricted_flag;
    ZConsole(
      "NewRequest.PhotoRestricted ",
      NewRequest.PhotoRestricted.toString()
    );
    props.navigation.navigate("CreateNewRequest1");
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

  React.useEffect(() => {
    LoadPageData();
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
        {/*    <ZFormField
          mt={5}
          label={"Area"}
          mandatory={true}
          valueField={
            <Dropdown
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              data={area}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              labelField="AreaGroupName"
              searchField="AreaGroupName"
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

                setCustomer([]);
                setSelectCustomer({});

                setBuildingList([]);
                setSelectBuilding({});

                setZoneGroup([]);
                setSelectZoneGroup({});

                setZone([]);
                setSelectZone({});

                clientId = item.id;
                LoadCustomer(item.id);
                NewRequest.Area = item;
                setSelectArea(item);
              }}
            />
          }
        /> */}

        <ZFormField
          mt={5}
          label={"Client"}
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
              labelField="ClientName"
              searchField="ClientName"
              valueField="Id"
              placeholder={"Select Client"}
              data={customer}
              value={selectCustomer.Id}
              onChange={(item) => {
                setBuildingList([]);
                setSelectBuilding({});

                setZoneGroup([]);
                setSelectZoneGroup({});

                setZone([]);
                setSelectZone({});

                NewRequest.Customer = item;
                setSelectCustomer(item);
                if (Config.CompanyType === "FMD") {
                  LoadContract(item);
                } else {
                  LoadPropertyList(item.Id);
                }
              }}
            />
          }
        />

        {Config.CompanyType === "FMD" ? (
          <>
            <ZFormField
              mt={5}
              label={"Client Contract / Facility"}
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
                  labelField="ContractName"
                  searchField="ContractName"
                  valueField="Id"
                  placeholder={"Select Client Contract / Facility"}
                  data={contract}
                  value={selectContract}
                  onChange={(item) => {
                    NewRequest.Contract = item;
                    if (isPhotoRestricted_flag === false) {
                      if (item.isPhotoRestricted === "True") {
                        NewRequest.PhotoRestrictedLevel = item;
                        setIsPhotoRestricted_flag(true);
                      }
                    }

                    setSelectContract(item);
                    LoadPropertyList(NewRequest.Customer.Id);
                    LoadLocationLevel();
                  }}
                />
              }
            />
            <ZFormField
              mt={5}
              label={"Location Level"}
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
                    LocationLevelValidation(item.Id);

                    LoadLocationSearch(item.Id);
                    LoadPropertyList(NewRequest.Customer.Id);
                  }}
                />
              }
            />

            <ZFormField
              mt={5}
              label={"Location Search"}
              mandatory={false}
              valueField={
                <Dropdown
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[styles.dropdown2, { height: 50 }]}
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
                  labelField="LocationName"
                  searchField="LocationName"
                  valueField="LocationId"
                  placeholder={"Select Location Search"}
                  data={locationSearch}
                  value={selectLocationSearch.LocationId}
                  onChange={(item) => {
                    SearchProperty(NewRequest.Customer.Id);
                    NewRequest.Property = {
                      PropertyName: item.PropertyName,
                      Id: item.PropertyId,
                      BaseUnitId: item.BaseUnitId,
                      BaseUnitName: item.BaseUnitName,
                      BaseUnitCode: item.BaseUnitCode,
                    };

                    setSelectBuilding(NewRequest.Property);
                    // Zone Group
                    if (NewRequest.Property.Id !== null) {
                      if (Config.CompanyType === "FMC") {
                        SearchZone(arr[0].Id);
                      } else {
                        SearchZoneGroup(NewRequest.Property.Id);
                      }
                    }

                    NewRequest.ZoneGroup = {
                      ZoneGroupName: item.ZoneGroupName,
                      ZoneGroupId: item.ZoneGroupId,
                      BaseUnitId: item.BaseUnitId,
                      BaseUnitName: item.BaseUnitName,
                      BaseUnitCode: item.BaseUnitCode,
                    };

                    setSelectZoneGroup(NewRequest.ZoneGroup);
                    // Zone

                    if (Config.CompanyType === "FMD") {
                      if (NewRequest.ZoneGroup.ZoneGroupId !== null) {
                        SearchZoneByZoneGroupId(
                          NewRequest.ZoneGroup.ZoneGroupId
                        );
                      }
                    }

                    NewRequest.Zone = {
                      ZoneName: item.ZoneName,
                      Id: item.ZoneId,
                      BaseUnitId: item.BaseUnitId,
                      BaseUnitName: item.BaseUnitName,
                      BaseUnitCode: item.BaseUnitCode,
                    };

                    setSelectZone(NewRequest.Zone);

                    NewRequest.SubZone = {
                      SubZoneName: item.SubZoneName,
                      SubZoneId: item.SubZoneId,
                      BaseUnitId: item.BaseUnitId,
                      BaseUnitName: item.BaseUnitName,
                      BaseUnitCode: item.BaseUnitCode,
                    };

                    NewRequest.BaseUnit = {
                      BaseUnitCode: item.BaseUnitCode,
                      BaseUnitName: item.BaseUnitName,
                      BaseUnitId: item.BaseUnitId,
                      BaseUnitName: item.BaseUnitName,
                    };
                    NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                    NewRequest.IsfromLocationSearch = true;
                    if (isPhotoRestricted_flag === false) {
                      if (item.isPhotoRestricted === "True") {
                        NewRequest.PhotoRestrictedLevel = item;
                        setIsPhotoRestricted_flag(true);
                      }
                    }
                  }}
                />
              }
            />

            <TouchableOpacity
              onPress={() => {
                if (Object.keys(selectContract).length == 0) {
                  ZCommon.ShowSnack("Please fill Client Contract / Facility !");
                  return;
                }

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
                    disable={true}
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
          </>
        ) : null}

        {propertyEnable ? (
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
                valueField="Id"
                placeholder={"Select Property"}
                data={buildingList}
                value={selectBuilding}
                onChange={(item) => {
                  NewRequest.Property = item;
                  setSelectBuilding(item);
                  NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                  if (isPhotoRestricted_flag === false) {
                    if (item.isPhotoRestricted === "True") {
                      NewRequest.PhotoRestrictedLevel = item;
                      setIsPhotoRestricted_flag(true);
                    }
                  }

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
                  dropdownPosition="top"
                  onChange={(item) => {
                    NewRequest.ZoneGroup = item;
                    NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                    if (isPhotoRestricted_flag === false) {
                      if (item.isPhotoRestricted === "True") {
                        NewRequest.PhotoRestrictedLevel = item;
                        setIsPhotoRestricted_flag(true);
                      }
                    }

                    setSelectZoneGroup(item);
                    LoadZoneByZoneGroupId(item.ZoneGroupId);
                  }}
                />
              }
            />
          ) : null
        ) : null}

        {zoneEnable ? (
          <ZFormField
            mt={5}
            mb={10}
            label={"Zone"}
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
                labelField="ZoneName"
                searchField="ZoneName"
                valueField="Id"
                placeholder={"Select Zone"}
                data={zone}
                value={selectZone}
                dropdownPosition="top"
                onChange={(item) => {
                  NewRequest.Zone = item;
                  NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                  if (isPhotoRestricted_flag === false) {
                    if (item.isPhotoRestricted === "True") {
                      NewRequest.PhotoRestrictedLevel = item;
                      setIsPhotoRestricted_flag(true);
                    }
                  }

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
    //  marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    fontFamily: Config.font.regular,
  },
  dropdown2: {
    // marginVertical: 3,
    height: 45,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.white,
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
