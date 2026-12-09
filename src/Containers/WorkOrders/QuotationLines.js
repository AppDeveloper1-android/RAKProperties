import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import { Modal, Provider, Portal, RadioButton } from "react-native-paper";
import Ionicons from "react-native-vector-icons/Ionicons";
import { ZText } from "@/Components/zComps";
import { useCounter } from "@/Components/useCounter";
import {
  ZAppButton,
  SeperatorLine,
  SectionTitle,
  ZFormField,
} from "@/Components/appComps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  apisavePhotoDetails,
  apiSaveStatusChange,
  apiEstimationLineItems,
  apiQuotation,
  apiQuotationdetails,
  apiSpace,
  apiGetQLWorkorderId,
} from "@/Services/getDBData";
import { Dropdown } from "react-native-element-dropdown";
import { Config, colors, EndPoints } from "@/Config";
import moment from "moment";
import {
  ZConsole,
  mediaCamera,
  mediaVideo,
  ZCommon,
  is_DeleteFile,
  isNullOrEmpty,
} from "@/Services/zFunctions";
import ZPhotos from "@/Components/ZPhotos";
//Image Upload
import ReactNativeBlobUtil from "react-native-blob-util";
//Image Resize

var data1 = null;
var Inscope;
let StatusID;
//Signature file name with WOId and Status Id
var Signature_File_Name;
let Status, device;
let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
var Status_params;
let TypeOfWorkOrder;
//Image and Details Uploaded count
var img_count_uploaded;
let SignatureUpdated;
let SignatureStatus = 0;

var signString = "";
var itemName = "",
  itemNameCode = "",
  itemQty = "",
  itemPrice = 0,
  itemUnit = "",
  itemCode = "",
  itemUnitId = "",
  itemSubGroupName = "",
  itemMainGroupName = "",
  itemCategory = "",
  itemCategoryId = "",
  itemSpecification = "",
  itemSpace = "",
  itemSpaceId = 0,
  itemPayBy = "0";
itemCustomerAED = "";
itemTenantAED = "";

var RCItems = "";

var RateCardID = "";
var CountRC = 0;

export default QuotationLines = (props) => {
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const insets = useSafeAreaInsets();
  /* Options save state */
  const [value, setValue] = useState("");
  const [selected, setSelected] = useState("");
  const [description, setDescription] = useState("");
  /* Work Order Status State */
  const [status, setStatus] = useState([]);

  /* Rate Card Pay By */
  const [payBy, setPayBy] = useState([
    {
      payBy: "Tenant",
      id: 1,
    },
    {
      payBy: "Customer",
      id: 2,
    },
  ]);

  /* Image */
  const [imgList, setIMGList] = useState([]);
  /* Photo and Video*/
  const [photosList, setPhotosList] = useState([]);
  const [videosList, setVideosList] = useState([]);

  /* Rate Card InfoState*/
  const [showRCInfo, setShowRCInfo] = useState(false);
  /* Rate Card Items Add*/
  const [showRCIAdd, setShowRCIAdd] = useState(false);
  /* Item Count from custom hooks*/
  const { count, increment, decrement, zero } = useCounter(0);
  /* rate card remarks */
  const [rCRemarks, setRCRemarks] = useState("");
  /* rare card category and item name state array */
  const [rCCategory, setRCCategory] = useState([]);
  const [rCItem, setRCItem] = useState([]);
  const [rCSpace, setRCSpace] = useState([]);
  /* rare card category and item name selected state */
  const [rCCategorySelect, setRCCategorySelect] = useState("");
  const [rCItemSelect, setRCItemSelect] = useState("");
  const [rCSpaceSelect, setRCSpaceSelect] = useState("");
  const [rCSpecification, setRCSpecification] = useState("");
  const [rCCategoryName, setRCCategoryName] = useState([]);
  const [rCItemName, setRCItemName] = useState([]);

  /* Rate Card Items added */
  const [rateCardList, setRateCardList] = useState([]);
  const [rateCardTotal, setRateCardTotal] = useState("");
  /* Sub and Vat Total */
  const [rateSubTotal, setRateSubTotal] = useState("");
  const [rateVatdTotal, setRateVatTotal] = useState("");
  const [rateTenant, setRateTenant] = useState("");
  const [rateCustomer, setRateCustomer] = useState("");
  const [ratePhoto, setRatePhoto] = useState(false);
  const [isEOL, setIsEOL] = useState(false);

  /* Work Order Type */
  const arrWOType = [
    { woType: "Reactive Maintenance", value: "RM" },
    { woType: "Preventive Maintenance", value: "PPM" },
    { woType: "Soft Services", value: "SS" },
  ];

  /*  const new_Item = {
      itemName: itemName,
      itemNameCode: itemNameCode,
      itemDescription: itemName,
      itemCategory: itemCategory,
      qty: Vcount,
      price: itemPrice,
      unit: itemUnit,
      unitId: itemUnitId,
      remarks: rCRemarks,
      specification: itemSpecification,
      spaceName: itemSpace,
      spaceId: itemSpaceId,
      amount: Vcount * itemPrice,
      tenantPayable: itemTenantAED,
      customerPayable: itemCustomerAED,
      payBy: itemPayBy,
    } */
  const loadWOQuotation = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };

    const response = await apiGetQLWorkorderId(params);

    if (response && response.QuotationLines[0]?.QuotationLineslist) {
      var temparr = response.QuotationLines[0]?.QuotationLineslist;

      temparr = temparr.map((ele) => {
        var TenantAED = 0;
        var CustomerAED = 0;
        var PayBy = 0;
        var Amount = 0;
        var Price = 0;

        Amount = ele.Qty * ele.Price;

        if (ele.PayByName === "TENANT") {
          CustomerAED = 0;
          TenantAED = Amount;
        } else {
          CustomerAED = Amount;
          TenantAED = 0;
        }

        Price = Number(ele.Price);
        ZConsole("Price ", Price.toFixed(2));

        return {
          ...ele,
          itemName: ele.LineDescription,
          itemNameCode: ele.ItemId,
          itemDescription: ele.LineDescription,
          itemCategory: ele.LineType,
          qty: ele.Qty,
          price: Price,
          unit: ele.UnitName,
          unitId: ele.UnitId,
          remarks: ele.Remarks,
          specification: ele.Specification,
          spaceName: ele.SpaceName,
          spaceId: ele.SpaceId,
          amount: Amount,
          tenantPayable: TenantAED,
          customerPayable: CustomerAED,
          payBy: PayBy,
        };
      });

      var tot = 0;
      var AED_Tenant = 0;
      var AED_Customer = 0;
      temparr.map((ele) => (tot = tot + ele.amount));
      ZConsole(tot);

      let temp = tot.toFixed(2);
      let sub_total = (temp / 1.05).toFixed(2);
      let vat_total = ((sub_total * 5) / 100).toFixed(2);

      temparr.map((ele) => (AED_Tenant = AED_Tenant + ele.tenantPayable));
      temparr.map((ele) => (AED_Customer = AED_Customer + ele.customerPayable));
      let temp_TAed = AED_Tenant.toFixed(2);
      let temp_CAed = AED_Customer.toFixed(2);

      setRateSubTotal(sub_total);
      setRateVatTotal(vat_total);
      setRateTenant(temp_TAed);
      setRateCustomer(temp_CAed);

      ZConsole("Sub Total ", sub_total);
      ZConsole("Vat Total ", vat_total);
      ZConsole("CAED Total ", temp_CAed);
      ZConsole("TAED Total ", temp_TAed);
      setRateCardTotal(temp);
      setRateCardList(temparr);
    }

    ZCommon.ShowLoading(false);
  };

  useEffect(() => {
    ZConsole(work_order_item.WOId);
    StatusID = work_order_item.StatusId;

    ZConsole("Current Status ", StatusID);
    ZConsole("DeviceName ", StatusID);

    ZConsole(typeof StatusID);
    img_count_uploaded = 0;

    ZConsole("Current Status New ", StatusID);
    // Base on the WO type for the soucre Id
    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
      }
    }

    if (work_order_item.EOLQTNRevision === "YES") {
      setRatePhoto(true);
    }

    if (work_order_item.IsEOL === "YES") {
      setIsEOL(true);
    }

    loadWOQuotation();
  }, []);

  const openVideo = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaVideo();
    if (pictures) {
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = moment().format("DDMMYYYYHHmmssA") + ".mp4";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems video already exists");
        return;
      }
      const arr = [...imgList];
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: "mp4",
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };
      arr.push(new_Item);
      var videos = arr.filter((item) => item.type.startsWith("v"));
      setVideosList(videos);
      setIMGList(arr);
    }
  };
  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "QLIs_" + moment().format("DDMMYYYYHHmmssA") + ".png";

      ZConsole("File Name ", ImageFileName);

      if (imgList.find((ele) => ele.uri === img.uri)) {
        ZCommon.ShowSnack("it seems image already exists");
        return;
      }
      const arr = [...imgList];
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: "png",
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };
      arr.push(new_Item);
      var photos = arr.filter((item) => item.type.startsWith("i"));
      setPhotosList(photos);
      setIMGList(arr);
    }
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgList,
      Page: "2",
      item_index: index,
    });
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
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);

    var videos = temparr.filter((item) => item.type.startsWith("v"));
    setVideosList(videos);
    var photos = temparr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);

    //setCount(temparr.length)
  };

  const Vaildation2 = () => {
    setShowComplete(!showComplete);
  };

  const VaildationCompleted = () => {
    // FilePath()

    ZConsole("Rating", rating);

    if (rating == 0) {
      ZCommon.ShowSnack("Please provide the Customer Rating details");
      return;
    }

    if (completeRemarks.trim().length == 0) {
      ZCommon.ShowSnack("Please enter the remarks");
      return;
    }

    if (SignatureStatus == 0) {
      ZCommon.ShowSnack("Please collect the Customer Signature");
      return;
    }

    ZConsole("Complete Validation done success");
    setShowComplete(!showComplete);
    StatusUpdate();
  };
  const Vaildation = () => {
    ZConsole("Photo and Video List ", JSON.stringify(imgList));
    /*  if (selected.trim().length == 0) {
      ZCommon.ShowSnack('Please select the Status change')
      return
    }

    if (description.trim().length == 0) {
      ZCommon.ShowSnack('Please enter the description')
      return
    }

    if (imgList.length < 1) {
      ZCommon.ShowSnack(
        'Minimum mandatory photographs restriction applicable for this action. Please attach the photographs.',
      )
      return 0
    }

    ZConsole('Validation done success')

    StatusID === '7' ? setShowComplete(!showComplete) : StatusUpdate() */
  };

  // Work Order Status Change API Call
  const StatusUpdate = async () => {
    ZCommon.ShowLoading(true);

    img_count_uploaded = 0;
    Status_params = {
      WorkOrderId: work_order_item.WOId,
      StatusId: StatusID,
      StaffId: "0",
      MobileNumber: Config.userInfo.MobileNumber,
      StatusTime: DateAndTime,
      Notes: description,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      SignatureHold: "0",
      ServiceReportRequested: "0",
      ServiceReportEmailId: "",
      Rating: rating,
      Remarks: completeRemarks,
      AppVersion: Config.AppVersion,
      ExtendDate: "",
      DurationTime: "",
      HoldReasonId: "",
      causeID: "0",
      ResolutionID: "0",
      rootCauseRemark: "",
      ResolutionRemark: "",
      SelfHoldDate: "",
      SelfHoldEndDate: "",
      ReviewedBy: "0",
    };
    ZConsole("StatusUpdate Data ", Status_params);

    ZConsole("calling Updated Status api");
    //{"Error":null,"MRRequest":{"Status":"true"},"Message":"Success","Status":"true"}
    const response = await apiSaveStatusChange(Status_params);
    if (response && response?.MRRequestStatus === "true") {
      submitMedia();
    } else {
      ZCommon.ShowLoading(false);
      ZCommon.ShowSnack(response?.Message);
    }
    // if (response) {
    //   ZConsole('Updated Status Change Response  ', JSON.stringify(response))
    //   if (response && response?.Message === 'Success') {
    //     submitMedia()
    //   } else {
    //     ZCommon.ShowLoading(false)
    //   }
    // }
  };

  const uploadImage = async (fileUri, fileName) => {
    try {
      const formData = new FormData();
      formData.append("file", {
        uri: fileUri,
        type: "image/jpeg",
        name: "image.jpg",
      });

      ZConsole("Form Data ", formData);
      /*       const response = await axios.post(endpoint, formData, {
              headers: {
                SessionId: Config.deviceID,
                Token: Config.Token,
                FileName: fileName,
                Accept: 'application/json',
                'Content-Type': 'multipart/form-data',
              },
            });
            ZConsole(response.data); */
    } catch (error) {
      ZConsole(error);
    }
  };

  const submitMedia = async () => {
    if (imgList.length < 1) {
      return 0;
    }

    //   ZConsole('EndPoints ', endpoint)

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      //formatDate()

      //   ZConsole('Path File ', imgList[i]['uri'], 'Postions ', i)

      const fileUri = imgList[i]["uri"];
      const imageDateTime = imgList[i]["imageDateTime"];
      const fileName = imgList[i]["fileName"];
      const fileTypes = imgList[i]["type"];
      const ftype = imgList[i]["ftype"];
      ZConsole("fileTypes ", fileTypes);
      ZConsole("imageDateTime ", imageDateTime);
      ZConsole("fileUri ", fileUri);
      ZConsole("fileName ", fileName);
      //  const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)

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
      DocumentSource: "Status Change",
      DocumentSourceId: "2",
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format("yyyy-MM-DD"),
      AttachDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: ftype,
      StatusId: StatusID,
      WOTaskId: "0",
    };
    ZConsole("Save Photo Data ", params);

    //  //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}

    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === "1") {
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole("img_count_uploaded ", img_count_uploaded);
        ZConsole(" imgList.length ", imgList.length);

        if (img_count_uploaded === imgList.length) {
          ZConsole("Successfully updated SavePhotosInfo");

          for (let i = 0; i < imgList.length; i++) {
            const fileUri = imgList[i]["uri"];
            is_DeleteFile(fileUri);
          }

          if (StatusID === "17") {
            ZCommon.ShowLoading(false);
            navigation.pop();
            ZCommon.ShowSnack("Please Proceed with maintenance work");
            //Work Started status
          } else if (StatusID === "6") {
            //Client Hold
            navigation.pop();
            ZCommon.ShowSnack("Status Updated");
          } else if (StatusID === "7") {
            //Completed status
            FilePath();
          } else if (StatusID === "401") {
            //Out of Scope - RCQ
            QuotationCall();
          }
        }
      }
    }
  };

  /* Rate Card Item Category */
  const RCCategory = async () => {
    ZCommon.ShowLoading(true);
    const RDC_params = {
      WorkOrderId: work_order_item.WOId,
      // WorkOrderId: '145136',
      LineTypeId: "2",
    };
    ZConsole("Esitmate Data ", RDC_params);

    ZConsole("calling Esitmate Data api");

    const response = await apiEstimationLineItems(RDC_params);

    //  ZConsole('Esitmate Data Response  ', JSON.stringify(response))
    if (response && response.EstimationItems?.EstimationItems[0]) {
      setRCCategory(
        response?.EstimationItems?.EstimationItems[0]?.QuotationLineType
      );
      // ZConsole('Esitmate Data Response  ', JSON.stringify(response?.EstimationItems.EstimationItems[0]))
    } else {
      ZCommon.ShowSnack("No Data Found!");
    }

    ZCommon.ShowLoading(false);
  };
  // Rate Card Item Name
  const RCName = async (id) => {
    ZConsole("ID Data ", id);

    ZCommon.ShowLoading(true);
    const RDN_params = {
      WorkOrderId: work_order_item.WOId,
      // WorkOrderId: '145136',
      LineTypeId: id,
    };
    const response = await apiEstimationLineItems(RDN_params);
    // ZConsole('Esitmate Item Data Response  ', JSON.stringify(response))
    if (
      response &&
      response.EstimationItems.EstimationItems[0]?.EstimationLineItems
    ) {
      RCItems =
        response.EstimationItems?.EstimationItems[0]?.EstimationLineItems;
      setRCItem(
        response.EstimationItems?.EstimationItems[0]?.EstimationLineItems
      );
    } else {
      ZCommon.ShowSnack("No Data Found!");
    }
    ZCommon.ShowLoading(false);
    await RCSpace();
  };

  // Rate Card Item Name
  const RCSpace = async () => {
    const response = await apiSpace();
    ZConsole("Space Item Data Response  ", JSON.stringify(response));
    if (response && response.SpaceList[0]?.Space) {
      setRCSpace(response.SpaceList[0]?.Space);
    }
  };

  /*  {
              "Id": "15028",
              "Code": "TGCL132",
              "Name": "HOLLOW CONCRETE BLOCK, 100X200MM",
              "ShortName": "",
              "Rate": "6.160000000",
              "Unit": "No.",
              "UnitId": "27",
              "SubGroupName": "Adaptor",
              "MainGroupName": "Plumbing",
              "Specification": "Justified to cost"
            },    
  */

  const RateCardSubmit = (Vcount) => {
    ZConsole(typeof count);
    if (Object.keys(rCCategorySelect).length == 0) {
      ZCommon.ShowSnack("Please fill the Item Category");
      return;
    }

    if (Object.keys(rCItemSelect).length == 0) {
      ZCommon.ShowSnack("Please fill the Item Name ");
      return;
    }

    if (count === 0) {
      ZCommon.ShowSnack("Please enter the Booking Quantity!");
      return;
    }

    if (value.length == 0) {
      ZCommon.ShowSnack("Please select the Pay By");
      return;
    }

    /*     rCCategoryName.map((prop, key) => {
      itemCategory = prop.QuotationLineTypename
      ZConsole('Category', prop.QuotationLineTypename + prop.Id)
    })
    rCItemName.map((prop, key) => {
      itemName = prop.Name
      itemNameCode = prop.Id
      itemPrice = prop.Rate
      itemCode = prop.Code
      itemUnit = prop.Unit
      itemUnitId = prop.UnitId
      itemSubGroupName = prop.SubGroupName
      itemMainGroupName = prop.MainGroupName
      itemSpecification = prop.Specification
    }) */

    /* Item Category */
    itemCategory = rCCategorySelect.QuotationLineTypename;
    itemCategoryId = rCCategorySelect.Id;

    /* Item Name */
    itemName = rCItemSelect.Name;
    itemNameCode = rCItemSelect.Id;
    itemPrice = rCItemSelect.Rate;
    itemCode = rCItemSelect.Code;
    itemUnit = rCItemSelect.Unit;
    itemUnitId = rCItemSelect.UnitId;
    itemSubGroupName = rCItemSelect.SubGroupName;
    itemMainGroupName = rCItemSelect.MainGroupName;
    itemSpecification = rCItemSelect.Specification;

    /* Space */
    itemSpace = rCSpaceSelect.SpaceName;
    itemSpaceId = rCSpaceSelect.Id;
    /* Pay By */

    /*  {
      payBy: 'Tenant',
      id: 1,
    },
    {
      payBy: 'Customer',
      id: 2,
    }, */

    if (TypeOfWorkOrder === "RM") {
      if (work_order_item.IsEOL === "YES") {
        if (value === "Tenant") {
          itemTenantAED = Vcount * itemPrice;
          itemCustomerAED = 0;
          itemPayBy = "1";
        } else {
          itemTenantAED = 0;
          itemCustomerAED = Vcount * itemPrice;
          itemPayBy = "2";
        }
      } else {
        itemTenantAED = "0";
        itemCustomerAED = "0";
        itemPayBy = "0";
      }
    } else {
      itemTenantAED = "0";
      itemCustomerAED = "0";
      itemPayBy = "0";
    }

    ZConsole(rCRemarks);

    const temparr = rateCardList.slice();

    /// itemPrice = itemPrice.toFixed(2);

    const new_Item = {
      itemName: itemName,
      itemNameCode: itemNameCode,
      itemDescription: itemName,
      itemCategory: itemCategory,
      qty: Vcount,
      price: itemPrice,
      unit: itemUnit,
      unitId: itemUnitId,
      remarks: !isNullOrEmpty(rCRemarks)
        ? rCRemarks.replace(/\n/g, " ")
        : rCRemarks,
      specification: itemSpecification,
      spaceName: itemSpace,
      spaceId: itemSpaceId,
      amount: Vcount * itemPrice,
      tenantPayable: itemTenantAED,
      customerPayable: itemCustomerAED,
      payBy: itemPayBy,
    };

    ZConsole("Rate Card Item ", new_Item);
    temparr.push(new_Item);

    var tot = 0;
    var AED_Tenant = 0;
    var AED_Customer = 0;
    temparr.map((ele) => (tot = tot + ele.amount));
    ZConsole(tot);

    let temp = tot.toFixed(2);
    let sub_total = (temp / 1.05).toFixed(2);
    let vat_total = ((sub_total * 5) / 100).toFixed(2);

    temparr.map((ele) => (AED_Tenant = AED_Tenant + ele.tenantPayable));
    temparr.map((ele) => (AED_Customer = AED_Customer + ele.customerPayable));
    let temp_TAed = AED_Tenant.toFixed(2);
    let temp_CAed = AED_Customer.toFixed(2);

    setRateSubTotal(sub_total);
    setRateVatTotal(vat_total);
    setRateTenant(temp_TAed);
    setRateCustomer(temp_CAed);
    ZConsole("Sub Total ", sub_total);
    ZConsole("Vat Total ", vat_total);
    ZConsole("CAED Total ", temp_CAed);
    ZConsole("TAED Total ", temp_TAed);
    setRateCardTotal(temp);
    zero();
    setRCRemarks("");

    //setRCCategorySelect('')
    setRateCardList(temparr);
    setValue("");
    setRCSpecification("");
    setRCItemSelect({});
    setRCSpaceSelect({});
  };

  const delect = (name) => {
    const temparr = rateCardList.slice();
    const index = temparr.findIndex((ele) => ele.itemName === name);
    ZConsole("Name  " + name + " " + index);
    temparr.splice(index, 1);
    var tot = 0;
    var AED_Tenant = 0;
    var AED_Customer = 0;

    temparr.map((ele) => (tot = tot + ele.amount));
    temparr.map((ele) => (AED_Tenant = AED_Tenant + ele.tenantPayable));
    temparr.map((ele) => (AED_Customer = AED_Customer + ele.customerPayable));
    let temp_TAed = AED_Tenant.toFixed(2);
    let temp_CAed = AED_Customer.toFixed(2);

    let temp = tot.toFixed(2);
    let sub_total = (temp / 1.05).toFixed(2);
    let vat_total = ((sub_total * 5) / 100).toFixed(2);
    ZConsole("Sub Total ", sub_total);
    ZConsole("Vat Total ", vat_total);
    setRateSubTotal(sub_total);
    setRateVatTotal(vat_total);
    setRateTenant(temp_TAed);
    setRateCustomer(temp_CAed);
    setRateCardTotal(temp);
    setRateCardList(temparr);
  };

  /*   NetAmount: params.NetAmount,
    SubTotal: params.SubTotal,
    VatAmount: params.VatAmount,
    TenantPayableAED: params.NetAmount,
    CustomerPayableAED: '0', */

  /*  Save RateCard Qutotation */

  /* {
  "Expense": [
    {
      "Id": 260,
      "ResponseStatus": "Success",
      "Message": "message",
      "Caption": "caption",
      "CaptionColor": "#FF0000"
    }
  ]
} */

  /* {
  "amount": 212.8,
  "customerPayable": 0,
  "itemCategory": "Material",
  "itemDescription": "Bathroom mirror Size 80X60",
  "itemName": "Bathroom mirror Size 80X60",
  "itemNameCode": "14899",
  "payBy": "1",
  "price": "106.400000000",
  "qty": 2,
  "remarks": "Welcome ",
  "spaceId": "29",
  "spaceName": "Common Bathroom upstairs",
  "specification": "Justified to cost",
  "tenantPayable": 212.8,
  "unit": "No.",
  "unitId": "27"
} */
  /*  Save RateCard Qutotation Details */
  /* 
{
  "Expense": [
    {
      "Id": 65980,
      "ResponseStatus": "Success",
      "Message": null,
      "Caption": null,
      "CaptionColor": null
    }
  ]
}
 */
  const QuotationCall = async () => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      ClientId: work_order_item.ClientId,
      ClientContractId: work_order_item.ClientContractId,
      NetAmount: rateCardTotal,
      SubTotal: rateSubTotal,
      VatAmount: rateVatdTotal,
      TenantPayableAED: rateTenant,
      CustomerPayableAED: rateCustomer,
    };
    ZConsole("Save Qutotation Data ", params);

    const response = await apiQuotation(params);
    if (response && response?.Expense[0]?.ResponseStatus === "Success") {
      RateCardID = response.Expense[0]?.Id;

      CountRC = 0;

      for (let i = 0; i < rateCardList.length; i++) {
        const params = {
          quotationid: RateCardID,
          unitid: rateCardList[i]["unitId"],
          unitprice: rateCardList[i]["price"],
          qty: rateCardList[i]["qty"],
          linetotal: rateCardList[i]["amount"],
          itemid: rateCardList[i]["itemNameCode"],
          itemname: rateCardList[i]["itemName"],
          PayById: rateCardList[i]["payBy"],
          SpaceId: rateCardList[i]["spaceId"],
          WorkOrderId: work_order_item.WOId,
        };
        ZConsole("Save Qutotation Data ", params);

        const response = await apiQuotationdetails(params);
        if (response && response?.Expense[0]?.ResponseStatus === "Success") {
          CountRC = CountRC + 1;

          if (CountRC === rateCardList.length) {
            if (work_order_item.IsEOL === "YES") {
              navigation.pop();
              ZCommon.ShowSnack("EOL Quotation submitted successfully");
            } else {
              navigation.pop();
              ZCommon.ShowSnack(
                "Quotation submitted, please request the custome to make payment either by cash (or) online from Customer portal or Customer App"
              );
            }
          }
        }
      }
    }

    ZCommon.ShowLoading(false);
  };

  const renderRateCard = ({ item }) => {
    return (
      <View
        style={{
          marginTop: 10,
          paddingHorizontal: 10,
          paddingVertical: 10,
          borderWidth: 1,
          borderColor: "silver",
          borderRadius: 5,
          backgroundColor: "#F4F8FB",
        }}
      >
        <ZText style={styles.rateLable}>Item Category</ZText>
        <ZText style={styles.rateValue}>{item.itemCategory}</ZText>

        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginVertical: 10,
          }}
        />

        <ZText style={styles.rateLable}>Item Name</ZText>
        <ZText style={styles.rateValue}>{item.itemName}</ZText>

        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginVertical: 10,
          }}
        />
        <View style={{ flexDirection: "row" }}>
          <View style={{ marginRight: 10 }}>
            <ZText style={styles.rateLable}>Item Qty/Rate</ZText>
            <ZText style={styles.rateValue}>
              {item.qty} X AED {item.price}
            </ZText>
          </View>
          <View>
            <ZText style={styles.rateLable}>Item Total</ZText>
            <ZText style={styles.rateValue}>
              AED. {item.amount} (VAT Inclusive)
            </ZText>
          </View>
        </View>

        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginVertical: 10,
          }}
        />

        <View style={{ flexDirection: "row" }}>
          {item.payBy === "1" || item.payBy === "2" ? (
            <View style={{ marginRight: 10 }}>
              <ZText style={styles.rateLable}>Pay By</ZText>
              <ZText style={styles.rateValue}>
                {item.payBy === "1"
                  ? "Tenant"
                  : item.payBy === "2"
                  ? "Customer"
                  : null}
              </ZText>
            </View>
          ) : null}

          <View>
            <ZText style={styles.rateLable}>Space</ZText>
            <ZText style={styles.rateValue}>{item.spaceName}</ZText>
          </View>
        </View>
        <View
          style={{
            height: 1,
            backgroundColor: "lightgray",
            marginVertical: 10,
          }}
        />
        <View style={{ flexDirection: "row" }}>
          <View style={{ marginRight: 10 }}>
            <ZText style={styles.rateLable}>Specification</ZText>
            <ZText style={styles.rateValue}>{item.specification}</ZText>
          </View>
          <View>
            <ZText style={styles.rateLable}>Remarks</ZText>
            <ZText style={styles.rateValue}>{item.remarks}</ZText>
          </View>
        </View>

        {ratePhoto ? (
          <>
            <View
              style={{
                height: 1,
                backgroundColor: "lightgray",
                marginVertical: 10,
              }}
            />
            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
              onPress={() => delect(item.itemName)}
            >
              <Ionicons
                name={"trash-outline"}
                size={18}
                color={colors.button}
              />
              <ZText
                style={{
                  color: colors.button,
                  fontSize: 16,
                  fontWeight: "bold",
                  marginLeft: 5,
                }}
              >
                Remove
              </ZText>
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    );
  };

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.mainBackground }}>
        <ScrollView>
          <View
            style={{
              // flexDirection: 'row',
              //  alignItems: 'center',
              //    justifyContent: 'space-between',
              paddingHorizontal: 15,
              paddingVertical: 15,
              backgroundColor: "#F4F8FB",
            }}
          >
            <View>
              <View style={{ flexDirection: "row", marginVertical: 10 }}>
                <ZText
                  style={{
                    flex: 1,
                    // color: colors.black,
                    fontSize: 16,
                    fontWeight: "bold",
                  }}
                >
                  Rate card Items*
                </ZText>

                {ratePhoto ? (
                  <TouchableOpacity
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                    }}
                    onPress={() => {
                      setShowRCIAdd(!showRCIAdd);
                      RCCategory();
                    }}
                  >
                    <Ionicons
                      name={"add-outline"}
                      size={25}
                      color={colors.button}
                    />
                    <ZText
                      style={{
                        color: colors.button,
                        fontSize: 16,
                        fontWeight: "bold",
                        marginLeft: 5,
                      }}
                    >
                      Add
                    </ZText>
                  </TouchableOpacity>
                ) : null}
              </View>

              <ZText
                style={{
                  flex: 1,
                  color: colors.button,
                  fontSize: 12,
                  // marginBottom: 10,
                  // fontWeight: 'bold',
                }}
              >
                Total AED {rateCardTotal} (VAT Inclusive)
              </ZText>

              {isEOL ? (
                <View>
                  <ZText
                    style={{
                      flex: 1,
                      // color: colors.black,
                      fontSize: 12,
                      paddingVertical: 5,
                    }}
                  >
                    Tenant Payable AED. {rateTenant}
                  </ZText>
                  <ZText
                    style={{
                      flex: 1,
                      //  color: colors.black,
                      fontSize: 12,
                    }}
                  >
                    Customer Payable AED. {rateCustomer}
                  </ZText>
                </View>
              ) : null}

              <FlatList
                data={rateCardList}
                renderItem={renderRateCard}
                keyExtractor={(item, index) => " " + index}
              />
            </View>

            {ratePhoto ? (
              <View>
                <ZText
                  style={{
                    // color: colors.black,
                    fontSize: 16,
                    fontWeight: "bold",
                    marginTop: 10,
                  }}
                >
                  {`Photos (${photosList?.length || 0})`}
                </ZText>
                <ZPhotos
                  // rawdata={imgList}
                  rawdata={photosList}
                  //  getImageList={null}
                  OnPhotoPress={PhotoView}
                  enableClose={true}
                  OnDelectPress={deleteAlert}
                />
                <TouchableOpacity
                  onPress={() => openCamera()}
                  style={{
                    borderWidth: 1,
                    borderStyle: "dashed",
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
                      //color: colors.black,
                      fontWeight: "bold",
                    }}
                  >
                    Add new photo
                  </ZText>
                  <ZText
                    color2="t2"
                    style={{
                      // color: 'gray',
                      fontSize: 10,
                    }}
                  >
                    Click thumbnail to view photo
                  </ZText>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        </ScrollView>

        {ratePhoto ? (
          <>
            <SeperatorLine
              style={{ marginHorizontal: -15, marginVertical: 10 }}
            />
            <View style={{ paddingBottom: insets.bottom }}>
              <ZAppButton
                style={{ marginVertical: 10, marginHorizontal: 15 }}
                caption={"Submit"}
                onPress={() => QuotationCall()}
              />
            </View>
          </>
        ) : null}

        <Portal>
          {/* Rate Card Items Add */}
          <Modal style={{ justifyContent: "flex-end" }} visible={showRCIAdd}>
            <ScrollView>
              <View
                style={{
                  backgroundColor: "white",
                  paddingVertical: 15,
                  paddingHorizontal: 10,
                  // borderTopRightRadius: 20,
                  //borderTopLeftRadius: 20,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    backgroundColor: "lightgray",
                    justifyContent: "center",
                    alignItems: "center",
                    paddingVertical: 10,
                  }}
                >
                  <ZText
                    style={{
                      flex: 1,
                      fontSize: 18,
                      fontWeight: "600",
                      marginLeft: 3,
                    }}
                  >
                    Rate Card Items
                  </ZText>
                  <TouchableOpacity
                    style={{
                      marginRight: 15,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                    onPress={() => setShowRCIAdd(!showRCIAdd)}
                  >
                    <Ionicons
                      name="close-circle"
                      size={30}
                      color={colors.button}
                    />
                  </TouchableOpacity>
                </View>

                <View style={{ paddingVertical: 10 }}>
                  <ZFormField
                    label={"Item Category"}
                    mandatory={true}
                    valueField={
                      <Dropdown
                        selectedTextStyle={{ color: colors.black }}
                        style={styles.dropdown2}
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
                        searchField={"QuotationLineTypename"}
                        labelField="QuotationLineTypename"
                        valueField="Id"
                        placeholder={"Select Item Category"}
                        data={rCCategory}
                        value={rCCategorySelect}
                        onChange={(item) => {
                          setRCCategorySelect(item);
                          setRCCategoryName([item]);

                          RCName(item.Id);
                        }}
                      />
                    }
                  />

                  {/*    <ZFldDropDown
                    ddLabelProp={'QuotationLineTypename'}
                    ddValueProp={'Id'}
                    label={'Item Category'}
                    mandatory={true}
                    list={rCCategory}
                    value={rCCategorySelect.QuotationLineTypename}
                    placeholder={'Select Item Category'}
                    onChange={item => {
                      setRCCategorySelect(item)
                      setRCCategoryName([item])

                      RCName(item.Id)
                    }}
                  /> */}
                </View>
                <View style={{ paddingVertical: 2 }}>
                  <ZFormField
                    label={"Item Name"}
                    mandatory={true}
                    valueField={
                      <Dropdown
                        selectedTextStyle={{ color: colors.black }}
                        style={styles.dropdown2}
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
                        searchField={"Name"}
                        labelField="Name"
                        valueField="Id"
                        placeholder={"Select Item Name"}
                        data={rCItem}
                        value={rCItemSelect}
                        onChange={(item) => {
                          setRCItemSelect(item);
                          //  ZConsole('Specification ', item.Specification)
                          //   rate_Specification = item.Specification
                          setRCSpecification(item.Specification);
                        }}
                      />
                    }
                  />

                  {/*  <ZFldDropDown
                    ddLabelProp={'Name'}
                    ddValueProp={'Id'}
                    label={'Item Name'}
                    mandatory={true}
                    list={rCItem}
                    value={rCItemSelect.Name}
                    placeholder={'Select Item'}
                    onChange={item => {
                      setRCItemSelect(item)
                      //  ZConsole('Specification ', item.Specification)
                      rate_Specification = item.Specification
                    }}
                  />
                  */}
                </View>
                <View
                  style={{
                    backgroundColor: colors.mainBackground,
                    paddingVertical: 5,
                    // paddingHorizontal: 15,
                  }}
                >
                  <SectionTitle
                    style={{
                      fontSize: 16,
                      fontWeight: "600",
                      paddingVertical: 5,
                    }}
                    title={"Specification"}
                  />
                  <View
                    style={{
                      borderColor: "silver",
                      borderWidth: 0.5,
                      borderRadius: 5,
                      paddingHorizontal: 5,
                      backgroundColor: colors.textbackgroundclr,

                      paddingVertical: 5,
                    }}
                  >
                    <ZText
                      style={{
                        fontSize: 14,
                        // color: 'black',
                        marginVertical: 5,
                      }}
                    >
                      {rCSpecification}
                    </ZText>
                  </View>
                </View>

                <ZText
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    marginVertical: 5,
                  }}
                >
                  Booking Quantity
                </ZText>
                <View style={{ flexDirection: "row", marginVertical: 5 }}>
                  <TouchableOpacity
                    disabled={count === 0 ? true : false}
                    onPress={decrement}
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                      width: 45,
                      height: 45,
                      borderWidth: 0.5,
                      borderColor: "silver",
                      borderRadius: 5,
                    }}
                  >
                    <Ionicons
                      name={"remove-outline"}
                      size={30}
                      color={colors.button}
                    />
                  </TouchableOpacity>
                  <View
                    style={{
                      marginHorizontal: 10,
                      alignItems: "center",
                      justifyContent: "center",
                      width: 60,
                      height: 45,
                      borderWidth: 0.5,
                      borderColor: "silver",
                      borderRadius: 5,
                      backgroundColor: colors.bgColor,
                    }}
                  >
                    <ZText>{count}</ZText>
                  </View>
                  <TouchableOpacity
                    onPress={increment}
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                      width: 45,
                      height: 45,
                      borderWidth: 0.5,
                      borderColor: "silver",
                      borderRadius: 5,
                    }}
                  >
                    <Ionicons
                      name={"add-outline"}
                      size={30}
                      color={colors.button}
                    />
                  </TouchableOpacity>
                </View>

                <ZText
                  style={{
                    fontSize: 16,
                    fontWeight: "600",
                    marginVertical: 5,
                  }}
                >
                  Pay By
                </ZText>

                <View
                  style={{
                    alignContent: "center",
                    justifyContent: "center",
                    // paddingTop: 10,
                  }}
                >
                  <RadioButton.Group
                    onValueChange={(newValue) => setValue(newValue)}
                    value={value}
                  >
                    <View style={{ flexDirection: "row" }}>
                      {payBy.map((text, index) => (
                        <TouchableOpacity
                          key={index}
                          style={{ alignItems: "center", flexDirection: "row" }}
                          onPress={() => setValue(text.payBy)}
                        >
                          <RadioButton.Android
                            value={text.payBy}
                            uncheckedColor={colors.text2}
                            color={colors.button}
                          />
                          <Text style={{ marginLeft: 5 }} key={index}>
                            {text.payBy}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </RadioButton.Group>
                </View>

                <View style={{ paddingVertical: 2 }}>
                  <ZFormField
                    label={"Space Name"}
                    mandatory={false}
                    valueField={
                      <Dropdown
                        selectedTextStyle={{ color: colors.black }}
                        style={styles.dropdown2}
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
                        searchField={"SpaceName"}
                        labelField="SpaceName"
                        valueField="Id"
                        placeholder={"Select Space"}
                        data={rCSpace}
                        value={rCSpaceSelect}
                        onChange={(item) => {
                          setRCSpaceSelect(item);
                        }}
                      />
                    }
                  />

                  {/* 
                  <ZFldDropDown
                    ddLabelProp={'SpaceName'}
                    ddValueProp={'Id'}
                    label={'Space Name'}
                    mandatory={false}
                    list={rCSpace}
                    value={rCSpaceSelect.Id}
                    placeholder={'Select Space'}
                    onChange={item => {
                      setRCSpaceSelect(item)
                    }}
                  /> */}
                </View>
                <ZText
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    paddingVertical: 5,
                  }}
                >
                  Remarks
                </ZText>
                <TextInput
                  textAlignVertical="top"
                  placeholder={"Write Remarks"}
                  placeholderTextColor={"gray"}
                  multiline={true}
                  numberOfLines={2}
                  onChangeText={setRCRemarks}
                  value={rCRemarks}
                  style={{
                    marginBottom: 5,
                    marginTop: 5,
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
              </View>
            </ScrollView>

            {/*  <View style={{ marginHorizontal: 15, marginVertical: 10,backgroundColor:'white'}}> */}
            <View
              style={{
                backgroundColor: "white",
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <View
                style={{
                  height: 1,
                  // backgroundColor: 'lightgray',
                }}
              />
              <ZAppButton
                caption={"Add Item"}
                onPress={() => {
                  RateCardSubmit(count);
                }}
              />
            </View>
          </Modal>
        </Portal>
      </View>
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
    color: colors.text2,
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
  dropdown2: {
    height: 45,
    backgroundColor: colors.textbackgroundclr,
    borderWidth: 1,
    borderColor: colors.borderclr,
    borderRadius: 5,
    color: colors.black,
    marginTop: 5,
    //paddingVertical: 5,
    paddingHorizontal: 5,
    // width: '90%',
  },
});
