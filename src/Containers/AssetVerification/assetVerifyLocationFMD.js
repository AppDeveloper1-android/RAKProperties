/**
 
 */

import React, { useState, useRef } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  SeperatorLine,
} from "@/Components/appComps";
import { Dropdown } from "react-native-element-dropdown";
import {
  apiLocationLevel,
  apiClientAsset,
  apiClientContractAsset,
  apiLocationSearch,
  apiBaseUnitForFMD,
  apiPropertyForFMD,
  apiZoneGroupForFMD,
  apiZoneForFMD,
  apiSubZoneForFMD,
  apiSubUnitForFMD,
  apiBaseUnitListForFMD,
} from "@/Services/getDBData";
import AssetEditForm from "./assetVerifyEditForm";
import { ZConsole, ZCommon, checkValidString } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
let cityid = 1;
let Isself = 0;

let enable_zoneGroup = "0";
let enable_Zone = "0";
let enable_subZone = "0";
let enable_baseUnit = "0";

export default AddLocation = (props) => {
  const [nRType, setNRType] = useState(2);
  const [first, setfirst] = useState(false);
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState([]);
  /*   const [communityList, setCommunityList] = useState([]);
  const [selectCommunity, setSelectCommunity] = useState(
    AssetEditForm.community
  );
  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState(AssetEditForm.building);
  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState(AssetEditForm.zone);
  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState(AssetEditForm.subzone);
  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState(AssetEditForm.baseunit);

  const [customerList, setCustomerList] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState(AssetEditForm.customer); */

  const [communityList, setCommunityList] = useState([]);
  const [selectCommunity, setSelectCommunity] = useState(null);

  const [customerList, setCustomerList] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState(AssetEditForm.customer);

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState(AssetEditForm.contract);

  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});

  const [zoneGroupList, setzoneGroupList] = useState([]);
  const [selectZoneGroup, setSelectZoneGroup] = useState({});

  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState({});

  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState({});

  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  const [subUnit, setSubUnit] = useState([]);
  const [selectSubUnit, setSelectSubUnit] = useState({});

  const [location, setLocation] = useState([]);
  const [selectLocation, setSelectLocation] = useState({});

  const [locationSearch, setLocationSearch] = useState([]);
  const [selectLocationSearch, setSelectLocationSearch] = useState({});

  const [propertyEnable, setPropertyEnable] = useState(false);
  const [zoneGroupEnable, setZoneGroupEnable] = useState(false);
  const [zoneEnable, setZoneEnable] = useState(false);
  const [subZoneEnable, setsubZoneEnable] = useState(false);
  const [baseUnitEnable, setBaseUnitEnable] = useState(false);
  const [subUnitEnable, setSubUnitEnable] = useState(false);

  const [loadedPageData, setLoadedPageData] = useState(false);

  const Validation = async () => {
    if (zoneGroupEnable) {
      if (Object.keys(selectZoneGroup).length == 0) {
        ZCommon.ShowSnack("Please fill Zone Group !");
        return;
      }
    } else {
      AssetEditForm.zonegroup = {
        ZoneGroupCode: "0",
        ZoneGroupId: "0",
        ZoneGroupName: "",
        BaseUnitId: "0",
        BaseUnitName: "0",
        BaseUnitCode: "0",
      };
    }

    if (zoneEnable) {
      if (Object.keys(selectZone).length == 0) {
        ZCommon.ShowSnack("Please fill Zone !");
        return;
      }
    } else {
      AssetEditForm.zone = {
        Id: "0",
        ZoneName: "",
        BaseUnitId: "0",
        BaseUnitName: "0",
        BaseUnitCode: "0",
      };
    }

    if (subZoneEnable) {
      if (Object.keys(selectSubZone).length == 0) {
        ZCommon.ShowSnack("Please fill Subzone !");
        return;
      }
    } else {
      AssetEditForm.subzone = {
        SubZoneId: "0",
        SubZoneName: "",
        BaseUnitId: "0",
        BaseUnitName: "0",
        BaseUnitCode: "0",
      };
    }

    if (baseUnitEnable) {
      if (Object.keys(selectBaseUnit).length == 0) {
        ZCommon.ShowSnack("Please fill Baseunit !");
        return;
      }
    } else {
      AssetEditForm.baseunit = {
        BaseUnitCode: "0",
        BaseUnitId: "0",
        BaseUnitName: "",
      };
    }

    if (subUnitEnable) {
      if (Object.keys(selectSubUnit).length == 0) {
      }
    } else {
      AssetEditForm.subunit = {
        BaseUnitCode: "0",
        BaseUnitId: "0",
        SubBaseUnitId: "0",
        SubBaseUnitName: "",
      };
    }

    ZConsole(
      "AssetEditForm.ReportingLevel.Id  ",
      AssetEditForm.ReportingLevel.Id
    );

    await final_Baseunit(AssetEditForm.ReportingLevel.Id);
  };

  const LoadPropertyClientContract = async (id) => {
    setBuildingList([]);
    setSelectBuilding({});
    setSelectZoneGroup({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});

    const params = {
      ClientContractId: id,
    };
    const response = await apiPropertyForFMD(params);

    if (response && response.Message === "Success") {
      const arr = response.PropertyForFMD;
      if (arr && arr.length) {
        setBuildingList(arr);
        if (arr.length === 1) {
          AssetEditForm.building = arr[0];
          setSelectBuilding(arr[0]);

          if (enable_zoneGroup === "1") {
            await LoadZoneGroupList(arr[0].Id);
          }
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const LoadZoneGroupList = async (id) => {
    setzoneGroupList([]);
    setSelectZoneGroup({});
    setZone([]);
    setSelectZone({});
    setSubZone([]);
    setSelectSubZone({});
    setBaseUnit([]);
    setSelectBaseUnit({});
    setSubUnit([]);
    setSelectSubUnit({});
    const params = {
      PropertyId: id,
    };
    ZConsole("LoadZoneGroupList param", params);

    const response = await apiZoneGroupForFMD(params);

    if (response && response.ZoneGroupForFMD?.length) {
      const arr = response.ZoneGroupForFMD;

      setzoneGroupList(arr);

      if (arr.length === 1) {
        AssetEditForm.zonegroup = arr[0];
        setSelectZoneGroup(arr[0]);
        if (enable_Zone === "1") {
          await LoadZoneList(arr[0].ZoneGroupId);
        }
      }
    }
  };

  const LoadZoneList = async (id) => {
    setZone([]);
    setSelectZone({});
    setSubZone([]);
    setSelectSubZone({});
    setBaseUnit([]);
    setSelectBaseUnit({});
    setSubUnit([]);
    setSelectSubUnit({});

    const params = {
      SubCommunityId: AssetEditForm.building.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneForFMD(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0].Zone;

      setZone(arr);
      if (arr.length === 1) {
        AssetEditForm.zone = arr[0];
        setSelectZone(arr[0]);
        if (enable_subZone === "1") {
          await LoadSubZoneList(arr[0].Id);
        }
      }
    }
  };

  const LoadSubZoneList = async (id) => {
    setSubZone([]);
    setSelectSubZone({});
    setBaseUnit([]);
    setSelectBaseUnit({});
    setSubUnit([]);
    setSelectSubUnit({});

    const params = {
      ZoneId: id,
    };
    const response = await apiSubZoneForFMD(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0].SubZone;
      ZConsole("load", arr);
      setSubZone(arr);
      if (arr.length === 1) {
        AssetEditForm.subzone = arr[0];
        setSelectSubZone(arr[0]);
        if (enable_baseUnit === "1") {
          await LoadBaseUnit(arr[0].SubZoneId);
        }
      }
    }
  };

  const LoadBaseUnit = async (id) => {
    setBaseUnit([]);
    setSelectBaseUnit({});
    setSubUnit([]);
    setSelectSubUnit({});

    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiBaseUnitListForFMD(params);
    if (response && response.BaseUnitsList[0]?.BaseUnitList?.length) {
      const arr = response.BaseUnitsList[0]?.BaseUnitList;
      ZConsole("load", arr);
      setBaseUnit(arr);
      if (arr.length === 1) {
        AssetEditForm.baseunit = arr[0];
        setSelectBaseUnit(arr[0]);
        await LoadSubBaseUnitList(arr[0].BaseUnitId);
      }
    }
  };

  const LoadSubBaseUnitList = async (id) => {
    setSubUnit([]);
    setSelectSubUnit({});

    const params = {
      BaseUnitId: id,
    };
    ZConsole("LoadSubUnitpList param", params);

    const response = await apiSubUnitForFMD(params);
    ZConsole("res", response);

    if (response && response.SubBaseUnitListForFMD?.length) {
      const arr = response.SubBaseUnitListForFMD;
      ZConsole("LoadSubUnitList load", arr);
      setSubUnit(arr);
      setSubUnitEnable(true);
      /* if (response.SubBaseUnitListForFMD.length === 1) {
        ZConsole("Default ", response.SubBaseUnitListForFMD[0]);
        AssetEditForm.subunit = response.SubBaseUnitListForFMD[0];
        setSelectSubUnit(response.SubBaseUnitListForFMD[0]);
      } */
    } else {
      setSubUnitEnable(false);
    }
  };

  const pageData = async () => {
    /* Client */
    SearchClient();

    /* Client Contract / Facility */
    SearchClientContract(AssetEditForm.customer.Id);

    await SearchLocationLevel();

    /* Property */
    SearchProperty(AssetEditForm.contract.Id);

    setSelectBuilding(AssetEditForm.building);
    setSelectLocation(AssetEditForm.ReportingLevel);
    /*    AssetEditForm.ReportingLevel = {
      ActiveFlag: "True",
      DefaultSelected: "True",
      Id: scan_data.LocationTypeId,
      LocationType: scan_data.LocationType,
      LocationTypeDescription: scan_data.LocationTypeDescription,
    }; */

    LocationLevelSearch(AssetEditForm.ReportingLevel.Id);
    LocationLevelValidation(AssetEditForm.ReportingLevel.Id);

    await LoadLocationSearch(AssetEditForm.ReportingLevel.Id);
  };

  const SearchLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === "Success") {
      const arr = response.LocationLevel;
      if (arr) {
        setLocation(arr);
      }
    }
  };

  const LocationLevelSearch = (level) => {
    if (level === "1") {
    } else if (level === "2") {
      ZoneGroupSearch();
    } else if (level === "3") {
      ZoneGroupSearch();
      ZoneSearch();
    } else if (level === "4") {
      ZoneGroupSearch();
      ZoneSearch();
      SubZoneSearch();
    } else if (level === "5") {
      ZoneGroupSearch();
      ZoneSearch();
      SubZoneSearch();
      BaseunitSearch();
    }
  };

  const final_Baseunit = async (level) => {
    if (level === "1") {
      ZConsole("AssetEditForm.building ", AssetEditForm.building);
      AssetEditForm.ReportingLevelBaseUnit = AssetEditForm.building;
    } else if (level === "2") {
      ZConsole("AssetEditForm.zoneGroup ", AssetEditForm.zonegroup);
      AssetEditForm.ReportingLevelBaseUnit = AssetEditForm.zonegroup;
    } else if (level === "3") {
      ZConsole("AssetEditForm.zone ", AssetEditForm.zone);
      AssetEditForm.ReportingLevelBaseUnit = AssetEditForm.zone;
    } else if (level === "4") {
      ZConsole("AssetEditForm.subzone ", AssetEditForm.subzone);
      AssetEditForm.ReportingLevelBaseUnit = AssetEditForm.subzone;
    } else if (level === "5") {
      ZConsole("AssetEditForm.baseunit ", AssetEditForm.baseunit);

      AssetEditForm.ReportingLevelBaseUnit = {
        BaseUnitCode: AssetEditForm.baseunit.BaseUnitCode,
        BaseUnitName: AssetEditForm.baseunit.BaseUnitName,
        BaseUnitId: AssetEditForm.baseunit.BaseUnitId,
      };
    }

    ZConsole(
      "AssetEditForm.ReportingLevelBaseUnit  last",
      AssetEditForm.ReportingLevelBaseUnit
    );

    AssetEditForm.isModify = true;
    props.navigation.pop();
  };

  const ZoneGroupSearch = async () => {
    /* Zone Group */
    if (AssetEditForm.building.Id !== null) {
      await SearchZoneGroup(AssetEditForm.building.Id);
    }
    setSelectZoneGroup(AssetEditForm.zonegroup);
  };

  const ZoneSearch = async () => {
    /* Zone */
    if (AssetEditForm.zonegroup.ZoneGroupId !== null) {
      await SearchZone(AssetEditForm.zonegroup.ZoneGroupId);
    }

    setSelectZone(AssetEditForm.zone);
  };

  const SubZoneSearch = async () => {
    /* Sub Zone */
    if (AssetEditForm.zone.Id !== null) {
      await SearchSubZone(AssetEditForm.zone.Id);
    }

    setSelectSubZone(AssetEditForm.subzone);
  };
  const BaseunitSearch = async () => {
    /* Base Unit */
    if (AssetEditForm.subzone.SubZoneId !== null) {
      await SearchBaseUnit(AssetEditForm.subzone.SubZoneId);
    }

    setSelectBaseUnit(AssetEditForm.baseunit);

    /* Sub Unit */
    if (AssetEditForm.baseunit.BaseUnitId !== null) {
      await SearchSubUnit(AssetEditForm.baseunit.BaseUnitId);
    }

    setSelectSubUnit(AssetEditForm.subunit);
  };

  const LoadLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === "Success") {
      const arr = response.LocationLevel;
      let arrfilter = [];
      if (arr) {
        const defaultSelected = arr.find(
          (item) => item.DefaultSelected === "True"
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === "True") {
          setSelectLocation(defaultSelected);
          AssetEditForm.ReportingLevel = defaultSelected;
          LocationLevelValidation(defaultSelected.Id);
          await LoadLocationSearch(defaultSelected.Id);
        }
      }
    }
  };

  const LoadLocationSearch = async (id) => {
    setLocationSearch([]);

    const params = {
      LocationTypeId: id,
      ClientContractId: AssetEditForm.contract.Id,
      AreaId: "0",
    };
    const response = await apiLocationSearch(params);
    if (response && response.Message === "Success") {
      const arr = response.LocationDetailsSearch;
      if (arr) {
        setLocationSearch(arr);
      }
    }
  };

  /* FMD Validations */

  const all_level_check = () => {
    level_property();
    level_zoneGroup();
    level_zone();
    level_subZone();
    level_baseUnit();
    level_subUnit();
  };
  const level_property = () => {
    enable_Property = "1";

    setPropertyEnable(true);
  };

  const level_zoneGroup = () => {
    enable_zoneGroup = "1";
    setZoneGroupEnable(true);
    //setSelectZoneGroup("");
  };

  const level_zone = () => {
    enable_Zone = "1";
    setZoneEnable(true);
    // setSelectZone("");
  };

  const level_subZone = () => {
    enable_subZone = "1";
    setsubZoneEnable(true);
    //  setSelectSubZone("");
  };

  const level_baseUnit = () => {
    enable_baseUnit = "1";
    setBaseUnitEnable(true);
    //setSelectBaseUnit("");
  };

  const level_subUnit = () => {
    setSubUnitEnable(true);
    //  setSelectSubUnit("");
  };

  const disable_zone_group = () => {
    enable_zoneGroup = "0";
    setZoneGroupEnable(false);
    AssetEditForm.zonegroup = {
      ZoneGroupCode: "0",
      ZoneGroupId: "0",
      ZoneGroupName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectZoneGroup(AssetEditForm.zonegroup);
  };
  const disable_zone = () => {
    enable_Zone = "0";
    setZoneEnable(false);
    AssetEditForm.zone = {
      Id: "0",
      ZoneName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectZone(AssetEditForm.zone);
  };

  const disable_sub_zone = () => {
    enable_subZone = "0";
    setsubZoneEnable(false);
    AssetEditForm.subzone = {
      SubZoneId: "0",
      SubZoneName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectSubZone(AssetEditForm.subzone);
  };

  const disable_base_unit = () => {
    enable_baseUnit = "0";
    setBaseUnitEnable(false);
    AssetEditForm.baseunit = {
      BaseUnitCode: "0",
      BaseUnitId: "0",
      BaseUnitName: "0",
    };
    setSelectBaseUnit({
      BaseUnitCode: "0",
      BaseUnitId: "0",
      BaseUnitName: "0",
    });
  };

  const disable_sub_unit = () => {
    setSubUnitEnable(false);
    AssetEditForm.subunit = {
      SubBaseUnitId: "0",
      SubBaseUnitName: "",
    };
    setSelectSubUnit({
      SubBaseUnitId: "0",
      SubBaseUnitName: "",
    });
  };

  const LocationLevelValidation = (level) => {
    //  all_level_check();
    if (level === "1") {
      level_property();

      disable_zone_group();
      disable_zone();
      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === "2") {
      level_property();
      level_zoneGroup();

      disable_zone();
      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === "3") {
      level_property();
      level_zoneGroup();
      level_zone();

      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === "4") {
      level_property();
      level_zoneGroup();
      level_zone();
      level_subZone();

      disable_base_unit();
      disable_sub_unit();
    } else if (level === "5") {
      all_level_check();
    }
  };

  const formPress = async () => {
    setNRType(1);
    setfirst(!first);

    setSelectCommunity(null);
    setSelectBuilding(null);
    setSelectCustomer(null);
    setSelectZone(null);
    setSelectSubZone(null);
    setSelectBaseUnit(null);

    setCommunityList([]);
    setCustomerList([]);
    setBuildingList([]);
    setZone([]);
    setSubZone([]);
    setBaseUnit([]);

    await LoadAreaList();
  };

  /* Just for Loading for Asset Search Location */

  const SearchClient = async () => {
    setCustomerList([]);

    const params = {};
    const response = await apiClientAsset(params);

    if (response && response.Message === "Success") {
      const arr = response.ListNewRequest;
      if (arr) {
        setCustomerList(arr);
      }
    }
  };

  const SearchClientContract = async (id) => {
    setContract([]);

    const params = {
      ClientId: id,
    };
    const response = await apiClientContractAsset(params);

    if (response && response.Message === "Success") {
      const arr = response.GetByClientID;
      if (arr) {
        setContract(arr);
      }
    }
  };

  const SearchProperty = async (id) => {
    setBuildingList([]);

    const params = {
      ClientContractId: id,
    };
    const response = await apiPropertyForFMD(params);

    if (response && response.Message === "Success") {
      const arr = response.PropertyForFMD;

      setBuildingList(arr);
    }
  };

  const SearchZoneGroup = async (id) => {
    setzoneGroupList([]);

    const params = {
      PropertyId: id,
    };
    const response = await apiZoneGroupForFMD(params);
    if (response && response.ZoneGroupForFMD?.length) {
      const arr = response.ZoneGroupForFMD;
      setzoneGroupList(arr);
    }
  };

  const SearchZone = async (id) => {
    setZone([]);
    const params = {
      SubCommunityId: AssetEditForm.building.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneForFMD(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0].Zone;
      setZone(arr);
    }
  };

  const SearchSubZone = async (id) => {
    setSubZone([]);
    const params = {
      ZoneId: id,
    };
    const response = await apiSubZoneForFMD(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0].SubZone;
      setSubZone(arr);
    }
  };

  const SearchBaseUnit = async (id) => {
    setBaseUnit([]);
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiBaseUnitListForFMD(params);
    if (response && response.BaseUnitsList[0]?.BaseUnitList?.length) {
      const arr = response.BaseUnitsList[0]?.BaseUnitList;
      setBaseUnit(arr);
    }
  };

  const SearchSubUnit = async (id) => {
    setSubUnit([]);
    setSelectSubUnit({});

    const params = {
      BaseUnitId: id,
    };
    ZConsole("LoadSubUnitpList param", params);

    const response = await apiSubUnitForFMD(params);
    ZConsole("res", response);

    if (response && response.SubBaseUnitListForFMD?.length) {
      const arr = response.SubBaseUnitListForFMD;
      ZConsole("LoadSubUnitList load", arr);
      setSubUnit(arr);
      setSubUnitEnable(true);
      /*   if (response.SubBaseUnitListForFMD.length === 1) {
        ZConsole("Default ", response.SubBaseUnitListForFMD[0]);
        AssetEditForm.subunit = response.SubBaseUnitListForFMD[0];
        setSelectSubUnit(response.SubBaseUnitListForFMD[0]);
      } */
    } else {
      setSubUnitEnable(false);
    }
  };

  /* ======================= */

  const LoadClientContractAsset = async (id) => {
    setContract([]);
    setSelectContract({});

    setSelectLocation({});
    setSelectBuilding({});
    setSelectZoneGroup({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});
    const params = {
      ClientId: id,
    };
    const response = await apiClientContractAsset(params);

    if (response && response.Message === "Success") {
      const arr = response.GetByClientID;
      if (arr) {
        setContract(arr);
        if (arr.length === 1) {
          AssetEditForm.contract = arr[0];
          setSelectContract(arr[0]);
          LoadLocationLevel();
          await LoadPropertyClientContract(AssetEditForm.contract.Id);
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  React.useEffect(() => {
    ZConsole("AssetEditForm.community ", AssetEditForm.community);
    pageData();

    // LoadClient();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        <ZFormField
          label={"Client"}
          mandatory={true}
          mt={Config.formField.mt}
          valueField={
            <Dropdown
              // ref={ddRefCustomer}
              //  disable={enable}
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
                fontSize: 13,
              }}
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
              valueField="Id"
              placeholder={"Client"}
              data={customerList}
              value={selectCustomer}
              onChange={(item) => {
                LoadClientContractAsset(item.Id);
                AssetEditForm.customer = item;
                setSelectCustomer(item);
              }}
            />
          }
        />
        <ZFormField
          label={"Client Contract / Facility"}
          mandatory={true}
          mt={Config.formField.mt}
          valueField={
            <Dropdown
              //disable={true}
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
                fontSize: 13,
              }}
              style={styles.dropdown}
              search
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              labelField="ContractName"
              searchField="ContractName"
              valueField="Id"
              placeholder={"Client Contract / Facility"}
              data={contract}
              value={selectContract}
              onChange={(item) => {
                AssetEditForm.contract = item;
                setSelectContract(item);

                LoadLocationLevel();

                setTimeout(() => {
                  LoadPropertyClientContract(item.Id);
                }, 1000);
              }}
            />
          }
        />

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText
            style={{
              color: colors.button,
              fontFamily: Config.font.regular,
            }}
          >
            Asset Placement Level{" "}
            <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
          </ZText>
        </View>
        <Dropdown
          selectedTextStyle={{
            color: colors.black,
            fontFamily: Config.font.regular,
            fontSize: 13,
          }}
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
          placeholder={"Select Asset Placement Level"}
          data={location}
          value={selectLocation.Id}
          onChange={(item) => {
            setBuildingList([]);
            setSelectBuilding({});
            setzoneGroupList([]);
            setSelectZoneGroup({});
            setZone([]);
            setSelectZone({});
            setSubZone([]);
            setSelectSubZone({});
            setBaseUnit([]);
            setSelectBaseUnit({});
            setSubUnit([]);
            setSelectSubUnit({});
            setSelectLocation(item);
            let level = item.Id;
            AssetEditForm.ReportingLevel = item;
            LoadPropertyClientContract(AssetEditForm.contract.Id);
            LocationLevelValidation(item.Id);
            LoadLocationSearch(item.Id);
          }}
        />

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <ZText
            style={{
              color: colors.button,
              fontFamily: Config.font.regular,
            }}
          >
            Location Search
          </ZText>
          <Ionicons
            style={{ paddingLeft: 20 }}
            name="search-outline"
            size={20}
            color={colors.button}
          />
        </View>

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
            SearchProperty(AssetEditForm.contract.Id);

            AssetEditForm.building = {
              PropertyName: item.PropertyName,
              Id: item.PropertyId,
              BaseUnitId: item.BaseUnitId,
              BaseUnitName: item.BaseUnitName,
              BaseUnitCode: item.BaseUnitCode,
            };
            //setBuildingList([AssetEditForm.building]);
            setSelectBuilding(AssetEditForm.building);
            // Zone Group
            if (AssetEditForm.building.Id !== null) {
              SearchZoneGroup(AssetEditForm.building.Id);
            }

            AssetEditForm.zonegroup = {
              ZoneGroupName: item.ZoneGroupName,
              ZoneGroupId: item.ZoneGroupId,
              BaseUnitId: item.BaseUnitId,
              BaseUnitName: item.BaseUnitName,
              BaseUnitCode: item.BaseUnitCode,
            };
            // setzoneGroupList([AssetEditForm.zonegroup]);

            setSelectZoneGroup(AssetEditForm.zonegroup);

            // Zone
            if (AssetEditForm.zonegroup.ZoneGroupId !== null) {
              SearchZone(AssetEditForm.zonegroup.ZoneGroupId);
            }
            AssetEditForm.zone = {
              ZoneName: item.ZoneName,
              Id: item.ZoneId,
              BaseUnitId: item.BaseUnitId,
              BaseUnitName: item.BaseUnitName,
              BaseUnitCode: item.BaseUnitCode,
            };
            // setZone([AssetEditForm.zone]);
            setSelectZone(AssetEditForm.zone);

            // Sub Zone
            if (AssetEditForm.zone.Id !== null) {
              SearchSubZone(AssetEditForm.zone.Id);
            }

            AssetEditForm.subzone = {
              SubZoneName: item.SubZoneName,
              SubZoneId: item.SubZoneId,
              BaseUnitId: item.BaseUnitId,
              BaseUnitName: item.BaseUnitName,
              BaseUnitCode: item.BaseUnitCode,
            };

            //  setSubZone([AssetEditForm.subzone]);
            setSelectSubZone(AssetEditForm.subzone);

            // Baseunit
            if (AssetEditForm.subzone.SubZoneId !== null) {
              SearchBaseUnit(AssetEditForm.subzone.SubZoneId);
            }

            AssetEditForm.baseunit = {
              BaseUnitCode: item.BaseUnitCode,
              BaseUnitName: item.BaseUnitName,
              BaseUnitId: item.BaseUnitId,
              BaseUnitName: item.BaseUnitName,
            };

            // setBaseUnit([AssetEditForm.baseunit]);
            setSelectBaseUnit(AssetEditForm.baseunit);

            // setSubUnit([]);
            // setSelectSubUnit({});

            //  if (AssetEditForm.ReportingLevel.Id === "5") {
            if (AssetEditForm.baseunit.BaseUnitId !== null) {
              SearchSubUnit(item.BaseUnitId);
            }
          }}
        />

        <View style={{ marginTop: 5 }} />

        {propertyEnable ? (
          <ZFormField
            label={"Property"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                //disable={propertyEnable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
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
                valueField="Id"
                placeholder={"Property"}
                data={buildingList}
                value={selectBuilding}
                onChange={(item) => {
                  LoadZoneGroupList(item.Id);
                  AssetEditForm.building = item;
                  setSelectBuilding(item);
                  setSelectLocationSearch({});
                }}
              />
            }
          />
        ) : null}
        {zoneGroupEnable ? (
          <ZFormField
            label={"Zone Group"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                // disable={zoneGroupEnable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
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
                valueField="ZoneGroupId"
                placeholder={"Zone Group"}
                data={zoneGroupList}
                value={selectZoneGroup}
                onChange={(item) => {
                  LoadZoneList(item.ZoneGroupId);
                  AssetEditForm.zonegroup = item;
                  setSelectZoneGroup(item);
                }}
              />
            }
          />
        ) : null}
        {zoneEnable ? (
          <ZFormField
            label={"Zone"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                //disable={zoneEnable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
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
                valueField="Id"
                placeholder={"Zone"}
                data={zone}
                value={selectZone}
                onChange={(item) => {
                  LoadSubZoneList(item.Id);
                  AssetEditForm.zone = item;
                  setSelectZone(item);
                }}
              />
            }
          />
        ) : null}
        {subZoneEnable ? (
          <ZFormField
            label={"Subzone"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                //disable={subZoneEnable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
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
                valueField="SubZoneId"
                placeholder={"Subzone"}
                data={subZone}
                value={selectSubZone}
                onChange={(item) => {
                  LoadBaseUnit(item.SubZoneId);
                  AssetEditForm.subzone = item;
                  setSelectSubZone(item);
                }}
              />
            }
          />
        ) : null}
        {baseUnitEnable ? (
          <ZFormField
            label={"Baseunit"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                // disable={baseUnitEnable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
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
                valueField="BaseUnitId"
                placeholder={"Baseunit"}
                data={baseUnit}
                value={selectBaseUnit}
                onChange={(item) => {
                  AssetEditForm.baseunit = item;
                  setSelectBaseUnit(item);
                  AssetEditForm.ScannedCode = item.BaseUnitCode;
                  LoadSubBaseUnitList(item.BaseUnitId);
                }}
              />
            }
          />
        ) : null}
        {subUnitEnable ? (
          <>
            <View style={{ flexDirection: "row", marginVertical: 5 }}>
              <ZText
                style={{
                  color: colors.black + "df",
                  fontSize: 16,
                }}
              >
                Subunit{" "}
                <ZText
                  style={{
                    color: colors.black + "df",
                    fontSize: 11,
                  }}
                >
                  (Optional)
                </ZText>
              </ZText>
            </View>

            <Dropdown
              // disable={subUnitEnable}
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
                fontSize: 13,
              }}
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
              labelField="SubBaseUnitName"
              valueField="SubBaseUnitId"
              placeholder={"Subunit"}
              data={subUnit}
              value={selectSubUnit}
              onChange={(item) => {
                AssetEditForm.subunit = item;
                setSelectSubUnit(item);
              }}
            />
          </>
        ) : null}
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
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
    // marginVertical: 3,
    height: 45,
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
    // fontFamily: Config.font.regular,
    fontFamily: Config.font.light_hair_italic,
  },
  buttonTouchable: {
    //  flex: 1,
    //width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    // position: 'absolute',
    //top: Config.devHeight - 60,
  },
  buttonText: {
    fontSize: 21,
    fontWeight: "bold",
    color: "white",
  },
});
