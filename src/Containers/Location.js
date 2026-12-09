import React, { useState, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Text,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  ZFldTextBox,
  SeperatorLine,
  ZFldTextBox2,
} from "@/Components/appComps";
import { Dropdown } from "react-native-element-dropdown";
import { Card } from "react-native-paper";
import {
  apiGetProperty,
  apiGetZone,
  apiGetSubZone,
  apiGetBaseUnit,
  apiGetAreaGroupList,
  apiGetCustomer,
  apiGetAssetDetails,
  apiScanBaseUnit,
  apiGetZoneGroupList,
  apiGetSubBaseUnitList,
  apiAssetTransferSave,
  apiGetZoneByZoneGroupId,
  apiLocationLevel,
  apiPropertyForFMD,
  apiZoneGroupForFMD,
  apiZoneForFMD,
  apiSubZoneForFMD,
  apiBaseUnitListForFMD,
  apiSubUnitForFMD,
  apiGetReasonForAssetTransfer,
  apiGetAsset,
  apiClientContractAsset,
  apiClientContractByFacility,
  apiSupervisorsListForAsset,
} from "@/Services/getDBData";

import { navigateAndSimpleReset } from "@/Navigators/utils";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import Locationform from "./Locationform";
import moment from "moment";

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

export default Location = (props) => {
  const { assetItem, isForm, isAsset, isFacilityFrom, baseUnitDetails } =
    props.route?.params;
  const onSuccessAllItem = props.route.params.onSuccessAllItem;
  const insets = useSafeAreaInsets();
  const ddRefCommunity = useRef();
  const ddRefCustomer = useRef();
  const ddRefBuilding = useRef();
  const ddRefZone = useRef();
  const ddRefSubZone = useRef();
  const ddRefBaseUnit = useRef();

  const [selected, setSelected] = useState([]);
  const [communityList, setCommunityList] = useState([]);
  const [selectCommunity, setSelectCommunity] = useState({});

  const [customerList, setCustomerList] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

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

  const [enable, setEnable] = useState(false);

  const [propertyEnable, setPropertyEnable] = useState(false);
  const [zoneGroupEnable, setZoneGroupEnable] = useState(false);
  const [zoneEnable, setZoneEnable] = useState(false);
  const [subZoneEnable, setsubZoneEnable] = useState(false);
  const [baseUnitEnable, setBaseUnitEnable] = useState(false);
  const [subUnitEnable, setSubUnitEnable] = useState(false);
  const [remark, setRemark] = useState("");
  const [reason, setReason] = useState([]);
  const [selectReason, setSelectReason] = useState({});
  const [transferDate, setTransferDate] = useState(
    moment().format("yyyy-MM-DD")
  );
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const [mode, setMode] = useState("date"); // or 'time'

  const [asset, setAsset] = useState([]);
  const [selectAsset, setSelectAsset] = useState([]);
  const [showAsset, setShowAsset] = useState(false);

  const [facilityEnable, setFacilityEnable] = useState(false);
  const [storeEnable, setStoreEnable] = useState(false);

  const [approvals, setApprovals] = useState([]);
  const [selectApprovals, setSelectApprovals] = useState({});

  // ZConsole('isFrom Asset ', isFrom)
  const Validation = async () => {
    /*  if (Object.keys(selectCommunity).length == 0) {
      ZCommon.ShowSnack("Please fill Above Details!");
      return;
    }
 */
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack("Please fill Client Contract / Facility !");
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
      Locationform.zoneGroup = {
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
      Locationform.zone = {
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
      Locationform.subzone = {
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
      Locationform.baseunit = {
        BaseUnitCode: "0",
        BaseUnitId: "0",
        BaseUnitName: "",
      };
    }

    if (subUnitEnable) {
      if (Object.keys(selectSubUnit).length == 0) {
      }
    } else {
      Locationform.subunit = {
        BaseUnitCode: "0",
        BaseUnitId: "0",
        SubBaseUnitId: "0",
        SubBaseUnitName: "",
      };
    }

    if (isForm === 2) {
      if (!checkValidString(transferDate)) {
        ZCommon.ShowSnack("Effective Transfer Date");
        return 0;
      }

      if (Config.IsMandatoryApprover) {
        if (Object.keys(selectApprovals).length == 0) {
          ZCommon.ShowSnack("Please Select Reviewer");
          return;
        }
      }

      if (Object.keys(selectReason).length == 0) {
        ZCommon.ShowSnack("Please fill Reason !");
        return;
      }

      if (!checkValidString(remark)) {
        ZCommon.ShowSnack("Please enter the remarks");
        return;
      }
    }

    await final_Baseunit(Locationform.ReportingLevel.Id);
  };

  const final_Baseunit = async (level) => {
    ZConsole("Locationform.ReportingLevel ", Locationform.ReportingLevel);
    /*    ZConsole("Locationform.building ", Locationform.building);
    ZConsole("Locationform.zoneGroup ", Locationform.zoneGroup);
    ZConsole("Locationform.zone ", Locationform.zone);
    ZConsole("Locationform.subzone ", Locationform.subzone);
    ZConsole("Locationform.baseunit ", Locationform.baseunit); */

    if (level === "1") {
      ZConsole("Locationform.building ", Locationform.building);
      Locationform.ReportingLevelBaseUnit = Locationform.building;
    } else if (level === "2") {
      ZConsole("Locationform.zoneGroup ", Locationform.zoneGroup);
      Locationform.ReportingLevelBaseUnit = Locationform.zoneGroup;
    } else if (level === "3") {
      ZConsole("Locationform.zone ", Locationform.zone);
      Locationform.ReportingLevelBaseUnit = Locationform.zone;
    } else if (level === "4") {
      ZConsole("Locationform.subzone ", Locationform.subzone);
      Locationform.ReportingLevelBaseUnit = Locationform.subzone;
    } else if (level === "5") {
      ZConsole("Locationform.baseunit ", Locationform.baseunit);

      Locationform.ReportingLevelBaseUnit = {
        BaseUnitCode: Locationform.baseunit.BaseUnitCode,
        BaseUnitName: Locationform.baseunit.BaseUnitName,
        BaseUnitId: Locationform.baseunit.BaseUnitId,
      };
    }

    ZConsole(
      "Locationform.ReportingLevelBaseUnit  last",
      Locationform.ReportingLevelBaseUnit
    );

    ZConsole("Locationform.NewLocation", Locationform.NewLocation);

    if (isForm === 2) {
      await SubmitForm();
    } else {
      if (isAsset) {
        setTimeout(() => {
          Locationform.isEnabledAsset = true;
          Locationform.AssetCode = selectAsset.AssetCode;
          props.navigation.pop();
        }, 1000);
      } else {
        setTimeout(() => {
          Locationform.isEnabled = true;
          props.navigation.pop();
        }, 1000);
      }
    }
  };

  const handleRemarks = (text) => {
    const filtered = text.replace(Config.IsTextInputRegex, "");
    setRemark(filtered);
  };

  const SubmitForm = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetId: assetItem.Id,
      AuditTrialId: 0,
      OldBaseUnitId: assetItem.BaseUnitId,
      NewBaseUnitId: Locationform.ReportingLevelBaseUnit.BaseUnitId,
      ZoneId: Locationform.zone.Id,
      SubZoneId: Locationform.subzone.SubZoneId,
      PPMSchedule: true,
      SCRSchedule: true,
      StatusId: 10,
      PropertyId: Locationform.building.Id,
      SubBaseUnitId: Locationform.subunit.SubBaseUnitId,
      Id: 0,
      ReasonId: selectReason.Id,
      Remarks: remark,
      EffectiveTransferDate: isForm === 2 ? transferDate : "",
      NextApproverId: Locationform.ApprovalsId,
    };
    ZConsole("AssetTransferparams ", params);

    const response = await apiAssetTransferSave(params);
    ZConsole("AssetTransfer ", response);

    if (response && response.Message === "Success") {
      ZCommon.ShowSnack("Transfer request submitted successfully");
      navigateAndSimpleReset("Main");
    } else {
      alert(
        "Something went wrong, unable to asset transfer. Please try again after some time."
      );
    }

    ZCommon.ShowLoading(false);
  };

  const LoadAreaList = async () => {
    setCommunityList([]);
    setSelectCommunity({});
    setSelectCustomer({});
    setSelectBuilding({});
    setSelectZoneGroup({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});

    const params = {};
    const response = await apiGetAreaGroupList(params);
    ZConsole("loadAreaGroupList ", response);
    if (response && response.Message === "Success") {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setCommunityList(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const LoadCustomer = async (id) => {
    //ZCommon.ShowLoading(true)
    setCustomerList([]);
    setSelectCustomer({});
    setSelectBuilding({});
    setSelectZoneGroup({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});

    const params = {
      AreaId: id,
      WorkOrderId: 0,
    };
    const response = await apiGetCustomer(params);
    if (response && response.Message === "Success") {
      const arr = response.Customers[0]?.Customerlist;
      if (arr) {
        setCustomerList(arr);
        /*  setTimeout(() => {
           ddRefCustomer.current.open()
         }, 500) */
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }

    //ZCommon.ShowLoading(false)
  };

  const SearhClientContractAsset = async (id) => {
    setContract([]);
    setSelectContract({});

    const params = {
      ClientId: id,
    };
    const response = await apiClientContractAsset(params);

    if (response && response.Message === "Success") {
      const arr = response.GetByClientID;
      if (arr) {
        setContract(arr);
        if (arr.length === 1) {
          Locationform.contract = arr[0];
          if (isPhotoRestricted_flag === false) {
            if (Locationform.contract.isPhotoRestricted === "True") {
              setIsPhotoRestricted_flag(true);
            }
          }
          setSelectContract(arr[0]);
          LoadLocationLevel();
          await LoadPropertyClientContract(Locationform.contract.Id);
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
          Locationform.contract = arr[0];

          setSelectContract(arr[0]);
          LoadLocationLevel();
          await LoadPropertyClientContract(Locationform.contract.Id);
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const LoadClientContractByFacility = async (id) => {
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
      FacilityDestinationType: "2",
      ClientContractId: assetItem.ClientContractId,
    };
    const response = await apiClientContractByFacility(params);

    if (response && response.Message === "Success") {
      const arr = response.ClientContractByFacility;
      if (arr) {
        setContract(arr);
        if (arr.length === 1) {
          Locationform.contract = arr[0];

          setSelectContract(arr[0]);
          await LoadLocationLevel();
          await LoadPropertyClientContract(Locationform.contract.Id);
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  // const LoadPropertyList = async (id) => {
  const LoadPropertyClientContract = async (id) => {
    setBuildingList([]);
    //setSelectBuilding({});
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
          Locationform.building = arr[0];
          Locationform.LocationLevelBaseUnitId = arr[0].BaseUnitId;
          setSelectBuilding(arr[0]);
          if (Locationform.ReportingLevel.Id === "1") {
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
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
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
        Locationform.zoneGroup = arr[0];
        Locationform.LocationLevelBaseUnitId = arr[0].BaseUnitId;
        setSelectZoneGroup(arr[0]);
        // if (enable_Zone === "1") {
        if (Locationform.ReportingLevel.Id === "2") {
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
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});

    const params = {
      SubCommunityId: Locationform.building.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneForFMD(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0].Zone;

      setZone(arr);
      if (arr.length === 1) {
        Locationform.zone = arr[0];
        Locationform.LocationLevelBaseUnitId = arr[0].BaseUnitId;
        setSelectZone(arr[0]);
        // if (enable_subZone === "1") {
        if (Locationform.ReportingLevel.Id === "3") {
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
    setSelectBaseUnit({});
    setSelectSubUnit({});
    const params = {
      ZoneId: id,
    };
    const response = await apiSubZoneForFMD(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0].SubZone;
      setSubZone(arr);
      if (arr.length === 1) {
        Locationform.subzone = arr[0];
        Locationform.LocationLevelBaseUnitId = arr[0].BaseUnitId;
        setSelectSubZone(arr[0]);
        //  if (enable_baseUnit === "1") {
        if (Locationform.ReportingLevel.Id === "4") {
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
    setSelectSubUnit({});

    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiBaseUnitListForFMD(params);
    if (response && response.BaseUnitsList[0]?.BaseUnitList?.length) {
      const arr = response.BaseUnitsList[0]?.BaseUnitList;
      setBaseUnit(arr);
      if (arr.length === 1) {
        Locationform.baseunit = arr[0];
        Locationform.LocationLevelBaseUnitId = arr[0].BaseUnitId;
        setSelectBaseUnit(arr[0]);
        await LoadSubBaseUnitList(arr[0].BaseUnitId);
        await LoadAsset();
      }
    }
  };

  const SearchLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === "Success") {
      const arr = response.LocationLevel;
      let arrfilter = [];
      if (arr) {
        /*  const defaultSelected = arr.find(
          (item) => item.DefaultSelected === "True"
        ); */
        setLocation(arr);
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
        const defaultSelected = arr.find(
          (item) => item.DefaultSelected === "True"
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === "True") {
          setSelectLocation(defaultSelected);
          Locationform.ReportingLevel = defaultSelected;
          LocationLevelValidation(defaultSelected.Id);
        }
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
    if (response && response.SubBaseUnitListForFMD?.length) {
      const arr = response.SubBaseUnitListForFMD;
      ZConsole("LoadSubUnitList load", arr);
      setSubUnit(arr);
      setSubUnitEnable(true);
      /*  if (response.SubBaseUnitListForFMD.length === 1) {
        ZConsole("Default ", response.SubBaseUnitListForFMD[0]);
        Locationform.subunit = response.SubBaseUnitListForFMD[0];
        setSelectSubUnit(response.SubBaseUnitListForFMD[0]);
      } */
    } else {
      setSubUnitEnable(false);
    }
  };

  const loadAssetTransferReason = async () => {
    setReason([]);
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetReasonForAssetTransfer(params);
    ZConsole("res1", response);
    if (response && response.ReasonForAssetTransfer?.length) {
      const arr = response.ReasonForAssetTransfer;
      setReason(arr);
    } else {
      ZCommon.ShowSnack("No Data!");
    }

    ZCommon.ShowLoading(false);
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
    Locationform.zoneGroup = {
      ZoneGroupCode: "0",
      ZoneGroupId: "0",
      ZoneGroupName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectZoneGroup(Locationform.zoneGroup);
  };
  const disable_zone = () => {
    enable_Zone = "0";
    setZoneEnable(false);
    Locationform.zone = {
      Id: "0",
      ZoneName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectZone(Locationform.zone);
  };

  const disable_sub_zone = () => {
    enable_subZone = "0";
    setsubZoneEnable(false);
    Locationform.subzone = {
      SubZoneId: "0",
      SubZoneName: "",
      BaseUnitName: "0",
      BaseUnitCode: "0",
      BaseUnitId: "0",
    };
    setSelectSubZone(Locationform.subzone);
  };

  const disable_base_unit = () => {
    enable_baseUnit = "0";
    setBaseUnitEnable(false);
    Locationform.baseunit = {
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
    Locationform.subunit = {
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

  /* --------------------------------------- */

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

  const onChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShow(Platform.OS === "ios"); // keep picker open on iOS
    setDate(currentDate);

    let tempDate = new Date(currentDate);

    const date_ = moment(tempDate).format("yyyy-MM-DD");

    setTransferDate(date_);
  };

  const showMode = (currentMode) => {
    setShow(true);
    setMode(currentMode);
  };

  const LoadAsset = async () => {
    ZCommon.ShowLoading(true);
    setAsset([]);
    setSelectAsset({});
    const params = {
      Assetcode: 0,
      BaseUnitId: Locationform.LocationLevelBaseUnitId,
      WotypeId: Locationform.contract.Id,
    };
    ZConsole("load Service", params);
    const response = await apiGetAsset(params);
    if (response && response?.Assets[0].Asset?.length) {
      const arr = response.Assets[0].Asset;
      setAsset(arr);
    } else {
    }
    ZCommon.ShowLoading(false);
  };

  const LoadApprovals = async () => {
    const params = {};
    const response = await apiSupervisorsListForAsset(params);

    if (response && response.Status === "1") {
      setApprovals(response.SupervisorsListForAsset);
    }
  };

  React.useEffect(() => {
    ZConsole("Base unit Details ", baseUnitDetails);
    ZConsole("Current Date ", transferDate);
    ZConsole("isFacilityFrom ", isFacilityFrom);
    ZConsole("assetItem ", assetItem);

    if (isFacilityFrom === "6") {
      Locationform.customer = {
        ClientName: baseUnitDetails.ClientName,
        Id: baseUnitDetails.ClientId,
      };
    } else {
      Locationform.customer = {
        ClientName: assetItem.ClientName,
        Id: assetItem.ClientId,
      };
    }

    setCustomerList([Locationform.customer]);
    setSelectCustomer(Locationform.customer);
    if (isFacilityFrom === "3") {
      setFacilityEnable(true);

      /* Contract */
      Locationform.contract = {
        Id: assetItem.ClientContractId,
        isPhotoRestricted: assetItem.isPhotoRestricted,
        ContractName: assetItem.ContractName,
        ContractCode: "",
        ContractEndDate: "",
      };

      setContract([Locationform.contract]);
      setSelectContract(Locationform.contract);

      /* Property */
      Locationform.building = {
        PropertyName: assetItem.PropertyName,
        Id: assetItem.PropertyId,
        BaseUnitName: assetItem.BaseUnitName,
        BaseUnitCode: "0",
        BaseUnitId: assetItem.BaseUnitId,
      };

      setBuildingList([Locationform.building]);
      setSelectBuilding(Locationform.building);

      /* Location Level */
      Locationform.LocationLevelBaseUnitId = assetItem.BaseUnitId;
      Locationform.ReportingLevel = {
        ActiveFlag: "True",
        DefaultSelected: "True",
        Id: assetItem.LocationTypeId,
        LocationType: assetItem.LocationType,
        LocationTypeDescription: assetItem.LocationTypeDescription,
      };

      SearchLocationLevel();
      //  setLocation([Locationform.ReportingLevel]);
      setSelectLocation(Locationform.ReportingLevel);

      LocationLevelValidation(assetItem.LocationTypeId);

      /* ZoneGroup */
      LoadZoneGroupList(Locationform.building.Id);
    } else if (isFacilityFrom === "8" || isFacilityFrom === "7") {
      LoadClientContractByFacility(Locationform.customer.Id);

      /* SearchLocationLevel();

      Locationform.ReportingLevel = {
        ActiveFlag: "True",
        DefaultSelected: "True",
        Id: assetItem.LocationTypeId,
        LocationType: assetItem.LocationType,
        LocationTypeDescription: assetItem.LocationTypeDescription,
      };

      setSelectLocation(Locationform.ReportingLevel);
      LocationLevelValidation(Locationform.ReportingLevel.Id); */
    } else if (isFacilityFrom === "6") {
      setStoreEnable(true);
      setFacilityEnable(true);

      /* Contract */
      Locationform.contract = {
        Id: baseUnitDetails.ClientContractId,
        isPhotoRestricted: baseUnitDetails.isPhotoRestricted,
        ContractName: baseUnitDetails.ContractName,
        ContractCode: "",
        ContractEndDate: "",
      };

      setContract([Locationform.contract]);
      setSelectContract(Locationform.contract);

      /* Location Level */
      Locationform.LocationLevelBaseUnitId = baseUnitDetails.BaseUnitId;
      Locationform.ReportingLevel = {
        ActiveFlag: "True",
        DefaultSelected: "True",
        Id: "5",
        LocationType: "Baseunit",
        LocationTypeDescription: "Baseunit Level",
      };

      setSelectLocation(Locationform.ReportingLevel);

      LocationLevelValidation(Locationform.ReportingLevel.Id);

      SearchLocationLevel();

      /* Property */
      Locationform.building = {
        PropertyName: baseUnitDetails.PropertyName,
        Id: baseUnitDetails.PropertyId,
        BaseUnitName: baseUnitDetails.BaseUnitName,
        BaseUnitCode: "0",
        BaseUnitId: baseUnitDetails.BaseUnitId,
      };

      setBuildingList([Locationform.building]);
      setSelectBuilding(Locationform.building);

      /* Zone Group */
      Locationform.zoneGroup = {
        ZoneGroupCode: baseUnitDetails.ZoneGroupCode,
        ZoneGroupId: baseUnitDetails.ZoneGroupId,
        ZoneGroupName: baseUnitDetails.ZoneGroupName,
      };
      setzoneGroupList([Locationform.zoneGroup]);
      setSelectZoneGroup(Locationform.zoneGroup);

      /* Zone  */
      Locationform.zone = {
        Id: baseUnitDetails.ZoneId,
        ZoneName: baseUnitDetails.ZoneName,
      };
      setZone([Locationform.zone]);
      setSelectZone(Locationform.zone);

      /* SubZone */
      Locationform.subzone = {
        SubZoneId: baseUnitDetails.SubZoneId,
        SubZoneName: baseUnitDetails.SubZoneName,
      };

      setSubZone([Locationform.subzone]);
      setSelectSubZone(Locationform.subzone);

      /* Baseunit */

      Locationform.baseunit = {
        BaseUnitCode: baseUnitDetails.BaseUnitCode,
        BaseUnitId: baseUnitDetails.BaseUnitId,
        BaseUnitName: baseUnitDetails.BaseUnitName,
      };

      setBaseUnit([Locationform.baseunit]);
      setSelectBaseUnit(Locationform.baseunit);
      /* Subunit */

      if (!isNullOrEmpty(baseUnitDetails.SubBaseUnitId)) {
        setSubUnitEnable(true);
        Locationform.subunit = {
          SubBaseUnitId: baseUnitDetails.SubUnitId,
          SubBaseUnitName: baseUnitDetails.SubUnitName,
        };

        setSubUnit([Locationform.subunit]);
        setSelectSubUnit(Locationform.subunit);
      } else {
        setSubUnitEnable(false);
      }

      LoadAsset();
    }

    loadAssetTransferReason();
    LoadApprovals();
  }, []);

  return (
    <KeyboardAvoidingView
      style={{
        flex: 1,
      }}
      behavior="padding"
      keyboardVerticalOffset={60}
    >
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <Card
            style={{
              backgroundColor: "#ffffff",
              marginHorizontal: 10,
              paddingVertical: 10,
              marginVertical: 5,
              borderRadius: 5,
              paddingHorizontal: 10,
            }}
          >
            <ZFormField
              label={"Client"}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  // ref={ddRefCustomer}
                  disable={true}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: colors.bgColor,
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
                    Locationform.customer = item;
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
                  disable={facilityEnable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: facilityEnable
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
                    Locationform.contract = item;
                    setSelectContract(item);

                    LoadLocationLevel();
                    LoadPropertyClientContract(item.Id);
                  }}
                />
              }
            />

            {/* Asset Placement Level */}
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
              disable={storeEnable}
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
                fontSize: 13,
              }}
              style={[
                styles.dropdown,
                {
                  backgroundColor: storeEnable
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
                setBuildingList([Locationform.building]);
                setSelectBuilding(Locationform.building);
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
                Locationform.ReportingLevel = item;
                LocationLevelValidation(item.Id);
                LoadPropertyClientContract(Locationform.contract.Id);
              }}
            />

            {propertyEnable ? (
              <ZFormField
                label={"Property"}
                mandatory={true}
                mt={Config.formField.mt}
                valueField={
                  <Dropdown
                    disable={facilityEnable}
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    style={[
                      styles.dropdown,
                      {
                        backgroundColor: facilityEnable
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
                      Locationform.LocationLevelBaseUnitId = item.BaseUnitId;
                      Locationform.building = item;

                      setSelectBuilding(item);

                      if (Locationform.ReportingLevel.Id === "1") {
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
                    disable={storeEnable}
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    style={[
                      styles.dropdown,
                      {
                        backgroundColor: storeEnable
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
                      Locationform.zoneGroup = item;
                      Locationform.LocationLevelBaseUnitId = item.BaseUnitId;
                      setSelectZoneGroup(item);
                      if (Locationform.ReportingLevel.Id === "2") {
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
                    disable={storeEnable}
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    style={[
                      styles.dropdown,
                      {
                        backgroundColor: storeEnable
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
                      Locationform.zone = item;
                      Locationform.LocationLevelBaseUnitId = item.BaseUnitId;
                      setSelectZone(item);
                      if (Locationform.ReportingLevel.Id === "3") {
                        LoadAsset();
                      } else {
                        LoadSubZoneList(item.Id);
                      }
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
                    disable={storeEnable}
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    style={[
                      styles.dropdown,
                      {
                        backgroundColor: storeEnable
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
                      Locationform.subzone = item;
                      Locationform.LocationLevelBaseUnitId = item.BaseUnitId;
                      setSelectSubZone(item);
                      if (Locationform.ReportingLevel.Id === "4") {
                        LoadAsset();
                      } else {
                        LoadBaseUnit(item.SubZoneId);
                      }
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
                    disable={storeEnable}
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    style={[
                      styles.dropdown,
                      {
                        backgroundColor: storeEnable
                          ? colors.bgColor
                          : colors.textbackgroundclr,
                      },
                    ]}
                    //search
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
                      Locationform.baseunit = item;
                      Locationform.LocationLevelBaseUnitId = item.BaseUnitId;
                      setSelectBaseUnit(item);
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
                  disable={storeEnable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: storeEnable
                        ? colors.bgColor
                        : colors.textbackgroundclr,
                    },
                  ]}
                  //search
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
                    Locationform.subunit = item;
                    setSelectSubUnit(item.SubBaseUnitId);
                  }}
                />
              </>
            ) : null}

            {isAsset ? (
              <ZFormField
                mt={5}
                mb={5}
                label={"Asset"}
                mandatory={true}
                valueField={
                  <Dropdown
                    search
                    selectedTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    style={styles.dropdown}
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
                      // NewRequest.Asset = item;

                      setSelectAsset(item);
                    }}
                  />
                }
              />
            ) : null}
          </Card>
          {isForm === 2 ? (
            <Card
              style={{
                backgroundColor: "#ffffff",
                marginHorizontal: 10,
                paddingVertical: 10,
                marginVertical: 5,
                borderRadius: 5,
                paddingHorizontal: 5,
              }}
            >
              <ZText style={{ fontSize: 18, fontFamily: Config.font.regular }}>
                Other Details
              </ZText>
              <ZFormField
                label={"Effective Transfer Date"}
                mandatory={true}
                mt={10}
                valueField={
                  <View
                    style={{
                      flexDirection: "row",
                      //  justifyContent: "space-between",
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => showMode("date")}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        //justifyContent:'center',
                        flexDirection: "row",
                        height: 45,
                        backgroundColor: colors.textbackgroundclr,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,
                        color: colors.black,
                        //   marginTop: 10,
                        paddingVertical: 5,
                        paddingHorizontal: 5,
                        marginRight: 5,
                      }}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={25}
                        color={colors.button}
                      />
                      <ZText
                        style={{
                          fontSize: 12,
                          fontFamily: Config.font.regular,

                          paddingLeft: 10,
                          color: show ? colors.black : colors.text2,
                        }}
                      >
                        {date.toLocaleString([], {
                          year: "numeric",
                          month: "short",
                          day: "2-digit",
                        })}
                      </ZText>
                    </TouchableOpacity>
                  </View>
                }
              />

              {show && (
                <DateTimePicker
                  value={date}
                  mode={mode}
                  is24Hour={true}
                  display="default"
                  onChange={onChange}
                />
              )}

              <ZFormField
                label={"Reviewer"}
                mandatory={Config.IsMandatoryApprover}
                mt={Config.formField.mt}
                valueField={
                  <Dropdown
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
                    labelField="SupervisorName"
                    searchField="SupervisorName"
                    valueField="SupervisorId"
                    placeholder={"Reviewer"}
                    data={approvals}
                    value={selectApprovals}
                    dropdownPosition="top"
                    onChange={(item) => {
                      setSelectApprovals(item);
                      Locationform.Approvals = item;
                      Locationform.ApprovalsId = item.SupervisorId;
                    }}
                  />
                }
              />

              <ZFormField
                label={"Reason"}
                mandatory={true}
                mt={Config.formField.mt}
                valueField={
                  <Dropdown
                    style={styles.dropdown}
                    itemTextStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    search
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    selectedTextStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    data={reason}
                    labelField="Reason"
                    valueField="Id"
                    placeholder="Select Reason"
                    placeholderStyle={styles.placeholderStyles}
                    searchPlaceholder="Search..."
                    value={selectReason}
                    dropdownPosition="top"
                    onChange={(item) => {
                      setSelectReason(item);
                    }}
                  />
                }
              />
              <ZFldTextBox2
                mt={10}
                label={"Remarks"}
                mandatory={true}
                onChangeText={handleRemarks}
                value={remark}
                placeholder={"Enter Remarks"}
                style={{ backgroundColor: colors.textbackgroundclr }}
              />
            </Card>
          ) : null}
        </ScrollView>
        <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
        <View style={{ paddingBottom: insets.bottom }}>
          <ZAppButton
            style={{ marginVertical: 10, marginHorizontal: 15 }}
            caption={isForm === 2 ? "Submit" : "Select"}
            onPress={() => {
              Validation();
            }}
          />
        </View>
      </View>

      {/*   {scan && (
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            <QRCodeScanner
              reactivate={true}
              showMarker={true}
              cameraStyle={{ height: Config.devHeight }}
              customMarker={
                <View
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "transparent",
                    marginBottom: 50,
                  }}
                >
                  <Ionicons
                    name={"scan-outline"}
                    size={350}
                    color={colors.button}
                  />
                </View>
              }
              cameraProps={{ captureAudio: false }}
              ref={(node) => {}}
              vibrate={true}
              onRead={onSuccess}
              topContent={<Text>Scan your QRCode!</Text>}
            />
          </View>
          <View>
            <TouchableOpacity
              style={styles.buttonTouchable}
              onPress={() => setScan(false)}
            >
              <ZText style={styles.buttonText}>CLOSE</ZText>
            </TouchableOpacity>
          </View>
        </View>
      )} */}
    </KeyboardAvoidingView>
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
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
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
