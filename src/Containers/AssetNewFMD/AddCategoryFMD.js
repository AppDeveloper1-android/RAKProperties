import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { Dropdown } from 'react-native-element-dropdown';
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  SeperatorLine,
} from '@/Components/appComps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  apiGetCustomerContractbyunit,
  apiGetAssetMasterCategory,
  apiGetAssetCategory,
  apiGetAssetSubCategory,
  apiAssetCategorySearch,
  apiAssetMasterCategory,
  apiAssetClass,
  apiScopeType,
  apiEssentialServiceAsset,
} from '@/Services/getDBData';
import AddNewAssetFormFMD from './AddNewAssetFormFMD';
import { ZConsole, ZCommon, checkValidString } from '@/Services/zFunctions';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { navigateAndSimpleReset } from '@/Navigators/utils';

let cityid = 1;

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

export default AddCategoryFMD = props => {
  const { isFrom } = props.route.params;
  const { work_order_item } = props.route.params;
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const ddRefMasterCategory = useRef();
  const ddRefCategory = useRef();
  const ddRefSubCategory = useRef();
  const ddRefContract = useRef();

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

  const [selected, setSelected] = useState([]);

  const [assetSearch, setAssetSearch] = useState([]);
  const [selectedAssetSearch, setSelectedAssetSearch] = useState({});

  const [assetClassSearch, setAssetClassSearch] = useState([]);
  //const [selectedAssetClassSearch, setSelectedAssetClassSearch] = useState({});
  const [selectedAssetClassSearch, setSelectedAssetClassSearch] = useState(
    AddNewAssetFormFMD.AssetClass,
  );

  const [masterCategory, setMasterCategory] = useState([]);
  // const [selectMasterCategory, setSelectMasterCategory] = useState({});
  const [selectMasterCategory, setSelectMasterCategory] = useState({
    AssetMasterCategoryName:
      AddNewAssetFormFMD.mastercategory?.AssetMasterCategoryName,
    Id: AddNewAssetFormFMD.mastercategory?.Id,
  });
  const [assetCategory, setAssetCategory] = useState([]);
  //const [selectAssetCategory, setSelectAssetCategory] = useState({});
  const [selectAssetCategory, setSelectAssetCategory] = useState({
    AssetCategoryName: AddNewAssetFormFMD.category?.AssetCategoryName,
    Id: AddNewAssetFormFMD.category?.Id,
  });
  const [assetSubCategory, setAssetSubCategory] = useState([]);
  //const [selectAssetSubCategory, setSelectAssetSubCategory] = useState({});
  const [selectAssetSubCategory, setSelectAssetSubCategory] = useState({
    AssetSubCategoryName: AddNewAssetFormFMD.subcatogory?.AssetSubCategoryName,
    Id: AddNewAssetFormFMD.subcatogory?.Id,
  });
  const [capacityUnit, setCapacityUnit] = useState([]);
  const [selectCapacityUnit, setSelectCapacityUnit] = useState({});
  /*    const [selectCapacityUnit, setSelectCapacityUnit] = useState({
    AssetSubCategoryName: AddNewAssetFormFMD.subcatogory?.AssetSubCategoryName,
    Id: AddNewAssetFormFMD.subcatogory?.Id,
  }); */

  const [ScopeType, setScopeType] = useState([]);
  const [selectScopeType, setSelectScopeType] = useState(
    AddNewAssetFormFMD.ScopeType,
  );

  const Validation = () => {
    if (Object.keys(selectedAssetClassSearch).length == 0) {
      ZCommon.ShowSnack('Please fill Asset Class');
      return;
    }
    if (Object.keys(selectMasterCategory).length == 0) {
      ZCommon.ShowSnack('Please fill Master Category');
      return;
    }
    if (Object.keys(selectAssetCategory).length == 0) {
      ZCommon.ShowSnack('Please fill Asset Category ');
      return;
    }
    if (Object.keys(selectAssetSubCategory).length == 0) {
      ZCommon.ShowSnack('Please fill Asset Sub Category !');
      return;
    }
    if (Object.keys(selectScopeType).length == 0) {
      ZCommon.ShowSnack('Please fill Asset Scope Type !');
      return;
    }

    props.navigation.navigate('AddProductDetailsFMD', {
      isFrom: isFrom,
      work_order_item: work_order_item,
    });
  };

  const LoadAssetCategorySearch = async () => {
    ZCommon.ShowLoading(true);
    setAssetSearch([]);
    setSelectedAssetSearch({});
    const params = {};
    const response = await apiAssetCategorySearch(params);
    if (
      response &&
      response.Status === '1' &&
      response.AssetCategoryDetails?.length
    ) {
      const arr = response.AssetCategoryDetails;
      setAssetSearch(arr);
    }
    ZCommon.ShowLoading(false);
  };

  const LoadAssetClass = async () => {
    setAssetClassSearch([]);
    setSelectMasterCategory({});
    setSelectAssetCategory({});
    setSelectAssetSubCategory({});

    const response = await apiAssetClass();
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetClassList?.length
    ) {
      const arr = response.AssetClassList;

      setAssetClassSearch(arr);
    }
  };

  const LoadScopeType = async () => {
    const response = await apiScopeType();
    if (
      response &&
      response.Message === 'Success' &&
      response.ScopeTypeList?.length
    ) {
      const arr = response.ScopeTypeList;

      setScopeType(arr);

      if (arr) {
        AddNewAssetFormFMD.ScopeType = arr[0];
        setSelectScopeType(arr[0]);
      }
    }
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
      //const arr = response.AssetEssentialService[0];

      AddNewAssetFormFMD.EssentialService = response.AssetEssentialService[0];
    }
  };

  const LoadMasterCategory = async Id => {
    setMasterCategory([]);
    setSelectAssetCategory({});
    setSelectAssetSubCategory({});

    const params = {
      AssetClassId: Id,
    };
    //const response = await apiGetAssetMasterCategory(params);
    const response = await apiAssetMasterCategory(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetMasterCategory?.length
    ) {
      const arr = response.AssetMasterCategory;
      ZConsole('load', arr);
      setMasterCategory(arr);
    }
  };

  const LoadAssetCategory = async (id, openDD = true) => {
    setAssetCategory([]);
    setSelectAssetCategory({});
    setSelectAssetSubCategory({});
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
      /*  if (openDD) {
         setTimeout(() => {
           ddRefCategory.current.open()
         }, 500)
       } */
    }
  };

  const LoadAssetSubCategory = async (id, openDD = true) => {
    setAssetSubCategory([]);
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
      /*  if (openDD) {
         setTimeout(() => {
           ddRefSubCategory.current.open()
         }, 500)
       } */
    }
  };

  /* Search Item */

  const SearchAssetClass = async () => {
    setAssetClassSearch([]);
    const response = await apiAssetClass();
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetClassList?.length
    ) {
      const arr = response.AssetClassList;

      setAssetClassSearch(arr);
    }
  };

  const SearchMasterCategory = async Id => {
    setMasterCategory([]);
    const params = {
      AssetClassId: Id,
    };
    const response = await apiAssetMasterCategory(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.AssetMasterCategory?.length
    ) {
      const arr = response.AssetMasterCategory;
      ZConsole('load', arr);
      setMasterCategory(arr);
    } else {
      setSelectMasterCategory({});
    }
  };

  const SearchAssetCategory = async (id, openDD = true) => {
    setAssetCategory([]);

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
    } else {
      setSelectAssetCategory({});
    }
  };

  const SearchAssetSubCategory = async (id, openDD = true) => {
    setAssetSubCategory([]);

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
    } else {
      setSelectAssetSubCategory({});
    }
  };
  /* ==== */

  const LoadContract = async props => {
    const params = {
      UnitId: AddNewAssetFormFMD.baseunit.BaseUnitId,
    };
    const response = await apiGetCustomerContractbyunit(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.CustomerContracts[0]?.CustomerContract?.length
    ) {
      const arr = response.CustomerContracts[0]?.CustomerContract;
      ZConsole('Array ', arr);

      if (arr) {
        setContract(arr);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }

    if (isFrom === 2 || isFrom === 3) {
      setSelectContract({
        Balancecallout: '0',
        ContractCode: '',
        ContractEndDate: '',
        ContractName: work_order_item.ContractName,
        Id: work_order_item.ClientContractId,
        SubCommunityId: work_order_item.PropertyId,
        isPhotoRestricted: work_order_item.isPhotoRestricted,
      });

      AddNewAssetFormFMD.contract = {
        Balancecallout: '0',
        ContractCode: '',
        ContractEndDate: '',
        ContractName: work_order_item.ContractName,
        Id: work_order_item.ClientContractId,
        SubCommunityId: work_order_item.PropertyId,
        isPhotoRestricted: work_order_item.isPhotoRestricted,
      };
      await LoadAssetCategorySearch();
      // await LoadMasterCategory();
    }
  };

  /* React.useEffect(() => {
    if (selectAssetSubCategory) {     
      Validation()
    }
  }, [selectAssetSubCategory]) */

  const PageData = async () => {
    if (selectedAssetClassSearch.ID) {
      await SearchAssetClass();
    } else {
      await LoadAssetClass();
    }

    if (selectedAssetClassSearch.ID) {
      await SearchMasterCategory(selectedAssetClassSearch.ID);
    }
    if (selectMasterCategory.Id) {
      await SearchAssetCategory(selectMasterCategory.Id, false);
    }
    if (selectAssetCategory.Id) {
      await SearchAssetSubCategory(selectAssetCategory.Id, false);
    }
  };

  const CommonPageData = async () => {
    await LoadAssetCategorySearch();
    await LoadScopeType();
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
    (AddNewAssetFormFMD.ReportingLevelBaseUnit = ''),
      (AddNewAssetFormFMD.ReportingLevel = '');
    (AddNewAssetFormFMD.mastercategory = ''),
      (AddNewAssetFormFMD.category = ''),
      (AddNewAssetFormFMD.subcatogory = ''),
      (AddNewAssetFormFMD.Oem = '');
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
    ZConsole('isFrom  Add Category ', isFrom);
    ZConsole(
      'AddNewAssetFormFMD.ReportingLevelBaseUnit  ',
      AddNewAssetFormFMD.ReportingLevelBaseUnit,
    );

    CommonPageData();

    if (isFrom === 2) {
      ZConsole('AddNewAssetFormFMD.contract ', AddNewAssetFormFMD.contract);
      ZConsole(
        'AddNewAssetFormFMD.mastercategory ',
        AddNewAssetFormFMD.mastercategory,
      );
      ZConsole('AddNewAssetFormFMD.category ', AddNewAssetFormFMD.category);
      ZConsole(
        'AddNewAssetFormFMD.subcatogory ',
        AddNewAssetFormFMD.subcatogory,
      );
      ZConsole('AddNewAssetFormFMD.AssetClass ', AddNewAssetFormFMD.AssetClass);

      setSelectedAssetClassSearch(AddNewAssetFormFMD.AssetClass);

      SearchAssetClass();

      if (AddNewAssetFormFMD.AssetClass.ID) {
        SearchMasterCategory(AddNewAssetFormFMD.AssetClass.ID);
      }

      setSelectMasterCategory(AddNewAssetFormFMD.mastercategory);

      if (AddNewAssetFormFMD.mastercategory.Id) {
        SearchAssetCategory(AddNewAssetFormFMD.mastercategory.Id);
      }

      setSelectAssetCategory(AddNewAssetFormFMD.category);

      if (AddNewAssetFormFMD.category.Id) {
        SearchAssetSubCategory(AddNewAssetFormFMD.category.Id);
      }

      setSelectAssetSubCategory(AddNewAssetFormFMD.subcatogory);

      LoadEssentialService(AddNewAssetFormFMD.subcatogory.Id);
    } else {
      PageData();
    }
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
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
          Categorization
        </ZText>
        <ZText style={{ fontSize: 12, color: '#BBC1C3' }}>Step 2 of 6</ZText>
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
      <ScrollView keyboardShouldPersistTaps="handled">
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 10,
          }}
        >
          <ZText
            style={{ color: colors.button, fontFamily: Config.font.regular }}
          >
            Asset Category Search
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
            color: colors.text2,
            fontFamily: Config.font.regular,
            fontSize: 12,
          }}
          style={styles.dropdown}
          search
          inputSearchStyle={{
            color: colors.text1,
            fontFamily: Config.font.regular,
          }}
          placeholderStyle={styles.placeholderStyles}
          itemTextStyle={{
            color: colors.text2,
            fontFamily: Config.font.regular,
          }}
          searchPlaceholder="Search..."
          labelField="AssetCategory"
          searchField="AssetCategory"
          valueField="AssetCategoryIds"
          placeholder={' Search'}
          data={assetSearch}
          value={selectedAssetSearch}
          onChange={item => {
            // Asset Class

            AddNewAssetFormFMD.AssetClass = {
              ID: item.AssetClassId,
              AssetClassName: item.AssetClassName,
            };

            setSelectedAssetClassSearch(AddNewAssetFormFMD.AssetClass);

            // Master Category
            AddNewAssetFormFMD.mastercategory = {
              AssetMasterCategoryName: item.AssetMasterCategoryName,
              Id: item.AssetMasterCategoryId,
            };
            setMasterCategory([AddNewAssetFormFMD.mastercategory]);
            setSelectMasterCategory(AddNewAssetFormFMD.mastercategory);

            //Category
            AddNewAssetFormFMD.category = {
              AssetCategoryName: item.AssetCategoryName,
              Id: item.AssetCategoryId,
            };
            setAssetCategory([AddNewAssetFormFMD.category]);
            setSelectAssetCategory(AddNewAssetFormFMD.category);

            // Sub Category

            AddNewAssetFormFMD.subcatogory = {
              IsCapacityApplicable: item.IsCapacityApplicable,
              IsQuantityApplicable: item.IsQuantityApplicable,
              AssetSubCategoryName: item.AssetSubCategoryName,
              Id: item.AssetSubCategoryId,
              UnitName: item.UnitName,
            };

            setAssetSubCategory([AddNewAssetFormFMD.subcatogory]);
            setSelectAssetSubCategory(AddNewAssetFormFMD.subcatogory);

            LoadEssentialService(item.AssetSubCategoryId);
          }}
        />

        <View style={{ marginLeft: 15 }}>
          <ZFormField
            label={'Asset Class'}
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
                labelField="AssetClassName"
                searchField="AssetClassName"
                valueField="ID"
                placeholder={'Asset Class'}
                data={assetClassSearch}
                value={selectedAssetClassSearch}
                onChange={item => {
                  AddNewAssetFormFMD.AssetClass = item;
                  setSelectedAssetClassSearch(item);
                  LoadMasterCategory(item.ID);
                  setSelectedAssetSearch({});
                }}
              />
            }
          />
          <ZFormField
            label={'Master Category'}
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
                labelField="AssetMasterCategoryName"
                searchField="AssetMasterCategoryName"
                valueField="Id"
                placeholder={'Master Category'}
                data={masterCategory}
                value={selectMasterCategory}
                onChange={item => {
                  LoadAssetCategory(item.Id);
                  AddNewAssetFormFMD.mastercategory = item;
                  setSelectMasterCategory(item);
                }}
              />
            }
          />

          <ZFormField
            label={'Category'}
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
                labelField="AssetCategoryName"
                searchField="AssetCategoryName"
                valueField="Id"
                placeholder={'Category'}
                data={assetCategory}
                value={selectAssetCategory}
                onChange={item => {
                  LoadAssetSubCategory(item.Id);
                  AddNewAssetFormFMD.category = item;
                  setSelectAssetCategory(item);
                }}
              />
            }
          />

          <ZFormField
            label={'Sub Category'}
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
                labelField="AssetSubCategoryName"
                searchField="AssetSubCategoryName"
                valueField="Id"
                placeholder={'Sub Category'}
                data={assetSubCategory}
                value={selectAssetSubCategory}
                onChange={item => {
                  AddNewAssetFormFMD.subcatogory = item;
                  setSelectAssetSubCategory(item);
                  LoadEssentialService(item.Id);
                }}
              />
            }
          />
        </View>

        <ZFormField
          label={'Scope Type'}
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
              labelField="ScopeType"
              searchField="ScopeType"
              valueField="Id"
              placeholder={'Scope Type'}
              data={ScopeType}
              value={selectScopeType}
              onChange={item => {
                AddNewAssetFormFMD.ScopeType = item;
                setSelectScopeType(item);
              }}
            />
          }
        />

        {/*  <ZFormField
          label={"Capacity Unit"}
          mandatory={true}
          mt={Config.formField.mt}
          valueField={
            <Dropdown
              disable={isFrom === 3 ? false : true}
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
              labelField="Capacity Unit"
              searchField="AssetSubCategoryName"
              valueField="Id"
              placeholder={"Capacity Unit"}
              data={capacityUnit}
              value={selectCapacityUnit}
              onChange={(item) => {
                AddNewAssetFormFMD.subcatogory = item;
                setSelectCapacityUnit(item);
              }}
            />
          }
        /> */}
      </ScrollView>

      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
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
    //fontFamily: Config.font.regular,
    fontFamily: Config.font.light_hair_italic,
  },
});
