import React, { useState, useRef } from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { colors, Config } from "@/Config";
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  SeperatorLine,
} from "@/Components/appComps";
import { ZText } from "@/Components/zComps";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import {
  apiGetAssetMasterCategory,
  apiGetAssetCategory,
  apiGetAssetSubCategory,
  apiGetCustomerContractbyunit,
  apiAssetMasterCategory,
  apiAssetClass,
  apiEssentialServiceAsset,
  apiScopeType,
  apiAssetCategorySearch,
} from "@/Services/getDBData";
import AssetEditForm from "./assetVerifyEditForm";
import { ZConsole, ZCommon, checkValidString } from "@/Services/zFunctions";

let cityid = 1;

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

export default AddCategoryFMD = (props) => {
  const ddRefMasterCategory = useRef();
  const ddRefContract = useRef();
  const ddRefAssetClass = useRef();
  const ddRefCategory = useRef();
  const ddRefSubCategory = useRef();
  const insets = useSafeAreaInsets();
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState(AssetEditForm.contract);

  const [selected, setSelected] = useState([]);

  const [assetClassSearch, setAssetClassSearch] = useState([]);
  const [selectedAssetClassSearch, setSelectedAssetClassSearch] = useState(
    AssetEditForm.AssetClass
  );

  const [masterCategory, setMasterCategory] = useState([]);
  const [selectMasterCategory, setSelectMasterCategory] = useState(
    AssetEditForm.mastercategory
  );

  const [assetCategory, setAssetCategory] = useState([]);
  const [selectAssetCategory, setSelectAssetCategory] = useState(
    AssetEditForm.category
  );

  const [assetSubCategory, setAssetSubCategory] = useState([]);
  const [selectAssetSubCategory, setSelectAssetSubCategory] = useState(
    AssetEditForm.subcatogory
  );

  const [ScopeType, setScopeType] = useState([]);
  const [selectScopeType, setSelectScopeType] = useState(
    AssetEditForm.ScopeType
  );

  const [assetSearch, setAssetSearch] = useState([]);
  const [selectedAssetSearch, setSelectedAssetSearch] = useState({});

  const Validation = () => {
    if (Object.keys(selectMasterCategory).length == 0) {
      ZCommon.ShowSnack("Please fill Master Category");
      return;
    }
    if (Object.keys(selectAssetCategory).length == 0) {
      ZCommon.ShowSnack("Please fill Asset Category ");
      return;
    }
    if (Object.keys(selectAssetSubCategory).length == 0) {
      ZCommon.ShowSnack("Please fill Asset Sub Category !");
      return;
    }

    if (Object.keys(selectScopeType).length == 0) {
      ZCommon.ShowSnack("Please fill Asset Scope Type !");
      return;
    }
    AssetEditForm.isModify = true;
    props.navigation.pop();
  };

  const LoadAssetCategorySearch = async () => {
    // ZCommon.ShowLoading(true);
    setAssetSearch([]);
    setSelectedAssetSearch({});
    const params = {};
    const response = await apiAssetCategorySearch(params);
    if (
      response &&
      response.Status === "1" &&
      response.AssetCategoryDetails?.length
    ) {
      const arr = response.AssetCategoryDetails;
      setAssetSearch(arr);
    }
    // ZCommon.ShowLoading(false);
  };

  const LoadContract = async (props) => {
    const params = {
      UnitId: AssetEditForm.baseunit.BaseUnitId,
    };
    const response = await apiGetCustomerContractbyunit(params);
    if (
      response &&
      response.Message === "Success" &&
      response.CustomerContracts[0]?.CustomerContract?.length
    ) {
      var arr = response.CustomerContracts[0]?.CustomerContract;
      ZConsole("Array ", arr);

      /*  arr = arr.map(obj => {
        const updatedObj = {
          ...obj,
          isPhotoRestricted: obj.isPhotoRestricted === 'False' ? false : true
        }
        return updatedObj
      })
      ZConsole('New Array ', arr) */

      setContract(arr);
    }
  };

  const LoadMasterCategory = async (Id) => {
    setMasterCategory([]);
    const params = {
      AssetClassId: Id,
    };

    const response = await apiAssetMasterCategory(params);
    if (
      response &&
      response.Message === "Success" &&
      response.AssetMasterCategory?.length
    ) {
      const arr = response.AssetMasterCategory;
      ZConsole("load", arr);
      setMasterCategory(arr);
    }

    /*  const response = await apiAssetMasterCategory(params);
    if (response && response.Message === "Success") {
      const arr = response.AssetMCs[0].AssetMC;
      ZConsole("load", arr);
      setMasterCategory(arr);
    } */
  };

  const LoadAssetCategory = async (id) => {
    const params = {
      AssetMasterCategoryId: id,
    };
    const response = await apiGetAssetCategory(params);
    if (response && response.Message === "Success") {
      const arr = response.AssetCategories[0].AssetCategory;
      ZConsole("load", arr);
      setAssetCategory(arr);
      /*  setTimeout(() => {
        ddRefCategory.current.open();
      }, 500); */
    }
  };

  const LoadAssetSubCategory = async (id) => {
    const params = {
      AssetCategoryID: id,
    };
    const response = await apiGetAssetSubCategory(params);
    if (response && response.Message === "Success") {
      const arr = response.AssetSubCategories[0].AssetSubCategory;
      ZConsole("load", arr);
      setAssetSubCategory(arr);
      /*   setTimeout(() => {
        ddRefSubCategory.current.open();
      }, 500); */
    }
  };

  /*
  React.useEffect(() => {
    if (selectAssetSubCategory) {
      Validation()
    }
  }, [selectAssetSubCategory])
  */

  const LoadAssetClass = async () => {
    setAssetClassSearch([]);

    const response = await apiAssetClass();
    if (
      response &&
      response.Message === "Success" &&
      response.AssetClassList?.length
    ) {
      const arr = response.AssetClassList;

      setAssetClassSearch(arr);
    }
  };

  const LoadEssentialService = async (id) => {
    const params = {
      AssetSubCategoryId: id,
    };
    const response = await apiEssentialServiceAsset(params);
    if (
      response &&
      response.Message === "Success" &&
      response.AssetEssentialService?.length
    ) {
      //const arr = response.AssetEssentialService[0];

      AssetEditForm.EssentialService = response.AssetEssentialService[0];
    }
  };

  const LoadScopeType = async () => {
    const response = await apiScopeType();
    if (
      response &&
      response.Message === "Success" &&
      response.ScopeTypeList?.length
    ) {
      const arr = response.ScopeTypeList;

      setScopeType(arr);
    }
  };

  const pageData = async () => {
    await LoadAssetCategorySearch();
    await LoadAssetClass();
    await LoadMasterCategory(AssetEditForm.AssetClass.ID);
    await LoadAssetCategory(AssetEditForm.mastercategory.Id);
    await LoadAssetSubCategory(AssetEditForm.category.Id);
    await LoadEssentialService(AssetEditForm.subcatogory.Id);
    LoadScopeType();
  };
  React.useEffect(() => {
    pageData();

    /*    setTimeout(() => {
      ddRefAssetClass.current.close();
      ddRefMasterCategory.current.close();
      ddRefCategory.current.close();
      ddRefSubCategory.current.close();
    }, 1500); */
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        {/*   <ZFldDropDown
          ref={ddRefAssetClass}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={"AssetClassName"}
          ddLabelProp={"AssetClassName"}
          ddValueProp={"ID"}
          label={"Asset Class"}
          mandatory={true}
          list={assetClassSearch}
          value={selectedAssetClassSearch}
          placeholder={"Asset Class"}
          onChange={(item) => {
            AssetEditForm.AssetClass = item;
            setSelectedAssetClassSearch(item);
            LoadMasterCategory(item.ID);
          }}
        />

        <ZFldDropDown
          ref={ddRefMasterCategory}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={"AssetMasterCategoryName"}
          ddLabelProp={"AssetMasterCategoryName"}
          ddValueProp={"Id"}
          label={"Master Category"}
          mandatory={true}
          list={masterCategory}
          value={selectMasterCategory}
          placeholder={"Enter Master Category"}
          onChange={(item) => {
            LoadAssetCategory(item.Id);
            AssetEditForm.mastercategory = item;
            setSelectMasterCategory(item);
          }}
        />
        <ZFldDropDown
          ref={ddRefCategory}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={"AssetCategoryName"}
          ddLabelProp={"AssetCategoryName"}
          ddValueProp={"Id"}
          label={"Category"}
          mandatory={true}
          list={assetCategory}
          value={selectAssetCategory}
          placeholder={"Enter Asset Category"}
          onChange={(item) => {
            LoadAssetSubCategory(item.Id);
            AssetEditForm.category = item;
            setSelectAssetCategory(item);
          }}
        />
        <ZFldDropDown
          ref={ddRefSubCategory}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={"AssetSubCategoryName"}
          ddLabelProp={"AssetSubCategoryName"}
          ddValueProp={"Id"}
          label={"Sub Category"}
          mandatory={true}
          list={assetSubCategory}
          value={selectAssetSubCategory}
          placeholder={"Enter Sub Category"}
          onChange={(item) => {
            AssetEditForm.subcatogory = item;
            setSelectAssetSubCategory(item);
          }}
        /> */}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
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
          placeholder={" Search"}
          data={assetSearch}
          value={selectedAssetSearch}
          onChange={(item) => {
            // Asset Class

            AssetEditForm.AssetClass = {
              ID: item.AssetClassId,
              AssetClassName: item.AssetClassName,
            };

            setSelectedAssetClassSearch(AssetEditForm.AssetClass);

            // Master Category
            AssetEditForm.mastercategory = {
              AssetMasterCategoryName: item.AssetMasterCategoryName,
              Id: item.AssetMasterCategoryId,
            };
            setMasterCategory([AssetEditForm.mastercategory]);
            setSelectMasterCategory(AssetEditForm.mastercategory);

            //Category
            AssetEditForm.category = {
              AssetCategoryName: item.AssetCategoryName,
              Id: item.AssetCategoryId,
            };
            setAssetCategory([AssetEditForm.category]);
            setSelectAssetCategory(AssetEditForm.category);

            // Sub Category

            AssetEditForm.subcatogory = {
              AssetSubCategoryName: item.AssetSubCategoryName,
              Id: item.AssetSubCategoryId,
              UnitName: item.UnitName,
            };

            setAssetSubCategory([AssetEditForm.subcatogory]);
            setSelectAssetSubCategory(AssetEditForm.subcatogory);

            LoadEssentialService(item.AssetSubCategoryId);
          }}
        />
        <View style={{ marginLeft: 15 }}>
          <ZFormField
            label={"Asset Class"}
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
                placeholder={"Asset Class"}
                data={assetClassSearch}
                value={selectedAssetClassSearch}
                onChange={(item) => {
                  AssetEditForm.AssetClass = item;
                  setSelectedAssetClassSearch(item);
                  LoadMasterCategory(item.ID);
                  setSelectedAssetSearch({});
                }}
              />
            }
          />
          <ZFormField
            label={"Master Category"}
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
                placeholder={"Master Category"}
                data={masterCategory}
                value={selectMasterCategory}
                onChange={(item) => {
                  LoadAssetCategory(item.Id);
                  AssetEditForm.mastercategory = item;
                  setSelectMasterCategory(item);
                }}
              />
            }
          />

          <ZFormField
            label={"Category"}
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
                placeholder={"Category"}
                data={assetCategory}
                value={selectAssetCategory}
                onChange={(item) => {
                  LoadAssetSubCategory(item.Id);
                  AssetEditForm.category = item;
                  setSelectAssetCategory(item);
                }}
              />
            }
          />

          <ZFormField
            label={"Sub Category"}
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
                placeholder={"Sub Category"}
                data={assetSubCategory}
                value={selectAssetSubCategory}
                onChange={(item) => {
                  AssetEditForm.subcatogory = item;
                  AssetEditForm.CapacityUnit = item.UnitName;

                  setSelectAssetSubCategory(item);
                  LoadEssentialService(item.Id);
                }}
              />
            }
          />
        </View>

        <ZFormField
          label={"Scope Type"}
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
              placeholder={"Scope Type"}
              data={ScopeType}
              value={selectScopeType}
              onChange={(item) => {
                AssetEditForm.ScopeType = item;
                setSelectScopeType(item);
              }}
            />
          }
        />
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
    //fontFamily: Config.font.regular,
    fontFamily: Config.font.light_hair_italic,
  },
});
