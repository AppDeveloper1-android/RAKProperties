/**
 
 */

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
import {
  apiGetAreaGroupList,
  apiGetProperty,
  apiGetCustomer,
  apiGetZone,
  apiGetSubZone,
  apiGetBaseUnit,
} from "@/Services/getDBData";
import AssetEditForm from "./assetVerifyEditForm";
import { ZConsole, ZCommon, checkValidString } from "@/Services/zFunctions";
import { useSafeAreaInsets } from "react-native-safe-area-context";
let cityid = 1;
let Isself = 0;

export default AddLocation = (props) => {
  const ddRefCommunity = useRef();
  const ddRefCustomer = useRef();
  const ddRefBuilding = useRef();
  const ddRefZone = useRef();
  const ddRefSubZone = useRef();
  const ddRefBaseUnit = useRef();
  const insets = useSafeAreaInsets();
  const [nRType, setNRType] = useState(2);
  const [first, setfirst] = useState(false);
  const [selected, setSelected] = useState([]);
  const [communityList, setCommunityList] = useState([]);
  const [selectCommunity, setSelectCommunity] = useState(
    AssetEditForm.community
  );
  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState(AssetEditForm.building);
  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState(AssetEditForm.zone);
  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState(AssetEditForm.subzone);
  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState(AssetEditForm.baseunit);

  const [customerList, setCustomerList] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState(AssetEditForm.customer);

  const [loadedPageData, setLoadedPageData] = useState(false);

  const Validation = () => {
    if (!selectCommunity || !checkValidString(selectCommunity.id)) {
      ZCommon.ShowSnack("Please fill Above Details!");
      return;
    }

    if (!selectBuilding || !checkValidString(selectBuilding.Id)) {
      ZCommon.ShowSnack("Please fill Building !");
      return;
    }

    if (!selectZone || !checkValidString(selectZone.Id)) {
      ZCommon.ShowSnack("Please fill Zone !");
      return;
    }

    if (!selectSubZone || !checkValidString(selectSubZone.SubZoneId)) {
      ZCommon.ShowSnack("Please fill Subzone !");
      return;
    }

    if (!selectBaseUnit || !checkValidString(selectBaseUnit.BaseUnitId)) {
      ZCommon.ShowSnack("Please fill Baseunit !");
      return;
    }

    props.navigation.pop();
  };

  const LoadAreaList = async () => {
    /*
    if (loadedPageData) {
      setSelectCommunity(null)
      setSelectBuilding(null)
      setSelectZone(null)
      setSelectSubZone(null)
      setSelectBaseUnit(null)
    }
    */

    setCommunityList([]);
    //  setBuildingList([])
    //   setZone([])
    //  setSubZone([])
    //  setBaseUnit([])

    /*   const params = {
        CityId: cityid,
        IsSelf: Isself,
      }
      const response = await apiGetArealist(params)
      if (response && response.Area[0].length > 0) {
        const arr = response.Area[0]
        //  ZConsole('load', arr)
        setCommunityList(arr)
      } */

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
    if (loadedPageData) {
      setSelectBuilding(null);
      setSelectZone(null);
      setSelectSubZone(null);
      setSelectBaseUnit(null);
    }

    // setBuildingList([])
    //  setZone([])
    //  setSubZone([])
    //  setBaseUnit([])

    const params = {
      AreaId: id,
      IsSelf: Isself,
    };
    ZConsole("LoadPropertyList param", params);
    const response = await apiGetProperty(params);
    if (response) {
      const arr = response.Properties[0].Property;
      ZConsole("LoadPropertyList load", arr);
      setBuildingList(arr);
      setTimeout(() => {
        ddRefBuilding.current.open();
      }, 500);
    }
  };

  const LoadZoneList = async (id) => {
    if (loadedPageData) {
      setSelectZone(null);
      setSelectSubZone(null);
      setSelectBaseUnit(null);
    }

    // setZone([])
    // setSubZone([])
    // setBaseUnit([])

    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response) {
      const arr = response.Zones[0].Zone;
      ZConsole("load", arr);
      setZone(arr);
      setTimeout(() => {
        ddRefZone.current.open();
      }, 500);
    }
  };

  const LoadSubZoneList = async (id) => {
    if (loadedPageData) {
      setSelectSubZone(null);
      setSelectBaseUnit(null);
    }

    // setSubZone([])
    // setBaseUnit([])

    const params = {
      ZoneId: id,
    };
    const response = await apiGetSubZone(params);
    if (response) {
      const arr = response.SubZones[0].SubZone;
      ZConsole("load", arr);
      setSubZone(arr);
      setTimeout(() => {
        ddRefSubZone.current.open();
      }, 500);
    }
  };

  const LoadBaseUnit = async (id) => {
    if (loadedPageData) {
      setSelectBaseUnit(null);
    }
    setBaseUnit([]);

    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiGetBaseUnit(params);
    if (response) {
      const arr = response.BaseUnits[0].BaseUnit;
      ZConsole("load", arr);
      setBaseUnit(arr);
      setTimeout(() => {
        ddRefBaseUnit.current.open();
      }, 500);
    }
  };

  /*
  React.useEffect(() => {
    if (communityList.length) {
      ZConsole('AssetEditForm', AssetEditForm)
      ZConsole('AssetEditForm.community.Id', AssetEditForm.community.Id)
      // setSelectCommunity(AssetEditForm.community)
      //  setSelectBuilding(AssetEditForm.building)
      setTimeout(() => {
        setSelectZone(AssetEditForm.zone)
        setSelectSubZone(AssetEditForm.subzone)
        setSelectBaseUnit(AssetEditForm.baseunit)
        setLoadedPageData(true)
        ZConsole('verification location page data setup done')
      }, 1000)
    }
  }, [communityList])
  */

  /*
  React.useEffect(() => {
    setTimeout(() => {
      if (selectBaseUnit) {
        Validation()
      }
    }, 200)
  }, [selectBaseUnit])
  */

  const pageData = async () => {
    await LoadAreaList();
    await LoadCustomer(AssetEditForm.community.id);
    await LoadPropertyList(AssetEditForm.community.id);
    await LoadZoneList(AssetEditForm.building.Id);
    await LoadSubZoneList(AssetEditForm.zone.Id);
    await LoadBaseUnit(AssetEditForm.subzone.SubZoneId);
  };

  const formPress = async () => {
    setNRType(1);
    setfirst(!first);

    setSelectCommunity(null);
    setSelectBuilding(null);
    setSelectCustomer(null);
    setSelectZone(null);
    setSelectSubZone(null);
    setSelectBaseUnit(null);

    setCommunityList([]);
    setCustomerList([]);
    setBuildingList([]);
    setZone([]);
    setSubZone([]);
    setBaseUnit([]);

    await LoadAreaList();
  };

  React.useEffect(() => {
    ZConsole("AssetEditForm.community ", AssetEditForm.community);
    pageData();
    setTimeout(() => {
      // ddRefCommunity.current.close()
      ddRefCustomer.current.close();
      ddRefBuilding.current.close();
      ddRefZone.current.close();
      ddRefSubZone.current.close();
      ddRefBaseUnit.current.close();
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
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <ScrollView>
        {nRType === 2 ? (
          <ZFormField
            label={"Area"}
            mandatory={true}
            valueField={
              <TouchableOpacity
                onPress={() => formPress()}
                style={{
                  flexDirection: "row",
                  marginVertical: 5,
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
                  {AssetEditForm.community.AreaGroupName}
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
            disable={!first}
            // ref={ddRefCommunity}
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
              ZConsole("OnClick");
              setNRType(1);
              AssetEditForm.community = item;
              setSelectCommunity(item);
              LoadCustomer(item.id);
            }}
          />
        )}

        <ZFldDropDown
          disable={!first}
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
            LoadPropertyList(AssetEditForm.community.id);
            AssetEditForm.customer = item;
            setSelectCustomer(item);
          }}
        />

        <ZFldDropDown
          disable={!first}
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
            AssetEditForm.building = item;
            setSelectBuilding(item);
          }}
        />

        {/* <ZFldDropDown
          ref={ddRefCommunity}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={'AreaName'}
          ddLabelProp={'AreaName'}
          ddValueProp={'Id'}
          label={'Community'}
          mandatory={true}
          list={communityList}
          value={selectCommunity}
          placeholder={'Master Community'}
          onChange={item => {
            LoadPropertyList(item.Id)
            AssetEditForm.community = item
            setSelectCommunity(item)
          }}
        /> */}
        {/* <ZFldDropDown
          ref={ddRefBuilding}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={'PropertyName'}
          ddLabelProp={'PropertyName'}
          ddValueProp={'Id'}
          label={'Building'}
          mandatory={true}
          list={buildingList}
          value={selectBuilding}
          placeholder={'Sub Community'}
          onChange={item => {
            LoadZoneList(item.Id)
            AssetEditForm.building = item
            setSelectBuilding(item)
          }}
        /> */}
        <ZFldDropDown
          disable={!first}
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
          placeholder={"Zone"}
          onChange={(item) => {
            LoadSubZoneList(item.Id);
            AssetEditForm.zone = item;
            setSelectZone(item);
          }}
        />
        <ZFldDropDown
          disable={!first}
          ref={ddRefSubZone}
          highlightFocus={true}
          mt={Config.formField.mt}
          ddSearchProp={"SubZoneName"}
          ddLabelProp={"SubZoneName"}
          ddValueProp={"SubZoneId"}
          label={"Subzone"}
          mandatory={true}
          list={subZone}
          value={selectSubZone}
          placeholder={"Subzone"}
          onChange={(item) => {
            LoadBaseUnit(item.SubZoneId);
            AssetEditForm.subzone = item;
            setSelectSubZone(item);
          }}
        />
        <ZFldDropDown
          disable={!first}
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
          placeholder={"Baseunit"}
          onChange={(item) => {
            AssetEditForm.baseunit = item;
            setSelectBaseUnit(item);
            setTimeout(() => {
              // Validation()
              // props.navigation.navigate('AddCategory')
            }, 0);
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

const styles = StyleSheet.create({
  dropdown: {
    marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    paddingVertical: 3,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
  },
});
