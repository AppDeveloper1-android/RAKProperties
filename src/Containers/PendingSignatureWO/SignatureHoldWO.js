import React, { useState, useEffect, useRef } from "react";
import {
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Modal, Provider } from "react-native-paper";
import { ZText } from "@/Components/zComps";
import { ZAppButton, SeperatorLine, ZFormField } from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import { Dropdown } from "react-native-element-dropdown";
import { ZConsole, ZCommon, isNullOrEmpty } from "@/Services/zFunctions";
import {
  apiPendingSignature,
  apiSignatureUpdate,
  apisavePhotoDetails,
} from "@/Services/getDBData";
import SignatureScreens from "react-native-signature-canvas";
import moment from "moment";
//Image Upload
import ReactNativeBlobUtil from "react-native-blob-util";
import RNFS from "react-native-fs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
//Image Resize
import NewRequest from "../NewRequest";
var data1 = null;
let SignatureStatus = 0;
var signString = "";
var Signature_File_Name;

var WOID = "";
var StatusID = "";
var selectedCount;
var uploadedCount;
var WOStatusCount;

let ClientContractId = "";

const searchColumns = [
  "BaseUnitId",
  "WONo",
  "WOId",
  "ScheduledDate",
  "CustomerContract",
  "Location",
  "Asset",
  "FaultCode",
  "FaultCategoryCode",
  "BaseUnitName",
];

export default SignatureHoldWO = (props) => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  // const [count, setCount] = useState(WOcount)
  const [loading, setLoading] = useState(false);
  const [rawData, setRawData] = useState([]);
  const [listRaw, setListRaw] = useState([]);
  const [sqry, setSqry] = useState("");

  const [IsDisable, setIsDisable] = useState(false);
  /* Complete remarks State */
  const [completeRemarks, setCompleteRemarks] = useState("");
  /* Rating */
  const [rating, setRating] = useState(0);
  /* Pending Signature Popup */
  const [signaturePopup, setSignaturePopup] = useState(false);

  const [reportedBy, setReportedBy] = useState([]);
  const [selectedReportedBy, setSelectedReportedBy] = useState({});

  //Signature Pad Size and style
  const imgWidth = Config.devWidth * 0.9;
  const imgHeight = 150;
  const style = `.m-signature-pad {box-shadow: none; border: none; } 
        .m-signature-pad--body {border: none;background-color: white;}
        .m-signature-pad--footer {display: none; margin: 0px;}
        body,html {
        width: ${imgWidth}px; height: ${imgHeight}px;}`;
  /* Signature Scroll enable state and reference */
  const ref = useRef();
  const [scrollEnabled, setScrollEnabled] = useState(true);

  /*Work Order Customer History */
  const loadPendingSignature = async () => {
    setRawData([]);
    setListRaw([]);
    setLoading(true);
    ZCommon.ShowLoading(true);

    ZConsole("calling Signature api");
    const response = await apiPendingSignature();

    ZConsole("response ", JSON.stringify(response));
    if (response && response.Workorder[0]?.WorkorderList?.length) {
      data1 = response;
      const arr = response.Workorder[0].WorkorderList;
      // Count = response.Workorder[0].WorkorderList.length

      const arr2 = arr.map((ele) => {
        let newField;
        searchColumns.forEach((clm) => (newField = newField + ele[clm] + " "));
        const obj = {
          ...ele,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });

      setRawData(arr2);
      setListRaw(arr2);
    } else {
      ZCommon.ShowSnack("No Data Found");
    }

    setLoading(false);
    ZCommon.ShowLoading(false);
  };

  const updateObject = (name, updatedObject) => {
    const updateArray = rawData.map((item) => {
      if (item.WOId === name) {
        ZConsole(item.WOId);
        return { ...item, ...updatedObject };
      }
      return item;
    });

    setRawData(updateArray);
    setListRaw(updateArray);
  };

  const searchInList = (txt) => {
    setSqry(txt);

    if (txt.trim().length < 1) {
      setRawData(listRaw);
      return;
    }

    txt = txt.toLowerCase();

    const arr = listRaw.filter((ele) =>
      ele.searchField.toLowerCase().includes(txt),
    );

    setRawData(arr);
  };
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.DeleteFlag === "true"
            ? updateObject(item.WOId, { DeleteFlag: "false" })
            : updateObject(item.WOId, { DeleteFlag: "true" });
        }}
        style={{
          paddingHorizontal: 15,
          paddingVertical: 10,
          marginVertical: 5,
          backgroundColor: "white",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText style={{ fontSize: 10, fontFamily: Config.font.regular }}>
              WO#
            </ZText>
            <ZText style={{ paddingLeft: 10, fontFamily: Config.font.bold }}>
              {item.WONo}
            </ZText>
          </View>

          <Ionicons
            style={{ marginRight: 10 }}
            name={
              item.DeleteFlag === "true"
                ? "radio-button-on-outline"
                : "radio-button-off-outline"
            }
            size={20}
            color={item.DeleteFlag === "true" ? colors.button : colors.black}
          />
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={"gray"} />
          <ZText
            style={{
              fontSize: 14,
              paddingLeft: 10,
              fontFamily: Config.font.regular,
            }}
          >
            {item.ScheduledDate}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            // alignItems: 'center',
            paddingVertical: 5,
          }}
        >
          <Ionicons
            style={{ marginTop: 5 }}
            name="location-outline"
            size={14}
            color={"gray"}
          />
          <ZText
            style={{
              fontSize: 14,
              paddingLeft: 10,
              fontFamily: Config.font.regular,
            }}
          >
            {item.Location}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingVertical: 5,
          }}
        >
          <Ionicons name="map-outline" size={13} color={"gray"} />
          <ZText
            style={{
              fontSize: 14,
              paddingLeft: 10,
              fontFamily: Config.font.regular,
            }}
          >
            {item.CustomerContract}
          </ZText>
        </View>
      </TouchableOpacity>
    );
  };

  const ValidationBaseUnit = async () => {
    var baseUnitId = "";
    ClientContractId = "";
    var check = false;
    ZConsole("techData", rawData);
    for (let i = 0; i < rawData.length; i++) {
      if (rawData[i].DeleteFlag === "true") {
        check = true;
        if (baseUnitId === "") {
          baseUnitId = rawData[i].BaseUnitId;
          ClientContractId = rawData[i].ClientContractId;
          //   check = true
        } else {
          //  baseUnitId = baseUnitId + ',' + rawData[i].BaseUnitId
          if (baseUnitId === rawData[i].BaseUnitId) {
            // ZCommon.ShowSnack('Equal')
            //   check = true
          } else {
            ZCommon.ShowSnack(
              "Please choose the Workorders that are associated to the same baseunit, as some of them have different baseunits",
            );
            return;
          }
        }
      }
    }

    //ZConsole('Member Status',check )

    if (check) {
      // ZConsole('Member Status',check )
      //  setShowRemoveModal(true)
      //   ZCommon.ShowSnack('Success')
      setSignaturePopup(true);
      setIsDisable(true);
    } else {
      ZCommon.ShowSnack("Please select one item to proceed !");
      return;
    }
  };

  const ValidationProperty = async () => {
    var propertyId = "";
    ClientContractId = "";
    var check = false;
    ZConsole("techData", rawData);
    for (let i = 0; i < rawData.length; i++) {
      if (rawData[i].DeleteFlag === "true") {
        check = true;
        if (propertyId === "") {
          propertyId = rawData[i].PropertyId;
          ClientContractId = rawData[i].ClientContractId;
          //   check = true
        } else {
          //  propertyId = propertyId + ',' + rawData[i].PropertyId
          if (propertyId === rawData[i].PropertyId) {
            // ZCommon.ShowSnack('Equal')
            //   check = true
          } else {
            ZCommon.ShowSnack(
              "Please choose the Workorders that are associated to the same property, as some of them have different property",
            );
            return;
          }
        }
      }
    }

    //ZConsole('Member Status',check )

    if (check) {
      // ZConsole('Member Status',check )
      //  setShowRemoveModal(true)
      //   ZCommon.ShowSnack('Success')
      setSignaturePopup(true);
      setIsDisable(true);
    } else {
      ZCommon.ShowSnack("Please select one item to proceed !");
      return;
    }
  };

  /* Rating Compoundent */
  const Star = ({ filled, onPress }) => (
    <TouchableOpacity style={{ marginLeft: 15 }} onPress={onPress}>
      <Ionicons
        name={filled ? "star" : "star-outline"}
        size={30}
        color="#00838F"
      />
    </TouchableOpacity>
  );

  //Signature Image Capture
  const handleOK = (signature) => {
    ZConsole("handleOK " + signature);
    signString = signature;
  };

  const handleRating = (value) => {
    setRating(value);
  };

  const VaildationCompleted = async () => {
    selectedCount = 0;
    uploadedCount = 0;
    WOStatusCount = 0;
    ZConsole("Rating", rating);

    if (Object.keys(selectedReportedBy).length == 0) {
      ZCommon.ShowSnack("Please fill Reviewed By !");
      return;
    }

    if (completeRemarks.trim().length == 0) {
      ZCommon.ShowSnack("Please enter the remarks");
      return;
    }
    if (rating == 0) {
      ZCommon.ShowSnack("Please provide the Customer Rating details");
      return;
    }
    if (SignatureStatus == 0) {
      ZCommon.ShowSnack("Please collect the Customer Signature");
      return;
    }

    ZConsole("Complete Validation done success");

    await VaildationCompletedFrom();
  };

  const call_SignatureStatus = async () => {
    for (let i = 0; i < rawData.length; i++) {
      if (rawData[i].DeleteFlag === "true") {
        WOID = rawData[i].WOId;
        StatusID = rawData[i].StatusId;
        const params = {
          WorkorderId: rawData[i].WOId,
          ReviewedBy: NewRequest.ReportedBy.ContactId,
          Rating: rating,
          Remarks: !isNullOrEmpty(completeRemarks)
            ? completeRemarks.replace(/\n/g, " ")
            : completeRemarks,
          StatusId: rawData[i].StatusId,
        };

        ZConsole("call_SignatureStatus Params ", params);
        const response = await apiSignatureUpdate(params);

        if (response) {
          const obj = response.UpdateWorkOrderCustomerFeedback.Status;
          if (obj) {
            WOStatusCount = WOStatusCount + 1;

            if (WOStatusCount === selectedCount) {
              ZCommon.ShowLoading(false);
              setSignaturePopup(false);
              setIsDisable(false);
              await loadPendingSignature();
              ZCommon.ShowSnack("Successfully Updated Customer Signature");
            }
          }
        }
      }
    }
  };

  const VaildationCompletedFrom = async () => {
    ZCommon.ShowLoading(true);

    selectedCount = 0;
    uploadedCount = 0;
    WOStatusCount = 0;

    for (let i = 0; i < rawData.length; i++) {
      if (rawData[i].DeleteFlag === "true") {
        selectedCount = selectedCount + 1;
      }
    }
    const signFilePath = await offlineSaveSignature();

    for (let i = 0; i < rawData.length; i++) {
      if (rawData[i].DeleteFlag === "true") {
        rawData[i].WOId;
        rawData[i].StatusId;

        Signature_File_Name =
          rawData[i].WOId +
          "_bulk_WO_" +
          moment().format("DDMMYYYYHHmmssA") +
          "_signature.png";

        await ReactNativeBlobUtil.fetch(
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
          ReactNativeBlobUtil.wrap(signFilePath),
        )
          .then((res) => {
            const json1 = res.json();

            if (
              json1 &&
              json1.Project?.Message === "Recieved the image on server"
            ) {
              ZConsole("PostImage ", json1);
              SavePhotoDetails(rawData[i].WOId, Signature_File_Name);
            }
          })
          .catch((err) => {
            ZConsole("Submit Media Error", err);
          });
      }
    }
  };

  const SavePhotoDetails = async (fwO, fName) => {
    const params = {
      WorkOrderId: fwO,
      DocumentTypeId: "RM",
      DocumentSource: "Signature",
      DocumentSourceId: "10",
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format("yyyy-MM-DD"),
      AttachDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: "png",
      StatusId: "7",
      WOTaskId: "0",
    };
    ZConsole("apisavePhotoDetails Params ", params);
    const response = await apisavePhotoDetails(params);
    if (response.Status === "1") {
      uploadedCount = uploadedCount + 1;
      if (uploadedCount === selectedCount) {
        await call_SignatureStatus();
      }
    }
  };

  const offlineSaveSignature = () => {
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    const file_path = dirs.CacheDir + "/Signature.png";
    ZConsole("dirs.CacheDir", dirs.CacheDir);

    ZConsole("file_path", file_path);
    var image_data = signString.split("data:image/png;base64,");
    image_data = image_data[1];
    // ZConsole('image_data ', image_data)

    return RNFS.writeFile(file_path, image_data, "base64")
      .then((success) => {
        ZConsole("FILE WRITTEN!\n" + file_path, success);
        //  onResize(file_path)
        return file_path;
      })
      .catch((error) => {
        ZConsole(" RNFS.writeFile error", JSON.stringify(error));
        return null;
      });
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadPendingSignature();
  };

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener("focus", () => {
      if (Config.CompanyType === "FMD") {
        if (NewRequest.isEnabled) {
          setReportedBy([NewRequest.ReportedBy]);
          setSelectedReportedBy(NewRequest.ReportedBy);
        }
      } else {
        if (!isNullOrEmpty(Config.userInfo.ContactId)) {
          NewRequest.ReportedBy = {
            ContactId: Config.userInfo.ContactId,
            ContactName: Config.userInfo.ContactName,
            ContactTypeid: Config.userInfo.ContactTypeid,
            Email: Config.userInfo.ContactsEmail,
            MobileNumber: Config.userInfo.ContactsMobileNumber,
          };
          setReportedBy([NewRequest.ReportedBy]);
          setSelectedReportedBy(NewRequest.ReportedBy);
        }
      }
    });
    return willFocusSubscription;
  }, [navigation]);

  useEffect(() => {
    PageData();
  }, []);

  if (loading) {
    return <View></View>;
  }

  if (!data1) {
    return <View></View>;
  }

  return (
    <Provider>
      <View style={{ backgroundColor: "#ecf0f1", flex: 1 }}>
        <View style={{ paddingHorizontal: 15, backgroundColor: "white" }}>
          <View
            style={{
              borderWidth: 1,
              borderColor: "lightgray",
              borderRadius: 5,
              flexDirection: "row",
              alignItems: "center",
              paddingLeft: 10,
              marginTop: 15,
              marginBottom: 10,
              backgroundColor: colors.textbackgroundclr,
              //  width: 300,
            }}
          >
            <Ionicons name="search-outline" size={20} color={colors.button} />

            <TextInput
              style={{
                marginLeft: 5,
                paddingVertical: 5,
                flex: 1,
                fontFamily: Config.font.regular,
                color: colors.black,
              }}
              value={sqry}
              onChangeText={searchInList}
              placeholderTextColor={"grey"}
              placeholder={"Search any Workorder"}
            />
          </View>
        </View>

        <SeperatorLine />
        <FlatList
          data={rawData}
          renderItem={renderItem}
          keyExtractor={(item, index) => "" + index}
        />
      </View>

      {IsDisable ? null : (
        <View style={{ paddingBottom: insets.bottom }}>
          <View
            style={{
              height: 1,
              backgroundColor: "lightgray",
            }}
          />

          <ZAppButton
            style={{ marginHorizontal: 15, marginVertical: 10 }}
            caption={"Submit"}
            onPress={() => {
              // IsReviewPending
              //1 -> property
              //2 -> Baseunit
              if (Config.IsReviewPending === "1") {
                ValidationProperty();
              } else if (Config.IsReviewPending === "2") {
                ValidationBaseUnit();
              }
            }}
          />
        </View>
      )}

      <Modal style={{ justifyContent: "center" }} visible={signaturePopup}>
        <TouchableOpacity
          style={{
            alignItems: "flex-end",
            marginBottom: 15,
            marginRight: 15,
          }}
          onPress={() => {
            setSignaturePopup(!signaturePopup), setIsDisable(false);
          }}
        >
          <Ionicons name="close-circle" size={25} color={"white"} />
        </TouchableOpacity>
        <View
          style={{
            backgroundColor: "white",
            paddingVertical: 20,
            paddingHorizontal: 15,
            marginHorizontal: 10,
            borderRadius: 20,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText
              style={{
                //  marginTop: 10,
                fontFamily: Config.font.bold,
                fontSize: 18,
              }}
            >
              Customer Signature
            </ZText>
            <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
          </View>

          <TouchableOpacity
            onPress={() => {
              props.navigation.navigate("ReportedBySearch", {
                reportFrom: "1",
                ClientContractId: ClientContractId,
              });
            }}
          >
            <ZFormField
              mt={5}
              label={"Reviewed By"}
              mandatory={true}
              valueField={
                <Dropdown
                  disable={true}
                  selectedTextStyle={styles.selectedStyle}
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
                  labelField="ContactName"
                  searchField="ContactName"
                  valueField="ContactId"
                  placeholder={"Select Reviewed By"}
                  data={reportedBy}
                  value={selectedReportedBy}
                  onChange={(item) => {
                    NewRequest.ReportedBy = item;
                    setSelectedReportedBy(item);
                  }}
                />
              }
            />
          </TouchableOpacity>

          <TextInput
            textAlignVertical="top"
            placeholder={"Write Remarks"}
            placeholderTextColor={"gray"}
            multiline={true}
            numberOfLines={2}
            onChangeText={setCompleteRemarks}
            value={completeRemarks}
            style={{
              marginBottom: 10,
              marginTop: 15,
              paddingHorizontal: 8,
              borderWidth: 0.5,
              borderColor: "silver",
              borderRadius: 5,
              color: colors.black,
              backgroundColor: colors.textbackgroundclr,
              height: 100,
              fontFamily: Config.font.regular,
            }}
          />
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 10,
            }}
          >
            <Star filled={rating >= 1} onPress={() => handleRating(1)} />
            <Star filled={rating >= 2} onPress={() => handleRating(2)} />
            <Star filled={rating >= 3} onPress={() => handleRating(3)} />
            <Star filled={rating >= 4} onPress={() => handleRating(4)} />
            <Star filled={rating >= 5} onPress={() => handleRating(5)} />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <ZText
              style={{
                fontSize: 13,
                // color: colors.text1,
                //width: '70%',
              }}
            >
              Customer Signature
            </ZText>
            <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
          </View>
          <View
            style={{
              flexDirection: "row",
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
                backgroundColor="#ffffff"
                ref={ref}
                onBegin={() => setScrollEnabled(false)}
                onEnd={() => {
                  setScrollEnabled(true);
                  SignatureStatus = 1;
                  ZConsole("On End ", ref.current.readSignature());
                }}
                onOK={handleOK}
                webStyle={style}
              />
            </View>
          </View>
          <ZAppButton
            caption={"Submit"}
            onPress={() => {
              //setSignaturePopup(false)

              VaildationCompleted();
            }}
          />
        </View>
      </Modal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    //  marginVertical: 3,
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
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
