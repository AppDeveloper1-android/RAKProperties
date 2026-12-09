import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  Alert,
} from "react-native";
import {
  ZFormField,
  ZAppButton,
  SeperatorLine,
  ZFldTextBox2,
} from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {
  apiGetNoteTypeList,
  apiPaymentType,
  apiReceiptMaster,
  apiReceiptSettlement,
  apiGetInvoicelistbycustomer,
  apisavePhotoDetails,
  apiSkipPayment,
} from "@/Services/getDBData";
import { colors, Config, EndPoints } from "@/Config";
import { ZText } from "@/Components/zComps";
import {
  ZConsole,
  ZCommon,
  isNullOrEmpty,
  mediaCamera,
  is_DeleteFile,
  checkValidString,
} from "@/Services/zFunctions";
import { Portal, Provider, Modal } from "react-native-paper";
import Ionicons from "react-native-vector-icons/Ionicons";
import { FlatList } from "react-native-gesture-handler";
import moment from "moment";
import ZPhotos from "@/Components/ZPhotos";
//Image Upload
import ReactNativeBlobUtil from "react-native-blob-util";
import RNFS from "react-native-fs";

var img_count_uploaded = 0;
var post_count_uploaded = 0;
let Total = 0;
let TypeOfWorkOrder;
let msg;
const Receipt = (props) => {
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const insets = useSafeAreaInsets();
  const [showReceipt, setShowReceipt] = useState(false);
  const [description, setDescription] = useState("");
  const [paymentType, setPaymentType] = useState([]);
  const [selectePaymentType, setSelectePaymentType] = useState({});
  const [receiptList, setReceiptList] = useState([]);
  const [totalReceipt, setTotalReceipt] = useState(0);

  const [invoiceDetails, setInvoiceDetails] = useState("");
  const [photosList, setPhotosList] = useState([]);
  const [imgList, setIMGList] = useState([]);
  const [showPhoto, setShowPhoto] = useState(false);

  const [showSkipPayment, setShowSkipPayment] = useState(false);

  /* Work Order Type */
  const arrWOType = [
    { woType: "Reactive Maintenance", value: "RM" },
    { woType: "Preventive Maintenance", value: "PPM" },
    { woType: "Soft Services", value: "SS" },
  ];

  const ReceiptDetails = (props) => {
    return (
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          paddingVertical: 3,
          paddingHorizontal: 5,
        }}
      >
        <View style={{ flex: 1 }}>
          <ZText style={{ fontSize: 14 }}>{props.label}</ZText>
        </View>

        <View style={{}}>
          <ZText style={{ fontSize: 14, color: colors.button }}>
            {props.value}
          </ZText>
        </View>
      </View>
    );
  };

  const updateReceipt = (Id, updatedObject) => {
    const updateArray = receiptList.map((item) => {
      if (item.Id === Id) {
        return { ...item, ...updatedObject };
      }
      return item;
    });
    ZConsole("updateArray ", updateArray);
    const totalAmount = updateArray
      .filter((item) => item.DeleteFlag === "true")
      .reduce((sum, item) => sum + parseFloat(item.Amount), 0)
      .toFixed(2);

    ZConsole(totalAmount); // Output: 274.00
    setTotalReceipt(totalAmount);
    setReceiptList(updateArray);
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          item.DeleteFlag === "true"
            ? updateReceipt(item.Id, { DeleteFlag: "false" })
            : updateReceipt(item.Id, { DeleteFlag: "true" });
        }}
        style={{
          marginTop: 5,
          paddingVertical: 8,
          paddingHorizontal: 5,
          flexDirection: "row",
          justifyContent: "center",
          backgroundColor: "#fff",
          borderRadius: 5,
        }}
      >
        <View>
          <Icon
            style={{ marginRight: 5, marginTop: 3 }}
            name={
              item.DeleteFlag === "true"
                ? "checkbox-marked-outline"
                : "checkbox-blank-outline"
            }
            size={25}
            color={item.DeleteFlag === "true" ? colors.button : colors.black}
          />
        </View>
        <View style={{ flex: 1 }}>
          <ReceiptDetails label={item.InvoiceNo} value={item.InvoiceDate} />
          <ReceiptDetails label={item.Details} value={item.Amount} />

          <View
            style={{
              flexDirection: "row",
              marginVertical: 6,
            }}
          >
            <View style={{ flex: 2 }}></View>
            <ZText
              style={{
                color: colors.bgColor,
              }}
            >
              AED
            </ZText>
            <ZText
              style={{
                paddingHorizontal: 10,
                // alignItems: "flex-center",
                //flex: 1,
                //justifyContent: "flex-end",
                //  fontSize:16
              }}
            >
              {item.DeleteFlag === "true" ? item.Amount : "0.00"}
            </ZText>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      { text: "Yes", onPress: () => delete2(name) },
    ]);
  };

  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    ZConsole("File Name URL " + imgList[index].uri);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);

    var photos = temparr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgList,
      Page: "2",
      item_index: index,
    });
  };

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "NR_" + moment().format("DDMMYYYYHHmmssA") + ".png";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: "png",
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };

      props.navigation.navigate("imageTimeStamp", {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;
    }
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

  const Validation = () => {
    //setShowReceipt(true);
    const hasDeleteFlagTrue = receiptList.some(
      (item) => item.DeleteFlag === "true"
    );

    // ZConsole(hasDeleteFlagTrue); // Output: true
    if (!hasDeleteFlagTrue) {
      ZCommon.ShowSnack("Please insert one Amount");
      return;
    } /*  else {
      ZCommon.ShowSnack("Please insert one Amount");
    } */

    const concatenatedDetails = receiptList
      .filter((item) => item.DeleteFlag === "true")
      .map((item) => item.Details)
      .join(", ");

    ZConsole(concatenatedDetails);
    setInvoiceDetails(concatenatedDetails);

    setShowReceipt(true);
  };

  const submitMedia = async () => {
    img_count_uploaded = 0;
    post_count_uploaded = 0;

    if (imgList.length < 1) {
      return 0;
    }
    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]["uri"];
      const imageDateTime = imgList[i]["imageDateTime"];
      const fileName = imgList[i]["fileName"];
      const fileTypes = imgList[i]["type"];
      const ftype = imgList[i]["ftype"];

      ZConsole("fileTypes ", fileTypes);
      ZConsole("imageDateTime ", imageDateTime);
      ZConsole("fileUri ", fileUri);
      ZConsole("fileName ", fileName);
      // const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)
      ZConsole("ReactNativeBlobUtil");
      ZConsole("FileName ", imageDateTime);
      ReactNativeBlobUtil.fetch(
        "POST",
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: imageDateTime,
          SessionId: Config.deviceID,
          Token: Config.Token,
          DeviceName: Config.DeviceName,
          IPAddress: Config.IpAddress,
          UniqueReferenceKey: Config.deviceID,
          Accept: "application/json",
          "Content-Type": "application/octet-stream",
        },
        ReactNativeBlobUtil.wrap(fileUri)
      )
        .then((res) => {
          const json1 = res.json();
          ZConsole("Submit Media ", json1);
          if (
            json1 &&
            json1.Project?.Message === "Recieved the image on server"
          ) {
            ZConsole("Upload success");
            post_count_uploaded = post_count_uploaded + 1;

            ZConsole("Upload success");
            ZConsole("post_count_uploaded ", post_count_uploaded);
            ZConsole("imgList.length ", imgList.length);
            /* */
            SavePhotoDetails(imageDateTime, ftype);
          }
        })
        .catch((err) => {
          ZConsole("Submit Media Error", err);
        });
    }
  };

  const SavePhotoDetails = async (fName, ftype) => {
    ZConsole("fName ", fName);
    ZConsole("ftype ", ftype);
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: TypeOfWorkOrder,
      DocumentSource: "Receipt",
      DocumentSourceId: Config.ReceiptSourceId,
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format("yyyy-MM-DD"),
      AttachDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: ftype,
      StatusId: "0",
      WOTaskId: "0",
    };
    ZConsole("Save Photo Data ", params);
    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === "1") {
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole("img_count_uploaded ", img_count_uploaded);
        ZConsole(" imgList.length ", imgList.length);

        if (img_count_uploaded === imgList.length) {
          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]["uri"]);
          }

          if (post_count_uploaded === imgList.length) {
            ZConsole("Successfully updated SavePhotosInfo");

            setShowReceipt(false);
            setSelectePaymentType({});
            setDescription("");
            setTotalReceipt(0);
            setIMGList([]);
            setPhotosList([]);
            ZCommon.ShowSnack(msg);
            await reloadInvoice(work_order_item.ClientContractId);
          }
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const VaildationCollection = async () => {
    Total = receiptList.filter((item) => item.DeleteFlag === "true").length;

    ZConsole(Total); // Output: 2

    if (!selectePaymentType || Object.keys(selectePaymentType).length < 1) {
      ZCommon.ShowSnack("Please select the appropriate Payment Type");
      return 0;
    }

    if (!checkValidString(description)) {
      ZCommon.ShowSnack("Please enter the remarks");
      return;
    }

    ZCommon.ShowLoading(true);
    let ReceiptId = "";
    const params = {
      ClientId: work_order_item.ClientId,
      PaymentMode: selectePaymentType.Id,
      Amount: totalReceipt,
      IMEI: "0",
      ChequeDate: moment().format("yyyy-MM-DD"),
      ChequeNo: "0",
      Bank: "0",
      Remarks: !isNullOrEmpty(description)
        ? description.replace(/\n/g, " ")
        : description,
      WorkOrderId: work_order_item.WOId,
      StatusId: work_order_item.StatusId,
      IsCreditAvailable: work_order_item.IsCreditAvailable,
      IsCreditHold: work_order_item.IsCreditHold,
      OrderRef: "Tech_" + Math.floor(Math.random() * 100) + 1,
      TransactionRefNo: "",
    };

    ZConsole("Receipt Params ", params);

    const response = await apiReceiptMaster(params);

    ZConsole("Receipt response ", response);
    if (response && response?.Expense?.ResponseStatus === "Success") {
      ReceiptId = response.Expense?.Id;
      await ReceiptSettlement(ReceiptId);
    } else {
      ZCommon.ShowLoading(false);
    }
  };

  /* {
  "Error": null,
  "Expense": {
    "ReceiptSettlement": [
      {
        "Id": "11",
        "Receiptno": "REC/2023/PR/1000015"
      }
    ]
  },
  "Message": "Success",
  "Status": "1"
} */
  const ReceiptSettlement = async (Ids) => {
    var set_count = 0;
    for (let i = 0; i < receiptList.length; i++) {
      if (receiptList[i].DeleteFlag === "true") {
        set_count = set_count + 1;

        const params_settlement = {
          Id: Ids,
          Amount: receiptList[i].Amount,
          Invoiceno: receiptList[i].InvoiceNo,
          InvoiceId: receiptList[i].Id,
          LineNo: set_count,
        };

        ZConsole("Settlement Params ", params_settlement);

        const respSettlement = await apiReceiptSettlement(params_settlement);
        if (
          respSettlement &&
          respSettlement?.Expense?.ReceiptSettlement?.length
        ) {
          if (Total === set_count) {
            const Receiptno =
              respSettlement?.Expense?.ReceiptSettlement[0].Receiptno;

            msg = "Receipt No " + Receiptno + " generated successfully.";
            // ZCommon.ShowSnack(msg);

            if (imgList.length > 0) {
              submitMedia();
            } else {
              setShowReceipt(false);
              setSelectePaymentType({});
              setDescription("");
              setTotalReceipt(0);
              setIMGList([]);
              setPhotosList([]);
              ZCommon.ShowSnack(msg);

              await reloadInvoice(work_order_item.ClientContractId);
            }
          }
        }

        ZConsole("Settlement ", respSettlement);
      }
    }

    ZCommon.ShowLoading(false);
  };

  const reloadInvoice = async (ClientContractId) => {
    setReceiptList([]);
    ZCommon.ShowLoading(true);

    const params = {
      ClientId: work_order_item.ClientId,
      ClientContractId: ClientContractId,
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiGetInvoicelistbycustomer(params);
    if (
      response &&
      response?.Status === "1" &&
      response?.CustomerInvoiceDetail?.length
    ) {
      var arrReceipt = response?.CustomerInvoiceDetail;
      if (arrReceipt) {
        arrReceipt = arrReceipt.map((ele) => {
          return { ...ele, DeleteFlag: "false" };
        });

        ZConsole("Current Array ", arrReceipt);
        setReceiptList(arrReceipt);
      }
    } else {
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadReceipt();
    await loadPaymentType();
  };

  const loadReceipt = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      ClientId: work_order_item.ClientId,
      ClientContractId: work_order_item.ClientContractId,
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiGetInvoicelistbycustomer(params);
    if (
      response &&
      response?.Status === "1" &&
      response?.CustomerInvoiceDetail?.length
    ) {
      var arrReceipt = response?.CustomerInvoiceDetail;
      if (arrReceipt) {
        arrReceipt = arrReceipt.map((ele) => {
          return { ...ele, DeleteFlag: "false" };
        });

        setReceiptList(arrReceipt);
      }
    } else {
      ZCommon.ShowSnack(response.Message);
    }

    ZCommon.ShowLoading(false);
  };

  const loadSkipPayment = async () => {
    ZCommon.ShowLoading(true);

    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiSkipPayment(params);
    if (response && response.Status === "1") {
      response.WOSkipDetails[0].Id;

      setShowSkipPayment(false);
      navigation.pop();

      props.navigation.navigate("ChangeStatus", {
        work_order_item: work_order_item,
        fromScreen: "1",
        onPhoto: () => {},
        onStatusUpdate: () => {},
      });
    }
    ZCommon.ShowLoading(false);
  };

  const loadPaymentType = async () => {
    const response = await apiPaymentType();

    if (response && response.Message === "Success") {
      const arr = response?.GetPaymentType;
      if (arr) {
        setPaymentType(arr);
      }
    }
  };

  useEffect(() => {
    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
      }
    }

    PageData();
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.pagebackground,
        }}
      >
        {work_order_item.IsCreditAvailable === "1" ? (
          <View
            style={{
              flexDirection: "row",
              paddingHorizontal: 15,
              paddingVertical: 10,
            }}
          >
            <View style={{ flex: 1 }}></View>
            <TouchableOpacity
              onPress={() => setShowSkipPayment(true)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 10,
                alignItems: "center",
                backgroundColor: colors.button,
                // borderWidth: 1,
                borderRadius: 5,
              }}
            >
              <ZText
                style={{
                  fontFamily: Config.font.bold,
                  fontSize: 14,
                  color: colors.white,
                }}
              >
                Skip Payment
              </ZText>
              <ZText style={{ fontSize: 10, color: colors.white }}>
                (Credit Customer)
              </ZText>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={{ paddingHorizontal: 15, backgroundColor: colors.white }}>
          <ZFormField
            mt={5}
            label={"Customer"}
            // style={{ fontSize: 12 }}
            mandatory={false}
            valueField={
              <View style={styles.formView}>
                <ZText
                  style={[
                    styles.placeholderStyles,
                    {
                      //  fontSize: 12,
                      color: colors.black,
                      marginVertical: 5,
                      flex: 1,
                    },
                  ]}
                >
                  {work_order_item.ReceiptTo}
                </ZText>
              </View>
            }
          />
          <ZFormField
            mt={5}
            label={"Contract"}
            mandatory={false}
            valueField={
              <View style={styles.formView}>
                <ZText
                  style={[
                    styles.placeholderStyles,
                    {
                      //fontSize: 14,
                      color: colors.black,
                      marginVertical: 5,
                      flex: 1,
                    },
                  ]}
                >
                  {work_order_item.ContractName}
                </ZText>
              </View>
            }
          />
          <View style={{ height: 15 }} />
        </View>
        <ScrollView
          keyboardShouldPersistTaps={"handled"}
          contentContainerStyle={{ paddingVertical: 5, paddingHorizontal: 5 }}
        >
          <FlatList
            data={receiptList}
            renderItem={renderItem}
            keyExtractor={(item, index) => " " + index}
          />
        </ScrollView>
        <SeperatorLine style={{ marginHorizontal: -10 }} />
        {/*   <ZAppButton
        style={{ marginVertical: 10 }}
        caption={"Add Notes"}
        onPress={() => {
          ZConsole("Testing");
        }}
      /> */}
        <View style={{ paddingBottom: insets.bottom }}>
          <View
            style={{
              paddingVertical: 10,
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: 15,
              backgroundColor: colors.white,
            }}
          >
            <ZText
              style={[
                styles.placeholderStyles,
                {
                  fontSize: 16,
                  color: colors.button,
                  fontWeight: "bold",
                  marginVertical: 5,
                  marginRight: 5,
                },
              ]}
            >
              AED
            </ZText>
            <ZText
              style={[
                styles.placeholderStyles,
                {
                  fontSize: 16,
                  color: colors.button,
                  fontWeight: "bold",
                  marginVertical: 5,
                  flex: 1,
                },
              ]}
            >
              {totalReceipt}
            </ZText>
            {/*   <TouchableOpacity
            onPress={() => {
              //  Validation();
            }}
            style={{
              backgroundColor: colors.button,
              padding: 10,
              width: 120,
              borderRadius: 5,
              elevation: 1,
              alignItems: "center",
              // marginVertical: 20,
            }}
          >
            <ZText
              style={{
                color: colors.white,
                fontSize: 15,
                fontWeight: "400",
              }}
            >
              Add Photo
            </ZText>
          </TouchableOpacity> */}
            <TouchableOpacity
              onPress={() => {
                Validation();
              }}
              style={{
                backgroundColor: colors.button,
                padding: 10,
                width: 120,
                borderRadius: 5,
                elevation: 1,
                alignItems: "center",
                // marginVertical: 20,
              }}
            >
              <ZText
                style={{
                  color: colors.white,
                  fontSize: 15,
                  fontWeight: "400",
                }}
              >
                Submit
              </ZText>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <Portal>
        {/* Receipt Pop */}
        <Modal style={{ justifyContent: "flex-end" }} visible={showReceipt}>
          <ScrollView
            style={
              {
                // alignItems: 'center',
                // justifyContent: 'center',
              }
            }
          >
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                // paddingHorizontal: 15,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  color: colors.button,
                  paddingLeft: 15,
                  paddingVertical: 10,
                  flex: 1,
                }}
              >
                Receipt Details
              </ZText>

              <View
                style={{
                  //flexDirection: "row",
                  //alignItems: "center",
                  // justifyContent: "space-between",
                  paddingHorizontal: 15,
                }}
              >
                <ZFormField
                  //  mt={5}
                  label={"Receipt To"}
                  // style={{ fontSize: 12 }}
                  mandatory={false}
                  valueField={
                    <View style={styles.formView}>
                      <ZText
                        style={[
                          styles.placeholderStyles,
                          {
                            //  fontSize: 12,
                            color: colors.black,
                            marginVertical: 5,
                            flex: 1,
                          },
                        ]}
                      >
                        {work_order_item.ReceiptTo}
                      </ZText>
                    </View>
                  }
                />
                <ZFormField
                  mt={5}
                  label={"Receipt Description"}
                  // style={{ fontSize: 12 }}
                  mandatory={false}
                  valueField={
                    <View style={styles.formView}>
                      <ZText
                        style={[
                          styles.placeholderStyles,
                          {
                            //  fontSize: 12,
                            color: colors.black,
                            marginVertical: 5,
                            flex: 1,
                          },
                        ]}
                      >
                        {invoiceDetails}
                      </ZText>
                    </View>
                  }
                />
                <ZFormField
                  mt={5}
                  label={"Amount"}
                  // style={{ fontSize: 12 }}
                  mandatory={false}
                  valueField={
                    <View style={styles.formView}>
                      <ZText
                        style={[
                          styles.placeholderStyles,
                          {
                            //  fontSize: 12,
                            color: colors.black,
                            marginVertical: 5,
                            flex: 1,
                          },
                        ]}
                      >
                        {totalReceipt}
                      </ZText>
                    </View>
                  }
                />

                <ZFormField
                  mt={5}
                  label={"Payment Type"}
                  mandatory={true}
                  valueField={
                    <Dropdown
                      selectedTextStyle={styles.selectedStyle}
                      style={styles.dropdown}
                      search
                      data={paymentType}
                      inputSearchStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                      }}
                      labelField="PaymentMode"
                      searchField="PaymentMode"
                      valueField="Id"
                      placeholder={"Select Payment Type"}
                      placeholderStyle={styles.placeholderStyles}
                      itemTextStyle={{
                        color: colors.black,
                        fontFamily: Config.font.regular,
                      }}
                      searchPlaceholder="Search..."
                      value={selectePaymentType}
                      onChange={(item) => {
                        setSelectePaymentType(item);
                      }}
                    />
                  }
                />

                <ZFormField
                  mt={5}
                  label={"Collected By"}
                  mandatory={false}
                  valueField={
                    <View style={styles.formView}>
                      <ZText
                        style={[
                          styles.placeholderStyles,
                          {
                            //  fontSize: 12,
                            color: colors.black,
                            marginVertical: 5,
                            flex: 1,
                          },
                        ]}
                      >
                        {work_order_item.AssignedToName}
                      </ZText>
                    </View>
                  }
                />
                <View style={{ marginBottom: 3 }} />

                <ZFldTextBox2
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    color: colors.text1,
                    marginBottom: 15,
                  }}
                  label={"Remarks"}
                  mandatory={true}
                  onChangeText={setDescription}
                  value={description}
                  placeholder={"Type Remarks"}
                />

                <View>
                  <ZText
                    style={{
                      color: colors.black,
                      fontSize: 16,
                      fontWeight: "bold",
                      marginTop: 10,
                      //   opacity: IsPhoto ? 0.5 : 1,
                    }}
                  >
                    {`Photos (${photosList?.length || 0})`}
                    {/*  <ZText style={{ color: colors.red, marginLeft: 3 }}>
                      *
                    </ZText> */}
                  </ZText>
                  <ZPhotos
                    rawdata={photosList}
                    OnPhotoPress={PhotoView}
                    //  getImageList={null}
                    enableClose={true}
                    OnDelectPress={deleteAlert}
                  />
                  <TouchableOpacity
                    //disabled={IsPhoto}
                    onPress={() => openCamera()}
                    style={{
                      borderWidth: 1,
                      borderStyle: "dashed",
                      //opacity: IsPhoto ? 0.5 : 1,
                      borderColor: colors.button,
                      paddingVertical: 20,
                      marginVertical: 20,
                      borderRadius: 5,
                      alignItems: "center",
                    }}
                  >
                    <Ionicons
                      name="camera-outline"
                      size={30}
                      color={colors.button}
                    />
                    <ZText
                      style={{
                        paddingVertical: 10,
                        color: colors.black,
                        fontWeight: "bold",
                      }}
                    >
                      Add new photo
                    </ZText>
                    <ZText style={{ color: "gray", fontSize: 10 }}>
                      Click thumbnail to view photo
                    </ZText>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-around",
              paddingHorizontal: 15,
              backgroundColor: "white",
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: colors.button,
                paddingVertical: 12,
                paddingHorizontal: 15,
                borderRadius: 5,
                elevation: 1,
                alignItems: "center",
                flex: 1,
              }}
              onPress={() => {
                setIMGList([]);
                setPhotosList([]);
                setShowReceipt(!showReceipt);
              }}
            >
              <ZText style={{ color: "white" }}>Cancel</ZText>
            </TouchableOpacity>
            <View style={{ width: 5 }} />
            <TouchableOpacity
              onPress={() => {
                VaildationCollection();
              }}
              style={{
                // marginLeft: 10,
                backgroundColor: colors.button,
                paddingVertical: 12,
                paddingHorizontal: 15,
                borderRadius: 5,
                elevation: 1,
                alignItems: "center",
                flex: 1,
              }}
            >
              <ZText style={{ color: "white" }}>Submit</ZText>
            </TouchableOpacity>
          </View>
        </Modal>
        <Modal style={{ justifyContent: "flex-end" }} visible={showPhoto}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowPhoto(!showPhoto)}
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
            }}
          >
            <View>
              <ZText
                style={{
                  color: colors.black,
                  fontSize: 16,
                  fontWeight: "bold",
                  marginTop: 10,
                  //   opacity: IsPhoto ? 0.5 : 1,
                }}
              >
                {`Photos (${photosList?.length || 0})`}
                {/* <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText> */}
              </ZText>
              <ZPhotos
                rawdata={photosList}
                OnPhotoPress={PhotoView}
                //  getImageList={null}
                enableClose={true}
                OnDelectPress={deleteAlert}
              />
              <TouchableOpacity
                //disabled={IsPhoto}
                onPress={() => openCamera()}
                style={{
                  borderWidth: 1,
                  borderStyle: "dashed",
                  //opacity: IsPhoto ? 0.5 : 1,
                  borderColor: colors.button,
                  paddingVertical: 20,
                  marginVertical: 20,
                  borderRadius: 5,
                  alignItems: "center",
                }}
              >
                <Ionicons
                  name="camera-outline"
                  size={30}
                  color={colors.button}
                />
                <ZText
                  style={{
                    paddingVertical: 10,
                    color: colors.black,
                    fontWeight: "bold",
                  }}
                >
                  Add new photo
                </ZText>
                <ZText style={{ color: "gray", fontSize: 10 }}>
                  Click thumbnail to view photo
                </ZText>
              </TouchableOpacity>
            </View>

            <ZAppButton
              style={{ marginHorizontal: 15, marginVertical: 10 }}
              caption={"Submit"}
              onPress={() => setShowGatePass(!showGatePass)}
            />
          </View>
        </Modal>

        <Modal style={{ justifyContent: "center" }} visible={showSkipPayment}>
          <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowSkipPayment(!showSkipPayment)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: "white",
              paddingVertical: 20,
              borderRadius: 20,
              marginHorizontal: 20,
              paddingHorizontal: 10,
            }}
          >
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 10,
              }}
            >
              <View
                style={{
                  // flexDirection: "row",
                  //    paddingVertical: 10,
                  paddingHorizontal: 5,
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Ionicons
                    name="warning-outline"
                    size={25}
                    color={colors.red}
                  />
                  <ZText
                    style={{
                      // marginTop:10,
                      //  fontFamily: Config.font.bold,
                      fontSize: 16,
                      color: colors.red,
                    }}
                  >
                    Caution
                  </ZText>
                </View>
                <ZText
                  style={{
                    marginTop: 10,
                    //  fontFamily: Config.font.bold,
                    fontSize: 14,
                    color: colors.button,
                  }}
                >
                  Caution: Choosing the 'SKIP' action will allow you to initiate
                  the work without requiring payment, considering the customer's
                  credit limit.
                </ZText>
              </View>
              <View
                style={{
                  marginTop: 5,
                  flexDirection: "row",
                  //  paddingVertical: 10,
                  paddingHorizontal: 5,
                  //alignItems:'center'
                }}
              >
                <Ionicons
                  name="information-circle-sharp"
                  size={25}
                  color={colors.button}
                />
                <ZText
                  style={{
                    //  fontFamily: Config.font.bold,
                    //marginTop:5,
                    fontSize: 12,
                    color: colors.button,
                    marginLeft: 5,
                  }}
                >
                  If the customer is prepared to settle this amount, kindly
                  generate the receipt using the 'Work Order Details {">"} +
                  Actions {">"} View Invoices' menu.
                </ZText>
              </View>
            </View>

            <ZAppButton
              style={{ marginHorizontal: 15, marginVertical: 10 }}
              caption={"Ok"}
              onPress={() => {
                loadSkipPayment();
              }}
            />
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

export default Receipt;

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    // marginVertical: 3,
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
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
  formView: {
    flexDirection: "row",
    // marginVertical: 3,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: "red",
    paddingVertical: 3,
  },
});
