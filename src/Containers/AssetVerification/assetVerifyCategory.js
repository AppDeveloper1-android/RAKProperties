import React, { useState, useRef } from "react";
import { View, ScrollView } from "react-native";
import { colors, Config } from "@/Config";
import { ZFldDropDown, ZAppButton, SeperatorLine } from "@/Components/appComps";
import {
  apiGetAssetMasterCategory,
  apiGetAssetCategory,
  apiGetAssetSubCategory,
  apiGetCustomerContractbyunit,
} from "@/Services/getDBData";
import AssetEditForm from "./assetVerifyEditForm";
import { ZConsole, ZCommon, checkValidString } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
  const ddRefMasterCategory = useRef();
  const ddRefContract = useRef();
  const ddRefCategory = useRef();
  const ddRefSubCategory = useRef();
  const insets = useSafeAreaInsets();
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState(AssetEditForm.contract);

  const [selected, setSelected] = useState([]);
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

  const Validation = () => {
    if (!selectContract || !checkValidString(selectContract.Id)) {
      ZCommon.ShowSnack("Please fill Contract");
      return;
    }

    if (!selectMasterCategory || !checkValidString(selectMasterCategory.Id)) {
      ZCommon.ShowSnack("Please fill Master Category");
      return;
    }

    if (!selectAssetCategory || !checkValidString(selectAssetCategory.Id)) {
      ZCommon.ShowSnack("Please fill Asset Category ");
      return;
    }

    if (
      !selectAssetSubCategory ||
      !checkValidString(selectAssetSubCategory.Id)
    ) {
      ZCommon.ShowSnack("Please fill Asset Sub Category !");
      return;
    }

    props.navigation.pop();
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

  const LoadMasterCategory = async () => {
    setMasterCategory([]);
    const params = {
      CityId: cityid,
    };
    const response = await apiGetAssetMasterCategory(params);
    if (response && response.Message === "Success") {
      const arr = response.AssetMCs[0].AssetMC;
      ZConsole("load", arr);
      setMasterCategory(arr);
    }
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
      setTimeout(() => {
        ddRefCategory.current.open();
      }, 500);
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
      setTimeout(() => {
        ddRefSubCategory.current.open();
      }, 500);
    }
  };

  /*
  React.useEffect(() => {
    if (selectAssetSubCategory) {
      Validation()
    }
  }, [selectAssetSubCategory])
  */

  const pageData = async () => {
    await LoadContract();
    await LoadMasterCategory();
    await LoadAssetCategory(AssetEditForm.mastercategory.Id);
    await LoadAssetSubCategory(AssetEditForm.category.Id);
  };
  React.useEffect(() => {
    pageData();
    setTimeout(() => {
      ddRefContract.current.close();
      ddRefMasterCategory.current.close();
      ddRefCategory.current.close();
      ddRefSubCategory.current.close();
    }, 1500);
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      {/*   <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: 15,
          marginBottom: 10,
        }}
      >
        <ZText style={{ fontSize: 14, fontWeight: 'bold' }}>
          Add Categorization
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
      </View> */}
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        <ZFldDropDown
          ref={ddRefContract}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={"ContractName"}
          ddLabelProp={"ContractName"}
          ddValueProp={"Id"}
          label={"Contract"}
          mandatory={true}
          list={contract}
          value={selectContract}
          placeholder={"Contract"}
          onChange={(item) => {
            //  LoadAssetCategory(item.Id)
            AssetEditForm.contract = item;
            setSelectContract(item);
            LoadMasterCategory();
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
