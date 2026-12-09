import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Text,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal } from 'react-native-paper';
import { Dropdown } from 'react-native-element-dropdown';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ZAppButton,
  SeperatorLine,
  ZSearchBar,
  ZFldTextBox,
  ZAppButton2,
  ZFormField,
} from '@/Components/appComps';
import AddNewAssetForm from './AddNewAssetForm';
import BarcodeQrScanner from '../QRScannerVesion';
import {
  apiGetOEMs,
  apiGetBrandss,
  apiGetModels,
  apiSaveOEMs,
  apiSaveMake,
  apiSaveModel,
} from '@/Services/getDBData';
import { ZCommon, ZConsole, checkValidString } from '@/Services/zFunctions';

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
export default AddProductDetails = props => {
  const { navigation } = props;
  const ddRefOem = useRef();
  const ddRefMake = useRef();
  const ddRefModal = useRef();
  const txtRefSerial = useRef();
  const txtRefYear = useRef();
  const insets = useSafeAreaInsets();
  // Get the current year
  const currentYear = new Date().getFullYear();

  // Generate an array of years from 1940 to the current year
  const MFG_years = Array.from(
    { length: currentYear - 1939 },
    (_, index) => 1940 + index,
  );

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
  const [year, setYear] = useState(AddNewAssetForm?.Year);
  const [oemList, setOemList] = useState([]);
  const [selectOemList, setSelectOemList] = useState({});
  const [makeList, setMakeList] = useState([]);
  const [selectMake, setSelectMake] = useState({});
  const [modelList, setModelList] = useState([]);
  const [selectModel, setSelectModel] = useState({});

  const [mfgYears, setmfgYears] = useState([]);
  const [selectedMfg, setSelectedMfg] = useState('');

  const onSuccess = code => {
    ZConsole('Scanned Code Data ' + code);

    let scanCode = code;

    setScan(false);
    setSerialNumber(scanCode);
    AddNewAssetForm.SerialNumber = scanCode;
  };

  const Validation = () => {
    if (!selectOemList || !checkValidString(selectOemList.Id)) {
      //ZCommon.ShowSnack('Please fill Above Details!')
      // return
      AddNewAssetForm.Oem = {
        Name: '',
        Id: '0',
      };
    }

    if (!selectMake || !checkValidString(selectMake.Id)) {
      // ZCommon.ShowSnack('Please fill Make ')
      //return
      AddNewAssetForm.Make = {
        BrandName: '',
        Id: '0',
      };
    }

    if (!selectModel || !checkValidString(selectModel.Id)) {
      // ZCommon.ShowSnack('Please fill Model !')
      //return
      AddNewAssetForm.Model = {
        Model: '',
        Id: '0',
      };
    }

    if (!checkValidString(serialNumber)) {
      // ZCommon.ShowSnack('Please fill Serial Number !')
      //return
      AddNewAssetForm.SerialNumber = '';
    } else {
      AddNewAssetForm.SerialNumber = serialNumber;
    }

    /* if (!checkValidString(serialNumber)) {
      ZCommon.ShowSnack('Please fill Serial Number !')
      return
    } */

    if (!checkValidString(year)) {
      //  ZCommon.ShowSnack('Please fill MFG Year !')
      //return
      AddNewAssetForm.Year = '';
    } else {
      AddNewAssetForm.Year = year;
    }

    AddNewAssetForm.SerialNumber = serialNumber;
    props.navigation.navigate('AddAssetCondition');
  };

  const LoadOemList = async () => {
    setOemList([]);
    setSelectMake({});
    setSelectModel({});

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
    }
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
      if (openDD) {
        setTimeout(() => {
          ddRefMake.current.open();
        }, 500);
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
      if (openDD) {
        setTimeout(() => {
          ddRefModal.current.open();
        }, 500);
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
        await LoadMakeList(selectOemList.Id);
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
      AssetSubCategoryId: AddNewAssetForm.subcatogory.Id,
    };
    ZConsole('load', params);
    const response = await apiSaveModel(params);
    if (response && response?.ModelDetails) {
      if (response?.ModelDetails.Status === '1') {
        ZCommon.ShowSnack('Successfully Saved.');
        setShowAddOem(!showAddOem);
        setAddedValue('');
        await LoadModelList(selectMake.Id);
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

    setmfgYears(arrayOfObjects);

    LoadOemList();

    if (selectOemList.Id) {
      LoadMakeList(selectOemList.Id, false);
    }

    if (selectMake.Id) {
      LoadModelList(selectMake.Id, false);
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
        {!scan && (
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
                Add Product Details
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
                MFG Year {/* <ZText style={{ color: 'red' }}>*</ZText> */}
              </ZText>

              <Dropdown
                ref={txtRefYear}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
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
                placeholder="MFG Year"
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
                    onChangeText={setSerialNumber}
                    onSubmitEditing={() => {
                      if (checkValidString(serialNumber)) {
                        txtRefYear.current.focus();
                      }
                    }}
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

              {/*   <ZFldTextBox
                mt={10}
                ref={txtRefSerial}
                label={'Serial Number'}
                mandatory={false}
                onChangeText={setSerialNumber}
                onSubmitEditing={() => {
                  if (checkValidString(serialNumber)) {
                    txtRefYear.current.focus()
                  }
                }}
                placeholder={'Enter Serial Number'}
                value={serialNumber}
                style={{ backgroundColor: colors.textbackgroundclr, color: colors.text1 }}
              />
 */}
              <ZText
                style={[
                  { marginTop: 10 },
                  isFocus ? { color: colors.button } : {},
                ]}
              >
                OEM {/* <ZText style={{ color: 'red' }}>*</ZText> */}
              </ZText>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                {/*   <ZFldDropDown
            ddLabelProp={'Name'}
            ddValueProp={'Id'}
            label={'OEM'}
            mandatory={false}
            list={oemList}
            value={selectOemList}
            placeholder={'OEM'}
            onChange={item => {
              LoadMakeList(item.Id)
              AddNewAssetForm.Oem=item
              setSelectOemList(item)
            }}
          /> */}
                <Dropdown
                  ref={ddRefOem}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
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
                    AddNewAssetForm.Oem = item;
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
                Make{/*  <ZText style={{ color: 'red' }}>*</ZText> */}
              </ZText>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                {/* <ZFldDropDown
              ref={ddRefMake}
              highlightFocus={true}
              mt={Config.formField.mt}
              ddLabelProp={'BrandName'}
              ddValueProp={'Id'}
              label={'Make'}
              mandatory={true}
              list={makeList}
              value={selectMake}
              placeholder={'Make'}
              onChange={item => {
                LoadModelList(item.Id)
                AddNewAssetForm.Make = item
                setSelectMake(item)
              }}
            /> */}

                <Dropdown
                  ref={ddRefMake}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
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
                  value={selectMake}
                  onFocus={() => setIsFocusMake(true)}
                  onBlur={() => setIsFocusMake(false)}
                  onChange={item => {
                    LoadModelList(item.Id);
                    AddNewAssetForm.Make = item;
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
                {/*   <ZFldDropDown
            ref={ddRefModal}
            highlightFocus={true}
            mt={Config.formField.mt}
            ddLabelProp={'Model'}
            ddValueProp={'Id'}
            label={'Model'}
            mandatory={true}
            list={modelList}
            value={selectModel}
            placeholder={'Model'}
            onChange={item => {
              AddNewAssetForm.Model = item
              setSelectModel(item)
            }}
          /> */}

                <Dropdown
                  ref={ddRefModal}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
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
                    AddNewAssetForm.Model = item;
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

              {/*  <ZFldTextBox
            mt={10}
            ref={txtRefYear}
            label={'MFG Year'}
            max={4}
            keyboard={'numeric'}
            mandatory={true}
            onChangeText={setYear}
            onSubmitEditing={() => {
              if (checkValidString(serialNumber)) {
                txtRefYear.current.focus()
              }
            }}
            placeholder={'Enter MFG Year'}
            value={year}
            style={{ backgroundColor: colors.textbackgroundclr }}
          /> */}

              {/*  <ZFldDropDown
             mt={10}
            ddLabelProp={'YearsMFG'}
            search
            ddValueProp={'Id'}
            label={'YearsMFG'}
            mandatory={true}
            list={mfgYears}
            value={selectedMfg}
            placeholder={'MFG Year'}
            onChange={item => {
              setSelectedMfg(item)
              setYear(item.Years)
            }}
          /> */}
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
                  <ZFldTextBox
                    label={'Add ' + PDType}
                    mandatory={false}
                    onChangeText={setAddedValue}
                    placeholder={PDType + ' Name'}
                    value={addedValue}
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.text1,
                    }}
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
          </View>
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
    fontFamily: Config.font.regular,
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
