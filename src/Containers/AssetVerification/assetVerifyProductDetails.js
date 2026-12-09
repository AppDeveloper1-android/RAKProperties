import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Text,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal } from 'react-native-paper';
import { Dropdown } from 'react-native-element-dropdown';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import moment from 'moment';
import BarcodeQrScanner from '../QRScannerVesion';
import {
  ZAppButton,
  SeperatorLine,
  ZSearchBar,
  ZFldTextBox,
  ZAppButton2,
  ZFormField,
} from '@/Components/appComps';
import AssetEditForm from './assetVerifyEditForm';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  apiGetOEMs,
  apiGetBrandss,
  apiGetModels,
  apiSaveOEMs,
  apiSaveMake,
  apiSaveModel,
} from '@/Services/getDBData';
import { ZCommon, ZConsole, checkValidString } from '@/Services/zFunctions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
let ptwDate = '';
export default AddProductDetails = props => {
  const { navigation } = props;
  const ddRefOem = useRef();
  const ddRefMake = useRef();
  const ddRefModal = useRef();
  const txtRefSerial = useRef();
  const txtRefYear = useRef();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState([]);
  const [isFocus, setIsFocus] = useState(false);
  const [isFocusMake, setIsFocusMake] = useState(false);
  const [isFocusModel, setIsFocusModel] = useState(false);
  const [addedValue, setAddedValue] = useState('');
  const [showOem, setShowOem] = useState(false);
  const [showAddOem, setShowAddOem] = useState(false);
  const [oem, setOem] = useState(false);
  const [serialNumber, setSerialNumber] = useState(AssetEditForm.SerialNumber);
  const [year, setYear] = useState(AssetEditForm.Year);
  const [oemList, setOemList] = useState([]);
  const [selectOemList, setSelectOemList] = useState(AssetEditForm.Oem);
  const [makeList, setMakeList] = useState([AssetEditForm.Make]);
  const [selectMake, setSelectMake] = useState(AssetEditForm.Make);
  const [modelList, setModelList] = useState([AssetEditForm.Model]);
  const [selectModel, setSelectModel] = useState(AssetEditForm.Model);

  const [WarrantyDate, setWarrantyDate] = useState('Select Date');
  const [warrantyEnable, setWarrantyEnable] = useState(false);

  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);

  const [mfgYears, setmfgYears] = useState([]);
  const [selectedMfg, setSelectedMfg] = useState('');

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

  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);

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
      AssetEditForm.WarrantyStartDateTxt = newStartDate.toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      });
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
        AssetEditForm.WarrantyEndDateTxt = '';
        /* setWarrantyEndDate(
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
        AssetEditForm.WarrantyEndDateTxt = newEndDate.toLocaleString([], {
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
    AssetEditForm.SerialNumber = scanCode;
  };

  const onChange = (event, selectedDate) => {
    ZConsole('Date 1', selectedDate);
    ZConsole('Date 2', date);
    const currentDate = selectedDate || date;
    setShow(Platform.OS === 'ios'); // Keep the picker open on iOS
    ZConsole('Date 3', currentDate);
    setDate(currentDate);

    let tempDate = new Date(currentDate);
    ptwDate = moment(currentDate).format('yyyy-MM-DD');
    setWarrantyEnable(true);
    setWarrantyDate(moment(currentDate).format('DD-MMM-YYYY'));
  };

  const Validation = () => {
    if (!selectOemList || !checkValidString(selectOemList.Id)) {
      //ZCommon.ShowSnack('Please fill Above Details!')
      // return
      AssetEditForm.Oem = {
        Name: '',
        Id: '0',
      };
    }

    if (!selectMake || !checkValidString(selectMake.Id)) {
      // ZCommon.ShowSnack('Please fill Make ')
      //return
      AssetEditForm.Make = {
        BrandName: '',
        Id: '0',
      };
    }

    if (!selectModel || !checkValidString(selectModel.Id)) {
      // ZCommon.ShowSnack('Please fill Model !')
      //return
      AssetEditForm.Model = {
        Model: '',
        Id: '0',
      };
    }

    if (!checkValidString(serialNumber)) {
      //ZCommon.ShowSnack('Please fill Serial Number !')
      //return
      AssetEditForm.SerialNumber = '';
    } else {
      AssetEditForm.SerialNumber = serialNumber;
    }

    /* if (!checkValidString(serialNumber)) {
      ZCommon.ShowSnack('Please fill Serial Number !')
      return
    } */

    /*  if (WarrantyDate.length === 0 || WarrantyDate === "Select Date") {
      AssetEditForm.WarrantyTill = "";
      AssetEditForm.WarrantyTillDate = "";
    } else {
      AssetEditForm.WarrantyTill = WarrantyDate;
      AssetEditForm.WarrantyTillDate = ptwDate;
    } */

    if (WarrantyStartDate.length === 0 || WarrantyStartDate === 'Select Date') {
      AssetEditForm.WarrantyStartDateTxt = '';
      AssetEditForm.WarrantyStartDate = '';
    } else {
      AssetEditForm.WarrantyStartDateTxt = WarrantyStartDate;

      AssetEditForm.WarrantyStartDate = moment(
        WarrantyStartDate,
        'DD-MMM-YYYY',
      ).format('yyyy-MM-DD');

      if (WarrantyEndDate.length === 0 || WarrantyEndDate === 'Select Date') {
        ZCommon.ShowSnack('Please Select the Warranty End Date !!');
        return;
      }
    }

    if (WarrantyEndDate.length === 0 || WarrantyEndDate === 'Select Date') {
      AssetEditForm.WarrantyEndDateTxt = '';
      AssetEditForm.WarrantyEndDate = '';
    } else {
      AssetEditForm.WarrantyEndDateTxt = WarrantyEndDate;

      AssetEditForm.WarrantyEndDate = moment(
        WarrantyEndDate,
        'DD-MMM-YYYY',
      ).format('yyyy-MM-DD');
    }

    if (!checkValidString(year)) {
      //  ZCommon.ShowSnack('Please fill MFG Year !')
      //return
      AssetEditForm.Year = '';
    } else {
      AssetEditForm.Year = year;
    }

    AssetEditForm.isModify = true;
    props.navigation.pop();
  };

  const LoadOemList = async () => {
    setOemList([]);
    const params = {};
    const response = await apiGetOEMs(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.OEMs[0].OEM?.length
    ) {
      const arr = response.OEMs[0].OEM;
      ZConsole('load', arr);
      setOemList(arr);
      if (arr.length === 1) {
        AssetEditForm.Oem = arr[0];
        setSelectOemList(arr[0]);
        LoadMakeList(AssetEditForm.Oem.Id);
      }
    }
  };

  const LoadMakeList = async id => {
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
        AssetEditForm.Make = arr[0];
        setSelectMake(arr[0]);
        LoadModelList(AssetEditForm.Make.Id);
      }
    } else {
      ZCommon.ShowSnack('No Data for Make');
    }
  };

  const LoadModelList = async id => {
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
        AssetEditForm.Model = arr[0];
        setSelectModel(arr[0]);
      }
    } else {
      ZCommon.ShowSnack('No Data for Model');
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

        AssetEditForm.Oem = {
          ContactPerson: '',
          Email: '',
          Id: arr_oem.Id,
          Mobile: '',
          Name: arr_oem.OEMName,
          OfficeTel: '',
        };
        setSelectOemList(AssetEditForm.Oem);
      } else if (response?.OEMDetails.Status === '2') {
        ZCommon.ShowSnack('OEM already exists.');
      }
    } else {
      ZCommon.ShowSnack('OEM Not Saved.');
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
        AssetEditForm.Make = {
          BrandName: arr_make.BrandName,
          Id: arr_make.Id,
        };
        setSelectMake(AssetEditForm.Make);
      } else if (response?.BrandDetails.Status === '2') {
        ZCommon.ShowSnack('Make already exists.');
      }
    } else {
      ZCommon.ShowSnack('Make Not Saved.');
    }
    ZCommon.ShowLoading(false);
  };

  const SaveModel = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      ModelName: addedValue,
      OEMId: selectOemList.Id,
      BrandId: selectMake.Id,
      AssetSubCategoryId: AssetEditForm.subcatogory.Id,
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
        AssetEditForm.Model = {
          Id: arr_model.Id,
          Model: arr_model.ModelName,
          BrandsId: selectMake.Id,
          OEMId: selectOemList.Id,
        };
        setSelectModel(AssetEditForm.Model);
      } else if (response?.ModelDetails.Status === '2') {
        ZCommon.ShowSnack('Model already exists.');
      }
    } else {
      ZCommon.ShowSnack('Model Not Saved.');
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

  const handleSerialNo = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setSerialNumber(filtered);
  };

  const handleIsTextInputRegex = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setAddedValue(filtered);
  };

  React.useEffect(() => {
    const arrayOfObjects = [];

    MFG_years.forEach((item, index) => {
      var a = index + 1;
      const newObj = {
        Id: '' + a,
        YearsMFG: '' + item,
      };
      arrayOfObjects.push(newObj);
    });

    if (AssetEditForm.WarrantyTill !== '1/1/1900 12:00:00 AM') {
      if (!checkValidString(AssetEditForm.WarrantyTill)) {
        AssetEditForm.WarrantyTill = ' ';
        AssetEditForm.WarrantyTillDate = '';
        setWarrantyEnable(false);
      } else {
        setWarrantyDate(AssetEditForm.WarrantyTill);
        AssetEditForm.WarrantyTillDate = AssetEditForm.WarrantyTill;
        setWarrantyEnable(true);
      }
    }

    ZConsole(
      'AssetEditForm.WarrantyStartDate ',
      AssetEditForm.WarrantyStartDateTxt,
    );
    ZConsole(
      'AssetEditForm.WarrantyStartDate ',
      AssetEditForm.WarrantyStartDate,
    );
    ZConsole(
      'AssetEditForm.WarrantyEndDate ',
      AssetEditForm.WarrantyEndDateTxt,
    );

    if (!checkValidString(AssetEditForm.WarrantyStartDate)) {
      AssetEditForm.WarrantyStartDateTxt = ' ';
      AssetEditForm.WarrantyStartDate = '';
      setWarrantyStart(false);
    } else {
      setWarrantyStart(true);
      setWarrantyStartDate(AssetEditForm.WarrantyStartDateTxt);
    }

    if (!checkValidString(AssetEditForm.WarrantyEndDate)) {
      AssetEditForm.WarrantyEndDateTxt = ' ';
      AssetEditForm.WarrantyEndDate = '';
      setWarrantyEnd(false);
    } else {
      setWarrantyEnd(true);
      setWarrantyEndDate(AssetEditForm.WarrantyEndDateTxt);
    }

    setmfgYears(arrayOfObjects);

    LoadOemList();
    //  LoadMakeList(AssetEditForm.Oem.Id);
    //  LoadModelList(AssetEditForm.Make.Id);
    /*  setTimeout(() => {
      ddRefOem.current.close();
      ddRefMake.current.close();
      ddRefModal.current.close();
    }, 2000); */
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.mainBackground,
          paddingHorizontal: 15,
        }}
      >
        {!scan && (
          <>
            <View
              style={{
                flex: 1,
              }}
            >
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
              <ScrollView>
                <ZText style={{ marginTop: 10 }}>
                  Year of Manufacturing{' '}
                  {/* <ZText style={{ color: 'red' }}>*</ZText> */}
                </ZText>

                <Dropdown
                  ref={txtRefYear}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={[styles.dropdown, { width: '100%' }]}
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
                  onChange={item => {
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
                      mt={10}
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
                {/*  <ZText style={{ marginTop: 10 }}>Warranty till</ZText>

                <TouchableOpacity
                  onPress={() => setShow(true)}
                  style={{
                    alignItems: "center",
                    //justifyContent:'center',
                    flexDirection: "row",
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
                      fontFamily: warrantyEnable
                        ? Config.font.regular
                        : Config.font.light_hair_italic,
                      paddingLeft: 10,
                      color: warrantyEnable ? colors.black : colors.text2,
                    }}
                  >
                    {WarrantyDate}
                  </ZText>
                </TouchableOpacity>

                {show && (
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="default"
                    onChange={onChange}
                  />
                )}
                 */}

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
                    // minimumDate={today} // prevent past dates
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
                  OEM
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
                    selectedTextStyle={{ color: colors.black }}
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
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectOemList}
                    onFocus={() => setIsFocus(true)}
                    onBlur={() => setIsFocus(false)}
                    onChange={item => {
                      LoadMakeList(item.Id);
                      AssetEditForm.Oem = item;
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
                  Make {/* <ZText style={{ color: 'red' }}>*</ZText> */}
                </ZText>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Dropdown
                    //ref={ddRefMake}
                    selectedTextStyle={{ color: colors.black }}
                    style={[
                      styles.dropdown,
                      isFocusMake
                        ? { borderColor: colors.button, borderWidth: 2 }
                        : {},
                    ]}
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    search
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
                    value={selectMake}
                    onFocus={() => setIsFocusMake(true)}
                    onBlur={() => setIsFocusMake(false)}
                    onChange={item => {
                      LoadModelList(item.Id);
                      AssetEditForm.Make = item;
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
                  Model {/*  <ZText style={{ color: 'red' }}>*</ZText> */}
                </ZText>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Dropdown
                    //ref={ddRefModal}
                    selectedTextStyle={{ color: colors.black }}
                    style={[
                      styles.dropdown,
                      isFocusModel
                        ? { borderColor: colors.button, borderWidth: 2 }
                        : {},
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
                    value={selectModel}
                    onFocus={() => setIsFocusModel(true)}
                    onBlur={() => setIsFocusModel(false)}
                    onChange={item => {
                      AssetEditForm.Model = item;
                      setSelectModel(item);
                    }}
                  />

                  <ZAppButton2
                    style={{ marginTop: 10 }}
                    caption={'+ Add'}
                    onPress={() => {
                      PDType = 'Model';
                      setShowAddOem(true);
                    }}
                  />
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
              <Modal
                style={{ justifyContent: 'flex-end' }}
                visible={showAddOem}
              >
                <TouchableOpacity
                  style={{
                    alignItems: 'flex-end',
                    marginBottom: 15,
                    marginRight: 15,
                  }}
                  onPress={() => {
                    setAddedValue(''), setShowAddOem(!showAddOem);
                  }}
                >
                  <Ionicons name="close-circle" size={25} color={'white'} />
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: 'white',
                    paddingVertical: 20,
                    paddingHorizontal: 15,
                    borderTopRightRadius: 20,
                    borderTopLeftRadius: 20,
                  }}
                >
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
                  <SeperatorLine
                    style={{ marginHorizontal: -15, marginVertical: 10 }}
                  />
                  <ZAppButton
                    style={{ marginVertical: 10, marginHorizontal: 15 }}
                    caption={'Submit'}
                    onPress={() => {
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
              </Modal>
            </Portal>
          </>
        )}

        {scan && (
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
});
