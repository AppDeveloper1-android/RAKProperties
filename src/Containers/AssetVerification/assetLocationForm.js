import React, { useState, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Text,
  Image,
  Alert,
  TextInput,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import AntDesigns from "react-native-vector-icons/AntDesign";
import { ZText } from "@/Components/zComps";
import { Modal, Provider, Portal, Card } from "react-native-paper";
import { colors, Config } from "@/Config";
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  ZFldTextBox,
  SeperatorLine,
  ZAppButton2,
} from "@/Components/appComps";
import { Dropdown } from "react-native-element-dropdown";
import {
  apiGetProperty,
  apiGetAreaGroupList,
  apiGetCustomer,
  apiGetAssetDetails,
  apiScanBaseUnit,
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
  apiGetAsset,
  apiAssetForFMD,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AddNewAssetFormFMD from "../AssetNewFMD/AddNewAssetFormFMD";
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";

let cityid = 1;
let Isself = 0;

const data = [
  { label: "Item 1", value: "1" },
  { label: "Item 2", value: "2" },
  { label: "Item 3", value: "3" },
  { label: "Item 4", value: "4" },
  { label: "Item 5", value: "5" },
  { label: "Item 6", value: "6" },
  { label: "Item 7", value: "7" },
  { label: "Item 8", value: "8" },
];
let scan_data = "";

let enable_zoneGroup = "0";
let enable_Zone = "0";
let enable_subZone = "0";
let enable_baseUnit = "0";
//let isPhotoRestricted_flag = "False";

export default AssetLocationForm = (props) => {
  const { isEdit, isFrom, asset_Details } = props.route.params;
  const insets = useSafeAreaInsets();
  const { navigation } = props;
  const ddRefCommunity = useRef();
  const ddRefCustomer = useRef();
  const ddRefBuilding = useRef();
  const ddRefZone = useRef();
  const ddRefSubZone = useRef();
  const ddRefBaseUnit = useRef();

  const [selected, setSelected] = useState([]);

  const [isPhotoRestricted_flag, setIsPhotoRestricted_flag] = useState(false);

  const [asset, setAsset] = useState([]);
  const [selectAsset, setSelectAsset] = useState([]);
  const [showAsset, setShowAsset] = useState(false);

  const [communityList, setCommunityList] = useState([]);
  const [selectCommunity, setSelectCommunity] = useState(null);

  const [customerList, setCustomerList] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});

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

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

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

  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();
  const [ScanCode, setScanCode] = useState("");

  const [enable, setEnable] = useState(false);
  const [resetEnable, setResetEnable] = useState(false);

  const [noData, setNoData] = useState(false);

  const Validation = async () => {
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack("Please fill Client !");
      return;
    }

    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack("Please fill Client Contract / Facility !");
      return;
    }

    if (Object.keys(selectLocation).length == 0) {
      ZCommon.ShowSnack("Please select Asset Placement Level to proceed !");
      return;
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack("Please fill Property !");
      return;
    }

    if (zoneGroupEnable) {
      if (Object.keys(selectZoneGroup).length == 0) {
        ZCommon.ShowSnack("Please fill Zone Group !");
        return;
      }
    } else {
      AddNewAssetFormFMD.zoneGroup = {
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
      AddNewAssetFormFMD.zone = {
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
      AddNewAssetFormFMD.subzone = {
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
      AddNewAssetFormFMD.baseunit = {
        BaseUnitCode: "0",
        BaseUnitId: "0",
        BaseUnitName: "",
      };
    }

    if (subUnitEnable) {
      if (Object.keys(selectSubUnit).length == 0) {
      }
    } else {
      AddNewAssetFormFMD.subunit = {
        BaseUnitCode: "0",
        BaseUnitId: "0",
        SubBaseUnitId: "0",
        SubBaseUnitName: "",
      };
    }

    if (Object.keys(selectAsset).length == 0) {
      ZCommon.ShowSnack("Please fill Asset !");
      return;
    }

    await loadAssetDetailsFMD(selectAsset.AssetCode);
  };

  const loadAssetDetailsFMD = async (code) => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: code,
      TypeId: "1",
    };

    const response = await apiAssetForFMD(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      props.navigation.pop();
      props.navigation.navigate("Assetverification", {
        screen: "assetVerifySubmitFormFMD",
        params: {
          assetItem: asset_item,
          isEdit: isEdit,
          tagReplacement: true,
        },
      });
    } else {
      ZCommon.ShowSnack("Asset not found");
    }

    ZCommon.ShowLoading(false);
  };

  const final_Baseunit = async (level) => {
    if (level === "1") {
      ZConsole("AddNewAssetFormFMD.building ", AddNewAssetFormFMD.building);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.building;

      /* {
        BaseUnitCode: AddNewAssetFormFMD.building.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.building.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.building.BaseUnitId,
      }; */
    } else if (level === "2") {
      ZConsole("AddNewAssetFormFMD.zoneGroup ", AddNewAssetFormFMD.zoneGroup);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.zoneGroup;
      /* {
        BaseUnitCode: AddNewAssetFormFMD.zoneGroup.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.zoneGroup.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.zoneGroup.BaseUnitId,
      }; */
    } else if (level === "3") {
      ZConsole("AddNewAssetFormFMD.zone ", AddNewAssetFormFMD.zone);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.zone;

      /* {
        BaseUnitCode: AddNewAssetFormFMD.zone.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.zone.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.zone.BaseUnitId,
      }; */
    } else if (level === "4") {
      ZConsole("AddNewAssetFormFMD.subzone ", AddNewAssetFormFMD.subzone);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.subzone;

      /*  {
        BaseUnitCode: AddNewAssetFormFMD.subzone.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.subzone.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.subzone.BaseUnitId,
      }; */
    } else if (level === "5") {
      ZConsole("AddNewAssetFormFMD.baseunit ", AddNewAssetFormFMD.baseunit);

      AddNewAssetFormFMD.ReportingLevelBaseUnit = {
        BaseUnitCode: AddNewAssetFormFMD.baseunit.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.baseunit.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.baseunit.BaseUnitId,
      };
    }

    if (AddNewAssetFormFMD.subunit.BaseUnitId !== "0") {
      AddNewAssetFormFMD.ReportingLevel_SubUnit = true;

      /*  {
        "BaseUnitCode": "F1037558",
        "BaseUnitId": "19212",
        "BaseUnitName": "Area: Hammam",
        "SubBaseUnitId": "1941",
        "SubBaseUnitName": "Room:Steam",
        "isPhotoRestricted": "False"
      }, */

      AddNewAssetFormFMD.ReportingLevelBaseUnit = {
        BaseUnitCode: AddNewAssetFormFMD.subunit.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.subunit.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.subunit.BaseUnitId,
      };
    } else {
      AddNewAssetFormFMD.ReportingLevel_SubUnit = false;
    }

    ZConsole(
      "AddNewAssetFormFMD.ReportingLevelBaseUnit  last",
      AddNewAssetFormFMD.ReportingLevelBaseUnit
    );
  };

  const loadAreaGroupList = async () => {
    const params = {};
    const response = await apiGetAreaGroupList(params);
    ZConsole("loadAreaGroupList ", response);
    if (response && response.Message === "Success") {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setArea(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };
  /* ======================= */

  const LoadClient = async () => {
    setCustomerList([]);
    setSelectCustomer({});
    setSelectContract({});
    setSelectBuilding({});
    setSelectLocation({});
    setSelectBuilding({});
    setSelectZoneGroup({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});

    const params = {};
    const response = await apiClientAsset(params);

    if (response && response.Message === "Success") {
      const arr = response.ListNewRequest;
      if (arr) {
        setCustomerList(arr);

        if (arr.length === 1) {
          AddNewAssetFormFMD.customer = arr[0];
          setSelectCustomer(arr[0]);
          LoadClientContractAsset(arr[0].Id);
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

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
          AddNewAssetFormFMD.contract = arr[0];
          if (isPhotoRestricted_flag === false) {
            if (AddNewAssetFormFMD.contract.isPhotoRestricted === "True") {
              setIsPhotoRestricted_flag(true);
            }
          }
          setSelectContract(arr[0]);
          LoadLocationLevel();
          await LoadPropertyClientContract(AddNewAssetFormFMD.contract.Id);
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const LoadLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === "Success") {
      const arr = response.LocationLevel;
      let arrfilter = [];
      if (arr) {
        //arrfilter = arr.filter((item) => item.LocationType !== "SubUnit");
        const defaultSelected = arr.find(
          (item) => item.DefaultSelected === "True"
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === "True") {
          setSelectLocation(defaultSelected);
          AddNewAssetFormFMD.ReportingLevel = defaultSelected;
          LocationLevelValidation(defaultSelected.Id);
          setAsset([]);
          setSelectAsset({});
          setShowAsset(true);
          // await LoadLocationSearch(defaultSelected.Id);
        }
      }
    }
  };

  const LoadLocationSearch = async (id) => {
    setLocationSearch([]);

    const params = {
      LocationTypeId: id,
      ClientContractId: AddNewAssetFormFMD.contract.Id,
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

  const LoadAsset = async () => {
    ZCommon.ShowLoading(true);
    setAsset([]);
    setSelectAsset({});
    const params = {
      Assetcode: 0,
      BaseUnitId: AddNewAssetFormFMD.ReportingSelectedBaseUnit,
      WotypeId: AddNewAssetFormFMD.contract.Id,
    };
    ZConsole("load Service", params);
    const response = await apiGetAsset(params);
    if (response && response?.Assets[0].Asset?.length) {
      const arr = response.Assets[0].Asset;
      setAsset(arr);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }
    ZCommon.ShowLoading(false);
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
          AddNewAssetFormFMD.building = arr[0];
          AddNewAssetFormFMD.ReportingSelectedBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (AddNewAssetFormFMD.building.isPhotoRestricted === "True") {
              setIsPhotoRestricted_flag(true);
            }
          }

          setSelectBuilding(arr[0]);

          if (AddNewAssetFormFMD.ReportingLevel.Id === "1") {
            await LoadAsset();
          } else {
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
        AddNewAssetFormFMD.zoneGroup = arr[0];
        AddNewAssetFormFMD.ReportingSelectedBaseUnit = arr[0].BaseUnitId;
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.zoneGroup.isPhotoRestricted === "True") {
            setIsPhotoRestricted_flag(true);
          }
        }
        setSelectZoneGroup(arr[0]);

        if (AddNewAssetFormFMD.ReportingLevel.Id === "2") {
          await LoadAsset();
        } else {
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
      SubCommunityId: AddNewAssetFormFMD.building.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneForFMD(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0].Zone;

      setZone(arr);
      if (arr.length === 1) {
        AddNewAssetFormFMD.zone = arr[0];
        AddNewAssetFormFMD.ReportingSelectedBaseUnit = arr[0].BaseUnitId;
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.zone.isPhotoRestricted === "True") {
            setIsPhotoRestricted_flag(true);
          }
        }

        setSelectZone(arr[0]);

        if (AddNewAssetFormFMD.ReportingLevel.Id === "3") {
          await LoadAsset();
        } else {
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
        AddNewAssetFormFMD.subzone = arr[0];
        AddNewAssetFormFMD.ReportingSelectedBaseUnit = arr[0].BaseUnitId;
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.subzone.isPhotoRestricted === "True") {
            setIsPhotoRestricted_flag(true);
          }
        }
        setSelectSubZone(arr[0]);
        if (AddNewAssetFormFMD.ReportingLevel.Id === "4") {
          await LoadAsset();
        } else {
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
        AddNewAssetFormFMD.baseunit = arr[0];
        AddNewAssetFormFMD.ReportingSelectedBaseUnit = arr[0].BaseUnitId;
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.baseunit.isPhotoRestricted === "True") {
            setIsPhotoRestricted_flag(true);
          }
        }
        setSelectBaseUnit(arr[0]);
        await LoadSubBaseUnitList(arr[0].BaseUnitId);
        await LoadAsset();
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
      /*  if (response.SubBaseUnitListForFMD.length === 1) {
        ZConsole("Default ", response.SubBaseUnitListForFMD[0]);
        AddNewAssetFormFMD.subunit = response.SubBaseUnitListForFMD[0];
        setSelectSubUnit(response.SubBaseUnitListForFMD[0]);
      } */
    } else {
      setSubUnitEnable(false);
    }
  };

  /* --------------------------------------- */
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
    AddNewAssetFormFMD.zoneGroup = {
      ZoneGroupCode: "0",
      ZoneGroupId: "0",
      ZoneGroupName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectZoneGroup(AddNewAssetFormFMD.zoneGroup);
  };
  const disable_zone = () => {
    enable_Zone = "0";
    setZoneEnable(false);
    AddNewAssetFormFMD.zone = {
      Id: "0",
      ZoneName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectZone(AddNewAssetFormFMD.zone);
  };

  const disable_sub_zone = () => {
    enable_subZone = "0";
    setsubZoneEnable(false);
    AddNewAssetFormFMD.subzone = {
      SubZoneId: "0",
      SubZoneName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectSubZone(AddNewAssetFormFMD.subzone);
  };

  const disable_base_unit = () => {
    enable_baseUnit = "0";
    setBaseUnitEnable(false);
    AddNewAssetFormFMD.baseunit = {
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
    AddNewAssetFormFMD.subunit = {
      SubBaseUnitId: "0",
      SubBaseUnitName: "",
    };
    setSelectSubUnit({
      SubBaseUnitId: "0",
      SubBaseUnitName: "",
    });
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

  React.useEffect(() => {
    ZConsole("isFrom ", isFrom);
    ZConsole("asset_Details ", asset_Details);
    if (isFrom === 2) {
      setEnable(true);
      AddNewAssetFormFMD.customer = {
        ClientName: asset_Details.ClientName,
        Id: asset_Details.ClientId,
      };

      setCustomerList([AddNewAssetFormFMD.customer]);
      setSelectCustomer(AddNewAssetFormFMD.customer);

      AddNewAssetFormFMD.contract = {
        Id: asset_Details.ClientContractId,
        isPhotoRestricted: asset_Details.isPhotoRestricted,
        ContractName: asset_Details.ContractName,
        ContractCode: "",
        ContractEndDate: "",
      };

      setContract([AddNewAssetFormFMD.contract]);
      setSelectContract(AddNewAssetFormFMD.contract);

      AddNewAssetFormFMD.building = {
        PropertyName: asset_Details.PropertyName,
        Id: asset_Details.PropertyId,
      };

      setBuildingList([AddNewAssetFormFMD.building]);
      setSelectBuilding(AddNewAssetFormFMD.building);
      AddNewAssetFormFMD.zone = {
        ZoneName: asset_Details.ZoneName,
        Id: asset_Details.ZoneId,
      };

      AddNewAssetFormFMD.zoneGroup = {
        ZoneGroupName: asset_Details.ZoneGroupName,
        ZoneGroupId: asset_Details.ZoneGroupId,
      };
      setzoneGroupList([AddNewAssetFormFMD.zoneGroup]);
      setSelectZoneGroup(AddNewAssetFormFMD.zoneGroup);

      setZone([AddNewAssetFormFMD.zone]);
      setSelectZone(AddNewAssetFormFMD.zone);

      AddNewAssetFormFMD.subzone = {
        SubZoneName: asset_Details.SubZoneName,
        SubZoneId: asset_Details.SubZoneId,
      };
      setSubZone([AddNewAssetFormFMD.subzone]);
      setSelectSubZone(AddNewAssetFormFMD.subzone);

      AddNewAssetFormFMD.baseunit = {
        BaseUnitName: asset_Details.BaseUnitName,
        BaseUnitId: asset_Details.BaseUnitId,
      };

      setBaseUnit([AddNewAssetFormFMD.baseunit]);
      setSelectBaseUnit(AddNewAssetFormFMD.baseunit);

      AddNewAssetFormFMD.ReportingSelectedBaseUnit = asset_Details.BaseUnitId;
      AddNewAssetFormFMD.ReportingLevel = {
        ActiveFlag: "True",
        DefaultSelected: "True",
        Id: asset_Details.LocationTypeId,
        LocationType: asset_Details.LocationType,
        LocationTypeDescription: asset_Details.LocationTypeDescription,
      };

      setLocation([AddNewAssetFormFMD.ReportingLevel]);
      setSelectLocation(AddNewAssetFormFMD.ReportingLevel);

      LocationLevelValidation(asset_Details.LocationTypeId);

      if (!isNullOrEmpty(asset_Details.SubBaseUnitId)) {
        setSubUnitEnable(true);
        AddNewAssetFormFMD.subunit = {
          SubBaseUnitId: asset_Details.SubBaseUnitId,
          SubBaseUnitName: asset_Details.SubBaseUnitName,
        };
        setSubUnit([AddNewAssetFormFMD.subunit]);
        setSelectSubUnit(AddNewAssetFormFMD.subunit);
      } else {
        setSubUnitEnable(false);
      }

      setShowAsset(true);

      LoadAsset();
    } else {
      LoadClient();
    }
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
      }}
    >
      <View style={{ flex: 1, paddingHorizontal: 15 }}>
        <ScrollView>
          <ZFormField
            label={"Client"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                // ref={ddRefCustomer}
                disable={enable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={[
                  styles.dropdown,
                  {
                    backgroundColor: enable
                      ? colors.bgColor
                      : colors.textbackgroundclr,
                  },
                ]}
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
                  setNoData(false);
                  setScanCode("");
                  //LoadPropertyList(AddNewAssetFormFMD.community.id);
                  LoadClientContractAsset(item.Id);
                  AddNewAssetFormFMD.customer = item;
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
                disable={enable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={[
                  styles.dropdown,
                  {
                    backgroundColor: enable
                      ? colors.bgColor
                      : colors.textbackgroundclr,
                  },
                ]}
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
                  AddNewAssetFormFMD.contract = item;
                  setSelectContract(item);
                  if (isPhotoRestricted_flag === false) {
                    if (
                      AddNewAssetFormFMD.contract.isPhotoRestricted === "True"
                    ) {
                      setIsPhotoRestricted_flag(true);
                    }
                  }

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

            {/*  <Ionicons
                style={{ paddingLeft: 20 }}
                name="search-outline"
                size={20}
                color={colors.button}
              /> */}
          </View>
          <Dropdown
            disable={enable}
            selectedTextStyle={{
              color: colors.black,
              fontFamily: Config.font.regular,
              fontSize: 13,
            }}
            style={[
              styles.dropdown,
              {
                backgroundColor: enable
                  ? colors.bgColor
                  : colors.textbackgroundclr,
              },
            ]}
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
              setAsset([]);
              setSelectAsset({});
              AddNewAssetFormFMD.ReportingLevel = item;
              LoadPropertyClientContract(AddNewAssetFormFMD.contract.Id);
              LocationLevelValidation(item.Id);
              //   LoadLocationSearch(item.Id);
            }}
          />

          {propertyEnable ? (
            <ZFormField
              label={"Property"}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: enable
                        ? colors.bgColor
                        : colors.textbackgroundclr,
                    },
                  ]}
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
                    AddNewAssetFormFMD.ReportingSelectedBaseUnit =
                      item.BaseUnitId;
                    AddNewAssetFormFMD.building = item;
                    if (isPhotoRestricted_flag === false) {
                      if (
                        AddNewAssetFormFMD.building.isPhotoRestricted === "True"
                      ) {
                        setIsPhotoRestricted_flag(true);
                      }
                    }
                    setSelectBuilding(item);
                    setSelectLocationSearch({});

                    if (AddNewAssetFormFMD.ReportingLevel.Id === "1") {
                      LoadAsset();
                    } else {
                      LoadZoneGroupList(item.Id);
                    }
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
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: enable
                        ? colors.bgColor
                        : colors.textbackgroundclr,
                    },
                  ]}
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
                    AddNewAssetFormFMD.zoneGroup = item;
                    AddNewAssetFormFMD.ReportingSelectedBaseUnit =
                      item.BaseUnitId;
                    if (isPhotoRestricted_flag === false) {
                      if (
                        AddNewAssetFormFMD.zoneGroup.isPhotoRestricted ===
                        "True"
                      ) {
                        setIsPhotoRestricted_flag(true);
                      }
                    }
                    setSelectZoneGroup(item);

                    if (AddNewAssetFormFMD.ReportingLevel.Id === "2") {
                      LoadAsset();
                    } else {
                      LoadZoneList(item.ZoneGroupId);
                    }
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
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: enable
                        ? colors.bgColor
                        : colors.textbackgroundclr,
                    },
                  ]}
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
                    AddNewAssetFormFMD.ReportingSelectedBaseUnit =
                      item.BaseUnitId;

                    if (AddNewAssetFormFMD.ReportingLevel.Id === "3") {
                      LoadAsset();
                    } else {
                      LoadSubZoneList(item.Id);
                    }
                    AddNewAssetFormFMD.zone = item;
                    if (isPhotoRestricted_flag === false) {
                      if (
                        AddNewAssetFormFMD.zone.isPhotoRestricted === "True"
                      ) {
                        setIsPhotoRestricted_flag(true);
                      }
                    }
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
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: enable
                        ? colors.bgColor
                        : colors.textbackgroundclr,
                    },
                  ]}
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
                    AddNewAssetFormFMD.ReportingSelectedBaseUnit =
                      item.BaseUnitId;
                    if (AddNewAssetFormFMD.ReportingLevel.Id === "4") {
                      LoadAsset();
                    } else {
                      LoadBaseUnit(item.SubZoneId);
                    }

                    AddNewAssetFormFMD.subzone = item;
                    if (isPhotoRestricted_flag === false) {
                      if (
                        AddNewAssetFormFMD.subzone.isPhotoRestricted === "True"
                      ) {
                        setIsPhotoRestricted_flag(true);
                      }
                    }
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
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: enable
                        ? colors.bgColor
                        : colors.textbackgroundclr,
                    },
                  ]}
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
                  dropdownPosition="top"
                  onChange={(item) => {
                    AddNewAssetFormFMD.ReportingSelectedBaseUnit =
                      item.BaseUnitId;
                    AddNewAssetFormFMD.baseunit = item;
                    if (isPhotoRestricted_flag === false) {
                      if (
                        AddNewAssetFormFMD.baseunit.isPhotoRestricted === "True"
                      ) {
                        setIsPhotoRestricted_flag(true);
                      }
                    }

                    setSelectBaseUnit(item);
                    AddNewAssetFormFMD.ScannedCode = item.BaseUnitCode;
                    LoadSubBaseUnitList(item.BaseUnitId);
                    LoadAsset();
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
                disable={enable}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={[
                  styles.dropdown,
                  {
                    backgroundColor: enable
                      ? colors.bgColor
                      : colors.textbackgroundclr,
                  },
                ]}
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
                dropdownPosition="top"
                onChange={(item) => {
                  AddNewAssetFormFMD.subunit = item;

                  if (isPhotoRestricted_flag === false) {
                    if (
                      AddNewAssetFormFMD.subunit.isPhotoRestricted === "True"
                    ) {
                      setIsPhotoRestricted_flag(true);
                    }
                  }

                  setSelectSubUnit(item);
                }}
              />
            </>
          ) : null}

          {showAsset ? (
            <ZFormField
              mt={5}
              mb={5}
              label={"Asset"}
              mandatory={true}
              valueField={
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
                  labelField="AssetName"
                  searchField="AssetName"
                  valueField="Id"
                  placeholder={"Select Asset"}
                  data={asset}
                  value={selectAsset}
                  dropdownPosition="top"
                  onChange={(item) => {
                    setSelectAsset(item);
                  }}
                />
              }
            />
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
