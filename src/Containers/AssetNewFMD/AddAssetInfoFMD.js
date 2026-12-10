import React, { useEffect, useState, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import {
  ZAppButton,
  SeperatorLine,
  ZFldTextBox,
  ZFldTextBox2,
  ZFormField,
} from '@/Components/appComps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AddNewAssetFormFMD from './AddNewAssetFormFMD';
import {
  checkValidString,
  isNullOrEmpty,
  ZCommon,
  ZConsole,
} from '@/Services/zFunctions';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import BarcodeQrScanner from '../QRScannerVesion';
import {
  apiAssetCriticality,
  apiAssetOwnType,
  apiCheckETagAvailability,
  apiCheckETagAvailabilityForRAK,
  apiGetAssetCheckForFMD,
} from '@/Services/getDBData';
import { Dropdown } from 'react-native-element-dropdown';
import AssetAddSubmitFormFMD from './AssetAddSubmitFormFMD';
import { navigateAndSimpleReset } from '@/Navigators/utils';
let assetBorderColor = 'silver';
export default AddAssetInfoFMD = props => {
  const { isFrom } = props.route.params;
  const { work_order_item } = props.route.params;

  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const refAssetCode = useRef();
  const refAssetName = useRef();
  const refNotes = useRef();
  const refQuantity = useRef();
  const refCapacity = useRef();
  const refCapacityUnit = useRef();
  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const [assetColor, setAssetColor] = useState('lightgray');
  const [enableVerify, setEnableverify] = useState(true);
  const [assetCode, setAssetCode] = useState('');
  const [showError, setShowError] = useState(false);
  const [assetName, setAssetName] = useState('');
  const [notes, setNotes] = useState('');
  const [capacity, setCapacity] = useState('');
  const [capacityUnit, setCapacityUnit] = useState('');

  const [ownership, setOwnership] = useState([]);
  const [selectOwnership, setSelectOwnership] = useState(
    AddNewAssetFormFMD.OwnerShip,
  );

  const [criticality, setCriticality] = useState([]);
  const [selectCriticality, setSelectCriticality] = useState(
    AddNewAssetFormFMD.Criticality,
  );

  const [isCheckedAccess, setIsCheckedAccess] = useState(
    AddNewAssetFormFMD.isCheckedAccess,
  );
  const [isCheckedPermit, setIsCheckedPermit] = useState(
    AddNewAssetFormFMD.isCheckedPermit,
  );
  const [isCheckedEnergy, setIsCheckedEnergy] = useState(
    AddNewAssetFormFMD.isCheckedEnergy,
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [quantity, setQuantity] = useState('');

  const handlePressAccess = () => {
    setIsCheckedAccess(!isCheckedAccess);
  };
  const handlePressPermit = () => {
    setIsCheckedPermit(!isCheckedPermit);
  };
  const handlePressEnergy = () => {
    setIsCheckedEnergy(!isCheckedEnergy);
  };

  const Validation = () => {
    if (!checkValidString(assetCode)) {
      ZCommon.ShowSnack('Please fill New Asset Tag Code !');
      return;
    }

    if (assetCode.length !== 7) {
      ZCommon.ShowSnack('Invalid Asset Tag ');
      return;
    }

    if (!checkValidString(assetName)) {
      ZCommon.ShowSnack('Please fill New Asset Name !');
      return;
    }

    if (Object.keys(selectOwnership).length == 0) {
      ZCommon.ShowSnack('Please fill Ownership !');
      return;
    }

    if (Object.keys(selectCriticality).length == 0) {
      ZCommon.ShowSnack('Please fill Criticality !');
      return;
    }

    AddNewAssetFormFMD.AssetCode = assetCode;
    AddNewAssetFormFMD.Assetname = assetName;
    AddNewAssetFormFMD.Note = notes;
    AddNewAssetFormFMD.Capacity = capacity;
    AddNewAssetFormFMD.CapacityUnit = capacityUnit;
    AddNewAssetFormFMD.Quantity = quantity;
    AddNewAssetFormFMD.isCheckedAccess = isCheckedAccess;
    AddNewAssetFormFMD.isCheckedPermit = isCheckedPermit;
    AddNewAssetFormFMD.isCheckedEnergy = isCheckedEnergy;

    AddNewAssetFormFMD.OwnerShip = selectOwnership;
    AddNewAssetFormFMD.Criticality = selectCriticality;

    if (enableVerify) {
      props.navigation.navigate('AddPhotosFMD', {
        isFrom: isFrom,
      });
    } else {
      ZCommon.ShowSnack('New Asset Tag Code already exists. !!');
    }
  };

  const handleChange = text => {
    if (text === '' || Config.decimalRegex.test(text)) {
      setCapacity(text);
    }
  };

  const handleNotes = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setNotes(filtered);
  };

  const handleAssetName = text => {
    const filtered = text.replace(Config.IsTextInputRegex, '');
    setAssetName(filtered);
  };

  const loadAssetDetails = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      TypeId: '1',
    };

    const response = await apiGetAssetCheckForFMD(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      ZCommon.ShowSnack('Asset code already exists.');

      ZConsole('asset', asset_item);
    } else {
      //ZCommon.ShowSnack("Invalid Asset Code! Try again!");
      props.navigation.navigate('AddPhotosFMD', {
        isFrom: isFrom,
      });
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetCriticality = async () => {
    const response = await apiAssetCriticality();
    if (response && response.AssetCriticality?.length) {
      setCriticality(response.AssetCriticality);
    }
  };

  const loadAssetOwnType = async () => {
    const response = await apiAssetOwnType();
    if (response && response.AssetOwnType?.length) {
      setOwnership(response.AssetOwnType);
      if (response.AssetOwnType) {
        AddNewAssetFormFMD.OwnerShip = response.AssetOwnType[0];
        setSelectOwnership(response.AssetOwnType[0]);
      }
    }
  };

  const onSuccess = code => {
    let scanCode = code;
    setResult(code);
    setScan(false);
    setAssetCode(code);
  };
  const PageData = async () => {
    await loadAssetCriticality();
    await loadAssetOwnType();

    if (!isNullOrEmpty(AddNewAssetFormFMD.Quantity)) {
      setQuantity(AddNewAssetFormFMD?.Quantity);
    } else {
      setQuantity('1');
    }
    setAssetCode(AddNewAssetFormFMD.AssetCode);
    setAssetName(AddNewAssetFormFMD.subcatogory.AssetSubCategoryName);
    setCapacity(AddNewAssetFormFMD.Capacity);
    setNotes(AddNewAssetFormFMD.Note);
    setCapacityUnit(AddNewAssetFormFMD.subcatogory.UnitName);
  };

  const handleChangeAsset = input => {
    // Allow digits only, max 7 (e.g. 1234567)
    const digits = (input || '').replace(/[^0-9]/g, '').slice(0, 7);
    setAssetCode(digits);
  };

    const handleChangeAssetOLD = input => {
    if (!input) {
      setAssetCode('');
      return;
    }

    // Always uppercase first letter
    let formatted = input.toUpperCase();

    // If first char is not a letter, ignore input
    if (!/^[A-Z]/.test(formatted[0])) {
      setAssetCode('');
      return;
    }

    // After first character, allow only digits
    const after = formatted.slice(1).replace(/[^0-9]/g, '');

    // Limit total length (e.g., 1 letter + 7 numbers = 8)
    const limited = after.slice(0, 7);

    setAssetCode(formatted[0] + limited);
  };

  const CheckETag = async code => {
    const params = {
      SearchInput: code,
    };

    const response = await apiCheckETagAvailabilityForRAK(params);
    if (
      response &&
      response.CheckTheETagAvailability?.length &&
      response.Status === '1'
    ) {
      const checkTag = response.CheckTheETagAvailability[0];

      if (checkTag.Status === 'Available') {
        setShowError(true);
        setEnableverify(true);
        setAssetColor('green');
        setAssetCode(checkTag.FormattedTag);
      } else if (
        checkTag.Status === 'OutOfRange' ||
        checkTag.Status === 'InvalidPrefix' ||
        checkTag.Status === 'InvalidNumber' ||
        checkTag.Status === 'Exists'
      ) {
        setShowError(true);
        assetBorderColor = 'red';
        setAssetColor('red');
        setEnableverify(false);
      }

      setErrorMsg(checkTag.ErrorMessage);
    }
  };

  const CheckAssetCode = async code => {
    const params = {
      AssetCode: code,
      TypeId: '1',
    };

    const response = await apiGetAssetCheckForFMD(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      assetBorderColor = 'red';
      setAssetColor('red');
      setEnableverify(false);
    } else {
      setEnableverify(true);
      setAssetColor('green');
    }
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
            clearDate();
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

  const handleChangeAsset1 = text => {
    setAssetCode(text);

    // Check conditions:
    if (!/^E\d{0,7}$/.test(text)) {
      setShowError(true);
    } else {
      setShowError(false);
    }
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

  /* useEffect(() => {
    ZConsole('isFrom', isFrom);
    ZConsole('From Asset Info ', work_order_item);

    if (assetCode?.trim().length >= 2) {
      const timeoutId = setTimeout(() => {
        CheckETag(assetCode.trim());
      }, 500); // Adding a debounce of 500ms

      return () => clearTimeout(timeoutId);
    } else {
      setShowError(false);
      setEnableverify(false);
      setAssetColor('lightgray');
    }
  }, [assetCode]);
 */
  useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
      }}
    >
      {!scan ? (
        <KeyboardAvoidingView
          style={{
            flex: 1,
            paddingHorizontal: 15,
          }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 70}
        >
          <ScrollView
            contentContainerStyle={{ paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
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
                Asset Info
              </ZText>
              <ZText style={{ fontSize: 12, color: '#BBC1C3' }}>
                Step 5 of 6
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
                  borderTopRightRadius: 5,
                  borderBottomRightRadius: 5,
                }}
              />
            </View>
            <SeperatorLine style={{ marginHorizontal: -15 }} />

            <View style={{ flexDirection: 'row' }}>
              <View style={{ flex: 1 }}>
                <ZFldTextBox
                  mt={10}
                  ref={refAssetCode}
                  label={'New Asset Tag Code'}
                  mandatory={true}
                  onChangeText={handleChangeAsset}
                  placeholder={'New Asset Tag Code'}
                  value={assetCode}
                  max={7}
                  keyboard={'number-pad'}
                  style={{
                    borderColor: assetColor,
                    backgroundColor: colors.white,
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
                  mt={30}
                  valueField={
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                      }}
                    >
                      {/*  {enableVerify ? (
                      
                      ) : null} */}

                      <TouchableOpacity
                        disabled={true}
                        style={{
                          padding: 5,
                          borderWidth: 1,
                          borderColor: colors.borderclr,
                          backgroundColor:
                            assetColor === 'lightgray'
                              ? colors.bgColor
                              : assetColor,
                          borderRadius: 5,
                          height: 45,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name={
                            assetColor === 'green'
                              ? 'checkmark-outline'
                              : 'close-outline'
                          }
                          size={30}
                          color={colors.white}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{
                          marginLeft: 5,
                          padding: 5,
                          borderWidth: 1,
                          borderColor: colors.borderclr,
                          borderRadius: 5,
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
                    </View>
                  }
                />
              </View>
            </View>
            {showError ? (
              <ZText
                style={{ fontSize: 10, paddingVertical: 3, color: assetColor }}
              >
                {errorMsg}
              </ZText>
            ) : null}

            <ZFldTextBox
              mt={5}
              mb={5}
              ref={refAssetName}
              label={'New Asset Name'}
              mandatory={true}
              onChangeText={handleAssetName}
              placeholder={'New Asset Name'}
              value={assetName}
              style={{
                backgroundColor: colors.white,
                color: colors.text1,
              }}
            />

            <ZFormField
              label={'Ownership'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={styles.dropdown}
                  //search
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
                  labelField="OwnType"
                  searchField="OwnType"
                  valueField="OwnTypeId"
                  placeholder={'Select Ownership'}
                  data={ownership}
                  value={selectOwnership}
                  onChange={item => {
                    AddNewAssetFormFMD.OwnerShip = item;
                    setSelectOwnership(item);
                  }}
                />
              }
            />

            <ZFormField
              label={'Criticality'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                    fontSize: 13,
                  }}
                  style={styles.dropdown}
                  //search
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
                  labelField="AssetCriticality"
                  searchField="AssetCriticality"
                  valueField="Id"
                  placeholder={'Select Criticality'}
                  data={criticality}
                  value={selectCriticality}
                  onChange={item => {
                    AddNewAssetFormFMD.Criticality = item;
                    setSelectCriticality(item);
                  }}
                />
              }
            />

            {AddNewAssetFormFMD.subcatogory?.IsQuantityApplicable === 'True' ? (
              <ZFldTextBox
                mt={5}
                ref={refQuantity}
                label={'Quantity'}
                mandatory={false}
                onChangeText={text => {
                  if (Config.numericInputRegex.test(text)) {
                    setQuantity(text);
                  }
                }}
                placeholder={'Enter Quantity'}
                keyboard={'numeric'}
                max={20}
                value={quantity}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />
            ) : null}
            <ZText style={{ marginTop: 10 }}>Others</ZText>
            <TouchableOpacity
              style={{ marginTop: 10 }}
              onPress={handlePressAccess}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon
                  name={
                    isCheckedAccess
                      ? 'checkbox-marked-outline'
                      : 'checkbox-blank-outline'
                  }
                  size={25}
                  color={isCheckedAccess ? 'green' : 'gray'}
                />
                <ZText
                  //color2="t2"
                  style={{
                    fontSize: 14,
                    //fontWeight: "400",
                    paddingLeft: 10,
                    // color: colors.black
                  }}
                >
                  Direct Access Available
                </ZText>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={{}} onPress={handlePressPermit}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon
                  name={
                    isCheckedPermit
                      ? 'checkbox-marked-outline'
                      : 'checkbox-blank-outline'
                  }
                  size={25}
                  color={isCheckedPermit ? 'green' : 'gray'}
                />
                <ZText
                  //color2="t2"
                  style={{
                    fontSize: 14,
                    //fontWeight: "400",
                    paddingLeft: 10,
                    // color: colors.black
                  }}
                >
                  Permit Required
                </ZText>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={{}} onPress={handlePressEnergy}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Icon
                  name={
                    isCheckedEnergy
                      ? 'checkbox-marked-outline'
                      : 'checkbox-blank-outline'
                  }
                  size={25}
                  color={isCheckedEnergy ? 'green' : 'gray'}
                />
                <ZText
                  // color2="t2"
                  style={{
                    fontSize: 14,
                    // fontWeight: "400",
                    paddingLeft: 10,
                    // color: colors.black
                  }}
                >
                  Energy Meter Asset
                </ZText>
              </View>
            </TouchableOpacity>

            {AddNewAssetFormFMD.subcatogory?.IsCapacityApplicable === 'True' ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 5,
                }}
              >
                <View style={{ flex: 1, marginHorizontal: 2 }}>
                  <ZFldTextBox
                    mt={5}
                    ref={refCapacity}
                    label={'Capacity'}
                    mandatory={false}
                    onChangeText={text => handleChange(text)}
                    placeholder={'Enter Capacity'}
                    keyboard={'numeric'}
                    max={20}
                    value={capacity}
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.text1,
                    }}
                  />
                </View>
                <View style={{ flex: 1, marginHorizontal: 2 }}>
                  <ZFldTextBox
                    mt={5}
                    ref={refCapacityUnit}
                    label={'UOM'}
                    edit={false}
                    mandatory={false}
                    onChangeText={setCapacityUnit}
                    placeholder={'UOM'}
                    value={capacityUnit}
                    style={{
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.text1,
                    }}
                  />
                </View>
              </View>
            ) : null}
            <ZFldTextBox2
              mt={15}
              ref={refNotes}
              label={'Notes'}
              mandatory={false}
              onChangeText={handleNotes}
              value={notes}
              placeholder={'Notes'}
              style={{ backgroundColor: colors.textbackgroundclr }}
            />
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
        </KeyboardAvoidingView>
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
  );
};

const styles = StyleSheet.create({
  buttonText: {
    color: 'white',
    fontSize: 13,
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
    fontFamily: Config.font.light_hair_italic,
  },
});
