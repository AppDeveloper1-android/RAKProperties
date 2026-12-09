import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { Modal, Provider, Portal } from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ZFormField, ZAppButton, SeperatorLine } from '@/Components/appComps';
import { Dropdown } from 'react-native-element-dropdown';
import moment from 'moment';

import { SwipeListView } from 'react-native-swipe-list-view';

import {
  apiAssetContract,
  apiGetCustomerContractbyunit,
  apiGetOEMs,
  apiGetBrandss,
  apiGetModels,
  apiGetAssetMasterCategory,
  apiGetAssetCategory,
  apiGetAssetSubCategory,
  apiUpdateAsset,
  apiGetAssetDetails,
  apiTagReplacement,
} from '@/Services/getDBData';
import { colors, Config } from '@/Config';
import { ZText } from '@/Components/zComps';
import {
  ZConsole,
  ZCommon,
  checkValidString,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import { useSelector } from 'react-redux';
import Zbox from '@/Config/Zbox';
import AddNewAssetForm from '../AssetNew/AddNewAssetForm';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BarcodeQrScanner from '../QRScannerVesion';

let assetDetails = {};
let cityid = 1;

let scanFrom;
let AssetID;
export default AssetRegister = props => {
  const { offline } = useSelector(state => state.global);
  const { work_order_item } = props.route.params;
  const navigation = props.navigation;
  const insets = useSafeAreaInsets();
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});
  const [assetList, setAssetList] = useState([]);
  const [showEditAsset, setshowEditAsset] = useState(false);

  const [showTagReplace, setshowTagReplace] = useState(false);
  const renderItem = ({ item }) => (
    <View style={styles.rowFront}>
      <Text>{item.text}</Text>
    </View>
  );

  const renderHiddenItem = (data, rowMap) => (
    <View style={styles.rowBack}>
      <TouchableOpacity
        style={[styles.backRightBtn, styles.backRightBtnRight]}
        onPress={() => {
          AssetID = data.item.Id;
          scanFrom = 'tag';
          setScan(true);
        }}
      >
        <ZText style={styles.backTextWhite}>Replace Tag</ZText>
      </TouchableOpacity>
    </View>
  );

  const deleteRow = (rowMap, rowKey) => {
    const newData = [...listData];
    const prevIndex = listData.findIndex(item => item.id === rowKey);
    newData.splice(prevIndex, 1);
    setListData(newData);
  };

  /* Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();
  const [assetCode, setAssetCode] = useState('');
  const [showassetverify, setShowAssetVerify] = useState(false);

  const [oemList, setOemList] = useState([]);
  const [selectOemList, setSelectOemList] = useState(null);
  const [makeList, setMakeList] = useState([]);
  const [selectMake, setSelectMake] = useState(null);
  const [modelList, setModelList] = useState([]);
  const [selectModel, setSelectModel] = useState(null);
  const [completeRemarks, setCompleteRemarks] = useState('');

  const [masterCategory, setMasterCategory] = useState([]);
  const [selectMasterCategory, setSelectMasterCategory] = useState(null);
  const [assetCategory, setAssetCategory] = useState([]);
  const [selectAssetCategory, setSelectAssetCategory] = useState(null);
  const [assetSubCategory, setAssetSubCategory] = useState([]);
  const [selectAssetSubCategory, setSelectAssetSubCategory] = useState(null);

  const loadAssetContract = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      UnitId: work_order_item.BaseUnitId,
      ContracttId: work_order_item.ClientContractId,
    };

    const response = await apiAssetContract(params);

    if (response && response?.Assets[0]?.AssetList?.length) {
      const arr = response?.Assets[0]?.AssetList;

      setAssetList(arr);
    }
    ZCommon.ShowLoading(false);
    //await loadContract(work_order_item.BaseUnitId)
  };

  const reloadAsset = async ClientContractId => {
    setAssetList([]);
    ZCommon.ShowLoading(true);

    const params = {
      UnitId: work_order_item.BaseUnitId,
      ContracttId: ClientContractId,
    };

    const response = await apiAssetContract(params);

    if (response && response?.Assets[0]?.AssetList?.length) {
      const arr = response?.Assets[0]?.AssetList;

      setAssetList(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const loadContract = async BId => {
    const params = {
      UnitId: BId,
    };
    const response = await apiGetCustomerContractbyunit(params);
    if (response && response.Message === 'Success') {
      const arr = response.CustomerContracts[0]?.CustomerContract;

      if (arr) {
        setContract(arr);
        for (let i = 0; i < arr.length; i++) {
          if (arr[i].Balancecallout === work_order_item.Balancecallout) {
            setSelectContract(arr[i]);
          }
        }
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
    ZCommon.ShowLoading(false);

    await LoadOemList();
    await LoadMasterCategory();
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
    }
  };

  const LoadMakeList = async id => {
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
    } else {
      ZCommon.ShowSnack('No Data for Make');
    }
  };

  const LoadModelList = async id => {
    const params = {
      Brand: id,
    };
    ZConsole('param', params);
    const response = await apiGetModels(params);
    if (response && response.Models[0]?.Model?.length) {
      const arr = response.Models[0].Model;
      ZConsole('load', arr);
      setModelList(arr);
    } else {
      ZCommon.ShowSnack('No Data for Model');
    }
  };

  const LoadMasterCategory = async () => {
    setMasterCategory([]);
    const params = {
      CityId: cityid,
    };
    const response = await apiGetAssetMasterCategory(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetMCs[0]?.AssetMC?.length
    ) {
      const arr = response.AssetMCs[0].AssetMC;
      ZConsole('load', arr);
      setMasterCategory(arr);
    }
  };

  const LoadAssetCategory = async id => {
    const params = {
      AssetMasterCategoryId: id,
    };
    const response = await apiGetAssetCategory(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetCategories[0]?.AssetCategory?.length
    ) {
      const arr = response.AssetCategories[0].AssetCategory;
      ZConsole('load', arr);
      setAssetCategory(arr);
    }
  };

  const LoadAssetSubCategory = async id => {
    const params = {
      AssetCategoryID: id,
    };
    const response = await apiGetAssetSubCategory(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetSubCategories[0]?.AssetSubCategory?.length
    ) {
      const arr = response.AssetSubCategories[0].AssetSubCategory;
      ZConsole('load', arr);
      setAssetSubCategory(arr);
    }
  };

  const callTagReplacement = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: result,
      AssetId: AssetID,
    };

    ZConsole('Asset Updated', params);
    const response = await apiTagReplacement(params);
    ZConsole('Asset Updated response', JSON.stringify(response));
    if (response.Status === '1') {
      await reloadAsset(work_order_item.BaseUnitId);
    } else {
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  /* "AssetMasterCategoryName": "LOCATION",
          "AssetMasterCategoryid": "13",
          
          
          "AssetCategoryName": "COMMON AREA",
          "AssetCategoryid": "32",


          "AssetSubCategoryName": "Washroom Area",
          "AssetSubCategoryid": "194",

          */
  /* 
         Ids
          "Brand": "",
          OEMDetailId": "",
           "ModelId": "",
 Names
           Model
           OEM
           make
         */
  const renderAsset = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 10,
          backgroundColor: '#FFF',
          borderBottomColor: '#ccc',
          borderBottomWidth: 1,
        }}
      >
        <ZText style={{ fontSize: 15, fontWeight: '600', flex: 1 }}>
          {item.AssetName}
        </ZText>
        <ZText style={{ fontSize: 12, flex: 1, paddingVertical: 3 }}>
          {item.AssetCode}
        </ZText>
        <ZText style={{ fontSize: 12, flex: 1, paddingVertical: 3 }}>
          {item.AssetBarCode}
        </ZText>
        <ZText style={{ fontSize: 12, flex: 1, paddingVertical: 3 }}>
          {item.AssetMasterCategoryName +
            ' / ' +
            item.AssetCategoryName +
            ' / ' +
            item.AssetSubCategoryName}
        </ZText>
        <View
          style={{ flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 3 }}
        >
          <ZText style={{ fontSize: 12 }}>
            {!isNullOrEmpty(item.OEM) ? item.OEM : null}
          </ZText>
          <ZText style={{ fontSize: 12 }}>
            {!isNullOrEmpty(item.make) ? ' / ' + item.make : null}
          </ZText>
          <ZText style={{ fontSize: 12 }}>
            {!isNullOrEmpty(item.Model) ? ' / ' + item.Model : null}
          </ZText>
        </View>
        <TouchableOpacity
          style={{ justifyContent: 'flex-end', alignItems: 'flex-end' }}
          onPress={() =>
            props.navigation.navigate('ViewAssetDetails', { asset_items: item })
          }
        >
          <ZText style={{ fontSize: 12, color: colors.button, flex: 1 }}>
            View Details
          </ZText>
        </TouchableOpacity>
      </View>
    );
  };

  const onSuccess = code => {
    setResult(code);
    setScan(false);
    if (scanFrom === 'new') {
      loadAssetDetails(code);
    } else {
      setTimeout(() => {
        setshowTagReplace(true);
      }, 2000);
    }

    return;
  };

  const AssetValidationScan = () => {
    //Start Scanning
    setScan(true);
    setResult();

    setShowAssetVerify(!showassetverify);
  };

  const AssetValidation = () => {
    if (!checkValidString(assetCode)) {
      ZCommon.ShowSnack('Please enter Asset Code !');
      return;
    }

    setShowAssetVerify(!showassetverify);

    loadAssetDetails(assetCode);
  };

  const loadAssetDetails = async assetCode => {
    ZCommon.ShowLoading(true);
    const params = {
      AssetCode: assetCode,
      TypeId: '1',
    };

    const response = await apiGetAssetDetails(params);
    if (response && response.Assets[0]?.Asset?.length) {
      const asset_item = response.Assets[0].Asset[0];
      props.navigation.navigate('Assetverification', {
        screen: 'assetVerifySubmitForm',
        params: {
          assetItem: asset_item,
          isEdit: '1',
          tagReplacement: false,
        },
      });
    } else {
      ZCommon.ShowSnack('Invalid Asset Code! Try again!');
    }
    ZCommon.ShowLoading(false);
  };

  const validation = async item => {
    ZConsole('Asset Item ');

    if (selectMasterCategory.length === 0) {
      ZCommon.ShowSnack('Please select the appropriate Asset Master Category');
      return;
    }

    if (selectAssetCategory.length === 0) {
      ZCommon.ShowSnack('Please select the appropriate Asset Category');
      return;
    }
    if (selectAssetSubCategory.length === 0) {
      ZCommon.ShowSnack('Please select the appropriate Asset Sub Category');
      return;
    }

    const params = {
      Id: item.Id,
      AssetCode: item.AssetCode,
      AssetName: item.AssetName,
      AssetSubCategoryId: selectAssetSubCategory.Id,
      BaseUnitId: work_order_item.BaseUnitId,
      BrandId: selectMake ? selectMake.Id : '0',
      ModelId: selectModel ? selectModel.Id : '0',
      OEMId: selectOemList ? selectOemList.Id : '0',
      Brand: selectMake ? selectMake.Id : '0',
      Model: selectModel ? selectModel.Model : '',
      OEMDetailId: selectOemList ? selectOemList.Id : '0',
      SerialNo: '',
      IsHired: 'false',
      WarrentyEndDate: moment().format('yyyy-MM-DD'),
      AssetBarCode: item.AssetCode,
      ThirdPartyAssetCode: item.ThirdPartyAssetCode,
      AssetCrticality: 'false',
      ManufacturingYear: '',
      IsEssentialServiceAsset: 'false',
      FunctionalStatusId: item.FunctionalStatusId,
      AssetConditionId: item.AssetConditionId,
      Notes: !isNullOrEmpty(item.Notes)
        ? item.Notes.replace(/\n/g, ' ')
        : item.Notes,
      // Obsolete: item.Obsolete,
      Obsolete: 'false',
    };
    ZCommon.ShowLoading(true);
    ZConsole('Updated Asset ', params);

    const response = await apiUpdateAsset(params);
    /* {
  "AssetUpdate": {
    "Status": "true"
  },
  "Error": null,
  "Message": "Success",
  "Status": "1"
} */
    ZConsole('Updated Asset response ', response);
    if (response && response?.AssetUpdate?.Status === 'true') {
      setSelectOemList('');
      setSelectMake('');
      setSelectModel('');
      setSelectMasterCategory('');
      setSelectAssetCategory('');
      setSelectAssetSubCategory('');
      ZCommon.ShowSnack('Asset details updated successfully');
      setshowEditAsset(false);
      await reloadAsset(work_order_item.BaseUnitId);
    }

    ZCommon.ShowLoading(false);
  };
  /* initials the APi Call */
  const PageData = async () => {
    await loadAssetContract();
  };

  React.useEffect(() => {
    Zbox.BaseId = work_order_item.BaseUnitId;
    const unsubscribe = navigation.addListener('focus', () => {
      PageData();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    //ContractName
    //Balancecallout
    ZConsole(work_order_item);
    PageData();
  }, []);

  return (
    <Provider>
      {!scan && (
        <>
          <View
            style={{ paddingHorizontal: 15, backgroundColor: colors.white }}
          >
            <ZFormField
              mt={5}
              label={'Customer'}
              style={{ fontSize: 12 }}
              mandatory={false}
              valueField={
                <View style={styles.formView}>
                  <ZText
                    style={[
                      styles.placeholderStyles,
                      {
                        fontSize: 12,
                        color: colors.black,
                        marginVertical: 5,
                        flex: 1,
                      },
                    ]}
                  >
                    {work_order_item.ReceiptTo}
                  </ZText>
                </View>
              }
            />
            <ZFormField
              mt={5}
              label={'Contract'}
              style={{ fontSize: 12 }}
              mandatory={false}
              valueField={
                <View style={styles.formView}>
                  <ZText
                    style={[
                      styles.placeholderStyles,
                      {
                        fontSize: 12,
                        color: colors.black,
                        marginVertical: 5,
                        flex: 1,
                      },
                    ]}
                  >
                    {work_order_item.ContractName}
                  </ZText>
                </View>
              }
            />

            <ZFormField
              mt={5}
              label={'Location'}
              style={{ fontSize: 12 }}
              mandatory={false}
              valueField={
                <View style={styles.formView}>
                  <ZText
                    style={[
                      styles.placeholderStyles,
                      {
                        fontSize: 12,
                        color: colors.black,
                        marginVertical: 5,
                        flex: 1,
                      },
                    ]}
                  >
                    {work_order_item.ZoneName +
                      ' / ' +
                      work_order_item.SubZoneName +
                      ' / ' +
                      work_order_item.BaseUnitName +
                      ' - ' +
                      work_order_item.BaseUnitCode}
                  </ZText>
                </View>
              }
            />

            {/*   <View style={{ marginBottom: 5 }}>
              <ZText
                style={{
                  color: 'silver',
                  fontSize: 16,
                  fontWeight: '500',
                  paddingVertical: 10,
                }}
              >
                Customer
              </ZText>
              <ZText
                bold
                style={{
                  fontSize: 16,
                }}
              >
                {work_order_item.ClientName}
              </ZText>
            </View>
            <View style={{ marginBottom: 5 }}>
              <ZText
                style={{
                  color: 'silver',
                  fontSize: 16,
                  fontWeight: '500',
                  paddingVertical: 10,
                }}
              >
                Unit
              </ZText>
              <ZText
                bold
                style={{
                  fontSize: 16,
                }}
              >
                {work_order_item.BaseUnitName}
              </ZText>
            </View>
            <ZFormField
              label={'Contract'}
              mandatory={true}
              valueField={
                <Dropdown
                  selectedTextStyle={{ color: colors.black }}
                  style={styles.dropdown}
                  search={contract.length > 5}
                  data={contract}
                  labelField="ContractName"
                  valueField="Id"
                  placeholder={'Select Contract'}
                  placeholderStyle={styles.placeholderStyles}
                  itemTextStyle={{
                    color: colors.black,
                    fontFamily: Config.font.regular,
                  }}
                  searchPlaceholder="Search..."
                  value={selectContract.Id}
                  onChange={item => {
                    ZConsole(item)
                    reloadAsset(item.Id)
                  }}
                />
              }
            /> */}
          </View>
          <ScrollView
            style={{
              flexGrow: 1,
              backgroundColor: colors.pagebackground,
              //marginBottom: 10,
            }}
          >
            <View
              style={{ backgroundColor: '#ecf0f1', flex: 1, marginTop: 15 }}
            >
              {/*   <FlatList
                data={assetList}
                renderItem={renderAsset}
                keyExtractor={(item, index) => ' ' + index}
              /> */}

              <SwipeListView
                data={assetList}
                renderItem={renderAsset}
                renderHiddenItem={renderHiddenItem}
                rightOpenValue={-75}
                keyExtractor={item => item.id}
              />
            </View>
          </ScrollView>
          <View style={{ backgroundColor: colors.white }}>
            <SeperatorLine style={{ marginVertical: 10 }} />

            <ZAppButton
              style={{ marginHorizontal: 10 }}
              caption={'Add New Asset'}
              onPress={() => {
                // props.navigation.navigate('CreateNewAsset')
                scanFrom = 'new';
                setShowAssetVerify(true);
                // props.navigation.navigate('CreateNewAsset', {
                //   screen: 'AddLocation',
                //   params: {
                //     isFrom: 2,
                //     work_order_item: work_order_item
                //   },
                // })
              }}
            />
          </View>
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
      <Portal>
        <Modal style={{ justifyContent: 'flex-end' }} visible={showEditAsset}>
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 15,
              //  borderTopLeftRadius: 20,
              // borderTopRightRadius: 20,
            }}
          >
            <View style={{ flexDirection: 'row' }}>
              <ZText
                style={{
                  //  marginTop: 10,
                  fontWeight: 'bold',
                  fontSize: 20,
                  flex: 1,
                }}
              >
                Edit Asset
              </ZText>

              <TouchableOpacity
                style={{
                  alignItems: 'flex-end',
                  //  marginBottom: 15,
                  //  marginRight: 15,
                }}
                onPress={() => {
                  setshowEditAsset(!showEditAsset);
                }}
              >
                <Ionicons name="close-circle" size={25} color={colors.button} />
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={{
                flexGrow: 1,
                paddingBottom: 10,
                paddingTop: 10,
              }}
              style={{
                //  height: '80%',
                overflow: 'hidden',
                //flexGrow: 1,
                //  backgroundColor: colors.pagebackground,
                //  marginBottom: 10,
                // paddingBottom:10
              }}
            >
              <ZFormField
                mt={5}
                label={'OEM'}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    //   search={oemList.length > 5}
                    search={true}
                    data={oemList}
                    labelField="Name"
                    searchField="Name"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder="OEM"
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectOemList}
                    onChange={item => {
                      LoadMakeList(item.Id);
                      // AddNewAssetForm.Oem = item
                      setSelectOemList(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={'Make'}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    ///  search={makeList.length > 5}
                    search={true}
                    data={makeList}
                    labelField="BrandName"
                    searchField="BrandName"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={'Make'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectMake}
                    onChange={item => {
                      LoadModelList(item.Id);
                      // AddNewAssetForm.Make = item
                      setSelectMake(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={'Model'}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    ///  search={modelList.length > 5}
                    search={true}
                    data={modelList}
                    labelField="Model"
                    searchField="Model"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={'Model'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectModel}
                    onChange={item => {
                      // AddNewAssetForm.Model = item
                      setSelectModel(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={'Master Category'}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    //search={masterCategory.length > 5}
                    search={true}
                    data={masterCategory}
                    dropdownPosition="top"
                    labelField="AssetMasterCategoryName"
                    searchField="AssetMasterCategoryName"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={'Master Category'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectMasterCategory}
                    onChange={item => {
                      LoadAssetCategory(item.Id);
                      //AddNewAssetForm.mastercategory = item
                      setSelectMasterCategory(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                label={'Asset Category'}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    //search={assetCategory.length > 5}
                    search={true}
                    data={assetCategory}
                    dropdownPosition="top"
                    labelField="AssetCategoryName"
                    searchField="AssetCategoryName"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={'Category'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectAssetCategory}
                    onChange={item => {
                      LoadAssetSubCategory(item.Id);
                      //AddNewAssetForm.category = item
                      setSelectAssetCategory(item);
                    }}
                  />
                }
              />

              <ZFormField
                mt={5}
                mb={5}
                label={'Sub Category'}
                mandatory={true}
                valueField={
                  <Dropdown
                    selectedTextStyle={{ color: colors.black }}
                    style={styles.dropdown}
                    //  search={assetSubCategory.length > 5}
                    search={true}
                    dropdownPosition="top"
                    data={assetSubCategory}
                    labelField="AssetSubCategoryName"
                    searchField="AssetSubCategoryName"
                    inputSearchStyle={{
                      color: colors.text1,
                      fontFamily: Config.font.regular,
                    }}
                    valueField="Id"
                    placeholder={'Sub Category'}
                    placeholderStyle={styles.placeholderStyles}
                    itemTextStyle={{
                      color: colors.black,
                      fontFamily: Config.font.regular,
                    }}
                    searchPlaceholder="Search..."
                    value={selectAssetSubCategory}
                    onChange={item => {
                      //  AddNewAssetForm.subcatogory = item
                      setSelectAssetSubCategory(item);
                    }}
                  />
                }
              />

              {/*      <TextInput
                  textAlignVertical="top"
                  placeholder={'Write Remarks'}
                  multiline={true}
                  numberOfLines={2}
                  onChangeText={setCompleteRemarks}
                  value={completeRemarks}
                  style={{
                    marginBottom: 20,
                    marginTop: 5,
                    paddingHorizontal: 8,
                    borderWidth: 0.5,
                    borderColor: 'silver',
                    borderRadius: 5,
                    color: colors.black,
                    backgroundColor: colors.textbackgroundclr,
                    height: 80,
                    fontFamily: Config.font.regular,
                  }}
                /> */}
            </ScrollView>
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                caption={'Submit'}
                onPress={() => {
                  ZConsole('assetDetails ', assetDetails);
                  validation(assetDetails);
                }}
              />
            </View>
          </View>
        </Modal>

        {/* Scan or Enter Asset */}
        <Modal style={{ justifyContent: 'flex-end' }} visible={showassetverify}>
          <TouchableOpacity
            style={{
              alignItems: 'flex-end',
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowAssetVerify(!showassetverify)}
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
                fontWeight: '600',
                paddingLeft: 15,
                paddingVertical: 10,
              }}
            >
              Scan QR Code / BarCode
            </ZText>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: 15,
              }}
            >
              <ZText style={{ fontSize: 16, fontWeight: '600' }}>
                Asset Code
              </ZText>
              <TouchableOpacity
                onPress={() => AssetValidationScan()}
                style={{ flexDirection: 'row', alignItems: 'center' }}
              >
                <Ionicons
                  name="barcode-outline"
                  size={25}
                  color={colors.button}
                />
                <ZText style={{ color: colors.button, paddingLeft: 5 }}>
                  Direct Scan
                </ZText>
              </TouchableOpacity>
            </View>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: 'lightgray',
                paddingVertical: 10,
                paddingHorizontal: 10,
                backgroundColor: colors.textbackgroundclr,
                color: colors.black,
                marginHorizontal: 15,
                borderRadius: 5,
                marginVertical: 10,
                fontFamily: Config.font.regular,
              }}
              placeholder={'Enter Asset Code'}
              placeholderTextColor={'gray'}
              onChangeText={setAssetCode}
              value={assetCode}
            />

            <View
              style={{
                height: 1,
                backgroundColor: 'lightgray',
                marginVertical: 5,
              }}
            />

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                paddingHorizontal: 15,
                alignItems: 'center',
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  setShowAssetVerify(!showassetverify),
                    AsyncStorage.setItem('IsFromAC', '201');
                  props.navigation.navigate('CreateNewAsset', {
                    screen: 'AddLocation',
                    params: {
                      isFrom: 2,
                      work_order_item: work_order_item,
                    },
                  });
                }}
                style={{
                  //  backgroundColor: colors.button,
                  borderColor: colors.button,
                  backgroundColor: 'white',
                  borderWidth: 2,
                  paddingVertical: 10,
                  paddingHorizontal: 15,
                  borderRadius: 5,
                  elevation: 1,
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <ZText style={{ color: colors.button }}>Manual</ZText>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => AssetValidation()}
                style={{
                  marginLeft: 10,
                  backgroundColor: colors.button,
                  paddingVertical: 12,
                  paddingHorizontal: 15,
                  borderRadius: 5,
                  elevation: 1,
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <ZText style={{ color: 'white' }}>Submit</ZText>
              </TouchableOpacity>
            </View>

            {/*  <View style={{ flexDirection: 'row', marginHorizontal: 15 }}>
              <ZAppButton
                style={{}}
                caption={'Manual'}
                // onPress={() => props.navigation.navigate('Assetverification')}
                onPress={() => AssetValidation()}
              />

              <ZAppButton
                style={{}}
                caption={'Submit'}
                // onPress={() => props.navigation.navigate('Assetverification')}
                onPress={() => AssetValidation()}
              />
            </View>
 */}
          </View>
        </Modal>

        {/* Asset Tag Replacement */}
        <Modal style={{ justifyContent: 'flex-end' }} visible={showTagReplace}>
          <TouchableOpacity
            style={{
              alignItems: 'flex-end',
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setshowTagReplace(!showTagReplace)}
          >
            <Ionicons name="close-circle" size={25} color={'white'} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 15,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              // marginHorizontal: 20,
              //  alignItems:'center'
            }}
          >
            <ZText style={{ fontSize: 20 }}>
              Do you want to replace with new Asset Tag ?
            </ZText>

            <ZText
              style={{
                fontSize: 18,
                //  fontWeight: 'bold',
                marginVertical: 10,
              }}
            >
              {result}
            </ZText>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                marginVertical: 10,
              }}
            >
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={'No'}
                onPress={() => {
                  setshowTagReplace(!showTagReplace), setResult();
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={'Yes'}
                onPress={() => {
                  // updateObject()
                  setshowTagReplace(false);
                  callTagReplacement();
                }}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  label: {
    color: colors.black,
  },
  activeColor: {
    color: colors.black,
  },
  dropdown: {
    height: 45,
    marginVertical: 3,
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
  },
  buttonTouchable: {
    flex: 1,
    width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: Config.devHeight - 60,
  },
  closebox: {
    alignItems: 'flex-end',
    alignContent: 'flex-end',
    justifyContent: 'flex-end',
    position: 'absolute',
  },
  formView: {
    flexDirection: 'row',
    marginVertical: 3,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    paddingVertical: 2,
  },
  rowFront: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
    justifyContent: 'center',
    height: 50,
  },
  rowBack: {
    alignItems: 'center',
    backgroundColor: '#DDD',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 15,
  },
  backRightBtn: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    width: 75,
  },
  backRightBtnRight: {
    backgroundColor: colors.button,
    right: 0,
  },
  backTextWhite: {
    color: '#FFF',
    alignContent: 'center',
  },
});
