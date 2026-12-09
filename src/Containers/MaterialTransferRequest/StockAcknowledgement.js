import React, { useState, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { colors, Config, EndPoints } from "@/Config";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import moment from "moment";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SeperatorLine, ZAppButton, ZFldTextBox2 } from "@/Components/appComps";
import { Portal, Provider, Modal, Card } from "react-native-paper";
import SignatureScreens from "react-native-signature-canvas";
import RNFS from "react-native-fs";
import {
  apiMTRStaff,
  apiMTRStockChildSaveUpdate,
  apiMTRStockMasterSaveUpdate,
  apiMTRTransferChildList,
  apiMTRTransferMasterList,
  apiMTRPhotoDetails,
} from "@/Services/getDBData";
import {
  ZCommon,
  ZConsole,
  checkValidString,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import ReactNativeBlobUtil from "react-native-blob-util";
var signTechString = "";
let SignatureStockStatus = 0;
var Signature_File_Name;
let MTRReferenceId;
export default StockAcknowledgement = (props) => {
  const navigation = props.navigation;
  const { mTR_item } = props.route.params;
  const insets = useSafeAreaInsets();
  const [stafffCode, setStafffCode] = useState("");
  const [staffDetails, setStaffDetails] = useState({});
  const [details, setDetails] = useState(false);

  const [showTechModel, setshowTechModel] = useState(false);
  const [isTech, setIsTech] = useState(false);
  const [isTechAdded, setIsTechAdded] = useState(false);

  const [mTRMaster, setmTRMaster] = useState({});
  const [mTRChildList, setmTRChildList] = useState([]);
  const [description, setDescription] = useState(mTR_item.Remarks);
  const refTech = useRef();

  //Signature Pad Size and style
  const imgWidth = Config.devWidth * 0.9;
  const imgHeight = 150;
  const style = `.m-signature-pad {box-shadow: none; border: none; } 
      .m-signature-pad--body {border: none;background-color: white;}
      .m-signature-pad--footer {display: none; margin: 0px;}
      body,html {
      width: ${imgWidth}px; height: ${imgHeight}px;}`;
  //Signature Image Capture
  const handleOKTech = (signature) => {
    ZConsole("handleOKTech " + signature);
    signTechString = signature;
  };
  const handleClear = () => {
    setIsTech(false);
    refTech.current.clearSignature();
    SignatureStockStatus = 0;
    setIsTechAdded(false);
  };

  const handleConfirm = () => {
    //  setScrollEnabledFrom(true)
    SignatureStockStatus = 1;
    refTech.current.readSignature();
    setshowTechModel(false);
    setIsTech(true);
    setIsTechAdded(true);
  };

  const renderStockItems = ({ item }) => {
    return (
      <Card style={{ marginVertical: 4 }}>
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 10,
          }}
        >
          <View style={{ flexDirection: "row" }}>
            <View
              style={{
                flex: 0.9,
                justifyContent: "space-around",
                paddingHorizontal: 3,
              }}
            >
              <View style={{}}>
                <ZText style={styles.rateLable}>Item Name</ZText>
                <ZText style={styles.rateValue}>{item.Description}</ZText>
              </View>

              <View style={{}}>
                <ZText style={styles.rateLable}>Store</ZText>
                <ZText style={styles.rateValue}>{item.ToStore}</ZText>
              </View>
            </View>
            <View style={{ justifyContent: "center" }}>
              <View style={{}}>
                <ZText style={styles.rateLable}>Req.Qty</ZText>
                <ZText style={{ ...styles.rateValue, marginLeft: 5 }}>
                  {item.ReqQty}
                </ZText>
              </View>
              <View style={{ paddingVertical: 8 }}>
                <ZText style={styles.rateLable}>Tran.Qty</ZText>
                <ZText style={{ ...styles.rateValue, marginLeft: 5 }}>
                  {item.TansferQty}
                </ZText>
              </View>
              <View style={{}}>
                <ZText style={styles.rateLable}>Rec.Qty</ZText>
                <ZText style={{ ...styles.rateValue, marginLeft: 5 }}>
                  {item.ReceivedQty}
                </ZText>
              </View>
            </View>
          </View>
        </View>
      </Card>
    );
  };

  const loadChildList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: mTR_item.MaterialTransferId,
    };
    const response = await apiMTRTransferChildList(params);
    if (response && response.Status === "1") {
      if (response.MTRTransferChildList?.length) {
        setmTRChildList(response.MTRTransferChildList);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadMasterList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: mTR_item.MaterialTransferId,
    };
    const response = await apiMTRTransferMasterList(params);
    if (response && response.Status === "1") {
      if (response.MTRTransferMasterList?.length) {
        setmTRMaster(response.MTRTransferMasterList[0]);
      }
    }
    ZCommon.ShowLoading(false);
  };

  /* {
  "Error": null,
  "MTRStaffList": [
    {
      "StaffCode": "SG",
      "StaffId": "2612",
      "StaffName": "Security Guard"
    }
  ],
  "Message": "Success",
  "Status": "1"
} */
  const loadStaffDetails = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      StaffCode: stafffCode,
    };
    const response = await apiMTRStaff(params);
    if (response && response.Status === "1") {
      if (response.MTRStaffList?.length) {
        setStaffDetails(response.MTRStaffList[0]);
        setDetails(true);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const saveStockMaster = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: "0",
      MTRRequestId: mTR_item.MaterialRequestId,
      MTRTransferId: mTR_item.MaterialTransferId,
      StaffCode: staffDetails.StaffCode,
      Remarks: !isNullOrEmpty(description)
        ? description.replace(/\n/g, " ")
        : description,
    };
    const response = await apiMTRStockMasterSaveUpdate(params);
    if (response && response.Status === "1") {
      MTRReferenceId = response.MTRStockMasterId;
      saveStockChild(response.MTRStockMasterId);
    }
  };

  const saveStockChild = async (ID) => {
    var count = 0;
    for (let i = 0; i < mTRChildList.length; i++) {
      const params = {
        Id: "0",
        StockAcknowledgementId: ID,
        MTRRequestChildId: mTRChildList[i]["Id"],
        AcceptedQty: mTRChildList[i]["ReqQty"].replace(".00", ""),
      };
      const response = await apiMTRStockChildSaveUpdate(params);
      if (response && response.Status === "1") {
        count += 1;
        ZConsole("Count ", count);
      }
    }

    if (count > 0) {
      FilePathTech();
    }
  };

  const FilePathTech = () => {
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    const file_path = dirs.CacheDir + "/Signature_ACK.png";
    ZConsole("dirs.CacheDir", dirs.CacheDir);
    ZConsole("file_path", file_path);
    var image_data = signTechString.split("data:image/png;base64,");
    image_data = image_data[1];

    RNFS.writeFile(file_path, image_data, "base64")
      .then((success) => {
        ZConsole("FILE WRITTEN!\n" + file_path, success);
        onResizeTech(file_path);
      })
      .catch((error) => {
        ZConsole(JSON.stringify(error));
      });
  };

  // Resizing the Signature Image
  const onResizeTech = async (file_path) => {
    ZConsole("Path", file_path);
    Signature_File_Name =
      "ACK_" + moment().format("DDMMYYYYHHmmss") + "_signature_stock.png";
    ZConsole("Signature_File_Name ", Signature_File_Name);
    ReactNativeBlobUtil.fetch(
      "POST",
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: Signature_File_Name,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: "application/json",
        "Content-Type": "application/octet-stream",
      },
      ReactNativeBlobUtil.wrap(file_path)
    )
      .then((res) => {
        const json1 = res.json();
        ZConsole("Submit Media ", json1);
        if (
          json1 &&
          json1.Project?.Message === "Recieved the image on server"
        ) {
          ZConsole("Upload success");

          const params = {
            DocumentFileName: Signature_File_Name,
            IssueDate: moment().format("yyyy-MM-DD"),
            AttachDate: moment().format("yyyy-MM-DD"),
            FileSize: "0",
            FileType: "png",
            MasterId: mTR_item.MaterialRequestId,
            DocumentTypeId: "50",
            DocumentSource: "MTR Stock Acknowledgement",
            DocumentSourceId: "20",
            ReferenceId: MTRReferenceId,
          };
          ZConsole("Save Photo Data ", params);
          const response = apiMTRPhotoDetails(params);

          //   if (response && response.Status === '1') {
          ZCommon.ShowSnack("MTR Request Updated Successfully");
          props.navigation.pop();
          //  }
        }
      })
      .catch((err) => {
        ZConsole("Submit Media Error", err);
      });
    ZCommon.ShowLoading(false);
  };

  const onsubmit = async () => {
    if (SignatureStockStatus == 0) {
      ZCommon.ShowSnack("Please collect the Signature..!");
      return;
    }

    if (details === false) {
      ZCommon.ShowSnack("Please search the Staff Code..!");
      return;
    }

    await saveStockMaster();
  };

  const Validation = async () => {
    if (!checkValidString(stafffCode)) {
      ZCommon.ShowSnack("Please fill Staff Code !");
      return;
    }
    if (Object.keys(description).length == 0) {
      ZCommon.ShowSnack("Please fill the Remarks!");
      return;
    }
    await loadStaffDetails();
  };

  const PageData = async () => {
    await loadMasterList();
    await loadChildList();
  };

  useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <ScrollView
        keyboardShouldPersistTaps={"handled"}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={{ paddingHorizontal: 10, paddingVertical: 10 }}>
          {details ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingHorizontal: 10,
                paddingVertical: 10,
                backgroundColor: "#F4F8FB",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Ionicons name="person-outline" size={20} color={"gray"} />
                <ZText style={{ fontSize: 16, paddingLeft: 10 }}>
                  {staffDetails.StaffName}
                </ZText>
              </View>
            </View>
          ) : null}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 10,
              paddingVertical: 10,
              backgroundColor: "#F4F8FB",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="calendar-outline" size={18} color={"gray"} />
              <ZText style={{ fontSize: 14, paddingLeft: 10 }}>
                {moment(
                  mTRMaster.MaterialTRDate,
                  "YYYY-MM-DD h:mm:ss A"
                ).format("DD MMM yyyy")}
              </ZText>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="document-outline" size={18} color={"gray"} />
              <ZText style={{ fontSize: 14, paddingLeft: 10 }}>
                {mTRMaster.MaterialTRNo}
              </ZText>
            </View>
          </View>

          <FlatList
            data={mTRChildList}
            renderItem={renderStockItems}
            keyExtractor={(item, index) => "" + index}
            // contentContainerStyle={{
            //     flexGrow: 1,
            // }}
          />
          <TouchableOpacity
            style={{
              backgroundColor: "transparent",
              padding: 5,
              flexDirection: "row",
              alignItems: "center",
              marginTop: 10,
              justifyContent: "space-between",
            }}
            onPress={() => {
              setshowTechModel(true), setIsTech(false);
            }}
          >
            <ZText
              style={{
                fontSize: 16,
                color: colors.button,
              }}
            >
              Add Signature
              <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
            </ZText>
            {isTech ? (
              <Icon
                style={{ marginRight: 5 }}
                name={"checkbox-marked-outline"}
                size={20}
                color={colors.green}
              />
            ) : null}
          </TouchableOpacity>

          <ZFldTextBox2
            style={{ backgroundColor: colors.textbackgroundclr }}
            label={"Remarks"}
            mandatory={true}
            onChangeText={setDescription}
            value={description}
            placeholder={"Type Remarks"}
          />

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 10,
            }}
          >
            <TextInput
              // keyboardType=''
              // maxLength={5}
              placeholder="Staff Code"
              placeholderTextColor={"gray"}
              onChangeText={(txt) => setStafffCode(txt)}
              value={stafffCode}
              style={{
                borderWidth: 1,
                width: "50%",
                textAlign: "center",
                borderColor: colors.borderclr,
                fontFamily: Config.font.regular,
                paddingHorizontal: 15,
                paddingVertical: 7,
                borderRadius: 5,
                backgroundColor: colors.textbackgroundclr,
                color: colors.black,
              }}
            ></TextInput>
            <View style={{ width: 5 }} />

            <ZAppButton
              style={{ width: "50%" }}
              caption={"Find"}
              onPress={() => Validation()}
            />
          </View>
        </View>
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          onPress={() => onsubmit()}
          style={{ marginHorizontal: 15, marginVertical: 10 }}
          caption={"Submit"}
        />
      </View>
      <Portal>
        <Modal
          style={{ justifyContent: "center", paddingHorizontal: 10 }}
          visible={showTechModel}
        >
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 10,
              paddingHorizontal: 10,
              borderRadius: 20,
            }}
          >
            {/* {isCheckedTech ? ( */}
            <>
              <ZText
                style={{
                  fontSize: 16,
                  marginTop: 10,
                  // color: colors.text1,
                  //width: '70%',
                }}
              >
                Technicans Signature
                <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
              </ZText>
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  marginVertical: 10,
                  // paddingHorizontal: 15,
                }}
              >
                <View
                  style={{
                    borderRadius: 4,
                    borderWidth: 2,
                    borderColor: colors.fldBorder,
                    height: 140,
                    width: "100%",
                  }}
                >
                  <SignatureScreens
                    ref={refTech}
                    backgroundColor="#ffffff"
                    onOK={handleOKTech}
                    webStyle={style}
                  />
                </View>
                <View
                  style={{
                    width: "100%",
                  }}
                >
                  <View
                    style={{
                      marginTop: 10,
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <TouchableOpacity
                      style={{
                        backgroundColor: colors.button,
                        borderRadius: 5,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        elevation: 1,
                      }}
                      onPress={() => handleClear()}
                    >
                      <ZText style={{ color: colors.white }}>Clear</ZText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        backgroundColor: colors.button,
                        borderRadius: 5,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        elevation: 1,
                      }}
                      onPress={() => handleConfirm()}
                    >
                      <ZText style={{ color: colors.white }}>Confirm</ZText>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  rateLable: {
    color: colors.txtColor,
    marginTop: 3,
    fontSize: 12,
  },
  rateValue: {
    fontSize: 12,
    color: colors.black,
    marginTop: 3,
  },
  placeholderStyles: {
    color: "#A9AFB3",
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: "lightgray",
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: "#ECEFF1",
  },
});
