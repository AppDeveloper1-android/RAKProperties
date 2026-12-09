import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Text,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  ZFldTextBox,
  SeperatorLine,
} from '@/Components/appComps';
import { Dropdown } from 'react-native-element-dropdown';
import {
  apiGetProperty,
  apiGetZone,
  apiGetSubZone,
  apiGetBaseUnit,
  apiGetAreaGroupList,
  apiGetCustomer,
  apiGetAssetDetails,
  apiScanBaseUnit,
} from '@/Services/getDBData';
import BarcodeQrScanner from '../QRScannerVesion';

import AddNewAssetForm from './AddNewAssetForm';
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

export default AddLocationAssetBaseScan = props => {
  const { isFrom, work_order_item, baseUnitCode } = props.route?.params;
  const insets = useSafeAreaInsets();
  const ddRefCommunity = useRef();
  const ddRefCustomer = useRef();
  const ddRefBuilding = useRef();
  const ddRefZone = useRef();
  const ddRefSubZone = useRef();
  const ddRefBaseUnit = useRef();
  const [nRType, setNRType] = useState(isFrom);
  const [selected, setSelected] = useState([]);
  const [communityList, setCommunityList] = useState([]);
  const [selectCommunity, setSelectCommunity] = useState({});

  const [customerList, setCustomerList] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});

  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});

  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState({});

  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState({});

  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();
  const [ScanCode, setScanCode] = useState('');

  const [enable, setEnable] = useState(false);
  const [resetEnable, setResetEnable] = useState(false);

  const [noData, setNoData] = useState(false);

  // ZConsole('isFrom Asset ', isFrom)
  const Validation = () => {
    if (Object.keys(selectCommunity).length == 0) {
      ZCommon.ShowSnack('Please fill Above Details!');
      return;
    }

    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack('Please fill Customer!');
      return;
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack('Please fill Property !');
      return;
    }

    if (Object.keys(selectZone).length == 0) {
      ZCommon.ShowSnack('Please fill Zone !');
      return;
    }

    if (Object.keys(selectSubZone).length == 0) {
      ZCommon.ShowSnack('Please fill SubZone !');
      return;
    }

    if (Object.keys(selectBaseUnit).length == 0) {
      ZCommon.ShowSnack('Please fill Baseunit !');
      return;
    }

    setTimeout(() => {
      //   props.navigation.navigate('AddCategory')

      if (noData) {
        props.navigation.navigate('AddCategory', {
          isFrom: nRType,
          work_order_item: work_order_item,
        });
      } else {
        props.navigation.navigate('AddCategory', {
          isFrom: 3,
          work_order_item: scan_data,
        });
      }
    }, 500);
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

  const LoadAreaList = async () => {
    setCommunityList([]);
    setSelectCommunity({});
    setSelectCustomer({});
    setSelectBuilding({});

    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});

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

    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});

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

    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});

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

  const LoadZoneList = async id => {
    setZone([]);
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});

    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0].Zone;
      ZConsole('load', arr);
      setZone(arr);
      /*  setTimeout(() => {
         ddRefZone.current.open()
       }, 500) */
    }
  };

  const LoadSubZoneList = async id => {
    setSubZone([]);
    setSelectSubZone({});
    setSelectBaseUnit({});

    // setSubZone([])
    // setBaseUnit([])

    const params = {
      ZoneId: id,
    };
    const response = await apiGetSubZone(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0].SubZone;
      ZConsole('load', arr);
      setSubZone(arr);
      /*   setTimeout(() => {
          ddRefSubZone.current.open()
        }, 500) */
    }
  };

  const LoadBaseUnit = async id => {
    setBaseUnit([]);

    setSelectBaseUnit({});

    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiGetBaseUnit(params);
    if (response && response.BaseUnits[0]?.BaseUnit?.length) {
      const arr = response.BaseUnits[0].BaseUnit;
      ZConsole('load', arr);
      setBaseUnit(arr);
      /*  setTimeout(() => {
         ddRefBaseUnit.current.open()
       }, 500) */
    }
  };

  /* React.useEffect(() => {
    if (selectBaseUnit) {
      Validation()
    }
  }, [selectBaseUnit]) */

  const pageData = async () => {
    // await LoadAreaList()
    await LoadCustomer(scan_data.AreaId);
    await LoadPropertyList(scan_data.AreaId);
    await LoadZoneList(scan_data.PropertyId);
    await LoadSubZoneList(scan_data.SubZoneId);
    await LoadBaseUnit(scan_data.BaseUnitId);
  };

  const loadPageDataAsset = async () => {
    //  await pageData()

    AddNewAssetForm.community = {
      AreaGroupName: scan_data.AreaName,
      id: scan_data.AreaId,
    };
    setCommunityList([AddNewAssetForm.community]);
    setSelectCommunity(AddNewAssetForm.community);

    AddNewAssetForm.customer = {
      ClientName: scan_data.ClientName,
      Id: scan_data.ClientId,
    };

    setCustomerList([AddNewAssetForm.customer]);
    setSelectCustomer(AddNewAssetForm.customer);

    AddNewAssetForm.building = {
      PropertyName: scan_data.PropertyName,
      Id: scan_data.PropertyId,
    };

    setBuildingList([AddNewAssetForm.building]);
    setSelectBuilding(AddNewAssetForm.building);
    AddNewAssetForm.zone = {
      ZoneName: scan_data.ZoneName,
      Id: scan_data.ZoneId,
    };

    setZone([AddNewAssetForm.zone]);
    setSelectZone(AddNewAssetForm.zone);

    AddNewAssetForm.subzone = {
      SubZoneName: scan_data.SubZoneName,
      SubZoneId: scan_data.SubZoneId,
    };
    setSubZone([AddNewAssetForm.subzone]);
    setSelectSubZone(AddNewAssetForm.subzone);
    AddNewAssetForm.baseunit = {
      BaseUnitName: scan_data.BaseUnitName,
      BaseUnitId: scan_data.BaseUnitId,
    };

    setBaseUnit([AddNewAssetForm.baseunit]);
    setSelectBaseUnit(AddNewAssetForm.baseunit);
  };

  const loadPageDataBaseUnit = async () => {
    AddNewAssetForm.community = {
      AreaGroupName: scan_data.AreaName,
      id: scan_data.AreaId,
    };
    setCommunityList([AddNewAssetForm.community]);
    setSelectCommunity(AddNewAssetForm.community);

    AddNewAssetForm.customer = {
      ClientName: scan_data.ClientName,
      Id: scan_data.ClientId,
    };

    setCustomerList([AddNewAssetForm.customer]);
    setSelectCustomer(AddNewAssetForm.customer);

    AddNewAssetForm.building = {
      PropertyName: scan_data.propertyname,
      Id: scan_data.propertyid,
    };

    setBuildingList([AddNewAssetForm.building]);
    setSelectBuilding(AddNewAssetForm.building);
    AddNewAssetForm.zone = {
      ZoneName: scan_data.Zonename,
      Id: scan_data.Zoneid,
    };

    setZone([AddNewAssetForm.zone]);
    setSelectZone(AddNewAssetForm.zone);

    AddNewAssetForm.subzone = {
      SubZoneName: scan_data.SubZoneName,
      SubZoneId: scan_data.SubZoneId,
    };
    setSubZone([AddNewAssetForm.subzone]);
    setSelectSubZone(AddNewAssetForm.subzone);
    AddNewAssetForm.baseunit = {
      BaseUnitName: scan_data.baseunitname,
      BaseUnitId: scan_data.baseunitid,
    };

    setBaseUnit([AddNewAssetForm.baseunit]);
    setSelectBaseUnit(AddNewAssetForm.baseunit);
  };

  const formPress = async () => {
    setEnable(false);
    setNoData(false);
    setScanCode('');
    setSelectCommunity({});
    setSelectBuilding({});
    setSelectCustomer({});
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});

    setCommunityList([]);
    setCustomerList([]);
    setBuildingList([]);
    setZone([]);
    setSubZone([]);
    setBaseUnit([]);

    await LoadAreaList();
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

    const response = await apiScanBaseUnit(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      const arr = response.BaseUnitDetails[0]?.BaseUnit[0];
      scan_data = arr;
      setScanCode(id);
      setEnable(true);
      setResetEnable(true);
      setNoData(true);
      AddNewAssetForm.ScannedCode = id;
      await loadPageDataBaseUnit();
    } else {
      setNoData(false);
      setScanCode('');
      ZCommon.ShowSnack('Invalid Baseunit Code! Try again!');

      for (let kee in AddNewAssetForm) {
        AddNewAssetForm[kee] = '';
      }
      AddNewAssetForm.imgList = [];

      LoadAreaList();
    }

    ZCommon.ShowLoading(false);
  };

  const loadAssetDetailsScan = async assetCode => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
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

  React.useEffect(() => {
    ZConsole('AddLocation isFrom ', isFrom);
    ZConsole('AddLocation work_order_item ', work_order_item);
    ZConsole('AddLocation baseUnitCode ', baseUnitCode);

    if (checkValidString(baseUnitCode)) {
      loadScanBaseUnitDetails(baseUnitCode);
    } else {
      for (let kee in AddNewAssetForm) {
        AddNewAssetForm[kee] = '';
      }
      AddNewAssetForm.imgList = [];

      LoadAreaList();
    }
  }, []);

  return (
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
              Add Location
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
            <View style={{ flexDirection: 'row' }}>
              <View style={{ flex: 1 }}>
                <ZFldTextBox
                  mt={10}
                  edit={true}
                  label={'Baseunit Tag Code'}
                  mandatory={false}
                  onChangeText={setScanCode}
                  placeholder={'Baseunit Tag Code'}
                  value={ScanCode}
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
                  mt={30}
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
                          if (!ScanCode || !checkValidString(ScanCode)) {
                            ZCommon.ShowSnack('Please fill Baseunit Tag Code!');
                            return;
                          }

                          loadScanBaseUnitDetails(ScanCode);
                        }}
                      >
                        <Ionicons
                          name="enter"
                          size={30}
                          color={colors.button}
                        />
                        {/*   <Image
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
                            size={34}
                            color={colors.button}
                          />
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  }
                />
              </View>
            </View>

            <ZFormField
              label={'Area'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  disable={enable}
                  //  ref={ddRefCommunity}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={styles.dropdown}
                  search
                  data={communityList}
                  labelField="AreaGroupName"
                  valueField="id"
                  placeholder={'Area'}
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  value={selectCommunity}
                  onChange={item => {
                    LoadCustomer(item.id);
                    AddNewAssetForm.community = item;
                    setSelectCommunity(item);
                  }}
                />
              }
            />

            <ZFormField
              label={'Customer'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  // ref={ddRefCustomer}
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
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
                  placeholder={'Customer'}
                  data={customerList}
                  value={selectCustomer}
                  onChange={item => {
                    LoadPropertyList(AddNewAssetForm.community.id);
                    AddNewAssetForm.customer = item;
                    setSelectCustomer(item);
                  }}
                />
              }
            />

            <ZFormField
              label={'Property'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  // ref={ddRefBuilding}
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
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
                    LoadZoneList(item.Id);
                    AddNewAssetForm.building = item;
                    setSelectBuilding(item);
                  }}
                />
              }
            />

            <ZFormField
              label={'Zone'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  // ref={ddRefZone}
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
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
                  onChange={item => {
                    LoadSubZoneList(item.Id);
                    AddNewAssetForm.zone = item;
                    setSelectZone(item);
                  }}
                />
              }
            />

            <ZFormField
              label={'Sub Zone'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  // ref={ddRefSubZone}
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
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
                  placeholder={'Select SubZone'}
                  data={subZone}
                  value={selectSubZone}
                  onChange={item => {
                    LoadBaseUnit(item.SubZoneId);
                    AddNewAssetForm.subzone = item;
                    setSelectSubZone(item);
                  }}
                />
              }
            />

            <ZFormField
              label={'Baseunit'}
              mandatory={true}
              mt={Config.formField.mt}
              valueField={
                <Dropdown
                  // ref={ddRefBaseUnit}
                  disable={enable}
                  selectedTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  style={styles.dropdown}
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
                  placeholder={'Baseunit'}
                  data={baseUnit}
                  value={selectBaseUnit}
                  onChange={item => {
                    AddNewAssetForm.baseunit = item;
                    setSelectBaseUnit(item);
                    AddNewAssetForm.ScannedCode = item.BaseUnitCode;
                    setTimeout(() => {
                      // Validation()
                      // props.navigation.navigate('AddCategory')
                    }, 0);
                  }}
                />
              }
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
