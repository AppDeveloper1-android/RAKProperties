import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Text,
  Button,
  Platform,
  Alert,
  TextInput,
  Keyboard,
  Modal as RNModal,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal } from 'react-native-paper';
import { Dropdown } from 'react-native-element-dropdown';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  ZAppButton,
  SeperatorLine,
  ZSearchBar,
  ZFldTextBox,
  ZAppButton2,
  ZFormField,
} from '@/Components/appComps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AddNewAssetFormFMD from './AddNewAssetFormFMD';
import BarcodeQrScanner from '../QRScannerVesion';
import {
  apiGetOEMs,
  apiGetBrandss,
  apiGetModels,
  apiSaveOEMs,
  apiSaveMake,
  apiSaveModel,
  apiEssentialServiceAsset,
} from '@/Services/getDBData';
import { ZCommon, ZConsole, checkValidString } from '@/Services/zFunctions';
import { navigateAndSimpleReset } from '@/Navigators/utils';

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

const arrayOEM = [
  { oem: 'ABB' },
  { oem: 'Affan Building System L.L.C' },
  { oem: 'Al Arabia Safety System L.L.C' },
  { oem: 'ANGUS FIRE' },
  { oem: 'BOSCH' },
  { oem: 'Bray Controls' },
  { oem: 'Clarke' },
];
let PDType = '';
let aa = '';
let ptwDate = '';
export default AddProductDetailsFMD = props => {
  const { isFrom } = props.route.params;
  const { work_order_item } = props.route.params;

  const { navigation } = props;
  const ddRefOem = useRef();
  const ddRefMake = useRef();
  const ddRefModal = useRef();
  const txtRefSerial = useRef();
  const txtRefYear = useRef();
  const insets = useSafeAreaInsets();
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);

  const [modelSelect, setModelSelect] = useState(false);
  const [showError, setShowError] = useState(false);
  const [assetColor, setAssetColor] = useState('red');
  // Get the current year
  const currentYear = new Date().getFullYear();

  // Generate an array of years from 1940 to the current year
  //Descending

  const MFG_years = Array.from(
    { length: currentYear - 1939 },
    (_, index) => currentYear - index,
  );

  //Ascending

  /* const MFG_years = Array.from(
  { length: currentYear - 1939 },
  (_, index) => 1940 + index
); */
  //Descending
  // (_, index) => 1940 - index

  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);

  const [selected, setSelected] = useState([]);
  const [isFocus, setIsFocus] = useState(false);
  const [isFocusMake, setIsFocusMake] = useState(false);
  const [isFocusModel, setIsFocusModel] = useState(false);
  const [isFocusYear, setIsFocusYear] = useState(false);
  const [showOem, setShowOem] = useState(false);
  const [showAddOem, setShowAddOem] = useState(false);
  const [oem, setOem] = useState(false);
  const [addedValue, setAddedValue] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [year, setYear] = useState(AddNewAssetFormFMD?.Year);

  const [WarrantyDate, setWarrantyDate] = useState('Select Date');
  const [warrantyEnable, setWarrantyEnable] = useState(false);
  const [oemList, setOemList] = useState([]);
  //const [selectOemList, setSelectOemList] = useState({});
  const [selectOemList, setSelectOemList] = useState(AddNewAssetFormFMD.Oem);

  const [makeList, setMakeList] = useState([]);
  //const [selectMake, setSelectMake] = useState({});
  const [selectMake, setSelectMake] = useState(AddNewAssetFormFMD.Make);

  const [modelList, setModelList] = useState([]);
  //const [selectModel, setSelectModel] = useState({});
  const [selectModel, setSelectModel] = useState(AddNewAssetFormFMD.Model);

  const [mfgYears, setmfgYears] = useState([]);
  const [selectedMfg, setSelectedMfg] = useState(AddNewAssetFormFMD.YearMfg);

  const [warrantyStart, setWarrantyStart] = useState(false);
  const [warrantyEnd, setWarrantyEnd] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [WarrantyStartDate, setWarrantyStartDate] = useState('Select Date');
  const [WarrantyEndDate, setWarrantyEndDate] = useState('Select Date');

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Remove time part for consistent comparison

  const onStartChange = (event, selectedDate) => {
    setShowStartPicker(Platform.OS === 'ios');
    if (selectedDate) {
      const newStartDate = new Date(selectedDate);
      setStartDate(newStartDate);
      setWarrantyStart(true);
      AddNewAssetFormFMD.WarrantyStartDateTxt = newStartDate.toLocaleString(
        [],
        {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
        },
      );
      setWarrantyStartDate(
        newStartDate.toLocaleString([], {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
        }),
      );
      // If current end date is before new start date, update end date
      if (endDate < newStartDate) {
        ZConsole('Yes');
        setWarrantyEndDate('Select Date');
        setWarrantyEnd(false);
        AddNewAssetFormFMD.WarrantyEndDateTxt = '';
        /*   setWarrantyEndDate(
          newStartDate.toLocaleString([], {
            year: "numeric",
            month: "short",
            day: "2-digit",
          })
        );

        setEndDate(newStartDate); */
      } else {
        ZConsole('No');
      }
    }
  };

  const onEndChange = (event, selectedDate) => {
    setShowEndPicker(Platform.OS === 'ios');
    if (selectedDate) {
      const newEndDate = new Date(selectedDate);
      if (newEndDate >= startDate) {
        setEndDate(newEndDate);
        setWarrantyEnd(true);
        AddNewAssetFormFMD.WarrantyEndDateTxt = newEndDate.toLocaleString([], {
          year: 'numeric',
          month: 'short',
          day: '2-digit',
        });
        setWarrantyEndDate(
          newEndDate.toLocaleString([], {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
          }),
        );
      }
    }
  };

  const onSuccess = code => {
    ZConsole('Scanned Code Data ' + code);

    let scanCode = code;

    setScan(false);
    setSerialNumber(scanCode);
    AddNewAssetFormFMD.SerialNumber = scanCode;
  };

  const Validation = () => {
    if (!selectOemList || !checkValidString(selectOemList.Id)) {
      ZCommon.ShowSnack('Please fill Oem!');
      return;
    }

    if (!selectMake || !checkValidString(selectMake.Id)) {
      ZCommon.ShowSnack('Please fill Make ');
      return;
    }

    if (!selectModel || !checkValidString(selectModel.Id)) {
      // ZCommon.ShowSnack("Please fill Model !");
      AddNewAssetFormFMD.Model = {
        Model: '',
        Id: '0',
      };
    }

    if (!checkValidString(serialNumber)) {
      // ZCommon.ShowSnack('Please fill Serial Number !')
      //return
      AddNewAssetFormFMD.SerialNumber = '';
    } else {
      AddNewAssetFormFMD.SerialNumber = serialNumber;
    }

    if (!checkValidString(year)) {
      //  ZCommon.ShowSnack('Please fill MFG Year !')
      //return
      AddNewAssetFormFMD.Year = '';
    } else {
      AddNewAssetFormFMD.Year = year;
    }

    if (WarrantyStartDate.length === 0 || WarrantyStartDate === 'Select Date') {
      AddNewAssetFormFMD.WarrantyStartDateTxt = '';
      AddNewAssetFormFMD.WarrantyStartDate = '';
    } else {
      AddNewAssetFormFMD.WarrantyStartDateTxt = WarrantyStartDate;
      AddNewAssetFormFMD.WarrantyStartDate = moment(
        WarrantyStartDate,
        'DD-MMM-YYYY',
      ).format('yyyy-MM-DD');

      if (WarrantyEndDate.length === 0 || WarrantyEndDate === 'Select Date') {
        ZCommon.ShowSnack('Please Select the Warranty End Date !!');
        return;
      }
    }

    if (WarrantyEndDate.length === 0 || WarrantyEndDate === 'Select Date') {
      AddNewAssetFormFMD.WarrantyEndDateTxt = '';
      AddNewAssetFormFMD.WarrantyEndDate = '';
    } else {
      AddNewAssetFormFMD.WarrantyEndDateTxt = WarrantyEndDate;
      AddNewAssetFormFMD.WarrantyEndDate = moment(
        WarrantyEndDate,
        'DD-MMM-YYYY',
      ).format('yyyy-MM-DD');
    }

    ZConsole(
      'AddNewAssetFormFMD.WarrantyStartDate ',
      AddNewAssetFormFMD.WarrantyStartDate,
    );
    ZConsole(
      'AddNewAssetFormFMD.WarrantyEndDate ',
      AddNewAssetFormFMD.WarrantyEndDate,
    );

    AddNewAssetFormFMD.SerialNumber = serialNumber;
    ZConsole(' AddNewAssetFormFMD.Model ', AddNewAssetFormFMD.Oem);
    ZConsole(' AddNewAssetFormFMD.Model ', AddNewAssetFormFMD.Make);
    ZConsole(' AddNewAssetFormFMD.Model ', AddNewAssetFormFMD.Model);
    props.navigation.navigate('AddAssetConditionFMD', {
      isFrom: isFrom,
      work_order_item: work_order_item,
    });
  };

  const LoadOemList = async () => {
    try {
      setOemList([]);
      setSelectMake({});
      setSelectModel({});
      const params = {};
      ZCommon.ShowLoading(true);
      const response = await apiGetOEMs(params);
      if (
        response &&
        response.Message === 'Success' &&
        response.OEMs[0].OEM?.length
      ) {
        const arr = response.OEMs[0].OEM;
        //ZConsole('load', arr);

        setOemList(arr);
        if (arr.length === 1) {
          AddNewAssetFormFMD.Oem = arr[0];
          setSelectOemList(arr[0]);
          LoadMakeList(AddNewAssetFormFMD.Oem.Id);
        }
      }
    } catch (error) {
      console.log('LoadOemList ', error);
    }

    ZCommon.ShowLoading(false);
  };

  const LoadMakeList = async (id, openDD = true) => {
    setMakeList([]);
    setSelectMake({});
    setSelectModel({});
    const params = {
      OEM: id,
    };
    ZConsole('param', params);
    const response = await apiGetBrandss(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.Brands[0].BrandList?.length
    ) {
      const arr = response.Brands[0].BrandList;
      ZConsole('load', arr);
      setMakeList(arr);
      if (arr.length === 1) {
        AddNewAssetFormFMD.Make = arr[0];
        setSelectMake(arr[0]);
        LoadModelList(AddNewAssetFormFMD.Make.Id);
      }
    } else {
      ZCommon.ShowSnack('No Data for Make');
    }
  };

  const LoadModelList = async (id, openDD = true) => {
    setModelList([]);
    setSelectModel({});
    const params = {
      Brand: id,
    };
    ZConsole('param', params);
    const response = await apiGetModels(params);

    if (response && response.Models[0]?.Model?.length) {
      const arr = response.Models[0].Model;
      ZConsole('load', arr);
      setModelList(arr);
      if (arr.length === 1) {
        setModelSelect(true);
        AddNewAssetFormFMD.Model = arr[0];
        setSelectModel(arr[0]);
      }
    } else {
      ZCommon.ShowSnack('No Data for Model');
    }
  };

  /* Search */

  const SearchOemList = async () => {
    setOemList([]);
    const params = {};
    const response = await apiGetOEMs(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.OEMs[0].OEM?.length
    ) {
      const arr = response.OEMs[0].OEM;
      setOemList(arr);
    }
  };

  const SearchMakeList = async (id, openDD = true) => {
    setMakeList([]);
    const params = {
      OEM: id,
    };

    const response = await apiGetBrandss(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.Brands[0].BrandList?.length
    ) {
      const arr = response.Brands[0].BrandList;
      ZConsole('load', arr);
      setMakeList(arr);
    }
  };

  const SearchModelList = async (id, openDD = true) => {
    const params = {
      Brand: id,
    };
    const response = await apiGetModels(params);
    if (response && response.Models[0]?.Model?.length) {
      const arr = response.Models[0].Model;

      setModelList(arr);
    }
  };

  const SaveOEM = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      OEMName: addedValue,
    };
    ZConsole('load', params);
    const response = await apiSaveOEMs(params);
    if (response && response?.OEMDetails) {
      if (response?.OEMDetails.Status === '1') {
        ZCommon.ShowSnack('Successfully Saved.');
        setShowAddOem(!showAddOem);
        setAddedValue('');
        await LoadOemList();
        const arr_oem = response?.OEMDetails;

        AddNewAssetFormFMD.Oem = {
          ContactPerson: '',
          Email: '',
          Id: arr_oem.Id,
          Mobile: '',
          Name: arr_oem.OEMName,
          OfficeTel: '',
        };
        setSelectOemList(AddNewAssetFormFMD.Oem);
      } else if (response?.OEMDetails.Status === '2') {
        ZCommon.ShowSnack('OEM already exists.');
      }
    } else {
      ZCommon.ShowSnack('OEM Field is required.');
    }
    ZCommon.ShowLoading(false);
  };

  const SaveMake = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      BrandName: addedValue,
      OEMId: selectOemList.Id,
    };
    ZConsole('load', params);
    const response = await apiSaveMake(params);
    if (response && response?.BrandDetails) {
      if (response?.BrandDetails.Status === '1') {
        ZCommon.ShowSnack('Successfully Saved.');
        setShowAddOem(!showAddOem);
        setAddedValue('');
        const arr_make = response?.BrandDetails;
        await LoadMakeList(selectOemList.Id);
        AddNewAssetFormFMD.Make = {
          BrandName: arr_make.BrandName,
          Id: arr_make.Id,
        };
        setSelectMake(AddNewAssetFormFMD.Make);
      } else if (response?.BrandDetails.Status === '2') {
        ZCommon.ShowSnack('Make already exists.');
      }
    } else {
      ZCommon.ShowSnack('Make Field is required.');
    }
    ZCommon.ShowLoading(false);
  };

  const SaveModel = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      ModelName: addedValue,
      OEMId: selectOemList.Id,
      BrandId: selectMake.Id,
      AssetSubCategoryId: AddNewAssetFormFMD.subcatogory.Id,
    };
    ZConsole('load', params);
    const response = await apiSaveModel(params);
    if (response && response?.ModelDetails) {
      if (response?.ModelDetails.Status === '1') {
        ZCommon.ShowSnack('Successfully Saved.');
        setShowAddOem(!showAddOem);
        setAddedValue('');
        const arr_model = response?.ModelDetails;
        await LoadModelList(selectMake.Id);

        AddNewAssetFormFMD.Model = {
          Id: arr_model.Id,
          Model: arr_model.ModelName,
          BrandsId: selectMake.Id,
          OEMId: selectOemList.Id,
        };
        setSelectModel(AddNewAssetFormFMD.Model);
      } else if (response?.ModelDetails.Status === '2') {
        ZCommon.ShowSnack('Model already exists.');
      }
    } else {
      ZCommon.ShowSnack('Model Field is required.');
    }
    ZCommon.ShowLoading(false);
  };

  const renderItem = ({ item }) => {
    return (
      <View style={{ paddingHorizontal: 15, paddingVertical: 10 }}>
        <ZText>{item.oem}</ZText>
        <SeperatorLine style={{ marginVertical: 5 }} />
      </View>
    );
  };

  const onChange = (event, selectedDate) => {
    ZConsole('Date 1', selectedDate);
    ZConsole('Date 2', date);
    const currentDate = selectedDate || date;
    setShow(Platform.OS === 'ios'); // Keep the picker open on iOS
    ZConsole('Date 3', currentDate);
    setDate(currentDate);

    let tempDate = new Date(currentDate);
    ZConsole('Date 4', tempDate);

    ptwDate = moment(currentDate).format('yyyy-MM-DD');
    setWarrantyEnable(true);
    setWarrantyDate(moment(currentDate).format('DD-MMM-YYYY'));
  };
  const Warning = () => {
    Alert.alert(
      'This action will cancel the transaction.',
      'Do you want to continue?',
      [
        {
          text: 'No',
          onPress: () => ZConsole('Cancel Pressed'),
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => {
            clearDate(null);
          },
        },
      ],
    );
  };

  const clearDate = async () => {
    AddNewAssetFormFMD.imgList = [];
    AddNewAssetFormFMD.imgListWarranty = [];
    AddNewAssetFormFMD.ReportingLevelBaseUnit = '';
    AddNewAssetFormFMD.ReportingLevel = '';
    AddNewAssetFormFMD.mastercategory = '';
    AddNewAssetFormFMD.category = '';
    AddNewAssetFormFMD.subcatogory = '';
    AddNewAssetFormFMD.Oem = '';
    AddNewAssetFormFMD.Make = '';
    AddNewAssetFormFMD.Model = '';

    AddNewAssetFormFMD.Note = '';
    AddNewAssetFormFMD.SerialNumber = '';
    AddNewAssetFormFMD.Year = '';

    AddNewAssetFormFMD.AssetCondition = '';
    AddNewAssetFormFMD.FunctionalStatus = '';
    AddNewAssetFormFMD.Obsolete = '';

    AddNewAssetFormFMD.AssetCode = '';
    AddNewAssetFormFMD.Assetname = '';
    AddNewAssetFormFMD.Capacity = '';
    AddNewAssetFormFMD.CapacityUnit = '';
    AddNewAssetFormFMD.Criticality = '';
    AddNewAssetFormFMD.OwnerShip = '';
    AddNewAssetFormFMD.isCheckedAccess = false;
    AddNewAssetFormFMD.isCheckedPermit = false;
    AddNewAssetFormFMD.isCheckedEnergy = false;
    AddNewAssetFormFMD.WarrantyStartDateTxt = '';
    AddNewAssetFormFMD.WarrantyEndDateTxt = '';
    AddNewAssetFormFMD.WarrantyStartDate = '';
    AddNewAssetFormFMD.WarrantyEndDate = '';
    navigateAndSimpleReset('Main');
  };

  const LoadEssentialService = async id => {
    const params = {
      AssetSubCategoryId: id,
    };
    const response = await apiEssentialServiceAsset(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetEssentialService?.length
    ) {
      AddNewAssetFormFMD.EssentialService = response.AssetEssentialService[0];
    }
  };

  const final_Baseunit = async level => {
    if (level === '1') {
      ZConsole('AddNewAssetFormFMD.building ', AddNewAssetFormFMD.building);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.building;
    } else if (level === '2') {
      ZConsole('AddNewAssetFormFMD.zoneGroup ', AddNewAssetFormFMD.zoneGroup);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.zoneGroup;
    } else if (level === '3') {
      ZConsole('AddNewAssetFormFMD.zone ', AddNewAssetFormFMD.zone);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.zone;
    } else if (level === '4') {
      ZConsole('AddNewAssetFormFMD.subzone ', AddNewAssetFormFMD.subzone);
      AddNewAssetFormFMD.ReportingLevelBaseUnit = AddNewAssetFormFMD.subzone;
    } else if (level === '5') {
      ZConsole('AddNewAssetFormFMD.baseunit ', AddNewAssetFormFMD.baseunit);

      AddNewAssetFormFMD.ReportingLevelBaseUnit = {
        BaseUnitCode: AddNewAssetFormFMD.baseunit.BaseUnitCode,
        BaseUnitName: AddNewAssetFormFMD.baseunit.BaseUnitName,
        BaseUnitId: AddNewAssetFormFMD.baseunit.BaseUnitId,
      };
    }

    ZConsole(
      'AddNewAssetFormFMD.ReportingLevelBaseUnit  last',
      AddNewAssetFormFMD.ReportingLevelBaseUnit,
    );
  };

  const handleSerialNo = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setSerialNumber(filtered);
  };

  const handleIsTextInputRegex = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setAddedValue(filtered);
  };

  React.useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity style={{ marginRight: 20 }} onPress={() => Warning()}>
          <Ionicons name="close-outline" size={30} color={colors.black} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  React.useEffect(() => {
    // ZConsole('isFrom', isFrom);
    // ZConsole('work_order_item', work_order_item);
    // ZConsole('Config.IsTextInputRegex', Config.IsTextInputRegex);
    if (isFrom === 6) {
      /* Client */
      AddNewAssetFormFMD.customer = {
        ClientName: work_order_item.ClientName,
        Id: work_order_item.ClientId,
      };

      /* Client Facility */
      AddNewAssetFormFMD.contract = {
        Id: work_order_item.ClientContractId,
        isPhotoRestricted: work_order_item.isPhotoRestricted,
        ContractName: work_order_item.ContractName,
        ContractCode: work_order_item.ContractCode,
        ContractEndDate: work_order_item.ContractEndDate,
      };
      /* Property */
      AddNewAssetFormFMD.building = {
        PropertyName: work_order_item.PropertyName,
        Id: work_order_item.PropertyId,
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitCode: '0',
        BaseUnitId: work_order_item.BaseUnitId,
      };
      /* Zone Group */
      AddNewAssetFormFMD.zoneGroup = {
        ZoneGroupName: work_order_item.ZoneGroupName,
        ZoneGroupId: work_order_item.ZoneGroupId,
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitCode: '0',
        BaseUnitId: work_order_item.BaseUnitId,
      };
      /* Zone */
      AddNewAssetFormFMD.zone = {
        ZoneName: work_order_item.ZoneName,
        Id: work_order_item.ZoneId,
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitCode: '0',
        BaseUnitId: work_order_item.BaseUnitId,
      };
      /* SubZone */
      AddNewAssetFormFMD.subzone = {
        SubZoneName: work_order_item.SubZoneName,
        SubZoneId: work_order_item.SubZoneId,
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitCode: '0',
        BaseUnitId: work_order_item.BaseUnitId,
      };
      /* Base Unit */
      AddNewAssetFormFMD.baseunit = {
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitId: work_order_item.BaseUnitId,
        BaseUnitCode: '0',
      };
      /* Sub uint */

      if (Object.keys(work_order_item.SubBaseUnitId).length == 0) {
        AddNewAssetFormFMD.subunit = {
          SubBaseUnitId: '0',
          SubBaseUnitName: '',
        };
      } else {
        AddNewAssetFormFMD.subunit = {
          SubBaseUnitId: work_order_item.SubBaseUnitId,
          SubBaseUnitName: work_order_item.SubBaseUnitName,
        };
      }

      /* Asset class */
      AddNewAssetFormFMD.AssetClass = {
        ID: work_order_item.AssetClassId,
        AssetClassName: work_order_item.AssetClassName,
      };
      /* Master Category */
      AddNewAssetFormFMD.mastercategory = {
        AssetMasterCategoryName: work_order_item.AssetMasterCategoryName,
        Id: work_order_item.AssetMasterCategoryId,
      };
      /*  Category */
      AddNewAssetFormFMD.category = {
        AssetCategoryName: work_order_item.AssetCategoryName,
        Id: work_order_item.AssetCategoryId,
      };
      /* Sub Category */
      AddNewAssetFormFMD.subcatogory = {
        AssetSubCategoryName: work_order_item.AssetSubCategoryName,
        Id: work_order_item.AssetSubCategoryId,
        UnitName: '',
      };
      AddNewAssetFormFMD.PhotoRestricted =
        work_order_item.isPhotoRestricted === 'True' ? true : false;
      /* Scope Type */
      AddNewAssetFormFMD.ScopeType = {
        ScopeType: work_order_item.ScopeType,
        Id: work_order_item.ScopeTypeId,
      };

      AddNewAssetFormFMD.ReportingLevel = {
        LocationType: work_order_item.LocationType,
        Id: work_order_item.LocationTypeId,
        LocationTypeDescription: work_order_item.LocationTypeDescription,
      };

      final_Baseunit(work_order_item.LocationTypeId);

      AddNewAssetFormFMD.ReplacementId = work_order_item.InsertedID;
      LoadEssentialService(work_order_item.AssetSubCategoryId);
    }
    const arrayOfObjects = [];

    MFG_years.forEach((item, index) => {
      var a = index + 1;
      const newObj = {
        Id: '' + a,
        YearsMFG: '' + item,
      };
      arrayOfObjects.push(newObj);
    });

    setmfgYears(arrayOfObjects);

    if (selectOemList.Id) {
      SearchOemList();
    } else {
      LoadOemList();
    }

    if (selectOemList.Id) {
      SearchMakeList(selectOemList.Id, false);
    }

    if (selectMake.Id) {
      SearchModelList(selectMake.Id, false);
    }

    if (AddNewAssetFormFMD?.WarrantyTill) {
      setWarrantyDate(AddNewAssetFormFMD.WarrantyTill);
      setWarrantyEnable(true);
    }
    if (AddNewAssetFormFMD?.WarrantyStartDateTxt) {
      setWarrantyStart(true);
      setWarrantyStartDate(AddNewAssetFormFMD.WarrantyStartDateTxt);
    }
    if (AddNewAssetFormFMD?.WarrantyEndDateTxt) {
      setWarrantyEnd(true);
      setWarrantyEndDate(AddNewAssetFormFMD.WarrantyEndDateTxt);
    }

    setSerialNumber(AddNewAssetFormFMD.SerialNumber);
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
                Manufacturer Details
              </ZText>
              <ZText style={{ fontSize: 12, color: '#BBC1C3' }}>
                Step 3 of 6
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
                  backgroundColor: colors.black,
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.black,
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
            <ScrollView keyboardShouldPersistTaps="handled">
              {/*   <ZText
            style={{
              color: colors.black + 'df',
              fontSize: 16,
              fontWeight: 'bold',
              paddingVertical: 10,
            }}
          >
            OEM
          </ZText>
          <TouchableOpacity
            onPress={() => setShowOem(true)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderWidth: 1,
              borderColor: colors.borderclr,
              backgroundColor: colors.textbackgroundclr,
              paddingVertical: 15,
              paddingHorizontal: 10,
              borderRadius: 5,
            }}
          >
            <ZText style={{ fontSize: 12, color: 'gray' }}>OEM</ZText>
            <Ionicons
              name="chevron-down-outline"
              size={15}
              color={colors.black}
            />
          </TouchableOpacity> */}

              <ZText
                style={[
                  { marginTop: 10 },
                  isFocusYear ? { color: colors.button } : {},
                ]}
              >
                Year of Manufacturing{' '}
                {/* <ZText style={{ color: 'red' }}>*</ZText> */}
              </ZText>

              <Dropdown
                ref={txtRefYear}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                  fontSize: 13,
                }}
                style={[
                  styles.dropdown,
                  isFocusYear
                    ? { borderColor: colors.button, borderWidth: 2 }
                    : {},
                  { width: '100%' },
                ]}
                search={true}
                data={mfgYears}
                labelField="YearsMFG"
                searchField="YearsMFG"
                valueField="Id"
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                placeholder="Year of Manufacturing"
                containerStyle={{ height: '40%' }}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectedMfg}
                onFocus={() => setIsFocusYear(true)}
                onBlur={() => setIsFocusYear(false)}
                onChange={item => {
                  AddNewAssetFormFMD.YearMfg = item;
                  setSelectedMfg(item);
                  setYear(item.YearsMFG);
                }}
              />

              <View style={{ flexDirection: 'row' }}>
                <View style={{ flex: 1 }}>
                  <ZFldTextBox
                    mt={10}
                    ref={txtRefSerial}
                    label={'Serial Number'}
                    mandatory={false}
                    onChangeText={handleSerialNo}
                    placeholder={'Enter Serial Number'}
                    value={serialNumber}
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.text1,
                      height: 45,
                    }}
                  />
                </View>
                <View
                  style={{
                    justifyContent: 'center',
                    marginLeft: 10,
                  }}
                >
                  <ZFormField
                    mandatory={false}
                    mt={25}
                    valueField={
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
                            setScan(true);
                          }}
                        >
                          <Ionicons
                            name="qr-code-outline"
                            size={34}
                            color={colors.button}
                          />
                        </TouchableOpacity>
                      </View>
                    }
                  />
                </View>
              </View>
              <ZText style={{ marginTop: 10 }}>Warranty Start</ZText>

              <TouchableOpacity
                onPress={() => setShowStartPicker(true)}
                style={{
                  alignItems: 'center',
                  //justifyContent:'center',
                  flexDirection: 'row',
                  height: 45,
                  backgroundColor: colors.textbackgroundclr,
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  borderRadius: 5,
                  color: colors.black,
                  marginTop: 10,
                  paddingVertical: 5,
                  paddingHorizontal: 5,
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
                    fontFamily: warrantyStart
                      ? Config.font.regular
                      : Config.font.light_hair_italic,
                    paddingLeft: 10,
                    color: warrantyStart ? colors.black : colors.text2,
                  }}
                >
                  {WarrantyStartDate}
                </ZText>
              </TouchableOpacity>

              {showStartPicker && (
                <DateTimePicker
                  value={startDate}
                  mode="date"
                  display="default"
                  //  minimumDate={today} // prevent past dates
                  onChange={onStartChange}
                />
              )}

              <ZText style={{ marginTop: 10 }}>Warranty End</ZText>

              <TouchableOpacity
                onPress={() => {
                  if (WarrantyStartDate !== 'Select Date') {
                    setShowEndPicker(true);
                  } else {
                    ZCommon.ShowSnack(
                      'Please Select the Warranty Start Date !!',
                    );
                  }
                }}
                style={{
                  alignItems: 'center',
                  //justifyContent:'center',
                  flexDirection: 'row',
                  height: 45,
                  backgroundColor: colors.textbackgroundclr,
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  borderRadius: 5,
                  color: colors.black,
                  marginTop: 10,
                  paddingVertical: 5,
                  paddingHorizontal: 5,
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
                    fontFamily: warrantyEnd
                      ? Config.font.regular
                      : Config.font.light_hair_italic,
                    paddingLeft: 10,
                    color: warrantyEnd ? colors.black : colors.text2,
                  }}
                >
                  {WarrantyEndDate}
                </ZText>
              </TouchableOpacity>

              {showEndPicker && (
                <DateTimePicker
                  value={endDate}
                  mode="date"
                  display="default"
                  minimumDate={startDate}
                  onChange={onEndChange}
                />
              )}

              <ZText
                style={[
                  { marginTop: 10 },
                  isFocus ? { color: colors.button } : {},
                ]}
              >
                OEM <ZText style={{ color: 'red' }}>*</ZText>
              </ZText>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Dropdown
                  // ref={ddRefOem}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    isFocus
                      ? { borderColor: colors.button, borderWidth: 2 }
                      : {},
                  ]}
                  search
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  data={oemList}
                  labelField="Name"
                  searchField="Name"
                  valueField="Id"
                  placeholder="OEM"
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  value={selectOemList}
                  onFocus={() => setIsFocus(true)}
                  onBlur={() => setIsFocus(false)}
                  onChange={item => {
                    LoadMakeList(item.Id);
                    AddNewAssetFormFMD.Oem = item;
                    setSelectOemList(item);
                  }}
                />
                <ZAppButton2
                  style={{ marginTop: 10 }}
                  caption={'+ Add'}
                  onPress={() => {
                    PDType = 'OEM';
                    setShowAddOem(true);
                  }}
                />
              </View>

              <ZText
                style={[
                  { marginTop: 10 },
                  isFocusMake ? { color: colors.button } : {},
                ]}
              >
                Make <ZText style={{ color: 'red' }}>*</ZText>
              </ZText>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Dropdown
                  // ref={ddRefMake}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    isFocusMake
                      ? { borderColor: colors.button, borderWidth: 2 }
                      : {},
                  ]}
                  search
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  data={makeList}
                  labelField="BrandName"
                  searchField="BrandName"
                  valueField="Id"
                  placeholder="Make"
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  dropdownPosition="top"
                  value={selectMake}
                  onFocus={() => setIsFocusMake(true)}
                  onBlur={() => setIsFocusMake(false)}
                  onChange={item => {
                    LoadModelList(item.Id);
                    AddNewAssetFormFMD.Make = item;
                    setSelectMake(item);
                  }}
                />

                <ZAppButton2
                  style={{ marginTop: 10 }}
                  caption={'+ Add'}
                  onPress={() => {
                    PDType = 'Make';
                    setShowAddOem(true);
                  }}
                />
              </View>

              <ZText
                style={[
                  { marginTop: 10 },
                  isFocusModel ? { color: colors.button } : {},
                ]}
              >
                Model {/* <ZText style={{ color: 'red' }}>*</ZText> */}
              </ZText>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Dropdown
                  //  ref={ddRefModal}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={[
                    styles.dropdown,
                    isFocusModel
                      ? { borderColor: colors.button, borderWidth: 2 }
                      : {},
                    modelSelect ? { width: '68%' } : { width: '80%' },
                  ]}
                  search
                  inputSearchStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  data={modelList}
                  labelField="Model"
                  searchField="Model"
                  valueField="Id"
                  placeholder="Model"
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.text1,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  dropdownPosition="top"
                  value={selectModel}
                  onFocus={() => setIsFocusModel(true)}
                  onBlur={() => setIsFocusModel(false)}
                  onChange={item => {
                    AddNewAssetFormFMD.Model = item;
                    setSelectModel(item);
                    setModelSelect(true);
                  }}
                />

                <View style={{ flexDirection: 'row', marginTop: 10 }}>
                  {modelSelect ? (
                    <TouchableOpacity
                      style={{
                        padding: 5,
                        borderWidth: 1,
                        borderColor: colors.borderclr,
                        borderRadius: 5,

                        height: 45,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onPress={async () => {
                        setModelSelect(false);
                        setSelectModel({});
                      }}
                    >
                      <Ionicons
                        name="close-outline"
                        size={34}
                        color={colors.button}
                      />
                    </TouchableOpacity>
                  ) : null}
                  <ZAppButton2
                    style={modelSelect ? { marginLeft: 5 } : {}}
                    caption={'+ Add'}
                    onPress={() => {
                      PDType = 'Model';
                      setShowAddOem(true);
                    }}
                  />
                </View>
              </View>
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
            <Portal>
              <Modal style={{ justifyContent: 'flex-end' }} visible={showOem}>
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => setShowOem(!showOem)}
                >
                  <Ionicons name="close-circle" size={25} color={'white'} />
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    // paddingHorizontal: 15,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                  }}
                >
                  <ZText
                    style={{
                      fontSize: 18,
                      fontWeight: 'bold',
                      paddingLeft: 15,
                    }}
                  >
                    Select OEM
                  </ZText>
                  <ZSearchBar caption={'Search any OEM'} />
                  {/*   <FlatList
              data={arrayOEM}
              renderItem={renderItem}
              keyExtractor={(item, index) => '' + index}
            /> */}
                  <SeperatorLine
                    style={{ marginHorizontal: -15, marginVertical: 10 }}
                  />
                  <ZAppButton
                    style={{ marginVertical: 10, marginHorizontal: 15 }}
                    caption={'+ Add New OEM'}
                    onPress={() => setShowAddOem(true)}
                  />
                </View>
              </Modal>

              <RNModal visible={showAddOem} transparent={true}>
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    backgroundColor: '#70707060',
                  }}
                >
                  <View
                    style={{
                      backgroundColor: 'white',
                      width: '100%',
                      borderTopRightRadius: 20,
                      borderTopLeftRadius: 20,
                      paddingVertical: 20,
                      paddingHorizontal: 15,
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        top: '-20%',
                        right: '3%',
                        position: 'absolute',
                      }}
                      onPress={() => {
                        setAddedValue(''), setShowAddOem(!showAddOem);
                      }}
                    >
                      <Ionicons name="close-circle" size={25} color={'white'} />
                    </TouchableOpacity>
                    <View style={{}}>
                      <ZFormField
                        mandatory={false}
                        label={'Add ' + PDType}
                        mt={5}
                        valueField={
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
                            onChangeText={handleIsTextInputRegex}
                            placeholderStyle={{
                              color: colors.text2,
                              fontSize: 13,
                              fontFamily: Config.font.light_hair_italic,
                            }}
                            placeholder={PDType + ' Name'}
                            value={addedValue}
                            placeholderTextColor={colors.placeholdertxt1}
                          />
                        }
                      />

                      {showError ? (
                        <ZText
                          style={{
                            fontSize: 10,
                            paddingVertical: 3,
                            color: assetColor,
                            // marginHorizontal: 15,
                          }}
                        >
                          {'Please enter ' + PDType}
                        </ZText>
                      ) : null}
                      <SeperatorLine
                        style={{ marginHorizontal: -15, marginVertical: 10 }}
                      />
                      <ZAppButton
                        style={{ marginVertical: 10, marginHorizontal: 15 }}
                        caption={'Submit'}
                        onPress={() => {
                          if (!checkValidString(addedValue)) {
                            setShowError(true);
                            return;
                          } else {
                            setShowError(false);
                          }

                          if (PDType === 'OEM') {
                            SaveOEM();
                          } else if (PDType === 'Make') {
                            SaveMake();
                          } else if (PDType === 'Model') {
                            SaveModel();
                          }
                        }}
                      />
                    </View>
                  </View>
                </View>
              </RNModal>
            </Portal>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <BarcodeQrScanner
              onResult={data => {
                // ZConsole('RESULT:', data);

                if (!data) {
                  //  ZConsole('Scanner closed without result');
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
    height: 45,
    backgroundColor: colors.textbackgroundclr,
    borderWidth: 1,
    borderColor: colors.borderclr,
    borderRadius: 5,
    color: colors.black,
    marginTop: 10,
    paddingVertical: 5,
    paddingHorizontal: 5,
    width: '80%',
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.light_hair_italic,
  },
  buttonTouchable: {
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
});
