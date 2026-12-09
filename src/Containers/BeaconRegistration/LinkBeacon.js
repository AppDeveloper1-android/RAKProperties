import React, { useState, useEffect } from "react";
import { View, StyleSheet, ScrollView } from "react-native";
import {
  apiVerifyBeacon,
  apiGetArealist,
  apiGetProperty,
  apiGetZone,
  apiGetSubZone,
  apiGetBaseUnit,
  apiCreateBeacon,
  apiLinkBeacon,
  apiUnLinkBeacon,
} from "@/Services/getDBData";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Config, colors } from "@/Config";
import BeaconLinkForm from "./BeaconLinkForm";
import { Dropdown } from "react-native-element-dropdown";
import { ZAppButton } from "@/Components/appComps";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";
import { ZText, ZFormField } from "@/Components/zComps";
import moment from "moment";

let cityid = 1;
let Isself = 0;
let beaconID;
let baseUnitID;

let RSSI, UUID;

export default LinkBeacon = (props) => {
  const { beacon } = props.route.params;
  const { navigation } = props;
  const [options, setoptions] = useState(false);
  const insets = useSafeAreaInsets();
  const [communityList, setCommunityList] = useState([]);
  const [selectCommunity, setSelectCommunity] = useState({});
  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});
  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState({});
  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState({});
  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  /* Verify Beacon*/
  const loadVerifyBeacon = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MACAddress: beacon.address,
    };

    const response = await apiVerifyBeacon(params);
    if (response && response.Status === "1") {
      var beaconData = response.BeaconList[0];

      beaconID = beaconData.Id;
      baseUnitID = beaconData.BaseUnitId;
      //if (Object.keys(baseUnitID).length === 0) {
      if (baseUnitID.length === 0) {
        setoptions(false);
      } else {
        setoptions(true);

        /* Area  */
        setCommunityList([
          {
            AreaCode: beaconData.AreaCode,
            AreaName: beaconData.AreaName,
            CityId: beaconData.CityId,
            Id: beaconData.AreaId,
          },
        ]);
        setSelectCommunity({
          AreaCode: beaconData.AreaCode,
          AreaName: beaconData.AreaName,
          CityId: beaconData.CityId,
          Id: beaconData.AreaId,
        });

        /* Property */

        setBuildingList([
          {
            Id: beaconData.PropertyId,
            PropertyCode: beaconData.PropertyCode,
            PropertyName: beaconData.PropertyName,
            AreaId: beaconData.AreaId,
            ClientId: beaconData.ClientId,
            ClientContractId: beaconData.ClientContractId,
          },
        ]);
        setSelectBuilding({
          Id: beaconData.PropertyId,
          PropertyCode: beaconData.PropertyCode,
          PropertyName: beaconData.PropertyName,
          AreaId: beaconData.AreaId,
          ClientId: beaconData.ClientId,
          ClientContractId: beaconData.ClientContractId,
        });

        /* Zone  */

        setZone([
          {
            Id: beaconData.ZoneId,
            ZoneName: beaconData.ZoneName,
          },
        ]);

        setSelectZone({
          Id: beaconData.ZoneId,
          ZoneName: beaconData.ZoneName,
        });

        /* SubZone */

        setSubZone([
          {
            SubZoneId: beaconData.SubZoneId,
            SubZoneName: beaconData.SubZoneName,
          },
        ]);
        setSelectSubZone({
          SubZoneId: beaconData.SubZoneId,
          SubZoneName: beaconData.SubZoneName,
        });

        setBaseUnit([
          {
            BaseUnitCode: beaconData.BaseUnitCode,
            BaseUnitId: beaconData.BaseUnitId,
            BaseUnitName: beaconData.BaseUnitName,
          },
        ]);

        setSelectBaseUnit({
          BaseUnitCode: beaconData.BaseUnitCode,
          BaseUnitId: beaconData.BaseUnitId,
          BaseUnitName: beaconData.BaseUnitName,
        });
      }

      //  ZConsole(beaconData.BaseUnitName)
    } else {
      setoptions(false);
      await CreateBeacon();
    }

    ZCommon.ShowLoading(false);
  };

  const CreateBeacon = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MACAddress: beacon.address,
      Uuid: UUID.toString(),
      Major: beacon.major,
      Minor: beacon.minor,
      Power: beacon.txPower,
      Rssi: RSSI.toString(),
      TimeStamp: moment().format("yyyy-MM-DD hh:mm:ss"),
    };

    ZConsole("CreateBeacon ", params);
    const response = await apiCreateBeacon(params);

    if (response && response.Status === "1") {
      beaconID = response.Id;
      ZConsole("Beacon Id", beaconID);
      ZCommon.ShowSnack("Beacon Creation Succssfully.");
    } else {
      ZCommon.ShowSnack("Beacon Creation Failed.");
    }
    ZCommon.ShowLoading(false);
  };

  const LoadAreaList = async () => {
    ZCommon.ShowLoading(true);
    setCommunityList([]);
    const params = {
      CityId: cityid,
      IsSelf: Isself,
    };
    const response = await apiGetArealist(params);
    if (response && response.Area[0]?.length > 0) {
      const arr = response.Area[0];

      if (arr) {
        setCommunityList(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadPropertyList = async (id) => {
    ZCommon.ShowLoading(true);
    setBuildingList([]);
    const params = {
      AreaId: id,
      IsSelf: Isself,
    };
    const response = await apiGetProperty(params);
    if (response && response.Properties[0]?.Property?.length) {
      const arr = response.Properties[0].Property;
      if (arr) {
        setBuildingList(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadZoneList = async (id) => {
    ZCommon.ShowLoading(true);
    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadSubZoneList = async (id) => {
    ZCommon.ShowLoading(true);
    const params = {
      ZoneId: id,
    };
    const response = await apiGetSubZone(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0]?.SubZone;
      if (arr) {
        setSubZone(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadBaseUnit = async (id) => {
    ZCommon.ShowLoading(true);
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiGetBaseUnit(params);
    if (response && response.BaseUnits[0]?.BaseUnit?.length) {
      const arr = response.BaseUnits[0].BaseUnit;
      if (arr) {
        setBaseUnit(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const CallLinkBeacon = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MACAddress: beacon.address,
      BeaconId: beaconID,
      BaseUnitId: baseUnitID,
    };
    const response = await apiLinkBeacon(params);

    if (response && response.Status === "1") {
      ZCommon.ShowSnack("Linked Successfully.");
    } else {
      ZCommon.ShowSnack("Link Failed.");
    }

    navigation.pop();

    ZCommon.ShowLoading(false);
  };

  const CallUnLinkBeacon = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MACAddress: beacon.address,
      BeaconId: beaconID,
      BaseUnitId: baseUnitID,
    };
    const response = await apiUnLinkBeacon(params);

    if (response && response.Status === "1") {
      ZCommon.ShowSnack("Unlinked Successfully.");
    } else {
      ZCommon.ShowSnack("UnLink Failed.");
    }

    navigation.pop();

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadVerifyBeacon();
    await LoadAreaList();
  };

  /* useEffect call */
  useEffect(() => {
    // ZConsole(beacon)

    RSSI = beacon.rssi;
    UUID = beacon.uuid;
    ZConsole("RSSI ", RSSI);
    ZConsole("UUID ", UUID);
    PageData();
  }, []);

  const ZColumnText = ({ label, value, isNeed }) => {
    return (
      <View style={{ paddingRight: 25 }}>
        <ZText
          style={{
            fontSize: 14,
            fontFamily: Config.font.bold,
            color: colors.button,
            justifyContent: "flex-start",
            alignItems: "flex-start",
          }}
        >
          {label}
        </ZText>

        <View style={{ flexDirection: "row" }}>
          <ZText
            style={{
              fontSize: 14,
            }}
          >
            {value}
            {""}
          </ZText>
          {isNeed ? (
            <ZText
              style={{
                fontSize: 14,
                marginLeft: 5,
              }}
            >
              dBm
            </ZText>
          ) : null}
        </View>
      </View>
    );
  };

  /* Validation */

  const Validation = (link) => {
    if (Object.keys(BeaconLinkForm.community).length == 0) {
      ZCommon.ShowSnack("Please fill Master community ");
      return;
    }

    if (Object.keys(BeaconLinkForm.building).length == 0) {
      ZCommon.ShowSnack("Please fill Sub community ");
      return;
    }

    if (Object.keys(BeaconLinkForm.zone).length == 0) {
      ZCommon.ShowSnack("Please fill Zone ");
      return;
    }
    if (Object.keys(BeaconLinkForm.subzone).length == 0) {
      ZCommon.ShowSnack("Please fill Sub Zone");
      return;
    }
    if (Object.keys(BeaconLinkForm.baseunit).length == 0) {
      ZCommon.ShowSnack("Please fill Base Unit ");
      return;
    }

    link === 1 ? CallLinkBeacon() : CallUnLinkBeacon();
  };
  return (
    <View style={{ flex: 1, margin: 10 }}>
      <ScrollView>
        <View>
          <View style={{ backgroundColor: colors.textbackgroundclr }}>
            <ZText
              style={{
                fontSize: 18,
                marginVertical: 10,
                //   marginHorizontal:10,
              }}
            >
              Beacon Details
            </ZText>
          </View>

          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 6,
              elevation: 4, // For Android shadow
              marginVertical: 5,
              marginHorizontal: 5,
              padding: 16,
            }}
          >
            <View style={{ marginVertical: 5 }}>
              <View style={{}}>
                <ZText
                  style={{
                    flex: 1,
                    fontSize: 20,
                    marginBottom: 5,
                  }}
                >
                  MAC Address
                </ZText>

                {!isNullOrEmpty(beacon.name) ? (
                  <ZText
                    style={{
                      flex: 1,
                      fontSize: 20,
                      fontFamily: Config.font.bold,
                    }}
                  >
                    {beacon.name}
                  </ZText>
                ) : null}
              </View>

              <View style={{ flexDirection: "row" }}>
                <ZText
                  style={{
                    fontSize: 16,
                    color: colors.button,
                    fontFamily: Config.font.bold,
                  }}
                >
                  {beacon.address}
                </ZText>
              </View>
            </View>
            <View
              style={{
                height: 1,
                backgroundColor: "lightgray",
                marginVertical: 5,
              }}
            />
            <View style={{ marginVertical: 5 }}>
              <ZText
                style={{
                  fontSize: 14,
                  color: colors.button,
                  fontFamily: Config.font.bold,
                }}
              >
                UUID
              </ZText>
              <ZText
                style={{
                  fontSize: 14,
                }}
              >
                {beacon.uuid}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", marginVertical: 5 }}>
              <ZColumnText
                label={"Major"}
                value={beacon.major}
                isNeed={false}
              />
              <ZColumnText
                label={"Minor"}
                value={beacon.minor}
                isNeed={false}
              />
              <ZColumnText label={"RSSI"} value={beacon.rssi} isNeed={true} />
              <ZColumnText label={"TX"} value={beacon.txPower} isNeed={true} />
            </View>
          </View>

          <View style={{ backgroundColor: colors.textbackgroundclr }}>
            <ZText
              style={{
                fontSize: 18,
                marginVertical: 10,
                // marginHorizontal:10,
              }}
            >
              Base Unit Details
            </ZText>
          </View>
          <ZFormField
            label={"Area"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{ color: colors.black }}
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
                labelField="AreaName"
                searchField="AreaName"
                valueField="Id"
                placeholder={"Select Area"}
                data={communityList}
                value={selectCommunity}
                onChange={(item) => {
                  LoadPropertyList(item.Id);
                  BeaconLinkForm.community = item;
                  setSelectCommunity(item);
                }}
              />
            }
          />

          <ZFormField
            label={"Property"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{ color: colors.black }}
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
                searchField="PropertyName"
                labelField="PropertyName"
                valueField="Id"
                placeholder={"Select Property"}
                data={buildingList}
                value={selectBuilding}
                onChange={(item) => {
                  LoadZoneList(item.Id);
                  BeaconLinkForm.building = item;
                  setSelectBuilding(item);
                }}
              />
            }
          />

          <ZFormField
            label={"Zone"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{ color: colors.black }}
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
                searchField="ZoneName"
                valueField="Id"
                placeholder={"Select Zone"}
                data={zone}
                value={selectZone}
                onChange={(item) => {
                  LoadSubZoneList(item.Id);
                  BeaconLinkForm.zone = item;
                  setSelectZone(item);
                }}
              />
            }
          />

          <ZFormField
            label={"SubZone"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{ color: colors.black }}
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
                searchField="SubZoneName"
                valueField="SubZoneId"
                placeholder={"Select SubZone"}
                data={subZone}
                value={selectSubZone}
                onChange={(item) => {
                  LoadBaseUnit(item.SubZoneId);
                  BeaconLinkForm.subzone = item;
                  setSelectSubZone(item);
                }}
              />
            }
          />

          <ZFormField
            label={"Base Unit"}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{ color: colors.black }}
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
                labelField="BaseUnitName"
                searchField="BaseUnitName"
                valueField="BaseUnitId"
                placeholder={"Select Base Unit"}
                data={baseUnit}
                value={selectBaseUnit}
                onChange={(item) => {
                  BeaconLinkForm.baseunit = item;
                  baseUnitID = item.BaseUnitId;
                  ZConsole("Selected BaseUnitId ", baseUnitID);
                  setSelectBaseUnit(item);
                }}
              />
            }
          />

          <View style={{ marginBottom: 100 }} />
        </View>
      </ScrollView>
      <View>
        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
          }}
        />
        <View style={{ paddingBottom: insets.bottom }}>
          {options ? (
            <ZAppButton
              style={{ marginHorizontal: 15, marginVertical: 5 }}
              caption={"UnLink Beacon"}
              onPress={() => Validation(0)}
            />
          ) : (
            <ZAppButton
              style={{ marginHorizontal: 15, marginVertical: 5 }}
              caption={"Link Beacon"}
              onPress={() => Validation(1)}
            />
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    marginVertical: 3,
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
  },
});
