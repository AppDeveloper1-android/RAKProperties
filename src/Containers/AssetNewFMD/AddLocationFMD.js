import React, { useState, useRef } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors, Config } from "@/Config";
import {
  ZFldDropDown,
  ZAppButton,
  ZFormField,
  SeperatorLine,
} from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import {
  apiGetProperty,
  apiGetZone,
  apiGetSubZone,
  apiGetBaseUnit,
  apiGetAreaGroupList,
  apiGetCustomer,
} from "@/Services/getDBData";
import AddNewAssetFormFMD from "./AddNewAssetFormFMD";
import { ZConsole, ZCommon, checkValidString } from "@/Services/zFunctions";

let cityid = 1;
let Isself = 0;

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

export default AddLocationFMD = (props) => {
  const { isFrom, work_order_item } = props.route?.params;
  ZConsole("AddLocation isFrom ", isFrom);
  ZConsole("AddLocation work_order_item ", work_order_item);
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

  // ZConsole('isFrom Asset ', isFrom)
  const Validation = () => {
    /*  if (Object.keys(selectCommunity).length == 0) {
      ZCommon.ShowSnack("Please fill Above Details!");
      return;
    }
 */
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack("Please fill Client!");
      return;
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack("Please fill Property !");
      return;
    }

    if (Object.keys(selectZone).length == 0) {
      ZCommon.ShowSnack("Please fill Zone !");
      return;
    }

    if (Object.keys(selectSubZone).length == 0) {
      ZCommon.ShowSnack("Please fill Subzone !");
      return;
    }

    if (Object.keys(selectBaseUnit).length == 0) {
      ZCommon.ShowSnack("Please fill Baseunit !");
      return;
    }

    /*   if (Object.keys(selectCommunity).length == 0) {
      ZCommon.ShowSnack('Please fill Above Details!')
      return
    } */

    /*     if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack('Please fill Building !')
      return
    } */

    /*   if (Object.keys(selectZone).length == 0) {
      ZCommon.ShowSnack('Please fill Zone !')
      return
    } */

    /*   if (Object.keys(selectSubZone).length == 0) {
      ZCommon.ShowSnack('Please fill SubZone !')
      return
    } */

    /*   if (Object.keys(selectBaseUnit).length == 0) {
      ZCommon.ShowSnack('Please fill Baseunit !')
      return
    } */

    setTimeout(() => {
      //   props.navigation.navigate('AddCategory')
      props.navigation.navigate("AddCategoryFMD", {
        isFrom: nRType,
        work_order_item: work_order_item,
      });
    }, 500);
  };

  const loadAreaGroupList = async () => {
    const params = {};
    const response = await apiGetAreaGroupList(params);
    ZConsole("loadAreaGroupList ", response);
    if (response && response.Message === "Success") {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setArea(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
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
    ZConsole("loadAreaGroupList ", response);
    if (response && response.Message === "Success") {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setCommunityList(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
  };

  const LoadCustomer = async (id) => {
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
    if (response && response.Message === "Success") {
      const arr = response.Customers[0]?.Customerlist;
      if (arr) {
        setCustomerList(arr);
        setTimeout(() => {
          ddRefCustomer.current.open();
        }, 500);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }

    //ZCommon.ShowLoading(false)
  };

  const LoadPropertyList = async (id) => {
    setBuildingList([]);
    setSelectBuilding({});

    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});

    const params = {
      AreaId: id,
      IsSelf: Isself,
    };
    ZConsole("LoadPropertyList param", params);

    const response = await apiGetProperty(params);
    if (response && response.Properties[0]?.Property?.length) {
      const arr = response.Properties[0].Property;
      ZConsole("LoadPropertyList load", arr);
      setBuildingList(arr);
      setTimeout(() => {
        ddRefBuilding.current.open();
      }, 500);
    }
  };

  const LoadZoneList = async (id) => {
    setZone([]);
    setSelectZone({});
    setSelectSubZone({});
    setSelectBaseUnit({});

    setSubZone([]);
    setBaseUnit([]);

    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0].Zone;
      ZConsole("load", arr);
      setZone(arr);
      setTimeout(() => {
        ddRefZone.current.open();
      }, 500);
    }
  };

  const LoadSubZoneList = async (id) => {
    setSubZone([]);
    setSelectSubZone({});
    setBaseUnit([]);
    setSelectBaseUnit({});

    const params = {
      ZoneId: id,
    };
    const response = await apiGetSubZone(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0].SubZone;
      ZConsole("load", arr);
      setSubZone(arr);
      setTimeout(() => {
        ddRefSubZone.current.open();
      }, 500);
    }
  };

  const LoadBaseUnit = async (id) => {
    setBaseUnit([]);
    setSelectBaseUnit({});

    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiGetBaseUnit(params);
    if (response && response.BaseUnits[0]?.BaseUnit?.length) {
      const arr = response.BaseUnits[0].BaseUnit;
      ZConsole("load", arr);
      setBaseUnit(arr);
      setTimeout(() => {
        ddRefBaseUnit.current.open();
      }, 500);
    }
  };

  /* React.useEffect(() => {
    if (selectBaseUnit) {
      Validation()
    }
  }, [selectBaseUnit]) */

  const pageData = async () => {
    await LoadAreaList();
    await LoadCustomer("0");
    await LoadCustomer(work_order_item.AreaId);
    await LoadPropertyList(work_order_item.AreaId);
    await LoadZoneList(work_order_item.PropertyId);
    await LoadSubZoneList(work_order_item.SubZoneId);
    await LoadBaseUnit(work_order_item.BaseUnitId);
  };

  const loadPageData = async () => {
    if (nRType === 2) {
      //   await pageData()

      AddNewAssetFormFMD.customer = {
        ClientName: work_order_item.ClientName,
        Id: work_order_item.ClientId,
      };

      setCustomerList([AddNewAssetFormFMD.customer]);
      setSelectCustomer(AddNewAssetFormFMD.customer);
      AddNewAssetFormFMD.community = {
        AreaGroupName: work_order_item.Area,
        id: work_order_item.AreaId,
      };
      setCommunityList([AddNewAssetFormFMD.community]);
      setSelectCommunity(AddNewAssetFormFMD.community);

      AddNewAssetFormFMD.building = {
        PropertyName: work_order_item.PropertyName,
        Id: work_order_item.PropertyId,
      };

      setBuildingList([AddNewAssetFormFMD.building]);
      setSelectBuilding(AddNewAssetFormFMD.building);
      AddNewAssetFormFMD.zone = {
        ZoneName: work_order_item.ZoneName,
        Id: work_order_item.ZoneId,
      };

      setZone([AddNewAssetFormFMD.zone]);
      setSelectZone(AddNewAssetFormFMD.zone);

      AddNewAssetFormFMD.subzone = {
        SubZoneName: work_order_item.SubZoneName,
        SubZoneId: work_order_item.SubZoneId,
      };
      setSubZone([AddNewAssetFormFMD.subzone]);
      setSelectSubZone(AddNewAssetFormFMD.subzone);
      AddNewAssetFormFMD.baseunit = {
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitId: work_order_item.BaseUnitId,
      };

      setBaseUnit([AddNewAssetFormFMD.baseunit]);
      setSelectBaseUnit(AddNewAssetFormFMD.baseunit);
    } else if (nRType === 3) {
      AddNewAssetFormFMD.customer = {
        ClientName: work_order_item.ClientName,
        Id: work_order_item.ClientId,
      };

      setCustomerList([AddNewAssetFormFMD.customer]);
      setSelectCustomer(AddNewAssetFormFMD.customer);
      AddNewAssetFormFMD.community = {
        AreaGroupName: work_order_item.AreaName,
        id: work_order_item.AreaId,
      };
      setCommunityList([AddNewAssetFormFMD.community]);
      setSelectCommunity(AddNewAssetFormFMD.community);

      AddNewAssetFormFMD.building = {
        PropertyName: work_order_item.propertyname,
        Id: work_order_item.propertyid,
      };

      setBuildingList([AddNewAssetFormFMD.building]);
      setSelectBuilding(AddNewAssetFormFMD.building);
      AddNewAssetFormFMD.zone = {
        ZoneName: work_order_item.Zonename,
        Id: work_order_item.Zoneid,
      };

      setZone([AddNewAssetFormFMD.zone]);
      setSelectZone(AddNewAssetFormFMD.zone);

      AddNewAssetFormFMD.subzone = {
        SubZoneName: work_order_item.SubZoneName,
        SubZoneId: work_order_item.SubZoneId,
      };
      setSubZone([AddNewAssetFormFMD.subzone]);
      setSelectSubZone(AddNewAssetFormFMD.subzone);
      AddNewAssetFormFMD.baseunit = {
        BaseUnitName: work_order_item.baseunitname,
        BaseUnitId: work_order_item.baseunitid,
      };

      setBaseUnit([AddNewAssetFormFMD.baseunit]);
      setSelectBaseUnit(AddNewAssetFormFMD.baseunit);
    } else if (nRType === 4) {
      AddNewAssetFormFMD.customer = {
        ClientName: work_order_item.ClientName,
        Id: work_order_item.ClientId,
      };

      setCustomerList([AddNewAssetFormFMD.customer]);
      setSelectCustomer(AddNewAssetFormFMD.customer);
      AddNewAssetFormFMD.community = {
        AreaGroupName: work_order_item.AreaName,
        id: work_order_item.AreaId,
      };
      setCommunityList([AddNewAssetFormFMD.community]);
      setSelectCommunity(AddNewAssetFormFMD.community);

      AddNewAssetFormFMD.building = {
        PropertyName: work_order_item.PropertyName,
        Id: work_order_item.PropertyId,
      };

      setBuildingList([AddNewAssetFormFMD.building]);
      setSelectBuilding(AddNewAssetFormFMD.building);

      AddNewAssetFormFMD.zone = {
        ZoneName: work_order_item.ZoneName,
        Id: work_order_item.ZoneId,
      };

      setZone([AddNewAssetFormFMD.zone]);
      setSelectZone(AddNewAssetFormFMD.zone);

      AddNewAssetFormFMD.subzone = {
        SubZoneName: work_order_item.SubZoneName,
        SubZoneId: work_order_item.SubZoneId,
      };
      setSubZone([AddNewAssetFormFMD.subzone]);
      setSelectSubZone(AddNewAssetFormFMD.subzone);

      AddNewAssetFormFMD.baseunit = {
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitId: work_order_item.BaseUnitId,
      };

      setBaseUnit([AddNewAssetFormFMD.baseunit]);
      setSelectBaseUnit(AddNewAssetFormFMD.baseunit);

      AddNewAssetFormFMD.mastercategory = {
        AssetMasterCategoryName: work_order_item.AssetMasterCategoryName,
        Id: work_order_item.AssetMasterCategoryid,
      };

      AddNewAssetFormFMD.category = {
        AssetCategoryName: work_order_item.AssetCategoryName,
        Id: work_order_item.AssetCategoryid,
      };

      AddNewAssetFormFMD.subcatogory = {
        AssetSubCategoryName: work_order_item.AssetSubCategoryName,
        Id: work_order_item.AssetSubCategoryid,
      };

      // ClientName,ClientName, AreaName,AreaId,PropertyId, ZoneId,SubZoneId,BaseUnitId,ContractName,ClientContractId,isPhotoRestricted
      AddNewAssetFormFMD.contract = {
        Balancecallout: "0",
        ContractCode: "",
        ContractEndDate: "",
        ContractName: work_order_item.ContractName,
        Id: work_order_item.ClientContractId,
        SubCommunityId: work_order_item.PropertyId,
        isPhotoRestricted: work_order_item.isPhotoRestricted,
      };
    } else if (nRType === 6) {
      AddNewAssetFormFMD.customer = {
        ClientName: work_order_item.ClientName,
        Id: work_order_item.ClientId,
      };

      setCustomerList([AddNewAssetFormFMD.customer]);
      setSelectCustomer(AddNewAssetFormFMD.customer);
      AddNewAssetFormFMD.community = {
        AreaGroupName: work_order_item.AreaName,
        id: work_order_item.AreaId,
      };
      setCommunityList([AddNewAssetFormFMD.community]);
      setSelectCommunity(AddNewAssetFormFMD.community);

      AddNewAssetFormFMD.building = {
        PropertyName: work_order_item.PropertyName,
        Id: work_order_item.PropertyId,
      };

      setBuildingList([AddNewAssetFormFMD.building]);
      setSelectBuilding(AddNewAssetFormFMD.building);
      AddNewAssetFormFMD.zone = {
        ZoneName: work_order_item.ZoneName,
        Id: work_order_item.ZoneId,
      };

      setZone([AddNewAssetFormFMD.zone]);
      setSelectZone(AddNewAssetFormFMD.zone);

      AddNewAssetFormFMD.subzone = {
        SubZoneName: work_order_item.SubZoneName,
        SubZoneId: work_order_item.SubZoneId,
      };
      setSubZone([AddNewAssetFormFMD.subzone]);
      setSelectSubZone(AddNewAssetFormFMD.subzone);
      AddNewAssetFormFMD.baseunit = {
        BaseUnitName: work_order_item.BaseUnitName,
        BaseUnitId: work_order_item.BaseUnitId,
      };

      setBaseUnit([AddNewAssetFormFMD.baseunit]);
      setSelectBaseUnit(AddNewAssetFormFMD.baseunit);
    } else {
      await LoadAreaList();
      //await LoadCustomer("0");
    }
  };

  const formPress = async () => {
    setNRType(1);
    //setfirst(!first)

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
    //await LoadCustomer("0");
  };

  React.useEffect(() => {
    ZConsole("Asset From ", nRType);
    for (let kee in AddNewAssetFormFMD) {
      AddNewAssetFormFMD[kee] = "";
    }
    AddNewAssetFormFMD.imgList = [];

    loadPageData();
    /*  setTimeout(() => {
       // ddRefCommunity.current.close()
       ddRefCustomer.current.close()
       ddRefBuilding.current.close()
       ddRefZone.current.close()
       ddRefSubZone.current.close()
       ddRefBaseUnit.current.close()
     }, 1500) */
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
          Select Location
        </ZText>
        <ZText style={{ fontSize: 12, color: "#BBC1C3" }}>Step 1 of 6</ZText>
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
        {nRType === 2 || nRType === 3 || nRType === 4 || nRType === 6 ? (
          <ZFormField
            label={"Area"}
            mandatory={true}
            mt={Config.formField.mt}
            valueField={
              <TouchableOpacity
                onPress={() => formPress()}
                style={{
                  flexDirection: "row",
                  //   marginVertical: 5,
                  borderColor: "silver",
                  borderWidth: 0.5,
                  borderRadius: 5,
                  paddingHorizontal: 5,
                  backgroundColor: colors.textbackgroundclr,
                  color: "red",
                  paddingVertical: 5,
                  //  alignItems:'center',
                }}
              >
                <ZText
                  style={[
                    styles.placeholderStyles,
                    {
                      //height: 30,
                      fontSize: 16,
                      color: colors.black,
                      marginVertical: 5,
                      flex: 1,
                    },
                  ]}
                >
                  {AddNewAssetFormFMD.community.AreaGroupName}
                </ZText>

                <View style={{ justifyContent: "center" }}>
                  <Ionicons
                    name="chevron-down-outline"
                    size={16}
                    color={"gray"}
                  />
                </View>
              </TouchableOpacity>
            }
          />
        ) : (
          <ZFldDropDown
            ref={ddRefCommunity}
            highlightFocus={true}
            mt={Config.formField.mt}
            ddSearchProp={"AreaGroupName"}
            ddLabelProp={"AreaGroupName"}
            ddValueProp={"id"}
            label={"Area"}
            mandatory={true}
            list={communityList}
            value={selectCommunity}
            placeholder={"Area"}
            onChange={(item) => {
              LoadCustomer(item.id);
              AddNewAssetFormFMD.community = item;
              setSelectCommunity(item);
            }}
          />
        )}

        {/* <ZFormField
          label={'Area'}
          mandatory={true}
          mt={Config.formField.mt}
          valueField={
            <Dropdown
              selectedTextStyle={{ color: colors.black }}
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
                LoadCustomer(item.id)
                AddNewAssetFormFMD.community = item
                setSelectCommunity(item)
              }}
            />
          }
        /> */}

        {nRType === 2 || nRType === 3 || nRType === 4 || nRType === 6 ? (
          <ZFormField
            label={"Customer"}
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
                placeholder={"Customer"}
                data={customerList}
                value={selectCustomer}
                onChange={(item) => {
                  LoadZoneList(item.Id);
                  NewRequest.Property = item;
                  setSelectBuilding(item);
                }}
              />
            }
          />
        ) : (
          <ZFldDropDown
            ref={ddRefCustomer}
            highlightFocus={true}
            mt={Config.formField.mt}
            ddSearchProp={"ClientName"}
            ddLabelProp={"ClientName"}
            ddValueProp={"Id"}
            label={"Customer"}
            mandatory={true}
            list={customerList}
            value={selectCustomer}
            placeholder={"Customer"}
            onChange={(item) => {
              //  LoadPropertyList(item.Id)
              LoadPropertyList(AddNewAssetFormFMD.community.id);
              AddNewAssetFormFMD.customer = item;
              setSelectCustomer(item);
            }}
          />
        )}

        {nRType === 2 || nRType === 3 || nRType === 4 || nRType === 6 ? (
          <ZFormField
            label={"Property"}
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
                placeholder={"Property"}
                data={buildingList}
                value={selectBuilding}
                onChange={(item) => {
                  LoadZoneList(item.Id);
                  AddNewAssetFormFMD.building = item;
                  setSelectBuilding(item);
                }}
              />
            }
          />
        ) : (
          <ZFldDropDown
            ref={ddRefBuilding}
            highlightFocus={true}
            mt={Config.formField.mt}
            ddSearchProp={"PropertyName"}
            ddLabelProp={"PropertyName"}
            ddValueProp={"Id"}
            label={"Property"}
            mandatory={true}
            list={buildingList}
            value={selectBuilding}
            placeholder={"Property"}
            onChange={(item) => {
              LoadZoneList(item.Id);
              AddNewAssetFormFMD.building = item;
              setSelectBuilding(item);
            }}
          />
        )}

        {nRType === 2 || nRType === 3 || nRType === 4 || nRType === 6 ? (
          <ZFormField
            label={"Zone"}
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
                placeholder={"Zone"}
                data={zone}
                value={selectZone}
                dropdownPosition="top"
                onChange={(item) => {
                  LoadSubZoneList(item.Id);
                  AddNewAssetFormFMD.zone = item;
                  setSelectZone(item);
                }}
              />
            }
          />
        ) : (
          <ZFldDropDown
            ref={ddRefZone}
            highlightFocus={true}
            mt={Config.formField.mt}
            ddSearchProp={"ZoneName"}
            ddLabelProp={"ZoneName"}
            ddValueProp={"Id"}
            label={"Zone"}
            mandatory={true}
            list={zone}
            value={selectZone}
            dropdownPosition="top"
            placeholder={"Zone"}
            onChange={(item) => {
              LoadSubZoneList(item.Id);
              AddNewAssetFormFMD.zone = item;
              setSelectZone(item);
            }}
          />
        )}

        {nRType === 2 || nRType === 3 || nRType === 4 || nRType === 6 ? (
          <ZFormField
            label={"Subzone"}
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
                placeholder={"Select SubZone"}
                data={subZone}
                value={selectSubZone}
                dropdownPosition="top"
                onChange={(item) => {
                  LoadBaseUnit(item.SubZoneId);
                  AddNewAssetFormFMD.subzone = item;
                  setSelectSubZone(item);
                }}
              />
            }
          />
        ) : (
          <ZFldDropDown
            ref={ddRefSubZone}
            highlightFocus={true}
            mt={Config.formField.mt}
            ddSearchProp={"SubZoneName"}
            ddLabelProp={"SubZoneName"}
            ddValueProp={"SubZoneId"}
            label={"Sub Zone"}
            mandatory={true}
            list={subZone}
            value={selectSubZone}
            placeholder={"Subzone"}
            dropdownPosition="top"
            onChange={(item) => {
              LoadBaseUnit(item.SubZoneId);
              AddNewAssetFormFMD.subzone = item;
              setSelectSubZone(item);
            }}
          />
        )}

        {nRType === 2 || nRType === 3 || nRType === 4 || nRType === 6 ? (
          <ZFormField
            label={"Baseunit"}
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
                placeholder={"Baseunit"}
                dropdownPosition="top"
                data={baseUnit}
                value={selectBaseUnit}
                onChange={(item) => {
                  AddNewAssetFormFMD.baseunit = item;
                  setSelectBaseUnit(item);
                  setTimeout(() => {
                    // Validation()
                    // props.navigation.navigate('AddCategory')
                  }, 0);
                }}
              />
            }
          />
        ) : (
          <ZFldDropDown
            ref={ddRefBaseUnit}
            highlightFocus={true}
            mt={Config.formField.mt}
            ddSearchProp={"BaseUnitName"}
            ddLabelProp={"BaseUnitName"}
            ddValueProp={"BaseUnitId"}
            label={"Baseunit"}
            mandatory={true}
            list={baseUnit}
            value={selectBaseUnit}
            dropdownPosition="top"
            placeholder={"Baseunit"}
            onChange={(item) => {
              AddNewAssetFormFMD.baseunit = item;
              setSelectBaseUnit(item);
              setTimeout(() => {
                // Validation()
                // props.navigation.navigate('AddCategory')
              }, 0);
            }}
          />
        )}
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
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
});
