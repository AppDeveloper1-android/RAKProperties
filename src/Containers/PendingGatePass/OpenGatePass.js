import React, { useState, useEffect, useRef } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  DeviceEventEmitter,
  NativeEventEmitter,
  PermissionsAndroid,
} from "react-native";
import { Modal, Provider, Portal } from "react-native-paper";
import { Dropdown } from "react-native-element-dropdown";
import Ionicons from "react-native-vector-icons/Ionicons";
import { RadioButton } from "react-native-paper";
import { ZText, ZRow } from "@/Components/zComps";
import MapView, { Marker } from "react-native-maps";
import {
  ZConsole,
  devLocation,
  ZCommon,
  openMap,
  checkValidString,
  isNullOrEmpty,
  mediaCamera,
} from "@/Services/zFunctions";
import SignatureScreens from "react-native-signature-canvas";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScrollView } from "react-native-gesture-handler";
import ZDistance from "@/Components/ZDistance";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  ZAppButton,
  ZAppButton2,
  SeperatorLine,
  ZFormField,
  ZFldDropDown,
  SectionTitle,
  ZFldTextBox,
} from "@/Components/appComps";
import { Config, colors } from "@/Config";
import ZPhotos from "@/Components/ZPhotos";

let signTechString = "";
let SignatureTechStatus = 0;

const sectionLine = [
  { name: "MMGP Request Details", section: "MMGP Request Details" },
  { name: "GatePass-in Items", section: "GatePass-in Items" },
  /*  { name: "Vehicle/Driver Details", section: "Vehicle  Driver Details" }, */
  { name: "Notes", section: "Notes" },
  { name: "Attachement", section: "Attachement" },
];

const sectionAddress = {};

const data = [
  { name: "Item Type", des: "Item Description", Code: "Item Code" },
  { name: "Item Type", des: "Item Description", Code: "Item Code" },
  { name: "Item Type", des: "Item Description", Code: "Item Code" },
];

export default OpenGatePass = () => {
  const scrollRefWO = useRef();
  const [showButton, setShowButton] = useState(true);
  const [showGatePass, setShowGatePass] = useState(false);
  const [photosList, setPhotosList] = useState([]);
  const [imgList, setIMGList] = useState([]);
  const refTech = useRef();
  const [techSignature, setTechSignature] = useState("");
  const [isTech, setIsTech] = useState(false);
  const [isTechAdded, setIsTechAdded] = useState(false);
  const [showTechModel, setshowTechModel] = useState(false);
  const [isChecked, setIsChecked] = useState(true);
  const [vehicleType, setVehicleType] = useState("");
  const [vehicleModal, setVehicleModal] = useState("");
  const [vehicleNo, setVehicleNo] = useState("");
  const [company, setCompany] = useState("");
  const [driverId, setDriverId] = useState("");
  const [name, setName] = useState("");
  const insets = useSafeAreaInsets();
  const arrayWorDetail = [
    { title: "MMGP #", field: "XXX" },
    { title: "Requested By", field: "XXX" },
    { title: "Requested Date", field: "XXX" },
    {
      title: "Request Type",
      field: "XXX",
    },
    { title: "Status", field: "XXX" },
    { title: "From Location", field: "XXX" },
    { title: "To Location", field: "XXX" },
    { title: "GatePass #", field: "XXX" },
    {
      title: "Expected GatePass Movement",
      field: "XXX",
    },
    { title: "Item Type", field: "XXX" },
    { title: "Item Description", field: "XXX" },
    { title: "Qty", field: "XXX" },
    { title: "UOM", field: "XXX" },

    { title: "Vehicle Type", field: "XXX" },
    { title: "Vehicle Model", field: "XXX" },
    { title: "Vehicle No", field: "XXX" },
    { title: "Company", field: "XXX" },

    { title: "Name", field: "XXX" },
    { title: "Id", field: "XXX" },
    { title: "Notes", field: "XXX" },
    { title: "Attachement", field: "XXX" },
  ];

  const gotoSection = (key) => {
    ZConsole(sectionAddress);
    ZConsole(key);
    scrollRefWO.current.scrollTo({
      x: 0,
      y: sectionAddress[key],
      animated: true,
    });
  };
  const imgWidth = Config.devWidth * 0.9;
  const imgHeight = 140;
  const style = `.m-signature-pad {box-shadow: none; border: none; } 
      .m-signature-pad--body {border: none;background-color: white;}
      .m-signature-pad--footer {display: none; margin: 0px;}
      body,html {
      width: ${imgWidth}px; height: ${imgHeight}px;}`;

  const handleScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const contentHeight = event.nativeEvent.contentSize.height;
    const scrollViewHeight = event.nativeEvent.layoutMeasurement.height;
    const isScrolledToBottom = offsetY + scrollViewHeight >= contentHeight;

    if (isScrolledToBottom) {
      setShowButton(false);
    } else {
      setShowButton(true);
    }
  };

  const renderDetails = ({ item }) => {
    return (
      <View style={{ paddingHorizontal: 15 }}>
        <ZText style={{ color: "silver", fontSize: 13, fontWeight: "500" }}>
          {item.title}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 13,
          }}
        >
          {item.field}
        </ZText>
      </View>
    );
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => gotoSection(item.section)}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: "silver",
            fontSize: 14,
            fontWeight: "600",
            textAlign: "center",
          }}
        >
          {item.name}
        </ZText>
      </TouchableOpacity>
    );
  };

  const SectionHeadJust = ({ title, onPress }) => {
    return (
      <ZRow space style={[styles.sectionHead, { marginBottom: 10 }]}>
        <SectionTitle style={styles.sectionTitle} title={title} />
      </ZRow>
    );
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: "lightgray",
          marginVertical: 12,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const OnTimeStampAdded = (new_Item) => {
    ZConsole("Added Item ", new_Item);
    const arr = [...imgList];
    /*  const new_Item = {
       uri: img.uri,
       fileName: img.fileName,
       type: img.type,
       imageDateTime: ImageFileName,
       ftype: 'png',
       Id: Math.floor(Math.random() * 100) + 1,
     } */
    arr.push(new_Item);
    var photos = arr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);
    setIMGList(arr);
  };

  const handlePress = () => {
    setIsChecked(!isChecked);
  };

  const renderGatePassItem = ({ item }) => {
    return (
      <View style={{ flexDirection: "row", marginVertical: 5 }}>
        <Icon
          name={
            isChecked ? "checkbox-blank-outline" : "checkbox-marked-outline"
          }
          size={25}
          color={isChecked ? "green" : "gray"}
        />
        <View style={{ paddingLeft: 30 }}>
          <ZText>{item.name}</ZText>

          <ZText style={{ paddingVertical: 5 }}>{item.des}</ZText>
          <ZText>{item.Code}</ZText>
        </View>
      </View>
    );
  };

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: "white" }}>
        <Portal>
          <Modal style={{ justifyContent: "flex-end" }} visible={showGatePass}>
            <ScrollView style={{ height: "90%" }}>
              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  marginVertical: 15,
                  marginRight: 15,
                }}
                onPress={() => setShowGatePass(!showGatePass)}
              >
                <Ionicons name="close-circle" size={25} color={"white"} />
              </TouchableOpacity>

              <View
                style={{
                  backgroundColor: "white",
                  paddingVertical: 20,
                  borderTopRightRadius: 20,
                  borderTopLeftRadius: 20,
                  paddingHorizontal: 15,
                  //marginBottom:50
                }}
              >
                <ZText
                  style={{
                    //color: colors.text1,
                    fontSize: 18,
                    fontWeight: "bold",
                    paddingVertical: 10,
                  }}
                >
                  GatePass-in Item Selection
                </ZText>
                <TouchableOpacity
                  style={{ marginTop: 5 }}
                  onPress={handlePress}
                >
                  <FlatList
                    data={data}
                    renderItem={renderGatePassItem}
                    keyExtractor={(item, index) => " " + index}
                  />
                </TouchableOpacity>
                <ZText
                  style={{
                    //color: colors.text1,
                    fontSize: 18,
                    fontWeight: "bold",
                    paddingVertical: 20,
                  }}
                >
                  Vehicle/Driver Details
                </ZText>

                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Vehicle Type"}
                  mandatory={true}
                  onChangeText={setVehicleType}
                  value={vehicleType}
                  placeholder={"Type Vehicle Type"}
                />
                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Vehicle Modal"}
                  mandatory={true}
                  onChangeText={setVehicleModal}
                  value={vehicleModal}
                  placeholder={"Type Vehicle Modal"}
                />
                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Vehicle No"}
                  mandatory={true}
                  onChangeText={setVehicleNo}
                  value={vehicleNo}
                  placeholder={"Type Vehicle No"}
                />
                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Company"}
                  mandatory={true}
                  onChangeText={setCompany}
                  value={company}
                  placeholder={"Type Company"}
                />
                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Name"}
                  mandatory={true}
                  onChangeText={setName}
                  value={name}
                  placeholder={"Type Name"}
                />
                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Id"}
                  mandatory={true}
                  onChangeText={setDriverId}
                  value={driverId}
                  placeholder={"Type Id"}
                />
              </View>
            </ScrollView>
            <View style={{ backgroundColor: "white" }}>
              <SeperatorLine
                style={{ marginHorizontal: -15, marginVertical: 10 }}
              />
              <View style={{ paddingBottom: insets.bottom }}>
                <ZAppButton
                  style={{ marginVertical: 10, marginHorizontal: 15 }}
                  caption={"Submit"}
                  onPress={() => {
                    //  Validation();
                  }}
                />
              </View>
            </View>
          </Modal>
        </Portal>
        <View style={{ backgroundColor: colors.mainBackground }}>
          <FlatList
            data={sectionLine}
            renderItem={renderTitle}
            keyExtractor={(Item, index) => "section_line_" + index}
            horizontal={true}
            contentContainerStyle={{ paddingVertical: 10 }}
          />
        </View>
        <ScrollView
          onScroll={handleScroll}
          ref={scrollRefWO}
          contentContainerStyle={{}}
          style={{ flexGrow: 1, backgroundColor: colors.pagebackground }}
        >
          {/* MMGP Request Details */}
          <View
            onLayout={(event) =>
              (sectionAddress["MMGP Request Details"] =
                event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"MMGP Request Details"}
            />
            <FlatList
              data={arrayWorDetail.slice(0, 9)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          {/* GatePass Item */}
          <View
            onLayout={(event) =>
              (sectionAddress["GatePass-in Items"] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"GatePass-in Items"}
            />
            <FlatList
              data={arrayWorDetail.slice(9, 13)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>

          {/* Vehicle Details */}
          {/*  <View
            onLayout={(event) =>
              (sectionAddress["Vehicle/Driver Details"] =
                event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"Vehicle/Driver Details"}
            />
            <FlatList
              data={arrayWorDetail.slice(13, 19)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View> */}
          {/* Notes */}
          <View
            onLayout={(event) =>
              (sectionAddress["Notes"] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"Notes"}
            />
            <FlatList
              data={arrayWorDetail.slice(19, 20)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
          {/* Attachements */}
          <View
            onLayout={(event) =>
              (sectionAddress["Attachement"] = event.nativeEvent.layout.y)
            }
            style={{
              backgroundColor: colors.mainBackground,
              paddingVertical: 10,
              marginVertical: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontWeight: "800",
                paddingVertical: 10,
              }}
              title={"Attachement"}
            />
            <FlatList
              data={arrayWorDetail.slice(20, 21)}
              renderItem={renderDetails}
              keyExtractor={(Item, index) => "" + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
        </ScrollView>
        <Seperaterline />
        <ZAppButton
          style={{ marginHorizontal: 15, marginVertical: 10 }}
          caption={"Confirm GatePass-in"}
          onPress={() => setShowGatePass(!showGatePass)}
        />
      </View>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.mainBackground,
    //paddingHorizontal: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  sectionHead: {
    marginLeft: 15,
    marginRight: 5,
    marginTop: 20,
  },
});
