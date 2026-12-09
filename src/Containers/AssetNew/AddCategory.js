import React, { useState, useRef } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import { Dropdown } from "react-native-element-dropdown";
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  SeperatorLine,
} from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  apiGetCustomerContractbyunit,
  apiGetAssetMasterCategory,
  apiGetAssetCategory,
  apiGetAssetSubCategory,
  apiAssetCategorySearch,
} from "@/Services/getDBData";
import AddNewAssetForm from "./AddNewAssetForm";
import { ZConsole, ZCommon, checkValidString } from "@/Services/zFunctions";
import Ionicons from "react-native-vector-icons/Ionicons";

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

export default AddCategory = (props) => {
  const { isFrom } = props.route.params;
  const { work_order_item } = props.route.params;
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

  const [masterCategory, setMasterCategory] = useState([]);
  //const [selectMasterCategory, setSelectMasterCategory] = useState({});
  const [selectMasterCategory, setSelectMasterCategory] = useState({
    AssetMasterCategoryName:
      AddNewAssetForm.mastercategory?.AssetMasterCategoryName,
    Id: AddNewAssetForm.mastercategory?.Id,
  });
  const [assetCategory, setAssetCategory] = useState([]);
  //const [selectAssetCategory, setSelectAssetCategory] = useState({});
  const [selectAssetCategory, setSelectAssetCategory] = useState({
    AssetCategoryName: AddNewAssetForm.category?.AssetCategoryName,
    Id: AddNewAssetForm.category?.Id,
  });
  const [assetSubCategory, setAssetSubCategory] = useState([]);
  //const [selectAssetSubCategory, setSelectAssetSubCategory] = useState({});
  const [selectAssetSubCategory, setSelectAssetSubCategory] = useState({
    AssetSubCategoryName: AddNewAssetForm.subcatogory?.AssetSubCategoryName,
    Id: AddNewAssetForm.subcatogory?.Id,
  });
  const Validation = () => {
    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack("Please fill Contract");
      return;
    }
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

    props.navigation.navigate("AddProductDetails");
  };

  const LoadAssetCategorySearch = async () => {
    ZCommon.ShowLoading(true);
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
    ZCommon.ShowLoading(false);
  };

  const LoadMasterCategory = async () => {
    setMasterCategory([]);
    setSelectAssetCategory({});
    setSelectAssetSubCategory({});

    const params = {
      CityId: cityid,
    };
    const response = await apiGetAssetMasterCategory(params);
    if (
      response &&
      response.Message === "Success" &&
      response.AssetMCs[0]?.AssetMC?.length
    ) {
      const arr = response.AssetMCs[0].AssetMC;
      ZConsole("load", arr);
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
      response.Message === "Success" &&
      response.AssetCategories[0]?.AssetCategory?.length
    ) {
      const arr = response.AssetCategories[0].AssetCategory;
      ZConsole("load", arr);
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
      response.Message === "Success" &&
      response.AssetSubCategories[0]?.AssetSubCategory?.length
    ) {
      const arr = response.AssetSubCategories[0].AssetSubCategory;
      ZConsole("load", arr);
      setAssetSubCategory(arr);
      /*  if (openDD) {
         setTimeout(() => {
           ddRefSubCategory.current.open()
         }, 500)
       } */
    }
  };

  const LoadContract = async (props) => {
    const params = {
      UnitId: AddNewAssetForm.baseunit.BaseUnitId,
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

    if (isFrom === 2 || isFrom === 3) {
      setSelectContract({
        Balancecallout: "0",
        ContractCode: "",
        ContractEndDate: "",
        ContractName: work_order_item.ContractName,
        Id: work_order_item.ClientContractId,
        SubCommunityId: work_order_item.PropertyId,
        isPhotoRestricted: work_order_item.isPhotoRestricted,
      });

      AddNewAssetForm.contract = {
        Balancecallout: "0",
        ContractCode: "",
        ContractEndDate: "",
        ContractName: work_order_item.ContractName,
        Id: work_order_item.ClientContractId,
        SubCommunityId: work_order_item.PropertyId,
        isPhotoRestricted: work_order_item.isPhotoRestricted,
      };
    }
  };

  /* React.useEffect(() => {
    if (selectAssetSubCategory) {     
      Validation()
    }
  }, [selectAssetSubCategory]) */

  const SearchMasterCategory = async () => {
    setMasterCategory([]);

    const params = {
      CityId: cityid,
    };
    const response = await apiGetAssetMasterCategory(params);
    if (
      response &&
      response.Message === "Success" &&
      response.AssetMCs[0]?.AssetMC?.length
    ) {
      const arr = response.AssetMCs[0].AssetMC;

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
      response.Message === "Success" &&
      response.AssetCategories[0]?.AssetCategory?.length
    ) {
      const arr = response.AssetCategories[0].AssetCategory;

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
      response.Message === "Success" &&
      response.AssetSubCategories[0]?.AssetSubCategory?.length
    ) {
      const arr = response.AssetSubCategories[0].AssetSubCategory;

      setAssetSubCategory(arr);
    } else {
      setSelectAssetSubCategory({});
    }
  };

  const PageData = async () => {
    await LoadContract();

    await LoadAssetCategorySearch();

    if (isFrom === 2 || isFrom === 3) {
      await SearchMasterCategory();

      if (selectMasterCategory.Id) {
        await SearchAssetCategory(selectMasterCategory.Id, false);
      }
      if (selectAssetCategory.Id) {
        await SearchAssetSubCategory(selectAssetCategory.Id, false);
      }
    } else {
      await LoadMasterCategory();

      if (selectMasterCategory.Id) {
        LoadAssetCategory(selectMasterCategory.Id, false);
      }

      if (selectAssetCategory.Id) {
        LoadAssetSubCategory(selectAssetCategory.Id, false);
      }
    }
  };
  React.useEffect(() => {
    ZConsole("isFrom  Add Category ", isFrom);

    if (isFrom === 4 || isFrom === 6) {
      ZConsole("AddNewAssetForm.contract ", AddNewAssetForm.contract);
      ZConsole(
        "AddNewAssetForm.mastercategory ",
        AddNewAssetForm.mastercategory
      );
      ZConsole("AddNewAssetForm.category ", AddNewAssetForm.category);
      ZConsole("AddNewAssetForm.subcatogory ", AddNewAssetForm.subcatogory);

      setContract([AddNewAssetForm.contract]);
      setSelectContract(AddNewAssetForm.contract);
      setMasterCategory([AddNewAssetForm.mastercategory]);
      setSelectMasterCategory(AddNewAssetForm.mastercategory);

      setAssetCategory([AddNewAssetForm.category]);
      setSelectAssetCategory(AddNewAssetForm.category);

      setAssetSubCategory([AddNewAssetForm.subcatogory]);
      setSelectAssetSubCategory(AddNewAssetForm.subcatogory);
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
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 15,
          marginBottom: 10,
        }}
      >
        <ZText style={{ fontSize: 14, fontWeight: "bold" }}>
          Add Categorization
        </ZText>
        <ZText style={{ fontSize: 12, color: "#BBC1C3" }}>Step 2 of 6</ZText>
      </View>
      <View style={{ flexDirection: "row", marginBottom: 10 }}>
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
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
          }}
        />
        <View
          style={{
            flex: 1,
            height: 1,
            backgroundColor: "#D5D9DA",
            paddingVertical: 3,
            marginVertical: 10,
            borderTopRightRadius: 5,
            borderBottomRightRadius: 5,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        {isFrom === 2 || isFrom === 4 || isFrom === 3 || isFrom === 6 ? (
          <ZFormField
            label={"Contract"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                disable={true}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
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
                placeholder={"Contract"}
                data={contract}
                value={selectContract}
                onChange={(item) => {
                  AddNewAssetForm.contract = item;
                  setSelectContract(item);
                  LoadMasterCategory();
                }}
              />
            }
          />
        ) : (
          <ZFormField
            label={"Contract"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <Dropdown
                //disable={true}
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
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
                placeholder={"Contract"}
                data={contract}
                value={selectContract}
                onChange={(item) => {
                  //  LoadAssetCategory(item.Id)
                  AddNewAssetForm.contract = item;
                  setSelectContract(item);
                  LoadMasterCategory();
                }}
              />
            }
          />
        )}
        {/* 
        <ZFormField
          label={"Asset Category Search"}
          mt={Config.formField.mt}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.text2,
                fontFamily: Config.font.regular,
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
              placeholder={"Asset Category"}
              data={assetSearch}
              value={selectedAssetSearch}
              onChange={(item) => {
                // Master Category
                AddNewAssetForm.mastercategory = {
                  AssetMasterCategoryName: item.AssetMasterCategoryName,
                  Id: item.AssetMasterCategoryId,
                };

                setSelectMasterCategory(AddNewAssetForm.mastercategory);

                //Category
                AddNewAssetForm.category = {
                  AssetCategoryName: item.AssetCategoryName,
                  Id: item.AssetCategoryId,
                };
                setAssetCategory([AddNewAssetForm.category]);
                setSelectAssetCategory(AddNewAssetForm.category);

                // Sub Category

                AddNewAssetForm.subcatogory = {
                  AssetSubCategoryName: item.AssetSubCategoryName,
                  Id: item.AssetSubCategoryId,
                };

                setAssetSubCategory([AddNewAssetForm.subcatogory]);
                setSelectAssetSubCategory(AddNewAssetForm.subcatogory);
              }}
            />
          }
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
            fontSize: 13,
          }}
          style={styles.dropdown2}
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
          placeholder={"Search"}
          data={assetSearch}
          value={selectedAssetSearch}
          onChange={(item) => {
            // Master Category
            AddNewAssetForm.mastercategory = {
              AssetMasterCategoryName: item.AssetMasterCategoryName,
              Id: item.AssetMasterCategoryId,
            };

            setSelectMasterCategory(AddNewAssetForm.mastercategory);

            //Category
            AddNewAssetForm.category = {
              AssetCategoryName: item.AssetCategoryName,
              Id: item.AssetCategoryId,
            };
            setAssetCategory([AddNewAssetForm.category]);
            setSelectAssetCategory(AddNewAssetForm.category);

            // Sub Category

            AddNewAssetForm.subcatogory = {
              AssetSubCategoryName: item.AssetSubCategoryName,
              Id: item.AssetSubCategoryId,
            };

            setAssetSubCategory([AddNewAssetForm.subcatogory]);
            setSelectAssetSubCategory(AddNewAssetForm.subcatogory);
          }}
        />
        <View style={{ marginLeft: 15 }}>
          {isFrom === 2 || isFrom === 4 || isFrom === 6 ? (
            <ZFormField
              label={"Master Category"}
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
                  labelField="AssetMasterCategoryName"
                  searchField="AssetMasterCategoryName"
                  valueField="Id"
                  placeholder={"Master Category"}
                  data={masterCategory}
                  value={selectMasterCategory}
                  onChange={(item) => {
                    LoadAssetCategory(item.Id);
                    AddNewAssetForm.mastercategory = item;
                    setSelectMasterCategory(item);
                    setSelectedAssetSearch({});
                  }}
                />
              }
            />
          ) : (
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
                    AddNewAssetForm.mastercategory = item;
                    setSelectMasterCategory(item);
                    setSelectedAssetSearch({});
                  }}
                />
              }
            />
          )}

          {isFrom === 2 || isFrom === 4 || isFrom === 6 ? (
            <ZFormField
              label={"Category"}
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
                  labelField="AssetCategoryName"
                  searchField="AssetCategoryName"
                  valueField="Id"
                  placeholder={"Category"}
                  data={assetCategory}
                  value={selectAssetCategory}
                  onChange={(item) => {
                    LoadAssetSubCategory(item.Id);
                    AddNewAssetForm.category = item;
                    setSelectAssetCategory(item);
                  }}
                />
              }
            />
          ) : (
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
                    AddNewAssetForm.category = item;
                    setSelectAssetCategory(item);
                  }}
                />
              }
            />
          )}
          {isFrom === 2 || isFrom === 4 || isFrom === 6 ? (
            <ZFormField
              label={"Sub Category"}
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
                  labelField="AssetSubCategoryName"
                  searchField="AssetSubCategoryName"
                  valueField="Id"
                  placeholder={"Sub Category"}
                  data={assetSubCategory}
                  value={selectAssetSubCategory}
                  onChange={(item) => {
                    AddNewAssetForm.subcatogory = item;
                    setSelectAssetSubCategory(item);
                  }}
                />
              }
            />
          ) : (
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
                    AddNewAssetForm.subcatogory = item;
                    setSelectAssetSubCategory(item);
                  }}
                />
              }
            />
          )}
        </View>
      </ScrollView>

      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <View style={{ paddingBottom: insets.bottom }}>
      <ZAppButton
        style={{ marginVertical: 10 }}
        caption={"Continue"}
        onPress={() => {
          Validation();
        }}
      /></View>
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
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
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
});
