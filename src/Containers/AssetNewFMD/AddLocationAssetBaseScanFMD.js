import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Text,
  Image,
  Alert,
  TextInput,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesigns from 'react-native-vector-icons/AntDesign';
import { ZText } from '@/Components/zComps';
import { Modal, Provider, Portal, Card } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, Config } from '@/Config';
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  ZFldTextBox,
  SeperatorLine,
  ZAppButton2,
} from '@/Components/appComps';
import { Dropdown } from 'react-native-element-dropdown';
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
} from '@/Services/getDBData';
import BarcodeQrScanner from '../QRScannerVesion';

import AddNewAssetFormFMD from './AddNewAssetFormFMD';
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
} from '@/Services/zFunctions';

let cityid = 1;
let Isself = 0;

const data = [
  { label: 'Item 1', value: '1' },
  { label: 'Item 2', value: '2' },
  { label: 'Item 3', value: '3' },
  { label: 'Item 4', value: '4' },
  { label: 'Item 5', value: '5' },
  { label: 'Item 6', value: '6' },
  { label: 'Item 7', value: '7' },
  { label: 'Item 8', value: '8' },
];
let scan_data = '';

let enable_zoneGroup = '0';
let enable_Zone = '0';
let enable_subZone = '0';
let enable_baseUnit = '0';
//let isPhotoRestricted_flag = "False";

export default AddLocationAssetBaseScanFMD = props => {
  const { isFrom, work_order_item, baseUnitCode } = props.route?.params;
  const { navigation } = props;
  const ddRefCommunity = useRef();
  const ddRefCustomer = useRef();
  const ddRefBuilding = useRef();
  const ddRefZone = useRef();
  const ddRefSubZone = useRef();
  const ddRefBaseUnit = useRef();
  const insets = useSafeAreaInsets();

  const [nRType, setNRType] = useState(isFrom);
  const [selected, setSelected] = useState([]);

  const [isPhotoRestricted_flag, setIsPhotoRestricted_flag] = useState(false);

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
  const [ScanCode, setScanCode] = useState('');

  const [enable, setEnable] = useState(false);
  const [resetEnable, setResetEnable] = useState(false);

  const [noData, setNoData] = useState(false);
  const [showAssetFMDMessage, setShowAssetFMDMessage] = useState(false);

  const [selectFMDAssets, setSelectFMDAssets] = useState({});
  const [assetType, setAssetType] = useState('');
  const [assetFMDetails, setAssetFMDetails] = useState({});
  const [assetFMDMessage, setAssetFMDMessage] = useState([
    {
      id: 1,
      MessageType: '1',
      link: false,
      Message:
        'Searched Baseunit tag is not available for update as either it is a Non-Active or it is in Awaiting Approval status, hence not available for further actions',
    },
    {
      id: 2,
      MessageType: '2',
      link: true,
      Message:
        'Searched Tag code is an old Tag but was linked earlier with the following Baseunit. Do you want to link to the current Baseunit mentioned below?',
    },
    {
      id: 3,
      MessageType: '3',
      link: true,
      Message:
        'Searched Tag code is NOT a Location Tag but is linked to the following Asset. Do you want to get the Location of this Asset?',
    },
  ]);

  const Validation = async () => {
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack('Please fill Client !');
      return;
    }

    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack('Please fill Client Contract / Facility !');
      return;
    }

    if (Object.keys(selectLocation).length == 0) {
      ZCommon.ShowSnack('Please select Asset Placement Level to proceed !');
      return;
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack('Please fill Property !');
      return;
    }

    if (zoneGroupEnable) {
      if (Object.keys(selectZoneGroup).length == 0) {
        ZCommon.ShowSnack('Please fill Zone Group !');
        return;
      }
    } else {
      AddNewAssetFormFMD.zoneGroup = {
        ZoneGroupCode: '0',
        ZoneGroupId: '0',
        ZoneGroupName: '',
        BaseUnitId: '0',
        BaseUnitName: '0',
        BaseUnitCode: '0',
      };
    }

    if (zoneEnable) {
      if (Object.keys(selectZone).length == 0) {
        ZCommon.ShowSnack('Please fill Zone !');
        return;
      }
    } else {
      AddNewAssetFormFMD.zone = {
        Id: '0',
        ZoneName: '',
        BaseUnitId: '0',
        BaseUnitName: '0',
        BaseUnitCode: '0',
      };
    }

    if (subZoneEnable) {
      if (Object.keys(selectSubZone).length == 0) {
        ZCommon.ShowSnack('Please fill Subzone !');
        return;
      }
    } else {
      AddNewAssetFormFMD.subzone = {
        SubZoneId: '0',
        SubZoneName: '',
        BaseUnitId: '0',
        BaseUnitName: '0',
        BaseUnitCode: '0',
      };
    }

    if (baseUnitEnable) {
      if (Object.keys(selectBaseUnit).length == 0) {
        ZCommon.ShowSnack('Please fill Baseunit !');
        return;
      }
    } else {
      AddNewAssetFormFMD.baseunit = {
        BaseUnitCode: '0',
        BaseUnitId: '0',
        BaseUnitName: '',
      };
    }

    if (subUnitEnable) {
      if (Object.keys(selectSubUnit).length == 0) {
      }
    } else {
      AddNewAssetFormFMD.subunit = {
        BaseUnitCode: '0',
        BaseUnitId: '0',
        SubBaseUnitId: '0',
        SubBaseUnitName: '',
      };
    }

    ZConsole(
      'AAddNewAssetFormFMD.ReportingLevel.Id  ',
      AddNewAssetFormFMD.ReportingLevel.Id,
    );

    AddNewAssetFormFMD.PhotoRestricted = isPhotoRestricted_flag;

    await final_Baseunit(AddNewAssetFormFMD.ReportingLevel.Id);

    ZConsole(
      'AddNewAssetFormFMD.PhotoRestricted  ',
      AddNewAssetFormFMD.PhotoRestricted,
    );

    setTimeout(() => {
      props.navigation.navigate('AddCategoryFMD', {
        isFrom: nRType,
        work_order_item: work_order_item,
      });
    }, 500);
  };

  const final_Baseunit = async level => {
    if (level === '1') {
      ZConsole('AddNewAssetFormFMD.building ', AddNewAssetFormFMD.building);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.building;

      /* {
        BaseUnitCode: AddNewAssetFormFMD.building.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.building.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.building.BaseUnitId,
      }; */
    } else if (level === '2') {
      ZConsole('AddNewAssetFormFMD.zoneGroup ', AddNewAssetFormFMD.zoneGroup);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.zoneGroup;
      /* {
        BaseUnitCode: AddNewAssetFormFMD.zoneGroup.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.zoneGroup.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.zoneGroup.BaseUnitId,
      }; */
    } else if (level === '3') {
      ZConsole('AddNewAssetFormFMD.zone ', AddNewAssetFormFMD.zone);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.zone;

      /* {
        BaseUnitCode: AddNewAssetFormFMD.zone.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.zone.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.zone.BaseUnitId,
      }; */
    } else if (level === '4') {
      ZConsole('AddNewAssetFormFMD.subzone ', AddNewAssetFormFMD.subzone);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.subzone;

      /*  {
        BaseUnitCode: AddNewAssetFormFMD.subzone.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.subzone.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.subzone.BaseUnitId,
      }; */
    } else if (level === '5') {
      ZConsole('AddNewAssetFormFMD.baseunit ', AddNewAssetFormFMD.baseunit);

      AddNewAssetFormFMD.ReportingLevelBaseUnit = {
        BaseUnitCode: AddNewAssetFormFMD.baseunit.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.baseunit.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.baseunit.BaseUnitId,
      };
    }

    if (AddNewAssetFormFMD.ReportingLevel_SubUnit === true) {
      AddNewAssetFormFMD.ReportingLevelBaseUnit = {
        BaseUnitCode: AddNewAssetFormFMD.subunit.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.subunit.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.subunit.BaseUnitId,
      };
    } else {
      AddNewAssetFormFMD.subunit = {
        BaseUnitCode: '0',
        BaseUnitId: '0',
        SubBaseUnitId: '0',
        SubBaseUnitName: '',
      };
    }

    ZConsole(
      'AddNewAssetFormFMD.ReportingLevelBaseUnit  last',
      AddNewAssetFormFMD.ReportingLevelBaseUnit,
    );
  };

  const loadAreaGroupList = async () => {
    const params = {};
    const response = await apiGetAreaGroupList(params);
    ZConsole('loadAreaGroupList ', response);
    if (response && response.Message === 'Success') {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setArea(arr);
      } else {
        ZCommon.ShowSnack('No Data Found');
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

    if (response && response.Message === 'Success') {
      const arr = response.ListNewRequest;
      if (arr) {
        setCustomerList(arr);
        if (arr.length === 1) {
          LoadClientContractAsset(arr[0].Id);
          AddNewAssetFormFMD.customer = arr[0];
          setSelectCustomer(arr[0]);
        }
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };

  const LoadClientContractAsset = async id => {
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

    if (response && response.Message === 'Success') {
      const arr = response.GetByClientID;
      if (arr) {
        setContract(arr);
        if (arr.length === 1) {
          AddNewAssetFormFMD.contract = arr[0];
          if (isPhotoRestricted_flag === false) {
            if (AddNewAssetFormFMD.contract.isPhotoRestricted === 'True') {
              setIsPhotoRestricted_flag(true);
            }
          }
          setSelectContract(arr[0]);
          LoadLocationLevel();
          await LoadPropertyClientContract(AddNewAssetFormFMD.contract.Id);
        }
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };

  const LoadLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === 'Success') {
      const arr = response.LocationLevel;
      let arrfilter = [];
      if (arr) {
        //arrfilter = arr.filter((item) => item.LocationType !== "SubUnit");
        const defaultSelected = arr.find(
          item => item.DefaultSelected === 'True',
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === 'True') {
          setSelectLocation(defaultSelected);
          AddNewAssetFormFMD.ReportingLevel = defaultSelected;
          LocationLevelValidation(defaultSelected.Id);
          await LoadLocationSearch(defaultSelected.Id);
        }
      }
    }
  };

  const LoadLocationSearch = async id => {
    setLocationSearch([]);

    const params = {
      LocationTypeId: id,
      ClientContractId: AddNewAssetFormFMD.contract.Id,
      AreaId: '0',
    };
    const response = await apiLocationSearch(params);
    if (response && response.Message === 'Success') {
      const arr = response.LocationDetailsSearch;
      if (arr) {
        setLocationSearch(arr);
      }
    }
  };

  const LoadPropertyClientContract = async id => {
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

    if (response && response.Message === 'Success') {
      const arr = response.PropertyForFMD;
      if (arr && arr.length) {
        setBuildingList(arr);
        if (arr.length === 1) {
          AddNewAssetFormFMD.building = arr[0];
          if (isPhotoRestricted_flag === false) {
            if (AddNewAssetFormFMD.building.isPhotoRestricted === 'True') {
              setIsPhotoRestricted_flag(true);
            }
          }

          setSelectBuilding(arr[0]);

          if (enable_zoneGroup === '1') {
            await LoadZoneGroupList(arr[0].Id);
          }
        }
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };

  const LoadZoneGroupList = async id => {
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
    ZConsole('LoadZoneGroupList param', params);

    const response = await apiZoneGroupForFMD(params);

    if (response && response.ZoneGroupForFMD?.length) {
      const arr = response.ZoneGroupForFMD;

      setzoneGroupList(arr);

      if (arr.length === 1) {
        AddNewAssetFormFMD.zoneGroup = arr[0];
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.zoneGroup.isPhotoRestricted === 'True') {
            setIsPhotoRestricted_flag(true);
          }
        }
        setSelectZoneGroup(arr[0]);
        if (enable_Zone === '1') {
          await LoadZoneList(arr[0].ZoneGroupId);
        }
      }
    }
  };

  const LoadZoneList = async id => {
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
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.zone.isPhotoRestricted === 'True') {
            setIsPhotoRestricted_flag(true);
          }
        }

        setSelectZone(arr[0]);
        if (enable_subZone === '1') {
          await LoadSubZoneList(arr[0].Id);
        }
      }
    }
  };

  const LoadSubZoneList = async id => {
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
      ZConsole('load', arr);
      setSubZone(arr);
      if (arr.length === 1) {
        AddNewAssetFormFMD.subzone = arr[0];
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.subzone.isPhotoRestricted === 'True') {
            setIsPhotoRestricted_flag(true);
          }
        }
        setSelectSubZone(arr[0]);
        if (enable_baseUnit === '1') {
          await LoadBaseUnit(arr[0].SubZoneId);
        }
      }
    }
  };

  const LoadBaseUnit = async id => {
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
      ZConsole('load', arr);
      setBaseUnit(arr);
      if (arr.length === 1) {
        AddNewAssetFormFMD.baseunit = arr[0];
        if (isPhotoRestricted_flag === false) {
          if (AddNewAssetFormFMD.baseunit.isPhotoRestricted === 'True') {
            setIsPhotoRestricted_flag(true);
          }
        }
        setSelectBaseUnit(arr[0]);
        await LoadSubBaseUnitList(arr[0].BaseUnitId);
      }
    }
  };

  const LoadSubBaseUnitList = async id => {
    setSubUnit([]);
    setSelectSubUnit({});

    const params = {
      BaseUnitId: id,
    };
    ZConsole('LoadSubUnitpList param', params);

    const response = await apiSubUnitForFMD(params);
    ZConsole('res', response);

    if (response && response.SubBaseUnitListForFMD?.length) {
      const arr = response.SubBaseUnitListForFMD;
      ZConsole('LoadSubUnitList load', arr);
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

  /* Just for Loading for Asset Search Location */

  const SearchClient = async () => {
    setCustomerList([]);

    const params = {};
    const response = await apiClientAsset(params);

    if (response && response.Message === 'Success') {
      const arr = response.ListNewRequest;
      if (arr) {
        setCustomerList(arr);
      }
    }
  };

  const SearchClientContract = async id => {
    setContract([]);

    const params = {
      ClientId: id,
    };
    const response = await apiClientContractAsset(params);

    if (response && response.Message === 'Success') {
      const arr = response.GetByClientID;
      if (arr) {
        setContract(arr);
      }
    }
  };

  const SearchProperty = async id => {
    setBuildingList([]);

    const params = {
      ClientContractId: id,
    };
    const response = await apiPropertyForFMD(params);

    if (response && response.Message === 'Success') {
      const arr = response.PropertyForFMD;

      setBuildingList(arr || []);

      return Array.isArray(arr) && arr.length > 0;
    }

    return false;
  };

  const SearchZoneGroup = async id => {
    setzoneGroupList([]);

    const params = {
      PropertyId: id,
    };
    const response = await apiZoneGroupForFMD(params);
    if (response && response.ZoneGroupForFMD?.length) {
      const arr = response.ZoneGroupForFMD;

      setzoneGroupList(arr || []);

      return Array.isArray(arr) && arr.length > 0;
    }
    return false;
  };

  const SearchZone = async id => {
    setZone([]);
    const params = {
      SubCommunityId: AddNewAssetFormFMD.building.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneForFMD(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0].Zone;
      setZone(arr || []);

      return Array.isArray(arr) && arr.length > 0;
    }
    return false;
  };

  const SearchSubZone = async id => {
    setSubZone([]);
    const params = {
      ZoneId: id,
    };
    const response = await apiSubZoneForFMD(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0].SubZone;
      setSubZone(arr || []);

      return Array.isArray(arr) && arr.length > 0;
    }
    return false;
  };

  const SearchBaseUnit = async id => {
    setBaseUnit([]);
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiBaseUnitListForFMD(params);
    if (response && response.BaseUnitsList[0]?.BaseUnitList?.length) {
      const arr = response.BaseUnitsList[0]?.BaseUnitList;
      setBaseUnit(arr || []);

      return Array.isArray(arr) && arr.length > 0;
    }
    return false;
  };

  const SearchSubUnit = async id => {
    setSubUnit([]);
    setSelectSubUnit({});

    const params = {
      BaseUnitId: id,
    };
    ZConsole('LoadSubUnitpList param', params);

    const response = await apiSubUnitForFMD(params);
    ZConsole('res', response);

    if (response && response.SubBaseUnitListForFMD?.length) {
      const arr = response.SubBaseUnitListForFMD;
      ZConsole('LoadSubUnitList load', arr);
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

  const SearchLocationLevel = async () => {
    setLocation([]);

    const params = {};
    const response = await apiLocationLevel(params);
    if (response && response.Message === 'Success') {
      const arr = response.LocationLevel;
      let arrfilter = [];
      if (arr) {
        setLocation(arr);
      }
    }
  };

  /* ======================= */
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
    ZConsole('loadAreaGroupList ', response);
    if (response && response.Message === 'Success') {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setCommunityList(arr);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };

  const LoadCustomer = async id => {
    setCustomerList([]);
    setSelectCustomer({});
    setSelectBuilding({});
    setSelectZoneGroup({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});
    //ZCommon.ShowLoading(true)
    const params = {
      AreaId: id,
      WorkOrderId: 0,
    };
    const response = await apiGetCustomer(params);
    if (response && response.Message === 'Success') {
      const arr = response.Customers[0]?.Customerlist;
      if (arr) {
        setCustomerList(arr);
        /*  setTimeout(() => {
           ddRefCustomer.current.open()
         }, 500) */
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }

    //ZCommon.ShowLoading(false)
  };

  const LoadPropertyList = async id => {
    setBuildingList([]);
    setSelectBuilding({});
    setSelectZoneGroup({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});
    setSelectSubUnit({});

    const params = {
      AreaId: id,
      IsSelf: Isself,
    };
    ZConsole('LoadPropertyList param', params);

    const response = await apiGetProperty(params);
    if (response && response.Properties[0]?.Property?.length) {
      const arr = response.Properties[0].Property;
      ZConsole('LoadPropertyList load', arr);
      setBuildingList(arr);
      /*  setTimeout(() => {
         ddRefBuilding.current.open()
       }, 500) */
    }
  };

  /* React.useEffect(() => {
    if (selectBaseUnit) {
      Validation()
    }
  }, [selectBaseUnit]) */

  const pageData = async () => {
    await LoadAreaList();
    await LoadCustomer(scan_data.AreaId);
    await LoadPropertyList(scan_data.AreaId);
    await LoadZoneList(scan_data.PropertyId);
    await LoadSubZoneList(scan_data.SubZoneId);
    await LoadBaseUnit(scan_data.BaseUnitId);
  };

  const loadPageDataAsset = async () => {
    //  await pageData()

    AddNewAssetFormFMD.community = {
      AreaGroupName: scan_data.AreaName,
      id: scan_data.AreaId,
    };
    setCommunityList([AddNewAssetFormFMD.community]);
    setSelectCommunity(AddNewAssetFormFMD.community);

    AddNewAssetFormFMD.customer = {
      ClientName: scan_data.ClientName,
      Id: scan_data.ClientId,
    };

    setCustomerList([AddNewAssetFormFMD.customer]);
    setSelectCustomer(AddNewAssetFormFMD.customer);

    AddNewAssetFormFMD.building = {
      PropertyName: scan_data.PropertyName,
      Id: scan_data.PropertyId,
    };

    setBuildingList([AddNewAssetFormFMD.building]);
    setSelectBuilding(AddNewAssetFormFMD.building);
    AddNewAssetFormFMD.zone = {
      ZoneName: scan_data.ZoneName,
      Id: scan_data.ZoneId,
    };

    setZone([AddNewAssetFormFMD.zone]);
    setSelectZone(AddNewAssetFormFMD.zone);

    AddNewAssetFormFMD.subzone = {
      SubZoneName: scan_data.SubZoneName,
      SubZoneId: scan_data.SubZoneId,
    };
    setSubZone([AddNewAssetFormFMD.subzone]);
    setSelectSubZone(AddNewAssetFormFMD.subzone);
    AddNewAssetFormFMD.baseunit = {
      BaseUnitName: scan_data.BaseUnitName,
      BaseUnitId: scan_data.BaseUnitId,
    };

    setBaseUnit([AddNewAssetFormFMD.baseunit]);
    setSelectBaseUnit(AddNewAssetFormFMD.baseunit);
  };

  const loadPageDataBaseUnit = async () => {
    /*     AddNewAssetFormFMD.community = {
      AreaGroupName: scan_data.AreaName,
      id: scan_data.AreaId,
    };
    setCommunityList([AddNewAssetFormFMD.community]);
    setSelectCommunity(AddNewAssetFormFMD.community);
 */
    /* Client */
    await SearchClient();
    AddNewAssetFormFMD.customer = {
      ClientName: scan_data.ClientName,
      Id: scan_data.ClientId,
    };
    // setCustomerList([AddNewAssetFormFMD.customer]);
    setSelectCustomer(AddNewAssetFormFMD.customer);

    /* Client Contract / Facility */
    await SearchClientContract(AddNewAssetFormFMD.customer.Id);
    AddNewAssetFormFMD.contract = {
      Id: scan_data.ClientContractId,
      isPhotoRestricted: scan_data.isPhotoRestricted,
      ContractName: scan_data.ContractName,
      ContractCode: '',
      ContractEndDate: '',
    };
    //  setContract([AddNewAssetFormFMD.contract]);
    setSelectContract(AddNewAssetFormFMD.contract);

    /* Property */
    const hasProperty = await SearchProperty(AddNewAssetFormFMD.contract.Id);

    if (hasProperty) {
      AddNewAssetFormFMD.building = {
        PropertyName: scan_data.propertyname,
        Id: scan_data.propertyid,
        BaseUnitId: scan_data.baseunitid,
        BaseUnitCode: scan_data.baseunitcode,
        BaseUnitName: scan_data.baseunitname,
      };
      //  setBuildingList([AddNewAssetFormFMD.building]);
      setSelectBuilding(AddNewAssetFormFMD.building);
    } else {
      // PropertyForFMD is null or empty
    }

    await SearchLocationLevel();

    AddNewAssetFormFMD.ReportingLevel = {
      ActiveFlag: 'True',
      DefaultSelected: 'True',
      Id: scan_data.LocationTypeId,
      LocationType: scan_data.LocationType,
      LocationTypeDescription: scan_data.LocationTypeDescription,
    };

    if (checkValidString(scan_data.SubBaseUnitId)) {
      AddNewAssetFormFMD.ReportingLevel_SubUnit = true;
    }

    await LocationLevelSearch(AddNewAssetFormFMD.ReportingLevel.Id);
    await LocationLevelValidation(AddNewAssetFormFMD.ReportingLevel.Id);
    setSelectLocation(AddNewAssetFormFMD.ReportingLevel);

    if (scan_data.isPhotoRestricted === 'True') {
      setIsPhotoRestricted_flag(true);
    }

    await final_Baseunit(AddNewAssetFormFMD.ReportingLevel.Id);
  };

  const ZoneGroupSearch = async () => {
    /* Zone Group */
    if (AddNewAssetFormFMD.building.Id !== null) {
      const hasZoneGroup = await SearchZoneGroup(
        AddNewAssetFormFMD.building.Id,
      );
      if (hasZoneGroup) {
        AddNewAssetFormFMD.zoneGroup = {
          ZoneGroupName: scan_data.ZoneGroupName,
          ZoneGroupId: scan_data.ZoneGroupId,
          BaseUnitId: scan_data.baseunitid,
          BaseUnitCode: scan_data.baseunitcode,
          BaseUnitName: scan_data.baseunitname,
        };
        //setzoneGroupList([AddNewAssetFormFMD.zoneGroup]);
        setSelectZoneGroup(AddNewAssetFormFMD.zoneGroup);
      }
    }
  };
  const ZoneSearch = async () => {
    /* Zone */
    if (AddNewAssetFormFMD.zoneGroup.ZoneGroupId !== null) {
      const hasZone = await SearchZone(
        AddNewAssetFormFMD.zoneGroup.ZoneGroupId,
      );

      if (hasZone) {
        AddNewAssetFormFMD.zone = {
          ZoneName: scan_data.Zonename,
          Id: scan_data.Zoneid,
          BaseUnitId: scan_data.baseunitid,
          BaseUnitCode: scan_data.baseunitcode,
          BaseUnitName: scan_data.baseunitname,
        };
        //setZone([AddNewAssetFormFMD.zone]);
        setSelectZone(AddNewAssetFormFMD.zone);
      }
    }
  };

  const SubZoneSearch = async () => {
    /* Sub Zone */
    if (AddNewAssetFormFMD.zone.Id !== null) {
      const hasSubZone = await SearchSubZone(AddNewAssetFormFMD.zone.Id);

      if (hasSubZone) {
        AddNewAssetFormFMD.subzone = {
          SubZoneName: scan_data.SubZoneName,
          SubZoneId: scan_data.SubZoneId,
          BaseUnitId: scan_data.baseunitid,
          BaseUnitCode: scan_data.baseunitcode,
          BaseUnitName: scan_data.baseunitname,
        };
        //  setSubZone([AddNewAssetFormFMD.subzone]);
        setSelectSubZone(AddNewAssetFormFMD.subzone);
      }
    }
  };

  const BaseunitSearch = async () => {
    /* Base Unit */
    if (AddNewAssetFormFMD.subzone.SubZoneId !== null) {
      const hasBaseUnit = await SearchBaseUnit(
        AddNewAssetFormFMD.subzone.SubZoneId,
      );

      if (hasBaseUnit) {
        AddNewAssetFormFMD.baseunit = {
          BaseUnitName: scan_data.baseunitname,
          BaseUnitId: scan_data.baseunitid,
          BaseUnitCode: scan_data.baseunitcode,
        };

        // setBaseUnit([AddNewAssetFormFMD.baseunit]);
        setSelectBaseUnit(AddNewAssetFormFMD.baseunit);

        /* Sub Unit */
        if (AddNewAssetFormFMD.baseunit.BaseUnitId !== null) {
          SearchSubUnit(AddNewAssetFormFMD.baseunit.BaseUnitId);
        }

        AddNewAssetFormFMD.subunit = {
          BaseUnitName: scan_data.baseunitname,
          BaseUnitId: scan_data.baseunitid,
          BaseUnitCode: scan_data.baseunitcode,
          SubBaseUnitId: scan_data.SubBaseUnitId,
          SubBaseUnitName: scan_data.SubBaseUnitName,
        };
        // setSubUnit([AddNewAssetFormFMD.subunit]);
        setSelectSubUnit(AddNewAssetFormFMD.subunit);
      }
    }
  };

  const formPress = async () => {
    setScanCode('');

    setCustomerList([]);
    setLocation([]);
    setBuildingList([]);
    setzoneGroupList([]);
    setZone([]);
    setSubZone([]);
    setBaseUnit([]);
    setSubUnit([]);

    LoadClient();
  };

  const handleScanCode = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setScanCode(filtered);
  };

  const onSuccess = code => {
    ZConsole('Scanned Code Data ' + code);

    let scanCode = code;
    setResult(code);
    setScan(false);

    // setEnableCode(false)
    // setshowScaned(true)

    // loadAssetDetailsScan(code)
    loadScanBaseUnitDetails(code);
  };

  const loadScanBaseUnitDetails = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Baseunitid: id,
    };

    const response = await apiBaseUnitForFMD(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      const baseunitItem = response.BaseUnitDetails[0]?.BaseUnit[0];

      setAssetFMDetails(baseunitItem);
      setScanCode(id);
      if (baseunitItem.IsBaseUnitActive === '1') {
        scan_data = baseunitItem;
        setEnable(true);
        setResetEnable(true);
        AddNewAssetFormFMD.ScannedCode = id;
        await loadPageDataBaseUnit();
      } else if (baseunitItem.IsBaseUnitActive === '0') {
        ZConsole('In Active');
        setAssetType(assetFMDMessage[0].id);
        setSelectFMDAssets(assetFMDMessage[0]);
        setShowAssetFMDMessage(true);
      } else if (baseunitItem.IsBaseUnitActive === '2') {
        ZConsole('Asset');
        if (baseunitItem.IsAsset === '1') {
          setAssetType(assetFMDMessage[2].id);
          setSelectFMDAssets(assetFMDMessage[2]);
          setShowAssetFMDMessage(true);
        }
      } else if (baseunitItem.IsBaseUnitActive === '3') {
        ZConsole('OLD');
        setAssetType(assetFMDMessage[1].id);
        setSelectFMDAssets(assetFMDMessage[1]);
        setShowAssetFMDMessage(true);
      }
    } else {
      setScanCode('');
      ZCommon.ShowSnack('Invalid Location Tag Code! Try again!');

      for (let kee in AddNewAssetFormFMD) {
        AddNewAssetFormFMD[kee] = '';
      }
      AddNewAssetFormFMD.imgList = [];

      //LoadAreaList();
      //LoadCustomer("0")
    }

    ZCommon.ShowLoading(false);
  };

  const fromASsetSubmitBaseUnitDetails = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Baseunitid: id,
    };

    const response = await apiBaseUnitForFMD(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      const arr = response.BaseUnitDetails[0]?.BaseUnit[0];
      scan_data = arr;
      setScanCode(id);
      setEnable(true);
      setResetEnable(true);
      setNoData(true);
      AddNewAssetFormFMD.ScannedCode = id;
      await loadPageDataBaseUnit();
    } else {
      setNoData(false);
      setScanCode('');
      ZCommon.ShowSnack('Invalid Baseunit Code! Try again!');

      for (let kee in AddNewAssetFormFMD) {
        AddNewAssetFormFMD[kee] = '';
      }
      AddNewAssetFormFMD.imgList = [];
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetDetailsScan = async assetCode => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      TypeId: '2',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const arr = response.Assets[0].Asset[0];
      scan_data = arr;
      setScanCode(assetCode);
      setEnable(true);
      setResetEnable(true);
      await loadPageDataAsset();
    } else {
      scan_data = '';
      setScanCode('');
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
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
    enable_Property = '1';

    setPropertyEnable(true);
  };

  const level_zoneGroup = () => {
    enable_zoneGroup = '1';
    setZoneGroupEnable(true);
    //setSelectZoneGroup("");
  };

  const level_zone = () => {
    enable_Zone = '1';
    setZoneEnable(true);
    // setSelectZone("");
  };

  const level_subZone = () => {
    enable_subZone = '1';
    setsubZoneEnable(true);
    //  setSelectSubZone("");
  };

  const level_baseUnit = () => {
    enable_baseUnit = '1';
    setBaseUnitEnable(true);
    //setSelectBaseUnit("");
  };

  const level_subUnit = () => {
    setSubUnitEnable(true);
    //  setSelectSubUnit("");
  };

  const disable_zone_group = () => {
    enable_zoneGroup = '0';
    setZoneGroupEnable(false);
    AddNewAssetFormFMD.zoneGroup = {
      ZoneGroupCode: '0',
      ZoneGroupId: '0',
      ZoneGroupName: '',
      BaseUnitName: '0',
      BaseUnitCode: '0',
      BaseUnitId: '0',
    };
    setSelectZoneGroup(AddNewAssetFormFMD.zoneGroup);
  };
  const disable_zone = () => {
    enable_Zone = '0';
    setZoneEnable(false);
    AddNewAssetFormFMD.zone = {
      Id: '0',
      ZoneName: '',
      BaseUnitName: '0',
      BaseUnitCode: '0',
      BaseUnitId: '0',
    };
    setSelectZone(AddNewAssetFormFMD.zone);
  };

  const disable_sub_zone = () => {
    enable_subZone = '0';
    setsubZoneEnable(false);
    AddNewAssetFormFMD.subzone = {
      SubZoneId: '0',
      SubZoneName: '',
      BaseUnitName: '0',
      BaseUnitCode: '0',
      BaseUnitId: '0',
    };
    setSelectSubZone(AddNewAssetFormFMD.subzone);
  };

  const disable_base_unit = () => {
    enable_baseUnit = '0';
    setBaseUnitEnable(false);
    AddNewAssetFormFMD.baseunit = {
      BaseUnitCode: '0',
      BaseUnitId: '0',
      BaseUnitName: '0',
    };
    setSelectBaseUnit({
      BaseUnitCode: '0',
      BaseUnitId: '0',
      BaseUnitName: '0',
    });
  };

  const disable_sub_unit = () => {
    setSubUnitEnable(false);
    AddNewAssetFormFMD.subunit = {
      SubBaseUnitId: '0',
      SubBaseUnitName: '',
    };
    setSelectSubUnit({
      SubBaseUnitId: '0',
      SubBaseUnitName: '',
    });
  };

  const LocationLevelSearch = async level => {
    if (level === '1') {
    } else if (level === '2') {
      ZoneGroupSearch();
    } else if (level === '3') {
      ZoneGroupSearch();
      ZoneSearch();
    } else if (level === '4') {
      ZoneGroupSearch();
      ZoneSearch();
      SubZoneSearch();
    } else if (level === '5') {
      ZoneGroupSearch();
      ZoneSearch();
      SubZoneSearch();
      BaseunitSearch();
    }
  };

  const LocationLevelValidation = async level => {
    //  all_level_check();
    if (level === '1') {
      level_property();

      disable_zone_group();
      disable_zone();
      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === '2') {
      level_property();
      level_zoneGroup();

      disable_zone();
      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === '3') {
      level_property();
      level_zoneGroup();
      level_zone();

      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === '4') {
      level_property();
      level_zoneGroup();
      level_zone();
      level_subZone();

      disable_base_unit();
      disable_sub_unit();
    } else if (level === '5') {
      all_level_check();
    }
  };

  /* --------------------------------------- */

  React.useEffect(() => {
    ZConsole('AddLocation isFrom ', nRType);
    ZConsole('AddLocation work_order_item ', work_order_item);
    ZConsole('AddLocation baseUnitCode ', baseUnitCode);

    if (checkValidString(baseUnitCode)) {
      AddNewAssetFormFMD.ReportingLevelBaseUnit = '';
      fromASsetSubmitBaseUnitDetails(baseUnitCode);
    } else {
      for (let kee in AddNewAssetFormFMD) {
        AddNewAssetFormFMD[kee] = '';
      }
      AddNewAssetFormFMD.imgList = [];

      LoadClient();
    }
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.mainBackground,
        }}
      >
        {!scan ? (
          <View style={{ flex: 1, paddingHorizontal: 15 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 15,
                marginBottom: 10,
              }}
            >
              <ZText style={{ fontSize: 14, fontWeight: 'bold' }}>
                Location
              </ZText>
              <ZText style={{ fontSize: 12, color: '#BBC1C3' }}>
                Step 1 of 6
              </ZText>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.black,
                  paddingVertical: 3,
                  marginVertical: 10,
                  borderTopLeftRadius: 5,
                  borderBottomLeftRadius: 5,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: '#D5D9DA',
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: '#D5D9DA',
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: '#D5D9DA',
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: '#D5D9DA',
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: '#D5D9DA',
                  paddingVertical: 3,
                  marginVertical: 10,
                  borderTopRightRadius: 5,
                  borderBottomRightRadius: 5,
                }}
              />
            </View>
            <SeperatorLine style={{ marginHorizontal: -15 }} />
            <ScrollView>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginVertical: 10,
                }}
              >
                <ZText
                  style={{
                    color: colors.button,
                    fontFamily: Config.font.regular,
                  }}
                >
                  Location Tag / Asset Tag Lookup
                </ZText>
                <Ionicons
                  style={{ paddingLeft: 20 }}
                  name="search-outline"
                  size={20}
                  color={colors.button}
                />
              </View>

              <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 1 }}>
                  <TextInput
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,
                      height: 45,
                      paddingHorizontal: 8,
                      borderWidth: 0.5,
                      borderColor: 'silver',
                      borderRadius: 5,
                      fontFamily: Config.font.regular,
                    }}
                    onChangeText={handleScanCode}
                    placeholderStyle={{
                      color: colors.text2,
                      fontSize: 13,
                      fontFamily: Config.font.light_hair_italic,
                    }}
                    placeholder={'Location Tag / Asset Tag Lookup'}
                    value={ScanCode}
                    placeholderTextColor={colors.placeholdertxt1}
                  />
                </View>
                <View
                  style={{
                    justifyContent: 'center',
                    marginLeft: 10,
                  }}
                >
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,

                        // marginTop: 43,
                        height: 45,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onPress={async () => {
                        if (!ScanCode || !checkValidString(ScanCode)) {
                          ZCommon.ShowSnack(
                            'Please fill Location Tag / Asset Tag Lookup!',
                          );
                          return;
                        }

                        loadScanBaseUnitDetails(ScanCode);
                      }}
                    >
                      <AntDesigns
                        name="enter"
                        size={30}
                        color={colors.button}
                      />
                      {/* <Image
                          source={require("@/Assets/Images/enter.png")}
                          style={{
                            width: Config.devWidth * 0.07,
                            height: Config.devHeight * 0.03,
                          }}
                          //resizeMode="contain"
                        /> */}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,
                        // marginTop: 43,
                        marginLeft: 5,
                        height: 45,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onPress={async () => {
                        setScan(true);
                        setResult();
                      }}
                    >
                      <Ionicons
                        name="qr-code-outline"
                        size={30}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                    {resetEnable ? (
                      <TouchableOpacity
                        style={{
                          padding: 5,
                          borderWidth: 1,
                          borderColor: colors.borderclr,
                          borderRadius: 5,
                          marginLeft: 5,
                          // marginTop: 43,
                          height: 45,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        onPress={async () => {
                          formPress();
                        }}
                      >
                        <Ionicons
                          name="refresh-outline"
                          size={30}
                          color={colors.button}
                        />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              </View>
              <ZFormField
                label={'Client'}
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
                    placeholder={'Client'}
                    data={customerList}
                    value={selectCustomer}
                    onChange={item => {
                      setNoData(false);
                      setScanCode('');
                      //LoadPropertyList(AddNewAssetFormFMD.community.id);
                      LoadClientContractAsset(item.Id);
                      AddNewAssetFormFMD.customer = item;
                      setSelectCustomer(item);
                    }}
                  />
                }
              />
              <ZFormField
                label={'Client Contract / Facility'}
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
                    placeholder={'Client Contract / Facility'}
                    data={contract}
                    value={selectContract}
                    onChange={item => {
                      AddNewAssetFormFMD.contract = item;
                      setSelectContract(item);
                      if (isPhotoRestricted_flag === false) {
                        if (
                          AddNewAssetFormFMD.contract.isPhotoRestricted ===
                          'True'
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
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginVertical: 10,
                }}
              >
                <ZText
                  style={{
                    color: colors.button,
                    fontFamily: Config.font.regular,
                  }}
                >
                  Asset Placement Level{' '}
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
                placeholder={'Select Asset Placement Level'}
                data={location}
                value={selectLocation.Id}
                onChange={item => {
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
                  AddNewAssetFormFMD.ReportingLevel = item;
                  LoadPropertyClientContract(AddNewAssetFormFMD.contract.Id);
                  LocationLevelValidation(item.Id);
                  LoadLocationSearch(item.Id);
                }}
              />

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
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
                placeholder={'Select Location Search'}
                data={locationSearch}
                value={selectLocationSearch.LocationId}
                onChange={item => {
                  const hasProperty = SearchProperty(
                    AddNewAssetFormFMD.contract.Id,
                  );
                  if (hasProperty) {
                    AddNewAssetFormFMD.building = {
                      PropertyName: item.PropertyName,
                      Id: item.PropertyId,
                      BaseUnitId: item.BaseUnitId,
                      BaseUnitName: item.BaseUnitName,
                      BaseUnitCode: item.BaseUnitCode,
                    };
                    //setBuildingList([AddNewAssetFormFMD.building]);
                    setSelectBuilding(AddNewAssetFormFMD.building);
                  }
                  // Zone Group
                  if (AddNewAssetFormFMD.building.Id !== null) {
                    const hasZoneGroup = SearchZoneGroup(
                      AddNewAssetFormFMD.building.Id,
                    );

                    if (hasZoneGroup) {
                      AddNewAssetFormFMD.zoneGroup = {
                        ZoneGroupName: item.ZoneGroupName,
                        ZoneGroupId: item.ZoneGroupId,
                        BaseUnitId: item.BaseUnitId,
                        BaseUnitName: item.BaseUnitName,
                        BaseUnitCode: item.BaseUnitCode,
                      };
                      // setzoneGroupList([AddNewAssetFormFMD.zoneGroup]);

                      setSelectZoneGroup(AddNewAssetFormFMD.zoneGroup);
                    }
                  }

                  // Zone
                  if (AddNewAssetFormFMD.zoneGroup.ZoneGroupId !== null) {
                    const hasZone = SearchZone(
                      AddNewAssetFormFMD.zoneGroup.ZoneGroupId,
                    );
                    if (hasZone) {
                      AddNewAssetFormFMD.zone = {
                        ZoneName: item.ZoneName,
                        Id: item.ZoneId,
                        BaseUnitId: item.BaseUnitId,
                        BaseUnitName: item.BaseUnitName,
                        BaseUnitCode: item.BaseUnitCode,
                      };
                      // setZone([AddNewAssetFormFMD.zone]);
                      setSelectZone(AddNewAssetFormFMD.zone);
                    }
                  }

                  // Sub Zone
                  if (AddNewAssetFormFMD.zone.Id !== null) {
                    const hasSubZone = SearchSubZone(
                      AddNewAssetFormFMD.zone.Id,
                    );

                    if (hasSubZone) {
                      AddNewAssetFormFMD.subzone = {
                        SubZoneName: item.SubZoneName,
                        SubZoneId: item.SubZoneId,
                        BaseUnitId: item.BaseUnitId,
                        BaseUnitName: item.BaseUnitName,
                        BaseUnitCode: item.BaseUnitCode,
                      };

                      //  setSubZone([AddNewAssetFormFMD.subzone]);
                      setSelectSubZone(AddNewAssetFormFMD.subzone);
                    }
                  }

                  // Baseunit
                  if (AddNewAssetFormFMD.subzone.SubZoneId !== null) {
                    const hasBaseUnit = SearchBaseUnit(
                      AddNewAssetFormFMD.subzone.SubZoneId,
                    );
                    if (hasBaseUnit) {
                      AddNewAssetFormFMD.baseunit = {
                        BaseUnitCode: item.BaseUnitCode,
                        BaseUnitName: item.BaseUnitName,
                        BaseUnitId: item.BaseUnitId,
                        BaseUnitName: item.BaseUnitName,
                      };

                      // setBaseUnit([AddNewAssetFormFMD.baseunit]);
                      setSelectBaseUnit(AddNewAssetFormFMD.baseunit);

                      // setSubUnit([]);
                      // setSelectSubUnit({});

                      //  if (AddNewAssetFormFMD.ReportingLevel.Id === "5") {
                      if (AddNewAssetFormFMD.baseunit.BaseUnitId !== null) {
                        SearchSubUnit(item.BaseUnitId);
                      }
                    }
                  }
                }}
              />

              <View style={{ marginTop: 5 }} />

              {propertyEnable ? (
                <ZFormField
                  label={'Property'}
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
                      placeholder={'Property'}
                      data={buildingList}
                      value={selectBuilding}
                      onChange={item => {
                        LoadZoneGroupList(item.Id);
                        AddNewAssetFormFMD.building = item;
                        if (isPhotoRestricted_flag === false) {
                          if (
                            AddNewAssetFormFMD.building.isPhotoRestricted ===
                            'True'
                          ) {
                            setIsPhotoRestricted_flag(true);
                          }
                        }
                        setSelectBuilding(item);
                        setSelectLocationSearch({});
                      }}
                    />
                  }
                />
              ) : null}
              {zoneGroupEnable ? (
                <ZFormField
                  label={'Zone Group'}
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
                      placeholder={'Zone Group'}
                      data={zoneGroupList}
                      value={selectZoneGroup}
                      dropdownPosition="top"
                      onChange={item => {
                        LoadZoneList(item.ZoneGroupId);
                        AddNewAssetFormFMD.zoneGroup = item;
                        if (isPhotoRestricted_flag === false) {
                          if (
                            AddNewAssetFormFMD.zoneGroup.isPhotoRestricted ===
                            'True'
                          ) {
                            setIsPhotoRestricted_flag(true);
                          }
                        }
                        setSelectZoneGroup(item);
                      }}
                    />
                  }
                />
              ) : null}
              {zoneEnable ? (
                <ZFormField
                  label={'Zone'}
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
                      placeholder={'Zone'}
                      data={zone}
                      value={selectZone}
                      dropdownPosition="top"
                      onChange={item => {
                        LoadSubZoneList(item.Id);
                        AddNewAssetFormFMD.zone = item;
                        if (isPhotoRestricted_flag === false) {
                          if (
                            AddNewAssetFormFMD.zone.isPhotoRestricted === 'True'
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
                  label={'Subzone'}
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
                      placeholder={'Subzone'}
                      data={subZone}
                      value={selectSubZone}
                      dropdownPosition="top"
                      onChange={item => {
                        LoadBaseUnit(item.SubZoneId);
                        AddNewAssetFormFMD.subzone = item;
                        if (isPhotoRestricted_flag === false) {
                          if (
                            AddNewAssetFormFMD.subzone.isPhotoRestricted ===
                            'True'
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
                  label={'Baseunit'}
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
                      placeholder={'Baseunit'}
                      data={baseUnit}
                      value={selectBaseUnit}
                      dropdownPosition="top"
                      onChange={item => {
                        AddNewAssetFormFMD.baseunit = item;
                        if (isPhotoRestricted_flag === false) {
                          if (
                            AddNewAssetFormFMD.baseunit.isPhotoRestricted ===
                            'True'
                          ) {
                            setIsPhotoRestricted_flag(true);
                          }
                        }

                        setSelectBaseUnit(item);
                        AddNewAssetFormFMD.ScannedCode = item.BaseUnitCode;
                        LoadSubBaseUnitList(item.BaseUnitId);
                      }}
                    />
                  }
                />
              ) : null}
              {subUnitEnable ? (
                <>
                  <View style={{ flexDirection: 'row', marginVertical: 5 }}>
                    <ZText
                      style={{
                        color: colors.black + 'df',
                        fontSize: 16,
                      }}
                    >
                      Subunit{' '}
                      <ZText
                        style={{
                          color: colors.black + 'df',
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
                    placeholder={'Subunit'}
                    data={subUnit}
                    value={selectSubUnit}
                    dropdownPosition="top"
                    onChange={item => {
                      AddNewAssetFormFMD.subunit = item;
                      AddNewAssetFormFMD.ReportingLevel_SubUnit = true;
                      if (isPhotoRestricted_flag === false) {
                        if (
                          AddNewAssetFormFMD.subunit.isPhotoRestricted ===
                          'True'
                        ) {
                          setIsPhotoRestricted_flag(true);
                        }
                      }

                      setSelectSubUnit(item);
                    }}
                  />
                </>
              ) : null}

              <Portal>
                {/* Message Type Asset FMD */}
                <Modal
                  animationType="slide"
                  transparent={true}
                  style={{ paddingHorizontal: 20 }}
                  visible={showAssetFMDMessage}
                >
                  <View>
                    <View
                      style={{
                        backgroundColor: 'white',
                        paddingVertical: 20,
                        paddingHorizontal: 10,
                        borderRadius: 20,
                      }}
                    >
                      <View
                        style={{
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 22,
                            color: colors.button,
                          }}
                        >
                          Alert
                        </ZText>
                      </View>
                      <View
                        style={{
                          alignContent: 'center',
                          justifyContent: 'center',
                          paddingHorizontal: 15,
                          paddingTop: 15,
                        }}
                      >
                        <ZText
                          style={{
                            fontSize: 14,
                            fontWeight: '600',
                            //paddingLeft: 15,
                          }}
                        >
                          {selectFMDAssets.Message}
                        </ZText>
                      </View>

                      <View
                        style={{
                          marginHorizontal: 15,
                          marginVertical: 15,
                          borderWidth: 0.5,
                          borderRadius: 5,
                          borderColor: 'gray',
                          paddingVertical: 10,
                          paddingHorizontal: 10,
                        }}
                      >
                        <View style={{ marginVertical: 5 }}>
                          <ZText
                            style={{
                              fontWeight: '500',
                              fontSize: 13,
                            }}
                          >
                            Type{' '}
                            <ZText
                              style={{
                                fontWeight: '500',
                                fontSize: 13,
                                color: colors.button,
                              }}
                            >
                              {assetFMDetails.MatchedColumns}
                            </ZText>
                          </ZText>
                          <ZText
                            style={{
                              fontWeight: '500',
                              fontSize: 13,
                            }}
                          >
                            {assetFMDetails.IsAsset === '1'
                              ? 'Current Asset Tag Code -'
                              : 'Current Baseunit Tag Code -'}

                            <ZText
                              style={{
                                fontWeight: '500',
                                fontSize: 13,
                                color: colors.button,
                              }}
                            >
                              {assetFMDetails.IsAsset === '1'
                                ? assetFMDetails.AssetBarCode
                                : assetFMDetails.BaseUnitQrCode}
                            </ZText>
                          </ZText>
                          <ZText
                            style={{
                              // color: colors.black,
                              //  paddingLeft: 10,
                              fontWeight: '500',
                              fontSize: 13,
                              // width: "85%",
                            }}
                          >
                            {assetFMDetails.IsAsset === '1'
                              ? 'Asset Code - ' +
                                assetFMDetails.AssetCode +
                                '\n' +
                                'Asset Name - ' +
                                assetFMDetails.AssetName
                              : 'Baseunit Code - ' +
                                assetFMDetails.baseunitcode +
                                '\n' +
                                'Baseunit Name - ' +
                                assetFMDetails.baseunitnamec}
                          </ZText>
                        </View>
                        {assetFMDetails.IsAsset === '1' ? (
                          <View
                            style={{
                              flexDirection: 'row',
                            }}
                          >
                            <Ionicons
                              name="map-outline"
                              size={20}
                              color={colors.text2}
                            />
                            <ZText
                              style={{
                                // color: colors.black,
                                paddingLeft: 10,
                                fontWeight: '500',
                                fontSize: 13,
                                width: '85%',
                              }}
                            >
                              {assetFMDetails.AssetCategory}
                            </ZText>
                          </View>
                        ) : null}
                        <View
                          style={{
                            flexDirection: 'row',
                            marginTop: 10,
                          }}
                        >
                          <Ionicons
                            name="location-outline"
                            size={20}
                            color={colors.text2}
                          />
                          <ZText
                            style={{
                              // color: colors.black,
                              paddingLeft: 10,
                              fontWeight: '500',
                              width: '85%',
                              fontSize: 13,
                            }}
                          >
                            {assetFMDetails.ClientName +
                              ', ' +
                              assetFMDetails.ContractName +
                              ', ' +
                              assetFMDetails.propertyname +
                              ', ' +
                              assetFMDetails.Zonename +
                              ', ' +
                              assetFMDetails.SubZoneName +
                              ', ' +
                              assetFMDetails.baseunitname}
                          </ZText>
                        </View>
                      </View>
                      <View
                        style={{
                          height: 1,
                          backgroundColor: 'lightgray',
                          marginVertical: 10,
                        }}
                      />

                      {assetType === 2 || assetType === 3 ? (
                        <View
                          style={{
                            flexDirection: 'row',
                            //alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingVertical: 10,
                            marginHorizontal: 10,
                          }}
                        >
                          <ZAppButton2
                            style={{ width: '45%' }}
                            caption={'Cancel'}
                            onPress={() => {
                              // setAssetType("");
                              setShowAssetFMDMessage(!showAssetFMDMessage);
                              // setAssetFMDCode("");
                              // setAssetCode("");
                            }}
                          />
                          <ZAppButton
                            style={{ width: '45%' }}
                            caption={'Link Baseunit'}
                            onPress={() => {
                              setShowAssetFMDMessage(!showAssetFMDMessage);
                              scan_data = assetFMDetails;

                              setEnable(true);
                              setResetEnable(true);
                              AddNewAssetFormFMD.ScannedCode = ScanCode;
                              loadPageDataBaseUnit();
                            }}
                          />
                        </View>
                      ) : (
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            paddingVertical: 10,
                            marginHorizontal: 10,
                          }}
                        >
                          <ZAppButton2
                            style={{ width: '45%' }}
                            caption={'Cancel'}
                            onPress={() => {
                              // setAssetType("");
                              setShowAssetFMDMessage(!showAssetFMDMessage);
                              // setAssetFMDCode("");
                              // setAssetCode("");
                            }}
                          />
                        </View>
                      )}
                    </View>
                  </View>
                </Modal>
              </Portal>
            </ScrollView>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                style={{ marginVertical: 10 }}
                caption={'Continue'}
                onPress={() => {
                  Validation();
                }}
              />
            </View>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <BarcodeQrScanner
              onResult={data => {
                ZConsole('RESULT:', data);

                if (!data) {
                  ZConsole('Scanner closed without result');
                  setScan(false);
                  return;
                }

                onSuccess(data.value);
              }}
              onClose={() => setScan(false)}
            />
          </View>
        )}
      </View>
    </Provider>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    // marginVertical: 3,
    height: 45,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    fontFamily: Config.font.regular,
  },
  dropdown2: {
    // marginVertical: 3,
    height: 45,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.white,
    color: 'red',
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
    justifyContent: 'center',
    alignItems: 'center',
    // position: 'absolute',
    //top: Config.devHeight - 60,
  },
  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
});
