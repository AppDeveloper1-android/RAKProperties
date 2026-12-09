import React, { useState, useEffect, useRef, useLayoutEffect } from "react";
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
  Button,
  Image,
  Linking,
} from "react-native";
import { Modal, Provider, Portal, Card, List } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import Ionicons from "react-native-vector-icons/Ionicons";
import { RadioButton } from "react-native-paper";
import { ZText, ZRow } from "@/Components/zComps";
import MapView, { Marker } from "react-native-maps";
import { Checkbox } from "react-native-paper";
import {
  ZConsole,
  devLocation,
  ZCommon,
  openMap,
  checkValidString,
  isNullOrEmpty,
  mediaCamera,
  is_DeleteFile,
  removeDecimalZeros,
} from "@/Services/zFunctions";
import SignatureScreens from "react-native-signature-canvas";
import { ScrollView } from "react-native-gesture-handler";
import ZDistance from "@/Components/ZDistance";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import ReactNativeBlobUtil from "react-native-blob-util";
import RNFS from "react-native-fs";
import {
  ZAppButton,
  ZAppButton2,
  SeperatorLine,
  ZFormField,
  ZFldDropDown,
  SectionTitle,
  ZFldTextBox,
  ZFldTextBox2,
} from "@/Components/appComps";
import { Config, colors, EndPoints } from "@/Config";
import ZPhotos from "@/Components/ZPhotos";
import {
  apiGetGatePassInDetails,
  apisavePhotoDetails,
  apiGetGatePassOutDetails,
  apiSaveAssetMMGPGatePassIn,
  apiSaveAssetMMGPGatePassOut,
  apiGetMMGPItemlist,
  apiGetVehicleType,
  apiGetVehicleModelList,
  apiSaveAssetMMGPInOutDetails,
  apiSaveAssetMMGBDocuments,
  apiSaveRequestBooking,
  apiGetMMGPItemType,
  apiSavePhotoDetailsForMMGP,
  apiUpdateGatePassOutStatus,
  apiSaveVehicleModel,
  apiUpdateGatePassInStatus,
  apiGetMMGPConsoleDocumentsDetails,
  apiGetAssetMMGPNotes,
  apiMMGPNotesList,
} from "@/Services/getDBData";
import moment from "moment";
import Zbox from "@/Config/Zbox";
import { color } from "react-native-elements/dist/helpers";
import { fontConfig } from "react-native-paper/lib/typescript/styles/fonts";
import { FLUSH } from "redux-persist";
import { all } from "axios";

let signTechString = "";
let signDriverString = "";
let SignatureTechStatus = 0;
let SignatureDriverStatus = 0;
let GatepassInId;
let GatepassOutId;
let RequestIdIn;
let RequestIdOut;
let RequestInId;
let RequestOutId;
let GatePassOutRequestId;
let GatePassInRequestId;
let ItemTypeId;
let Type;
let QtyVal;
var imageUri;
var imageUri1;
let whereIsFrom = "0";
let totCount = 0;
let pushCount = 0;
const sectionList = {
  "ID Images": 0,
  "Other Photos": 0,
  Signatures: 0,
  Notes: 0,
};

const sectionLine = [
  { name: "MMGP Request Details", section: "MMGP Request Details" },
  {
    name:
      Zbox.GatePass === "GatePass-in"
        ? "GatePass-in Items"
        : Zbox.GatePass === "GatePass-out"
        ? "GatePass-out Items"
        : "GatePass-in Items",
    section:
      Zbox.GatePass === "GatePass-in"
        ? "GatePass-in Items"
        : Zbox.GatePass === "GatePass-out"
        ? "GatePass-out Items"
        : "GatePass-in Items",
  },
  {
    name:
      Zbox.GatePass === "GatePass-in" || "GatePass-out"
        ? "Vehicle/Driver Details"
        : null,
    section:
      Zbox.GatePass === "GatePass-in" || "GatePass-out"
        ? "Vehicle/Driver Details"
        : null,
  },
  { name: "Notes", section: "Notes" },
  { name: "Attachment", section: "Attachment" },
];

const sectionAddress = {};

const data = [
  { name: "Item Type", des: "Item Description", Code: "Item Code" },
  { name: "Item Type", des: "Item Description", Code: "Item Code" },
  { name: "Item Type", des: "Item Description", Code: "Item Code" },
];

export default PendingGatepassDetails = (props) => {
  const { allItem } = props.route.params;
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  //ZConsole("allItem", allItem);
  //const [selectTitle, setSelectTitle] = useState("Location");
  const scrollRefWO = useRef();
  const refScroll = React.useRef();
  const [showButton, setShowButton] = useState(true);
  const [showGatePass, setShowGatePass] = useState(false);
  const [photosList, setPhotosList] = useState([]);
  const [imgList, setIMGList] = useState([]);
  const [imgListFront, setIMGListFront] = useState([]);
  const [imgListBack, setIMGListBack] = useState([]);
  const refTech = useRef();
  const refDriver = useRef();
  const [techSignature, setTechSignature] = useState("");
  const [isTech, setIsTech] = useState(false);
  const [isTechAdded, setIsTechAdded] = useState(false);
  const [issDriverAdded, setIsDriverAdded] = useState(false);
  const [showTechModel, setshowTechModel] = useState(false);
  const [showConfirmTransfer, setshowConfirmTransfer] = useState(false);
  const [gatepassInDetails, setGatepassInDetails] = useState([]);
  const [gatepassOutDetails, setGatepassOutDetails] = useState([]);
  const [gatepassOpenDetails, setgatepassOpenDetails] = useState([]);
  const [notes, setNotes] = useState("");

  const [photoEnable, setPhotoEnable] = useState(false);

  const [passCount, setPassCount] = useState("0");
  const [gatepassItem, setGatepassItem] = useState([]);
  const [gatepassoutItem, setGatepassoutItem] = useState([]);
  const [gatepassOpenItem, setGatepassOpenItem] = useState([]);
  const [isChecked, setIsChecked] = useState(true);
  const [vehicleType, setVehicleType] = useState([]);
  const [selectvehicleType, setSelectVehicleType] = useState({});
  const [vehicleModel, setVehicleModel] = useState([]);
  const [selectvehicleModel, setSelectVehicleModel] = useState({});
  const [vehicleNo, setVehicleNo] = useState("");
  const [company, setCompany] = useState("");
  const [driverId, setDriverId] = useState("");
  const [name, setName] = useState("");
  const [showGatePassOpen, setShowGatePassOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState(false);
  const [itemList, setItemList] = useState([]);
  const [num, setNum] = React.useState(0);
  const [selectTitle, setSelectTitle] = React.useState("ID Images");
  const [image, setImage] = useState("");
  const [image1, setImage1] = useState("");
  const [close, setClose] = useState(false);
  const [close1, setClose1] = useState(false);
  const [sign, setSign] = useState(false);
  const [qty, setQty] = useState([]);
  const [showAddModel, setShowAddModel] = useState(false);
  const [addedValue, setAddedValue] = useState("");
  const [rawData, setrawData] = useState([]);
  const [rawNotes, setrawNotes] = useState([]);

  const [SecurityName, setSecurityName] = useState("");
  const [SecurityId, setSecurityId] = useState("");

  const [attchementExpanded, setAttchementExpanded] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);

  const [isDriver, setIsDriver] = useState(false);
  const [signDriver, setSignDriver] = useState(false);

  const [enable, setEnable] = useState(false);
  const [addDriver, setaddDriver] = useState(false);
  const [addGatekeeper, setaddGatekeeper] = useState(false);

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle:
        Zbox.GatePass === "GatePass-in"
          ? "Awaiting Entry Details"
          : Zbox.GatePass === "GatePass-out"
          ? "Awaiting Exit Details"
          : "Open MMGP Details",
    });
  }, [props]);

  const ValidationIn = () => {
    const arr = gatepassItem.filter((ele) => ele.IsCompleted === "true");
    if (arr.length === 0) {
      ZCommon.ShowSnack("Please select any one item.");
      return;
    }
    /*    if (Object.keys(selectvehicleType).length == 0) {
      ZCommon.ShowSnack("Please fill Vehicle Type");
      return;
    } 
     if (Object.keys(selectvehicleModel).length == 0) {
      ZCommon.ShowSnack("Please fill Vehicle Model");
      return;
    } */
    if (Object.keys(vehicleNo).length == 0) {
      ZCommon.ShowSnack("Please fill Vehicle no. / ETM ");
      return;
    }
    if (Object.keys(company).length == 0) {
      ZCommon.ShowSnack("Please fill Transport Company");
      return;
    }
    if (Object.keys(name).length == 0) {
      ZCommon.ShowSnack("Please fill Name");
      return;
    }
    if (Object.keys(driverId).length == 0) {
      ZCommon.ShowSnack("Please fill Id");
      return;
    }

    if (Object.keys(SecurityId).length == 0) {
      ZCommon.ShowSnack("Please fill Security Id");
      return;
    }
    if (Object.keys(SecurityName).length == 0) {
      ZCommon.ShowSnack("Please fill Security Name");
      return;
    }
    setShowGatePass(!showGatePass);
  };
  const ValidationOut = () => {
    const arr = gatepassoutItem.filter((ele) => ele.IsCompleted === "true");
    if (arr.length === 0) {
      ZCommon.ShowSnack("Please select any one item.");
      return;
    }
    /*   if (Object.keys(selectvehicleType).length == 0) {
      ZCommon.ShowSnack("Please fill Vehicle Type");
      return;
    }
    if (Object.keys(selectvehicleModel).length == 0) {
      ZCommon.ShowSnack("Please fill Vehicle Model");
      return;
    } */
    if (Object.keys(vehicleNo).length == 0) {
      ZCommon.ShowSnack("Please fill Vehicle no. / ETM ");
      return;
    }
    if (Object.keys(company).length == 0) {
      ZCommon.ShowSnack("Please fill Transport Company");
      return;
    }
    if (Object.keys(name).length == 0) {
      ZCommon.ShowSnack("Please fill Name");
      return;
    }
    if (Object.keys(driverId).length == 0) {
      ZCommon.ShowSnack("Please fill Id");
      return;
    }
    if (Object.keys(SecurityId).length == 0) {
      ZCommon.ShowSnack("Please fill Security Id");
      return;
    }
    if (Object.keys(SecurityName).length == 0) {
      ZCommon.ShowSnack("Please fill Security Name");
      return;
    }
    setShowGatePass(!showGatePass);
  };

  const renderList = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          /*  refScroll.current.scrollTo({
            x: 0,
            y: sectionList[item] - 20,
            animated: true,
          }); */
          setSelectTitle(item);
        }}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: selectTitle === item ? colors.button : "silver",
            fontSize: 16,
            fontWeight: "600",
            textAlign: "center",
            paddingHorizontal: 10,
          }}
        >
          {item}
        </ZText>
        <View
          style={{
            height: 2,
            backgroundColor:
              selectTitle === item ? colors.button : "transparent",
            borderRadius: 5,
            marginTop: 10,
            width: "70%",
            alignSelf: "center",
            // borderWidth:1,
            //borderColor: selectTitle === item ? colors.button : "transparent"
          }}
        />
      </TouchableOpacity>
    );
  };

  const LoadGatePassInDetails = async () => {
    ZCommon.ShowLoading(true);
    setGatepassInDetails([]);
    const params = {
      Id: allItem.Id,
    };
    const response = await apiGetGatePassInDetails(params);
    ZConsole("GatePass In details", response);

    if (response && response.Message === "Success") {
      const arr = response.GatePassInDetails[0];
      const arr2 = response.GatePassInDetails;
      // var groupedArray = transformData(arr2);
      RequestInId = response.GatePassInDetails[0].RequestId;
      const arr3 = arr2.map((ele) => {
        const obj = {
          ...ele,
          Quantity: ele.Qty,
          IsCompleted: "false",
          ActualInqty: ele.Balanceqty,
          GatepassInqty:
            ele.Itemtypeid === "2"
              ? removeDecimalZeros(Number(ele.GatepassInqty)).toString()
              : ele.GatepassInqty,
          // Balanceqty: Number(ele.Balanceqty),
          // Balanceqty: Number(ele.Balanceqty) - Number(ele.GatepassInqty),
        };
        return obj;
      });
      ZConsole("GatePass In details response ", arr3);

      setPassCount(arr2.length);
      setGatepassInDetails(arr);
      setGatepassItem(arr3);
    }
    ZCommon.ShowLoading(false);
  };
  const LoadGatePassOutDetails = async () => {
    ZCommon.ShowLoading(true);
    setGatepassOutDetails([]);
    const params = {
      Id: allItem.Id,
    };
    const response = await apiGetGatePassOutDetails(params);
    ZConsole("GatePass Out details", response);

    if (response && response.Message === "Success") {
      const arr = response.GatePassOutDetails[0];
      const arr2 = response.GatePassOutDetails;

      RequestOutId = response.GatePassOutDetails[0].RequestId;
      const arr4 = arr2.map((ele) => {
        const obj = {
          ...ele,
          Quantity: ele.Qty,
          IsCompleted: "false",
          Outpassqty:
            ele.Itemtypeid === "2"
              ? removeDecimalZeros(Number(ele.Outpassqty)).toString()
              : ele.Outpassqty,
        };
        return obj;
      });
      if (arr) {
        setPassCount(arr4.length);
        setGatepassOutDetails(arr);
        setGatepassoutItem(arr4);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };
  const LoadGatePassOpenDetails = async () => {
    ZCommon.ShowLoading(true);
    setgatepassOpenDetails([]);
    const params = {
      Id: allItem.Id,
    };
    const response = await apiGetGatePassInDetails(params);
    ZConsole("GatePass In details", response);

    if (response && response.Message === "Success") {
      const arr = response.GatePassInDetails[0];
      const arr2 = response.GatePassInDetails;
      //RequestId = response.GatePassInDetails[0].RequestId;
      ItemTypeId = response.GatePassInDetails[0].Itemtypeid;
      Type = response.GatePassInDetails[0].TypeName;
      LoadItemList();
      ZConsole("ItemTypeId", ItemTypeId);
      ZConsole("Type", Type);
      if (arr) {
        setgatepassOpenDetails(arr);
        setGatepassOpenItem(arr2);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadVehicleType = async () => {
    ZCommon.ShowLoading(true);
    setVehicleType([]);
    setSelectVehicleModel({});
    setSelectVehicleType({});
    const params = {};
    const response = await apiGetVehicleType(params);
    ZConsole("VehicleType", response);

    if (response && response.Message === "Success") {
      const arr = response.VehicleType;
      if (arr) {
        const defaultSelected = arr.find(
          (item) => item.DefaultSelected === "True"
        );

        setVehicleType(arr);

        if (defaultSelected?.DefaultSelected === "True") {
          setSelectVehicleType(defaultSelected);
        }
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadVehicleModel = async () => {
    ZCommon.ShowLoading(true);
    setVehicleModel([]);
    const params = {};
    const response = await apiGetVehicleModelList(params);
    ZConsole("VehicleModal", response);

    if (response && response.Message === "Success") {
      const arr = response.VehicleModelList;
      if (arr) {
        setVehicleModel(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };
  const LoadItemType = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      FromLocationtype: gatepassOpenDetails.FromLocationtypeId,
      ToLocationtype: gatepassOpenDetails.ToLocationTypeId,
    };
    const response = await apiGetMMGPItemType(params);
    ZConsole("ItemType details", response);

    if (response && response.Message === "Success") {
      const arr = response.MMGPItemType[0];
    }
    ZCommon.ShowLoading(false);
  };

  const LoadItemList = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      ItemTypeId: ItemTypeId,
      Type: Type,
      SearchText: "test",
    };
    ZConsole("params", params);
    const response = await apiGetMMGPItemlist(params);
    ZConsole("ItemTypeList details", response);

    if (response && response.Message === "Success") {
      const arr = response.MMGPItemlist;
      if (arr) {
        setItemList(arr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const SaveNotes = async () => {
    const params = {
      RequestId: allItem.Id,
      Description: notes,
      InOutId:
        Zbox.GatePass === "GatePass-in"
          ? GatePassInRequestId
          : GatePassOutRequestId,
    };
    ZConsole("params", params);
    const response = await apiGetAssetMMGPNotes(params);
    ZConsole("MMGPNotes", response);

    if (response && response.Message === "Success") {
      const arr = response.AssetMMGPNotes;
    }
  };

  const submitformIn = async () => {
    totCount = 0;
    pushCount = 0;
    ZCommon.ShowLoading(true);
    const params = {
      RequestID: allItem.Id,
      VehicleNumber: vehicleNo,
      VehicleModel: "0",
      VehicleType: !isNullOrEmpty(selectvehicleType.Id)
        ? selectvehicleType.Id
        : "0",
      DriverName: name,
      Company: company,
      GetPassOutID: driverId,
      SecurityId: SecurityId,
      SecurityName: SecurityName,
    };
    const response = await apiSaveAssetMMGPGatePassIn(params);
    ZConsole("GatePass save details", response);

    if (response && response.Message === "Success") {
      GatepassInId = response.SaveGatePassIn[0].Id;
      var arr = gatepassItem.filter((ele) => ele.IsCompleted === "true");
      totCount = arr.length;

      for (let i = 0; i < arr.length; i++) {
        let ele = arr[i];

        var balanceQty = "";
        if (ele.Itemtypeid !== "2") {
          const number = Number(ele.ActualInqty) - Number(ele.GatepassInqty);
          balanceQty = Math.round(number * 100) / 100;
        } else {
          balanceQty = ele.ActualInqty - ele.GatepassInqty;
        }

        const params = {
          VehicledetId: GatepassInId,
          RequestItemDetailId: ele.Id,
          MovementTypeId: "1",
          Requestqty: ele.Qty, //12
          InOutqty: ele.GatepassInqty, // 4
          Balqty: balanceQty,
        };
        ZConsole("SubmitInOut Params", params);
        const response_saveGP = await apiSaveAssetMMGPInOutDetails(params);
        ZConsole("MMGPInOutDetails(", response_saveGP);
        if (response_saveGP && response_saveGP.Message === "Success") {
          GatePassInRequestId = response_saveGP.SaveMMGPInOutDetails[0].Id;

          pushCount = pushCount + 1;

          if (pushCount === totCount) {
            const params = {
              RequestId: allItem.Id,
            };
            const response_updateGP = await apiUpdateGatePassInStatus(params);
            ZConsole("UpdateGatePassOut", response_updateGP);
            if (response_updateGP && response_updateGP.Message === "Success") {
              if (notes && notes.trim().length > 0) {
                await SaveNotes();
              }

              FilePathTech();
            }
          }
        }
      }
    }
  };

  const submitformOut = async () => {
    totCount = 0;
    pushCount = 0;
    ZCommon.ShowLoading(true);
    const params = {
      RequestID: allItem.Id,
      VehicleNumber: vehicleNo,
      VehicleModel: "0",
      VehicleType: !isNullOrEmpty(selectvehicleType.Id)
        ? selectvehicleType.Id
        : "0",
      DriverName: name,
      Company: company,
      GetPassOutID: driverId,
      SecurityId: SecurityId,
      SecurityName: SecurityName,
    };
    const response = await apiSaveAssetMMGPGatePassOut(params);
    ZConsole("res1", response);
    if (response && response.Message === "Success") {
      GatepassOutId = response.SaveGatePassOut[0].Id;

      var arr = gatepassoutItem.filter((ele) => ele.IsCompleted === "true");

      totCount = arr.length;

      for (let i = 0; i < arr.length; i++) {
        let ele = arr[i];

        var balanceQty = "";
        if (ele.Itemtypeid !== "2") {
          const number = Number(ele.Balqty) - Number(ele.Outpassqty);
          balanceQty = Math.round(number * 100) / 100;
        } else {
          balanceQty = ele.Balqty - ele.Outpassqty;
        }
        const params = {
          VehicledetId: GatepassOutId,
          RequestItemDetailId: ele.Id,
          MovementTypeId: "2",
          Requestqty: ele.Qty,
          InOutqty: ele.Outpassqty,
          Balqty: balanceQty,
        };

        ZConsole("SubmitInOut Params", params);
        const response_saveGP = await apiSaveAssetMMGPInOutDetails(params);
        ZConsole("MMGPInOutDetails(", response_saveGP);
        if (response_saveGP && response_saveGP.Message === "Success") {
          GatePassOutRequestId = response_saveGP.SaveMMGPInOutDetails[0].Id;
          pushCount = pushCount + 1;

          if (pushCount === totCount) {
            const params = {
              RequestId: allItem.Id,
            };
            const response_updateGP = await apiUpdateGatePassOutStatus(params);
            ZConsole("UpdateGatePassOut", response_updateGP);
            if (response_updateGP && response_updateGP.Message === "Success") {
              if (notes && notes.trim().length > 0) {
                await SaveNotes();
              }

              FilePathTech();
            }
          }
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const UpdateGatePassOut = async () => {
    const params = {
      RequestId: allItem.Id,
    };
    const response = await apiUpdateGatePassOutStatus(params);
    ZConsole("UpdateGatePassOut", response);
    if (response && response.Message === "Success") {
      setshowConfirmTransfer(!showConfirmTransfer);
      ZCommon.ShowSnack("GatePass Out submitted successfully.");
      navigation.pop();
    }
  };

  const UpdateGatePassIn = async () => {
    const params = {
      RequestId: allItem.Id,
    };
    const response = await apiUpdateGatePassInStatus(params);
    ZConsole("UpdateGatePassOut", response);
    if (response && response.Message === "Success") {
      // setshowConfirmTransfer(!showConfirmTransfer);
      //   ZCommon.ShowSnack("GatePass in submitted successfully.");
      //  navigation.pop();
    }
  };

  const SaveModel = async () => {
    ZCommon.ShowLoading(true);
    let save_name = addedValue;
    const params = {
      Model: addedValue,
    };
    ZConsole("load", params);
    const response = await apiSaveVehicleModel(params);
    ZConsole("res", response);

    if (response && response?.VehicleModel) {
      if (response?.Status === "1") {
        ZCommon.ShowSnack("Successfully Saved.");
        setShowAddModel(!showAddModel);

        let _saveId = response?.VehicleModel[0].Id;

        setVehicleModel([]);
        const paramsw = {};
        const response_save = await apiGetVehicleModelList(paramsw);

        if (response_save && response_save.Message === "Success") {
          const arr = response_save.VehicleModelList;
          if (arr) {
            setVehicleModel(arr);
          }
        }

        setSelectVehicleModel({
          Active: "True",
          Id: _saveId,
          Model: save_name,
          status: "Active",
        });

        setAddedValue("");
      }
    } else {
      ZCommon.ShowSnack("Model Field is required.");
    }
    ZCommon.ShowLoading(false);
  };

  const ImgVaildation = async () => {
    var Id_proof = imgList.filter((item) => item.Isfrom !== "N");
    ZConsole("Id_proof length", Id_proof.length);
    if (Id_proof.length < 2) {
      ZCommon.ShowSnack("Please take the Id card front and back side photos.");
      return;
    }

    if (photoEnable === false) {
      var other_photos = imgList.filter((item) => item.Isfrom !== "D");
      ZConsole("other_photos length", other_photos.length);

      if (other_photos.length < Config.SecurityOtherPhotos) {
        ZCommon.ShowSnack(
          `Minimum mandatory photographs restriction applicable for this action. Please attach the photographs. ${Config.SecurityOtherPhotos} photos`
        );
        return;
      }
    }

    if (!isTechAdded) {
      ZCommon.ShowSnack("Please give the Gatekeeper Signature");
      return 0;
    }

    if (!isDriver) {
      ZCommon.ShowSnack("Please give the Driver Signature");
      return 0;
    }

    ZConsole("Success !! processed");

    setshowConfirmTransfer(!showConfirmTransfer);
    setShowGatePass(!showGatePass);
  };

  const handleConfirm = () => {
    ZConsole("handleConfirm Gatekeeper");
    setTimeout(() => {
      if (!isNullOrEmpty(signTechString)) {
        ZConsole("handleConfirm Gatekeeper 1");
        refTech.current.readSignature();
        SignatureTechStatus = 1;

        setIsTech(true);
        setIsTechAdded(true);
        setaddGatekeeper(false);
      } else {
        ZConsole("handleConfirm Gatekeeper 2");
        //.ShowSnack("Add Gatekeeper Signature");
        setaddGatekeeper(true);
      }
    }, 500);
  };

  const handleConfirmDriver = () => {
    ZConsole("handleConfirm Driver");
    setTimeout(() => {
      if (!isNullOrEmpty(signDriverString)) {
        ZConsole("handleConfirm Driver 1");
        refDriver.current.readSignature();
        SignatureDriverStatus = 1;

        setIsDriver(true);
        setIsDriverAdded(true);
        setaddDriver(false);
      } else {
        ZConsole("handleConfirm Driver 2");
        setaddDriver(true);
        // ZCommon.ShowSnack("Add Driver Signature");
      }
    }, 500);
  };

  const submitformRequest = async () => {
    const params = {
      MMGPRef: gatepassOpenDetails.MMGPRef,
      RequestedDate: gatepassOpenDetails.requesteddate,
      OtherReferences: gatepassOpenDetails.Otherreferences,
      FromLocationtypeId: gatepassOpenDetails.FromLocationtypeId,
      FromLocationId: gatepassOpenDetails.fromlocationid,
      ToLocationTypeId: gatepassOpenDetails.ToLocationTypeId,
      ToLocationId: gatepassOpenDetails.tolocationid,
      ExpectedMovingDateFrom: gatepassOpenDetails.expectedmovingdatefrom,
      ExpectedMovingDateTo: gatepassOpenDetails.expectedmovingdateto,
      ExpectedReturnDateFrom: gatepassOpenDetails.expectedreturndatefrom,
      ExpectedReturnDateTo: gatepassOpenDetails.expectedreturndateto,
      ReasonId: gatepassOpenDetails.reasonid,
      ReturnableId: gatepassOpenDetails.ReturnableId,
      Remarks: gatepassOpenDetails.Remarks,
      StatusId: gatepassOpenDetails.StatusId,
      RequestTypeId: gatepassOpenDetails.RequestId,
    };
    ZConsole("Save params", params);
    const response = await apiSaveRequestBooking(params);
    ZConsole("GatePass save details", response);

    if (response && response.Message === "Success") {
      //  WorkOrderId = response.SaveGatePassIn[0].Id;
      setShowGatePassOpen(!showGatePassOpen);

      ZCommon.ShowSnack("Successful");
    } else {
      if (!checkValidString(response.Error)) {
        ZCommon.ShowSnack(response.Error);
      } else {
        ZCommon.ShowSnack("Unable to create");
      }
    }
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
      const doctype = imgList[i]["DocType"];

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
            SavePhotoDetails(imageDateTime, fileTypes, doctype);
          }
        })
        .catch((err) => {
          ZConsole("Submit Media Error", err);
        });
    }
  };

  const FilePathDriver = () => {
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;

    const file_path =
      dirs.CacheDir +
      "/" +
      moment().format("DDMMYYYYHHmmssA") +
      "_signature_driver.png";

    var image_data = signDriverString.split("data:image/png;base64,");
    image_data = image_data[1];

    RNFS.writeFile(file_path, image_data, "base64")
      .then((success) => {
        ZConsole("signature_driver !\n" + file_path, success);
        onResizeDriver(file_path);
      })
      .catch((error) => {
        ZConsole(JSON.stringify(error));
      });
  };

  // Resizing the Signature Image
  const onResizeDriver = async (file_path) => {
    ZConsole("Path", file_path);
    let Signature_File_Name =
      allItem.Id +
      "_" +
      moment().format("DDMMYYYYHHmmssA") +
      "_" +
      "signature_driver_gatepass.png";

    ZConsole(" Signature_File_Name ", Signature_File_Name);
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
            DocumentTypeId: "86",
            DocumentSource: "MMGP",
            DocumentSourceId: "29",
            DocumentFileName: Signature_File_Name,
            IssueDate: moment().format("yyyy-MM-DD"),
            FileSize: "0",
            FileType: "png",
            MMGPConsoleId: allItem.Id,
            SPVisibility: true,
            InOutId:
              Zbox.GatePass === "GatePass-in"
                ? GatePassInRequestId
                : GatePassOutRequestId,
          };
          ZConsole("Save Photo Data ", params);

          const responseImgD = apiSavePhotoDetailsForMMGP(params);
          ZConsole("Successfully updated SavePhotosInfo", responseImgD);
          // if (responseImgD.Message === "Success") {
          submitMedia();
          //  }
        }
      })
      .catch((err) => {
        ZConsole("Submit Media Error", err);
      });
  };

  const FilePathTech = async () => {
    const fs = ReactNativeBlobUtil.fs;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    const file_path =
      dirs.CacheDir +
      "/" +
      moment().format("DDMMYYYYHHmmssA") +
      "_signature_tech.png";

    var image_data = signTechString.split("data:image/png;base64,");
    image_data = image_data[1];
    RNFS.writeFile(file_path, image_data, "base64")
      .then((success) => {
        ZConsole("signTechString !\n" + file_path, success);
        onResizeTech(file_path);
      })
      .catch((error) => {
        ZConsole(JSON.stringify(error));
      });
  };

  // Resizing the Signature Image
  const onResizeTech = async (file_path) => {
    ZConsole("Path", file_path);
    let Signature_File_Name =
      allItem.Id +
      "_" +
      moment().format("DDMMYYYYHHmmssA") +
      "_" +
      "signature_gatepass.png";

    ZConsole("GatePass_File_Name ", Signature_File_Name);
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
          const params = {
            DocumentTypeId: "87",
            DocumentSource: "MMGP",
            DocumentSourceId: "29",
            DocumentFileName: Signature_File_Name,
            IssueDate: moment().format("yyyy-MM-DD"),
            FileSize: "0",
            FileType: "png",
            MMGPConsoleId: allItem.Id,
            SPVisibility: true,
            InOutId:
              Zbox.GatePass === "GatePass-in"
                ? GatePassInRequestId
                : GatePassOutRequestId,
          };
          ZConsole("Save Photo Data ", params);

          const responseImg = apiSavePhotoDetailsForMMGP(params);
          ZConsole("signature_gatepass ", responseImg);

          // if (responseImg.Message === "Success") {
          FilePathDriver();
          //  }
        }
      })
      .catch((err) => {
        ZConsole("Submit Media Error", err);
      });
  };
  const SavePhotoDetails = async (fName, ftype, docType) => {
    ZConsole("fName ", fName);
    ZConsole("ftype ", ftype);
    const params = {
      DocumentTypeId: docType,
      DocumentSource: "MMGP",
      DocumentSourceId: "29",
      DocumentFileName: fName,
      IssueDate: moment().format("yyyy-MM-DD"),
      FileSize: "0",
      FileType: "png",
      MMGPConsoleId: allItem.Id,
      SPVisibility: true,
      DocumentDescription: "",
      InOutId:
        Zbox.GatePass === "GatePass-in"
          ? GatePassInRequestId
          : GatePassOutRequestId,
    };

    const response = await apiSavePhotoDetailsForMMGP(params);
    if (response) {
      if (response.Status === "1") {
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole("img_count_uploaded ", img_count_uploaded);
        ZConsole(" imgList.length ", imgList.length);

        if (img_count_uploaded === imgList.length) {
          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]["uri"]);
          }

          setshowConfirmTransfer(!showConfirmTransfer);
          ZCommon.ShowSnack(Zbox.GatePass + " submitted successfully.");
          navigation.pop();

          ZConsole("Successfully updated SavePhotosInfo");
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadMMGPAttachment = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Id: allItem.Id,
      InOutId: "0",
    };
    ZConsole("calling MMGP Attachment api", params);
    const response = await apiGetMMGPConsoleDocumentsDetails(params);
    ZConsole("response1A", response);

    let arrWebView = [];
    let arrAttchement = [];
    if (response && response.Status === "1") {
      if (response?.MMGPConsoleDocuments[0]?.WebViewer?.length) {
        const masterDataLinks = response?.MMGPConsoleDocuments[0]?.WebViewer;
        //    masterDataLinks = masterDataLinks.filter(ele => ele.DocumentVideoDestination !== null);

        const arr = [...masterDataLinks]; // api data
        arrWebView = arr.map((ele) => {
          const obj = {
            ...ele,
            DocumentSource: "Web Link",
            DocumentVideoDestination: "",
            VideoPath: "",
            fromAttchements: "WebViewer",
          };
          return obj;
        });

        ZConsole("arr WebView ", arrWebView);
      }

      if (response?.MMGPConsoleDocuments[0]?.MMGPConsoleDocument?.length) {
        var masterData = response?.MMGPConsoleDocuments[0]?.MMGPConsoleDocument;
        const arr = [...masterData]; // api data
        arrAttchement = arr.map((ele) => {
          const obj = {
            ...ele,
            fromAttchements: "Attchement",
          };
          return obj;
        });

        ZConsole("arr Attchement ", arrAttchement);

        const newarr = [...arrWebView, ...arrAttchement];

        ZConsole("New List Attchement ", newarr);

        setrawData(newarr);
      } else {
        ZCommon.ShowSnack("No Data Found");
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadMMGPNotes = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      RequestId: allItem.Id,
    };
    ZConsole("calling MMGP Notes api", params);
    const response = await apiMMGPNotesList(params);

    if (response && response.Status === "1") {
      if (response?.MMGPNotesList?.length) {
        setrawNotes(response.MMGPNotesList);
      }
    }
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
  const handlePress = () => {
    setIsChecked(!isChecked);
  };
  const handleCheckboxChange = (ItemName) => {
    setSelectedItems((prevState) => ({
      ...prevState,
      Name: [ItemName],
      [ItemName]: !prevState[ItemName],
    }));
  };

  const handleInputCheckBox = (text, index) => {
    const originalArray = [...gatepassItem];
    originalArray[index] = { ...originalArray[index], IsCompleted: text };
    setGatepassItem(originalArray);
  };
  const handleInputCheckBoxOut = (text, index) => {
    const originalArray = [...gatepassoutItem];
    originalArray[index] = { ...originalArray[index], IsCompleted: text };
    setGatepassoutItem(originalArray);
  };

  const renderGatePassItem = ({ item }) => {
    return (
      <View style={{ flexDirection: "row", marginVertical: 5 }}>
        {/*  <Icon
          name={
            isChecked ? "checkbox-blank-outline" : "checkbox-marked-outline"
          }
          size={25}
          color={isChecked ? "green" : "gray"}
        /> */}
        <Checkbox.Android
          color={colors.button}
          uncheckedColor={colors.gray}
          status={selectedItems[item.ItemName] ? "checked" : "unchecked"}
          onPress={() => handleCheckboxChange(item.ItemName)}
        />
        <View style={{ paddingLeft: 30 }}>
          <ZText>{item.ItemName}</ZText>

          <ZText style={{ paddingVertical: 5 }}>{item.SubGroupName}</ZText>
          <ZText>{item.ItemCode}</ZText>
        </View>
      </View>
    );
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
  const increaseQuantityOut = (Id) => {
    setGatepassoutItem(
      gatepassoutItem.map((item) =>
        item.Id === Id
          ? { ...item, Outpassqty: Number(item.Outpassqty) + 1 }
          : item
      )
    );
  };

  const decreaseQuantityOut = (Id) => {
    setGatepassoutItem(
      gatepassoutItem.map((item) =>
        item.Id === Id && Number(item.Outpassqty) > 1
          ? { ...item, Outpassqty: Number(item.Outpassqty) - 1 }
          : item
      )
    );
  };

  const increaseQuantityIn = (Id) => {
    setGatepassItem(
      gatepassItem.map((item) =>
        item.Id === Id
          ? { ...item, GatepassInqty: Number(item.GatepassInqty) + 1 }
          : item
      )
    );
  };

  const decreaseQuantityIn = (Id) => {
    setGatepassItem(
      gatepassItem.map((item) =>
        item.Id === Id && Number(item.GatepassInqty) > 1
          ? { ...item, GatepassInqty: Number(item.GatepassInqty) - 1 }
          : item
      )
    );
  };

  const handleSGName = (text) => {
    if (text === "" || Config.textInputRegex.test(text)) {
      setSecurityName(text);
    }
  };
  const handleSGId = (text) => {
    if (text === "" || Config.vehicleInputRegex.test(text)) {
      setSecurityId(text);
    }
  };
  const handleChange = (text) => {
    if (text === "" || Config.textInputRegex.test(text)) {
      setDriverId(text);
    }
  };

  const handleChangeVehicle = (text) => {
    if (text === "" || Config.vehicleInputRegex.test(text)) {
      setVehicleNo(text);
    }
  };

  const updateValueGatePassIn = (text, id) => {
    const updated = gatepassItem.map((item) => {
      if (item.Id === id) {
        // Allow input while typing
        if (text === "" || text === ".") {
          return { ...item, GatepassInqty: text };
        }

        const newVal = parseFloat(text);
        const maxVal = parseFloat(item.Balanceqty);

        if (!isNaN(newVal) && newVal <= maxVal) {
          return { ...item, GatepassInqty: text };
        } else if (!isNaN(newVal)) {
          ZCommon.ShowSnack(
            "Entered Qty should not be greater than Balance Qty"
          );
        }
      }
      return item;
    });
    setGatepassItem(updated);
  };

  const updateValueGatePassOut = (text, id) => {
    const updated = gatepassoutItem.map((item) => {
      if (item.Id === id) {
        // Allow input while typing
        if (text === "" || text === ".") {
          return { ...item, Outpassqty: text };
        }

        const newVal = parseFloat(text);
        const maxVal = parseFloat(item.Balqty);

        if (!isNaN(newVal) && newVal <= maxVal) {
          return { ...item, Outpassqty: text };
        } else if (!isNaN(newVal)) {
          ZCommon.ShowSnack(
            "Entered Qty should not be greater than Balance Qty"
          );
        }
      }
      return item;
    });
    setGatepassoutItem(updated);
  };
  const renderItem = ({ item, index }) => {
    return (
      <Card
        style={{
          backgroundColor: "#ffffff",
          // borderWidth: 1,
          // borderColor: "gray",
          marginHorizontal: 10,
          paddingVertical: 10,
          marginVertical: 5,
          borderRadius: 5,
          paddingLeft: 5,
        }}
      >
        <View style={{ flexDirection: "row" }}>
          <Checkbox.Android
            color={colors.button}
            uncheckedColor={colors.gray}
            status={item.IsCompleted === "true" ? "checked" : "unchecked"}
            onPress={() =>
              Zbox.GatePass === "GatePass-in"
                ? item.IsCompleted === "true"
                  ? handleInputCheckBox("false", index)
                  : handleInputCheckBox("true", index)
                : item.IsCompleted === "true"
                ? handleInputCheckBoxOut("false", index)
                : handleInputCheckBoxOut("true", index)
            }
          />
          <View style={{ marginTop: 8, paddingLeft: 5, flex: 1 }}>
            <ZText
              bold
              style={{
                fontSize: 14,
              }}
            >
              {item.ItemName}
            </ZText>

            <ZText
              style={{
                fontSize: 10,
                paddingTop: 5,
              }}
            >
              {item.Itemtype} - {item.ItemCode}
            </ZText>

            {Zbox.GatePass === "GatePass-in" ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 2,
                }}
              >
                <View style={{ flex: 1 }}>
                  <ZText style={{ fontSize: 10, color: colors.gray }}>
                    Balance / Request Qty
                  </ZText>

                  <ZText style={{ fontSize: 12, fontFamily: Config.font.bold }}>
                    {Number(item.Balanceqty) + " / " + Number(item.Quantity)}{" "}
                    <ZText
                      style={{
                        fontSize: 10,
                        color: colors.gray,
                        marginLeft: 5,
                      }}
                    >
                      {item.uom}
                    </ZText>
                  </ZText>
                </View>

                {/* <View style={{ flex: 1 }}>
                  <ZText style={{ fontSize: 10, color: colors.gray }}>
                    Qty
                  </ZText>
                  <ZText style={{ fontSize: 12, fontFamily: Config.font.bold }}>
                    {Number(item.GatepassInqty)}
                  </ZText>
                </View> */}

                <View
                  style={{
                    flexDirection: "row",
                    paddingHorizontal: 10,
                    alignItems: "center",
                    // marginLeft: 10,
                    flex: 1,
                  }}
                >
                  {/*   <TouchableOpacity
                    onPress={() => decreaseQuantityIn(item.Id)}
                    style={{
                      width: "20%",
                      alignItems: "center",
                      backgroundColor: colors.button,
                      //  borderWidth: 1,
                      borderRadius: 5,
                      paddingVertical: 2,
                      marginVertical: 5,
                      marginHorizontal: 10,
                    }}
                  >
                    <ZText style={{ color: colors.white }}>-</ZText>
                  </TouchableOpacity>
 */}

                  <TextInput
                    editable={
                      item.Itemtypeid === "2"
                        ? item.GatepassInqty === "1"
                          ? false
                          : true
                        : true
                    }
                    style={{
                      //width:"30%",
                      borderWidth: 1,
                      borderColor: "lightgray",
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,

                      borderRadius: 5,

                      fontFamily: Config.font.regular,
                      fontSize: 13,
                    }}
                    placeholder={"Enter Qty"}
                    placeholderTextColor={colors.placeholdertxt1}
                    onChangeText={(text) => {
                      if (item.Itemtypeid === "2") {
                        if (Config.numericInputRegex.test(text)) {
                          updateValueGatePassIn(text, item.Id);
                        }
                      } else {
                        if (Config.twodecimalRegex.test(text)) {
                          updateValueGatePassIn(text, item.Id);
                        }
                      }
                    }}
                    value={item.GatepassInqty}
                  />

                  {/*  <ZText style={{ color: colors.text2 }}>
                    {Number(item.GatepassInqty)}
                  </ZText> */}

                  {/*     <TouchableOpacity
                    disabled={
                      Number(item.ActualInqty) === Number(item.GatepassInqty)
                        ? true
                        : false
                    }
                    onPress={() => increaseQuantityIn(item.Id)}
                    style={{
                      width: "20%",
                      alignItems: "center",
                      backgroundColor:
                        Number(item.ActualInqty) === Number(item.GatepassInqty)
                          ? colors.gray
                          : colors.button,
                      //  borderWidth: 1,
                      borderRadius: 5,
                      paddingVertical: 2,
                      marginVertical: 5,
                      marginHorizontal: 10,
                    }}
                  >
                    <ZText style={{ color: colors.white }}>+</ZText>
                  </TouchableOpacity> */}
                </View>
              </View>
            ) : null}

            {Zbox.GatePass === "GatePass-out" ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 2,
                }}
              >
                <View style={{ flex: 1 }}>
                  <ZText style={{ fontSize: 10, color: colors.gray }}>
                    Balance / Request Qty
                  </ZText>
                  <ZText style={{ fontSize: 12, fontFamily: Config.font.bold }}>
                    {Number(item.Balqty) + " / " + Number(item.Quantity)}{" "}
                    <ZText
                      style={{
                        fontSize: 10,
                        color: colors.gray,
                        marginLeft: 5,
                      }}
                    >
                      {item.uom}
                    </ZText>
                  </ZText>
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    paddingHorizontal: 10,
                    alignItems: "center",
                    // marginLeft: 10,
                    flex: 1,
                  }}
                >
                  {/*  <TouchableOpacity
                    onPress={() => decreaseQuantityOut(item.Id)}
                    style={{
                      width: "20%",
                      alignItems: "center",
                      backgroundColor: colors.button,
                      //  borderWidth: 1,
                      borderRadius: 5,
                      paddingVertical: 2,
                      marginVertical: 5,
                      marginHorizontal: 10,
                    }}
                  >
                    <ZText style={{ color: colors.white }}>-</ZText>
                  </TouchableOpacity>

                  <ZText style={{ color: colors.text2 }}>
                    {Number(item.Outpassqty)}
                  </ZText> */}
                  <TextInput
                    editable={
                      item.Itemtypeid === "2"
                        ? item.Outpassqty === "1"
                          ? false
                          : true
                        : true
                    }
                    style={{
                      //width:"30%",
                      borderWidth: 1,
                      borderColor: "lightgray",
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                      backgroundColor: colors.textbackgroundclr,
                      color: colors.black,

                      borderRadius: 5,

                      fontFamily: Config.font.regular,
                      fontSize: 13,
                    }}
                    placeholder={"Enter Qty"}
                    placeholderTextColor={colors.placeholdertxt1}
                    onChangeText={(text) => {
                      if (item.Itemtypeid === "2") {
                        if (Config.numericInputRegex.test(text)) {
                          updateValueGatePassOut(text, item.Id);
                        }
                      } else {
                        if (Config.twodecimalRegex.test(text)) {
                          updateValueGatePassOut(text, item.Id);
                        }
                      }
                    }}
                    value={item.Outpassqty}
                  />
                  {/*  <TouchableOpacity
                    disabled={
                      Number(item.Balqty) === Number(item.Outpassqty)
                        ? true
                        : false
                    }
                    onPress={() => increaseQuantityOut(item.Id)}
                    style={{
                      width: "20%",
                      alignItems: "center",
                      backgroundColor:
                        Number(item.Balqty) === Number(item.Outpassqty)
                          ? colors.gray
                          : colors.button,
                      //  borderWidth: 1,
                      borderRadius: 5,
                      paddingVertical: 2,
                      marginVertical: 5,
                      marginHorizontal: 10,
                    }}
                  >
                    <ZText style={{ color: colors.white }}>+</ZText>
                  </TouchableOpacity> */}
                </View>
              </View>
            ) : null}

            {item.Itemtype === "Item" ? (
              <View style={{}}>
                <ZText style={{ fontSize: 10, color: colors.gray }}>UOM</ZText>
                <ZText style={{ fontSize: 12 }}>{item.uom}</ZText>
              </View>
            ) : (
              <View style={{}}>
                <ZText style={{ fontSize: 10, color: colors.gray }}>
                  Model / Serial#
                </ZText>
                <ZText style={{ fontSize: 12 }}>{item.Model}</ZText>
              </View>
            )}
          </View>
        </View>
      </Card>
    );
  };

  const ItemRender = ({ icon, value }) => {
    return (
      <View
        style={{
          flexDirection: "row",
          paddingVertical: 2,
          alignItems: "center",
        }}
      >
        <Ionicons style={{}} name={icon} size={15} color={colors.text2} />
        <ZText
          style={{
            fontSize: 14,
            paddingLeft: 10,
            width: "70%",
          }}
        >
          {value}
        </ZText>
      </View>
    );
  };

  const renderItemAttachment = ({ item, index }) => {
    return (
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 5,
          marginHorizontal: 5,
          marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
          backgroundColor: "white",
        }}
      >
        <TouchableOpacity
          onPress={() => {
            if (item.fromAttchements === "Attchement") {
              if (!isNullOrEmpty(item.DocumentVideoDestination)) {
                CheckingFileType(item);
              }
            } else {
              OpenWEB(item.DocumentDestination);
            }
          }}
          style={{ paddingHorizontal: 5, paddingVertical: 5 }}
        >
          <View style={{ marginVertical: 5 }}>
            <View style={{ flexDirection: "row" }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 14,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attached By
              </ZText>
              <ZText
                style={{
                  fontSize: 12,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachedBy}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <ZText
                style={{
                  flex: 1,
                  fontSize: 14,
                  fontFamily: Config.font.bold,
                  color: colors.button,
                }}
              >
                Attach Date
              </ZText>
              <ZText
                style={{
                  fontSize: 12,
                  fontFamily: Config.font.bold,
                }}
              >
                {item.AttachDate}
              </ZText>
            </View>

            <View style={{ flexDirection: "row", marginVertical: 2 }}>
              <View style={{ flex: 1 }}>
                <ItemRender
                  icon={"newspaper-outline"}
                  value={item.DocumentSource}
                />
                <ItemRender icon={"document-outline"} value={item.FileType} />
                <View style={{ flexDirection: "row", marginVertical: 2 }}>
                  <Ionicons
                    style={{ justifyContent: "center" }}
                    name={"link"}
                    size={15}
                    color={colors.text2}
                  />
                  <Text
                    style={{
                      flexShrink: 1,
                      textDecorationLine: "underline",
                      textDecorationColor: colors.button,
                      fontSize: 14,
                      color: colors.button,
                      paddingLeft: 10,
                      fontFamily: Config.font.regular,
                    }}
                  >
                    {/* {item.DocumentDestination} */}
                    Click here
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderNotesItem = ({ item }) => {
    return (
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 5,
          marginHorizontal: 5,
          marginVertical: 5,
          borderWidth: 1,
          borderColor: colors.borderclr,
          backgroundColor: "white",
        }}
      >
        <View style={{ marginVertical: 2, flexDirection: "row" }}>
          <View style={{ flex: 1 }}>
            <ZText style={{ fontSize: 14 }}>{item.NoteType}</ZText>
          </View>
          <View>
            <ZText style={{ fontSize: 12 }}>{item.DateAndTime}</ZText>
          </View>
        </View>
        <View style={{ paddingVertical: 5 }}>
          <ZText style={{ fontSize: 13, color: colors.text2 }}>
            Submitted by :{" "}
            <ZText style={{ fontSize: 13 }}>{item.SubmittedBy}</ZText>
          </ZText>
        </View>
        <View style={{ paddingVertical: 5 }}>
          <ZText style={{ fontSize: 13, color: colors.text2 }}>
            Designation :{" "}
            <ZText style={{ fontSize: 13 }}>{item.DesignationName}</ZText>
          </ZText>
        </View>
        <ZText style={{ fontSize: 13, color: colors.text2 }}>
          Notes :<ZText style={{ fontSize: 13 }}>{item.Notes}</ZText>
        </ZText>
      </View>
    );
  };

  const OpenWEB = (url) => {
    Linking.openURL(url);
  };

  const CheckingFileType = (ele) => {
    props.navigation.navigate("WorkOrderStack", {
      screen: "AttachmentViewer",
      params: {
        document: ele,
      },
    });
  };

  const SelectedItemsIn = () => {
    const arr = gatepassItem.filter((ele) => ele.IsCompleted === "true");
    return (
      <View>
        {arr.map((item, index) => (
          <View
            key={item.ItemName + index}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 10,
            }}
          >
            <View>
              <ZText style={{ fontSize: 10, color: colors.gray }}>
                {item.Itemtype}
              </ZText>
              <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
                {item.ItemName}
              </ZText>
            </View>
            <View>
              <ZText style={{ fontSize: 10, color: colors.gray }}>
                Quantity
              </ZText>
              <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
                {Zbox.GatePass === "GatePass-in"
                  ? Number(item.GatepassInqty)
                  : Number(item.Outpassqty)}
              </ZText>
            </View>
          </View>
        ))}
      </View>
    );
  };
  const SelectedItemsOut = () => {
    const arr = gatepassoutItem.filter((ele) => ele.IsCompleted === "true");
    return (
      <View>
        {arr.map((item) => (
          <View
            key={item.IsCompleted === "true"}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 10,
            }}
          >
            <View>
              <ZText style={{ fontSize: 10, color: colors.gray }}>
                {item.Itemtype}
              </ZText>
              <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
                {item.ItemName}
              </ZText>
            </View>
            <View>
              <ZText style={{ fontSize: 10, color: colors.gray }}>
                Quantity
              </ZText>
              <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
                {Zbox.GatePass === "GatePass-in"
                  ? Number(item.Qty)
                  : Number(item.Outpassqty)}
              </ZText>
            </View>
          </View>
        ))}
      </View>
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

  const deleteAlert = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => {
          delete2(name);
        },
      },
    ]);
  };
  const deleteAlertFront = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => {
          setImage("");
          setClose(false);
        },
      },
    ]);
  };
  const deleteAlertBack = (name) => {
    Alert.alert("Warning!", "Are you sure want to delete photo!", [
      {
        text: "No",
        onPress: () => ZConsole("Cancel Pressed"),
        style: "cancel",
      },
      {
        text: "Yes",
        onPress: () => {
          setImage1("");
          setClose1(false);
        },
      },
    ]);
  };

  const PhotoView = (index) => {
    props.navigation.navigate("PhotoView", {
      Photos: imgList,
      Page: "2",
      item_index: index,
    });
  };

  const delete2 = (name) => {
    const temparr = imgList.slice();
    const index = temparr.findIndex((ele) => ele.fileName === name);
    ZConsole("File Name  " + name + " " + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);

    var photos = temparr.filter((item) => item.type.startsWith("i"));
    setPhotosList(photos);
  };

  const openCamera = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "MMGP_" + moment().format("DDMMYYYYHHmmssA") + ".png";
      imageUri = img.uri;
      imageUri1 = img.uri;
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
        Isfrom: "N",
        DocType: "88",
      };

      props.navigation.navigate("imageTimeStamp", {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;
    }
  };
  const openCameraFront = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "MMGP_Font" + moment().format("DDMMYYYYHHmmssA") + ".png";
      imageUri = img.uri;

      ZConsole("File Name ", ImageFileName);

      setClose(true);

      if (imgListFront.find((ele) => ele.uri === img.uri)) {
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
        Isfrom: "D",
        DocType: "89",
      };

      props.navigation.navigate("imageTimeStamp", {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;
    }
  };

  const openCameraBack = async () => {
    ZConsole("Open Camera");
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole("response", JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = "MMGP_Back" + moment().format("DDMMYYYYHHmmssA") + ".png";

      imageUri1 = img.uri;
      ZConsole("File Name ", ImageFileName);

      if (imgListBack.find((ele) => ele.uri === img.uri)) {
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
        Isfrom: "D",
        DocType: "90",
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
    //  var photos = arr.filter((item) => item.type.startsWith("i"));
    var photos = arr.filter((item) => item.Isfrom.startsWith("N"));
    setPhotosList(photos);
    setIMGList(arr);

    if (whereIsFrom === "1") {
      setImage(new_Item.uri);
      setClose(true);
    } else if (whereIsFrom === "2") {
      setImage1(new_Item.uri);
      setClose1(true);
    }
  };

  const handleOKTech = (signature) => {
    ZConsole("handleOKTech " + signature);
    signTechString = signature;
  };

  const handleOKDriver = (signature) => {
    ZConsole("handleOKTech " + signature);
    signDriverString = signature;
  };

  const handleClear = () => {
    //  refTech.current.clearSignature();
    setSign(false);
    setIsTech(false);
    signTechString = "";
    SignatureTechStatus = 0;
    setIsTechAdded(false);
  };

  const handleClearDriver = () => {
    //  refDriver.current.clearSignature();
    setSignDriver(false);
    setIsDriver(false);
    signDriverString = "";
    SignatureDriverStatus = 0;
    setIsDriverAdded(false);
  };

  const SubmitInButton = async () => {
    await submitformIn();
    //  await submitMedia();
  };

  const SubmitOutButton = async () => {
    await submitformOut();
    //  await submitMedia();
  };

  const submitButton = async () => {
    setEnable(true);
    Zbox.GatePass === "GatePass-in"
      ? await SubmitInButton()
      : await SubmitOutButton();
  };

  React.useEffect(() => {
    signTechString = "";
    Zbox.GatePass === "GatePass-in"
      ? LoadGatePassInDetails()
      : Zbox.GatePass === "GatePass-out"
      ? LoadGatePassOutDetails()
      : LoadGatePassOpenDetails();

    LoadVehicleType();
    LoadVehicleModel();
    LoadItemType();
    loadMMGPAttachment();
    loadMMGPNotes();
    //ZConsole("allItem", allItem);
    setPhotoEnable(allItem.IsPhotoRestricted);
  }, []);

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: colors.mainBackground }}>
        <Portal>
          {/*   <Modal style={{ justifyContent: "flex-end" }} visible={showGatePass}>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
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
              }}
            >
              <View>
                <ZText
                  style={{
                    color: colors.black,
                    fontSize: 16,
                    fontFamily:Config.font.bold,
                    marginTop: 10,
                    //   opacity: IsPhoto ? 0.5 : 1,
                  }}
                >
                  {`Photos (${photosList?.length || 0})`}
                  <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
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
                      fontFamily:Config.font.bold,
                    }}
                  >
                    Add new photo
                  </ZText>
                  <ZText style={{ color: "gray", fontSize: 10 }}>
                    Click thumbnail to view photo
                  </ZText>
                </TouchableOpacity>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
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
                    width: "45%",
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
                      fontFamily:Config.font.bold,
                      fontSize: 10,
                    }}
                  >
                     ID Front
                  </ZText>
                </TouchableOpacity>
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
                    width: "45%",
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
                      fontFamily:Config.font.bold,
                      fontSize: 10,
                    }}
                  >
                     ID Back
                  </ZText>
                </TouchableOpacity>
              </View>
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
                  setshowTechModel(true);
                }}
              >
                <ZText
                  style={{
                    fontSize: 16,

                    color: colors.button,
                  }}
                >
                  Driver Signature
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

              <ZAppButton
                style={{ marginHorizontal: 15, marginVertical: 10 }}
                caption={"Submit"}
                onPress={() =>
                 
                  submitformOut()
                }
              />
            </View>
          </Modal> */}
          <Modal style={{ justifyContent: "flex-end" }} visible={showAddModel}>
            <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => {
                setAddedValue(""), setShowAddModel(!showAddModel);
              }}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity>
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                paddingHorizontal: 15,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
              }}
            >
              <ZFldTextBox
                label={"Add Model"}
                mandatory={false}
                onChangeText={setAddedValue}
                placeholder={"Model"}
                value={addedValue}
                style={{
                  backgroundColor: colors.textbackgroundclr,
                  color: colors.text1,
                }}
              />
              <SeperatorLine
                style={{ marginHorizontal: -15, marginVertical: 10 }}
              />
              <ZAppButton
                style={{ marginVertical: 10, marginHorizontal: 15 }}
                caption={"Save"}
                onPress={() => {
                  SaveModel();
                }}
              />
            </View>
          </Modal>
          <Modal style={{ justifyContent: "flex-end" }} visible={showGatePass}>
            {/*   <TouchableOpacity
              style={{
                alignItems: "flex-end",
                marginBottom: 15,
                marginRight: 15,
              }}
              onPress={() => {
                setShowGatePass(!showGatePass),
                  setSign(false),
                  (signTechString = ""),
                  setIsTech(false),
                  setIsTechAdded(false),
                  setSignDriver(false),
                  (signDriverString = ""),
                  setIsDriver(false),
                  (whereIsFrom = "0"),
                  setIsDriverAdded(false);
                  setaddDriver(false)
                  setaddGatekeeper(false)
              }}
            >
              <Ionicons name="close-circle" size={25} color={"white"} />
            </TouchableOpacity> */}
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 20,
                borderTopRightRadius: 20,
                borderTopLeftRadius: 20,
                paddingHorizontal: 15,
              }}
            >
              <FlatList
                data={Object.keys(sectionList)}
                renderItem={renderList}
                keyExtractor={(Item, index) => "secLine_" + index}
                horizontal={true}
                contentContainerStyle={{ paddingVertical: 10 }}
              />
              <Seperaterline />
              {selectTitle === "Signatures" ? (
                <View>
                  <ZText>
                    Gatekeeper Signature
                    <ZText style={{ color: colors.red, paddingTop: 2 }}>
                      *
                    </ZText>
                  </ZText>

                  {isTech ? (
                    <View style={{ marginVertical: 10 }}>
                      <View
                        style={{
                          borderRadius: 4,
                          borderWidth: 2,
                          borderColor: colors.fldBorder,
                          //  height: 140,
                          width: "100%",
                          paddingVertical: 10,
                        }}
                      >
                        <Image
                          style={{
                            width: imgWidth,
                            height: imgHeight,
                          }}
                          source={{
                            uri: signTechString,
                          }}
                        />
                      </View>
                    </View>
                  ) : sign === true ? (
                    <View
                      style={{
                        height: 200,
                        width: "100%",
                        marginTop: 20,
                      }}
                    >
                      <View
                        style={{
                          borderRadius: 4,
                          borderWidth: 2,
                          borderColor: colors.fldBorder,
                          height: 140,
                        }}
                      >
                        <SignatureScreens
                          backgroundColor="#ffffff"
                          ref={refTech}
                          onEnd={() => {
                            refTech.current.readSignature();
                          }}
                          onOK={handleOKTech}
                          webStyle={style}
                        />
                      </View>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => setSign(true)}
                      style={{
                        borderWidth: 1,
                        borderStyle: "dashed",
                        //opacity: IsPhoto ? 0.5 : 1,
                        borderColor: colors.button,
                        paddingVertical: 40,
                        marginVertical: 20,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText style={{ fontSize: 10 }}>Sign Here</ZText>
                    </TouchableOpacity>
                  )}

                  {isTech ? (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginVertical: 10,
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          handleClear();
                        }}
                      >
                        <ZText style={{ color: colors.button, fontSize: 12 }}>
                          Clear Signature
                        </ZText>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          handleClear();
                        }}
                      >
                        <ZText style={{ color: colors.button, fontSize: 12 }}>
                          Clear Signature
                        </ZText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          handleConfirm();
                        }}
                      >
                        <ZText style={{ color: colors.button, fontSize: 12 }}>
                          Confirm Signature
                        </ZText>
                      </TouchableOpacity>
                    </View>
                  )}

                  {addGatekeeper ? (
                    <View
                      style={{
                        backgroundColor: "#EFF6FF",
                        marginVertical: 5,
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        justifyContent: "center",
                      }}
                    >
                      <ZText style={{ color: colors.red, fontSize: 9 }}>
                        ⓘ Gatekeeper Signature is required
                      </ZText>
                    </View>
                  ) : null}

                  {/* Dirver */}

                  <ZText style={{ marginVertical: 10 }}>
                    Driver Signature
                    <ZText style={{ color: colors.red, paddingTop: 2 }}>
                      *
                    </ZText>
                  </ZText>

                  {isDriver ? (
                    <View style={{ marginVertical: 10 }}>
                      <View
                        style={{
                          borderRadius: 4,
                          borderWidth: 2,
                          borderColor: colors.fldBorder,
                          //  height: 140,
                          width: "100%",
                          paddingVertical: 10,
                        }}
                      >
                        <Image
                          style={{
                            width: imgWidth,
                            height: imgHeight,
                          }}
                          source={{
                            uri: signDriverString,
                          }}
                        />
                      </View>
                    </View>
                  ) : signDriver === true ? (
                    <View
                      style={{
                        height: 200,
                        width: "100%",
                        marginTop: 20,
                      }}
                    >
                      <View
                        style={{
                          borderRadius: 4,
                          borderWidth: 2,
                          borderColor: colors.fldBorder,
                          height: 140,
                        }}
                      >
                        <SignatureScreens
                          backgroundColor="#ffffff"
                          ref={refDriver}
                          onEnd={() => {
                            refDriver.current.readSignature();
                          }}
                          onOK={handleOKDriver}
                          webStyle={style}
                        />
                      </View>
                    </View>
                  ) : (
                    <TouchableOpacity
                      onPress={() => setSignDriver(true)}
                      style={{
                        borderWidth: 1,
                        borderStyle: "dashed",
                        //opacity: IsPhoto ? 0.5 : 1,
                        borderColor: colors.button,
                        paddingVertical: 40,
                        marginVertical: 20,
                        borderRadius: 5,
                        alignItems: "center",
                      }}
                    >
                      <ZText style={{ fontSize: 10 }}>Sign Here</ZText>
                    </TouchableOpacity>
                  )}

                  {isDriver ? (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginVertical: 10,
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          handleClearDriver();
                        }}
                      >
                        <ZText style={{ color: colors.button, fontSize: 12 }}>
                          Clear Signature
                        </ZText>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          handleClearDriver();
                        }}
                      >
                        <ZText style={{ color: colors.button, fontSize: 12 }}>
                          Clear Signature
                        </ZText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          handleConfirmDriver();
                        }}
                      >
                        <ZText style={{ color: colors.button, fontSize: 12 }}>
                          Confirm Signature
                        </ZText>
                      </TouchableOpacity>
                    </View>
                  )}

                  {addDriver ? (
                    <View
                      style={{
                        backgroundColor: "#EFF6FF",
                        marginVertical: 5,
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        justifyContent: "center",
                      }}
                    >
                      <ZText style={{ color: colors.red, fontSize: 9 }}>
                        ⓘ Driver Signature is required
                      </ZText>
                    </View>
                  ) : null}
                  <View
                    style={{
                      backgroundColor: "#EFF6FF",
                      marginVertical: 10,
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                    }}
                  >
                    <ZText style={{ color: "#5F79C8", fontSize: 9 }}>
                      ⓘ By signing you confirm thant all items have been
                      inspected and are in the stated condition.
                    </ZText>
                  </View>
                </View>
              ) : selectTitle === "Notes" ? (
                <View>
                  <ZFldTextBox2
                    mt={5}
                    label={"Add Notes"}
                    mandatory={false}
                    onChangeText={setNotes}
                    value={notes}
                    placeholder={
                      "Add any relevent notes about the transaction..."
                    }
                    style={{ backgroundColor: colors.textbackgroundclr }}
                  />
                  <View
                    style={{
                      backgroundColor: "#EFF6FF",
                      marginVertical: 10,
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                    }}
                  >
                    <ZText style={{ color: "#5F79C8", fontSize: 9 }}>
                      ⓘ Include any specific handling instructions or condition
                      notes that should be documented.
                    </ZText>
                  </View>
                </View>
              ) : selectTitle === "Other Photos" ? (
                <View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <ZText style={{ opacity: photoEnable ? 0.5 : 1 }}>
                      {`Other Photos (${photosList?.length || 0})`}
                      <ZText style={{ color: colors.red, paddingTop: 2 }}>
                        *
                      </ZText>
                    </ZText>
                  </View>
                  <ZPhotos
                    rawdata={photosList}
                    OnPhotoPress={PhotoView}
                    //  getImageList={null}
                    enableClose={true}
                    OnDelectPress={deleteAlert}
                  />
                  <TouchableOpacity
                    disabled={photoEnable}
                    onPress={() => openCamera()}
                    style={{
                      borderWidth: 1,
                      borderStyle: "dashed",
                      opacity: photoEnable ? 0.5 : 1,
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
                        fontFamily: Config.font.bold,
                      }}
                    >
                      Take Photo
                    </ZText>
                    <ZText style={{ color: "gray", fontSize: 10 }}>
                      Click thumbnail to view photo
                    </ZText>
                  </TouchableOpacity>
                  <View
                    style={{
                      backgroundColor: "#EFF6FF",
                      marginVertical: 10,
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                    }}
                  >
                    <ZText style={{ fontSize: 10, color: "#5F79C8" }}>
                      ⓘ Mandatory to take clear photos of item / vehicle before
                      submitting the request.
                    </ZText>
                  </View>
                </View>
              ) : (
                <View>
                  <ZText>
                    Driver's ID Images{" "}
                    <ZText style={{ color: colors.red, paddingTop: 2 }}>
                      *
                    </ZText>
                  </ZText>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    {close ? (
                      <View
                        style={{ marginRight: 5, marginTop: 5, marginLeft: 10 }}
                      >
                        <View>
                          <Image
                            style={{
                              width: Config.devWidth * 0.4,
                              height: Config.devWidth * 0.25,
                              borderWidth: 1,
                              borderRadius: 5,
                              borderColor: colors.button,
                            }}
                            source={{
                              uri: image,
                            }}
                          />
                        </View>
                        {image ? (
                          <View style={[styles.closebox, { marginLeft: 15 }]}>
                            <TouchableOpacity
                              style={{ bottom: 108, left: 104 }}
                              onPress={() => {
                                (whereIsFrom = "0"), deleteAlertFront();
                              }}
                            >
                              <Image
                                style={{
                                  marginLeft: 25,
                                  height: 20,
                                  width: 20,
                                }}
                                source={require("@/Assets/Images/close.png")}
                              />
                            </TouchableOpacity>
                          </View>
                        ) : null}
                      </View>
                    ) : null}
                    {close1 ? (
                      <View
                        style={{ marginRight: 5, marginTop: 5, marginLeft: 10 }}
                      >
                        <View>
                          <Image
                            style={{
                              width: Config.devWidth * 0.4,
                              height: Config.devWidth * 0.25,
                              borderWidth: 1,
                              borderRadius: 5,
                              borderColor: colors.button,
                            }}
                            source={{
                              uri: image1,
                            }}
                          />
                        </View>
                        {image1 ? (
                          <View style={[styles.closebox, { marginLeft: 15 }]}>
                            <TouchableOpacity
                              style={{ bottom: 108, left: 104 }}
                              onPress={() => {
                                (whereIsFrom = "0"), deleteAlertBack();
                              }}
                            >
                              <Image
                                style={{
                                  marginLeft: 25,
                                  height: 20,
                                  width: 20,
                                }}
                                source={require("@/Assets/Images/close.png")}
                              />
                            </TouchableOpacity>
                          </View>
                        ) : null}
                      </View>
                    ) : null}
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    {!close ? (
                      <TouchableOpacity
                        //disabled={IsPhoto}
                        onPress={() => {
                          (whereIsFrom = "1"), openCameraFront();
                        }}
                        style={{
                          borderWidth: 1,
                          borderStyle: "dashed",
                          //opacity: IsPhoto ? 0.5 : 1,
                          borderColor: colors.button,
                          paddingVertical: 20,
                          marginVertical: 20,
                          borderRadius: 5,
                          alignItems: "center",
                          width: Config.devWidth * 0.4,
                          height: Config.devWidth * 0.25,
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
                            fontFamily: Config.font.bold,
                            fontSize: 10,
                          }}
                        >
                          ID Front
                        </ZText>
                      </TouchableOpacity>
                    ) : null}
                    {!close1 ? (
                      <TouchableOpacity
                        //disabled={IsPhoto}
                        onPress={() => {
                          (whereIsFrom = "2"), openCameraBack();
                        }}
                        style={{
                          borderWidth: 1,
                          borderStyle: "dashed",
                          //opacity: IsPhoto ? 0.5 : 1,
                          borderColor: colors.button,
                          paddingVertical: 20,
                          marginVertical: 20,
                          borderRadius: 5,
                          alignItems: "center",
                          width: Config.devWidth * 0.4,
                          height: Config.devWidth * 0.25,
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
                            fontFamily: Config.font.bold,
                            fontSize: 10,
                          }}
                        >
                          ID Back
                        </ZText>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              )}

              <Seperaterline />

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <ZAppButton2
                  onPress={() => {
                    setShowGatePass(!showGatePass),
                      setSign(false),
                      (signTechString = ""),
                      setIsTech(false),
                      setIsTechAdded(false),
                      setSignDriver(false),
                      (signDriverString = ""),
                      setIsDriver(false),
                      (whereIsFrom = "0"),
                      setIsDriverAdded(false),
                      setaddDriver(false),
                      setaddGatekeeper(false);
                  }}
                  style={{ flex: 1 }}
                  caption={"Cancel"}
                />
                <View style={{ width: 10 }} />
                <ZAppButton
                  style={{
                    flex: 1,
                  }}
                  caption={
                    Zbox.GatePass === "GatePass-in"
                      ? "Confirm Entry Gatepass"
                      : "Confirm Exit Gatepass"
                  }
                  onPress={() => {
                    ImgVaildation();
                  }}
                />
              </View>
            </View>
          </Modal>
          <Modal
            style={{ justifyContent: "flex-end" }}
            visible={showConfirmTransfer}
          >
            <View
              style={{
                backgroundColor: "#F9FAFB",
                paddingVertical: 10,
                paddingHorizontal: 10,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
              }}
            >
              <ZText
                style={{
                  fontFamily: Config.font.bold,
                  paddingTop: 10,
                  textAlign: "center",
                }}
              >
                Confirm GatePass Details
              </ZText>
              <View
                style={{
                  backgroundColor: "white",
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  marginVertical: 20,
                  borderRadius: 10,
                  paddingHorizontal: 10,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <ZText style={{ fontSize: 11 }}>
                    {" "}
                    {allItem.fromlocation}
                  </ZText>
                  <Ionicons name="arrow-forward" size={10} color={"gray"} />
                  <ZText style={{ fontSize: 11 }}> {allItem.tolocation}</ZText>
                </View>
                {Zbox.GatePass === "GatePass-in" ? (
                  <SelectedItemsIn />
                ) : (
                  <SelectedItemsOut />
                )}
              </View>
              {/*    <View
                style={{
                  backgroundColor: "white",
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  //marginVertical: 20,
                  borderRadius: 10,
                  paddingHorizontal: 10,
                }}
              >
                <ZText style={{ fontSize: 10, color: colors.gray }}>
                  Notes
                </ZText>
                <ZText style={{ fontSize: 14, fontFamily: Config.font.bold }}>
                  {notes}
                </ZText>
              </View>
              <View
                style={{
                  backgroundColor: "white",
                  marginHorizontal: 10,
                  paddingVertical: 10,
                  marginVertical: 20,
                  borderRadius: 10,
                  paddingHorizontal: 10,
                }}
              >
                <View style={{ flexDirection: "row" }}>
                  <Ionicons name="camera-outline" size={25} color={"black"} />
                  <View style={{ paddingLeft: 10 }}>
                    <ZText style={{ fontSize: 10, color: colors.gray }}>
                      Attachments
                    </ZText>
                    <ZText
                      style={{ fontSize: 14, fontFamily: Config.font.bold }}
                    >
                      {`${photosList?.length || 0}`} photos
                    </ZText>
                  </View>
                </View>
              </View> */}
              <Seperaterline />
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <ZAppButton2
                  onPress={() => {
                    setshowConfirmTransfer(!showConfirmTransfer),
                      setEnable(false);
                  }}
                  style={{ width: "45%" }}
                  caption={"Cancel"}
                />
                <ZAppButton
                  disabled={enable}
                  onPress={() => submitButton()}
                  style={{
                    width: "45%",
                    backgroundColor: enable ? colors.gray : colors.button,
                  }}
                  caption={"Submit"}
                />
              </View>
            </View>
          </Modal>
          <Modal style={{ justifyContent: "center" }} visible={showTechModel}>
            <View
              style={{
                backgroundColor: "white",
                paddingVertical: 10,
                paddingHorizontal: 10,
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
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
                  Driver Signature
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
                      height: 200,
                      width: "100%",
                    }}
                  >
                    <View
                      style={{
                        borderRadius: 4,
                        borderWidth: 2,
                        borderColor: colors.fldBorder,
                        height: 140,
                      }}
                    >
                      <SignatureScreens
                        backgroundColor="#ffffff"
                        ref={refTech}
                        onEnd={() => {
                          refTech.current.readSignature();
                        }}
                        onOK={handleOKTech}
                        webStyle={style}
                      />
                    </View>
                    <View
                      style={{
                        marginTop: 20,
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
                        // onPress={() => submitButton()}
                      >
                        <ZText style={{ color: colors.white }}>Confirm</ZText>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </>
              {/*   ) : null} */}
            </View>
          </Modal>
          <Modal
            style={{ justifyContent: "flex-end" }}
            visible={showGatePassOpen}
          >
            <ScrollView style={{ height: "90%" }}>
              <TouchableOpacity
                style={{
                  alignItems: "flex-end",
                  marginVertical: 15,
                  marginRight: 15,
                }}
                onPress={() => setShowGatePassOpen(!showGatePassOpen)}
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
                    fontFamily: Config.font.bold,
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
                    data={itemList}
                    renderItem={renderGatePassItem}
                    keyExtractor={(item, index) => " " + index}
                  />
                </TouchableOpacity>
                <ZText
                  style={{
                    //color: colors.text1,
                    fontSize: 18,
                    fontFamily: Config.font.bold,
                    paddingVertical: 20,
                  }}
                >
                  Vehicle/Driver Details
                </ZText>
                <ZFldDropDown
                  ddLabelProp={"VehicleType"}
                  ddValueProp={"Id"}
                  ddSearchProp={"VehicleType"}
                  label={"Vehicle Type"}
                  mandatory={true}
                  list={vehicleType}
                  value={selectvehicleType}
                  placeholder={"Vehicle Type"}
                  onChange={(item) => {
                    setSelectVehicleType(item);
                  }}
                />

                <ZFldDropDown
                  ddLabelProp={"Model"}
                  ddValueProp={"Id"}
                  ddSearchProp={"Model"}
                  label={"Vehicle Model"}
                  mandatory={true}
                  list={vehicleModel}
                  value={selectvehicleModel}
                  placeholder={"Vehicle Model"}
                  onChange={(item) => {
                    setSelectVehicleModel(item);
                  }}
                />

                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Vehicle No"}
                  mandatory={true}
                  onChangeText={handleChangeVehicle}
                  value={vehicleNo}
                  placeholder={"Type Vehicle No"}
                />
                <ZFldTextBox
                  style={{ backgroundColor: colors.textbackgroundclr }}
                  label={"Transport Company"}
                  mandatory={true}
                  onChangeText={setCompany}
                  value={company}
                  placeholder={"Type Transport Company"}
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
                  onChangeText={handleChange}
                  value={driverId}
                  placeholder={"Type Id"}
                />
              </View>
            </ScrollView>
            <View style={{ backgroundColor: "white" }}>
              <SeperatorLine
                style={{ marginHorizontal: -15, marginVertical: 10 }}
              />
              <ZAppButton
                style={{ marginVertical: 10, marginHorizontal: 15 }}
                caption={"Submit"}
                onPress={() => {
                  //ValidationOpenMMGP();
                }}
              />
            </View>
          </Modal>
        </Portal>

        <View
          style={{
            backgroundColor: colors.button,
            paddingVertical: 10,
          }}
        >
          <ZText
            style={{
              paddingLeft: 15,
              fontSize: 18,
              fontFamily: Config.font.bold,
              paddingVertical: 5,
              color: colors.white,
            }}
          >
            Material Movement GatePass
          </ZText>
          <View style={{ marginHorizontal: 15 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View
                style={{
                  backgroundColor: "#F3F4F6",
                  borderRadius: 15,
                  padding: 5,
                }}
              >
                <ZText
                  style={{
                    fontSize: 10,
                    fontFamily: Config.font.bold,
                    textalign: "center",
                    color: "#79818C",
                  }}
                >
                  {allItem.TypeName}
                </ZText>
              </View>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: colors.borderclr,
                  paddingHorizontal: 5,
                  paddingVertical: 5,
                  borderRadius: 5,
                }}
              >
                <ZText style={{ color: colors.white, fontSize: 12 }}>
                  {passCount} items
                </ZText>
              </View>
            </View>
            <ZText
              style={{
                color: colors.white,
                fontSize: 13,
                fontFamily: Config.font.bold,
                paddingVertical: 5,
              }}
            >
              {allItem.MMGPRef}
            </ZText>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: 2,
                justifyContent: "space-between",
              }}
            >
              <ZText style={{ color: colors.gray, fontSize: 12 }}>
                {"Location Type"}
              </ZText>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <ZText
                  style={{
                    fontSize: 12,
                    paddingRight: 5,
                    color: colors.white,
                    fontFamily: Config.font.bold,
                  }}
                >
                  {allItem.FromLocationtype}
                </ZText>
                <Ionicons
                  name="repeat-outline"
                  size={10}
                  color={colors.white}
                />
                <ZText
                  style={{
                    fontSize: 12,
                    paddingLeft: 5,
                    color: colors.white,
                    fontFamily: Config.font.bold,
                  }}
                >
                  {allItem.ToLocationtype}
                </ZText>
              </View>
            </View>

            <ZText style={{ color: colors.gray, fontSize: 12 }}>
              {"Location From"}
            </ZText>

            <ZText
              style={{
                fontSize: 12,
                paddingRight: 5,
                paddingVertical: 5,
                fontFamily: Config.font.bold,
                color: colors.white,
              }}
            >
              {allItem.fromlocation}
            </ZText>

            <ZText style={{ color: colors.gray, fontSize: 12 }}>
              {"Location To"}
            </ZText>

            <ZText
              style={{
                fontSize: 12,
                paddingRight: 5,
                paddingVertical: 5,
                fontFamily: Config.font.bold,
                color: colors.white,
              }}
            >
              {allItem.tolocation}
            </ZText>
          </View>
        </View>

        <ScrollView
          onScroll={handleScroll}
          ref={scrollRefWO}
          contentContainerStyle={{}}
          style={{ flexGrow: 1, backgroundColor: colors.mainBackground }}
        >
          <View
            style={{
              //   backgroundColor: colors.mainBackground,
              marginBottom: 10,
            }}
          >
            <SectionTitle
              style={{
                paddingLeft: 15,
                fontSize: 18,
                fontFamily: Config.font.bold,
                paddingVertical: 10,
              }}
              title={"Item Details"}
            />
            <FlatList
              data={
                Zbox.GatePass === "GatePass-in" ? gatepassItem : gatepassoutItem
              }
              renderItem={renderItem}
              keyExtractor={(item, index) => item.Id}
              //ItemSeparatorComponent={Seperaterline}
            />
          </View>

          {/* Attachements */}

          <List.AccordionGroup title={"GatePass"}>
            <List.Accordion
              title={`Attachments / Photos (${rawData?.length || 0})`}
              titleStyle={
                attchementExpanded ? styles.selectedTitle : styles.normalTitle
              }
              style={styles.accordion}
              id={"1"}
            >
              <FlatList
                data={rawData}
                renderItem={renderItemAttachment}
                keyExtractor={(item) => "" + item.DocumentFileName}
                contentContainerStyle={{ paddingVertical: 5 }}
              />
            </List.Accordion>

            <List.Accordion
              title={`Notes (${rawNotes?.length || 0})`}
              titleStyle={
                notesExpanded ? styles.selectedTitle : styles.normalTitle
              }
              style={styles.accordion}
              id={"2"}
            >
              <FlatList
                data={rawNotes}
                renderItem={renderNotesItem}
                keyExtractor={(item) =>
                  "notes" + item.Id + " " + item.DateAndTime
                }
                contentContainerStyle={{ paddingVertical: 5 }}
              />
            </List.Accordion>
          </List.AccordionGroup>

          {/* Vehicle Details */}
          {Zbox.GatePass === "GatePass-open" ? null : (
            <View
              style={{
                paddingVertical: 10,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <SectionTitle
                  style={{
                    paddingLeft: 15,
                    fontSize: 18,
                    fontFamily: Config.font.bold,
                    paddingVertical: 10,
                  }}
                  title={"GatePass Details"}
                />
                <View style={{ marginRight: 10 }}>
                  <ZText
                    style={{
                      fontSize: 12,
                      paddingLeft: 5,
                      color: colors.gray,
                    }}
                  >
                    Document No.
                  </ZText>
                  <ZText
                    style={{
                      fontSize: 12,

                      color: colors.black,
                    }}
                  >
                    {Zbox.GatePass === "GatePass-in"
                      ? gatepassInDetails.EntryNo
                      : gatepassOutDetails.EntryNo}
                  </ZText>
                </View>
              </View>

              <View
                style={{
                  paddingHorizontal: 15,
                }}
              >
                <ZFormField
                  mt={5}
                  label={"Vehicle Type"}
                  mandatory={false}
                  valueField={
                    <Dropdown
                      style={styles.dropdown}
                      itemTextStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                      }}
                      selectedTextStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      inputSearchStyle={{
                        color: colors.text1,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      searchPlaceholderTextColor={colors.text1}
                      placeholderStyle={styles.placeholderStyles}
                      search
                      data={vehicleType}
                      labelField="VehicleType"
                      valueField="Id"
                      placeholder="Select Vehicle Type"
                      searchPlaceholder="Search..."
                      value={selectvehicleType}
                      onChange={(item) => {
                        setSelectVehicleType(item);
                      }}
                    />
                  }
                />

                {/*  <ZFormField
                  mt={5}
                  label={"Vehicle Model"}
                  mandatory={false}
                  valueField={
                    <View style={{ flexDirection: "row" }}>
                      <Dropdown
                        style={styles.dropdown2}
                        itemTextStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                        }}
                        selectedTextStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
                        }}
                        inputSearchStyle={{
                          color: colors.text1,
                          fontFamily: Config.font.regular,
                          fontSize: 13,
                        }}
                        searchPlaceholderTextColor={colors.text1}
                        placeholderStyle={styles.placeholderStyles}
                        search
                        data={vehicleModel}
                        labelField="Model"
                        valueField="Id"
                        placeholder="Select Model"
                        searchPlaceholder="Search..."
                        value={selectvehicleModel}
                        onChange={(item) => {
                          setSelectVehicleModel(item);
                        }}
                      />
                      <ZAppButton2
                        style={{ marginLeft: 10 }}
                        caption={"+ Add"}
                        onPress={() => {
                          setShowAddModel(true);
                        }}
                      />
                    </View>
                  }
                /> */}

                <ZFormField
                  mt={5}
                  label={"Vehicle no. / ETM "}
                  mandatory={true}
                  valueField={
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: "lightgray",
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.black,
                        //  marginHorizontal: 15,
                        borderRadius: 5,
                        //   marginBottom: 10,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      placeholder={"Enter Vehicle no. / ETM "}
                      placeholderTextColor={colors.placeholdertxt1}
                      onChangeText={handleChangeVehicle}
                      value={vehicleNo}
                    />
                  }
                />

                <ZFormField
                  mt={5}
                  label={"Transport Company"}
                  mandatory={true}
                  valueField={
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: "lightgray",
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.black,
                        //  marginHorizontal: 15,
                        borderRadius: 5,
                        //  marginBottom: 10,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      placeholder={"Enter Transport Company"}
                      placeholderTextColor={colors.placeholdertxt1}
                      onChangeText={setCompany}
                      value={company}
                    />
                  }
                />

                <ZFormField
                  mt={5}
                  label={"Driver Name"}
                  mandatory={true}
                  valueField={
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: "lightgray",
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.black,
                        // marginHorizontal: 15,
                        borderRadius: 5,
                        // marginBottom: 10,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      placeholder={"Enter Driver Name"}
                      placeholderTextColor={colors.placeholdertxt1}
                      onChangeText={setName}
                      value={name}
                    />
                  }
                />

                <ZFormField
                  mt={5}
                  label={"ID Card #"}
                  mandatory={true}
                  valueField={
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: "lightgray",
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.black,
                        // marginHorizontal: 15,
                        borderRadius: 5,
                        // marginBottom: 10,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      placeholder={"Enter ID Card"}
                      placeholderTextColor={colors.placeholdertxt1}
                      onChangeText={handleChange}
                      value={driverId}
                    />
                  }
                />
                <ZFormField
                  mt={5}
                  label={"Security ID #"}
                  mandatory={true}
                  valueField={
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: "lightgray",
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.black,
                        // marginHorizontal: 15,
                        borderRadius: 5,
                        // marginBottom: 10,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      placeholder={"Enter Security ID"}
                      placeholderTextColor={colors.placeholdertxt1}
                      onChangeText={handleSGId}
                      value={SecurityId}
                    />
                  }
                />
                <ZFormField
                  mt={5}
                  label={"Security Name"}
                  mandatory={true}
                  valueField={
                    <TextInput
                      style={{
                        borderWidth: 1,
                        borderColor: "lightgray",
                        paddingVertical: 5,
                        paddingHorizontal: 10,
                        backgroundColor: colors.textbackgroundclr,
                        color: colors.black,
                        // marginHorizontal: 15,
                        borderRadius: 5,
                        // marginBottom: 10,
                        fontFamily: Config.font.regular,
                        fontSize: 13,
                      }}
                      placeholder={"Enter Security Name"}
                      placeholderTextColor={colors.placeholdertxt1}
                      onChangeText={handleSGName}
                      value={SecurityName}
                    />
                  }
                />
              </View>
            </View>
          )}

          <View
            style={{
              backgroundColor: "white",
              marginTop: 10,
              paddingVertical: 10,
            }}
          >
            <View
              style={{
                backgroundColor: "#FFFBEB",
                marginHorizontal: 15,
                paddingVertical: 10,
                paddingHorizontal: 10,
              }}
            >
              <ZText style={{ color: "#CEA788", fontSize: 9 }}>
                ⓘ Please verify all quantities before submitting the request.
              </ZText>
            </View>
          </View>
        </ScrollView>

        <Seperaterline />

        <View style={{ paddingBottom: insets.bottom }}>
          <ZAppButton
            style={{ marginHorizontal: 15, marginVertical: 10 }}
            caption={"Proceed"}
            onPress={() => {
              //setshowConfirmTransfer(!showConfirmTransfer);
              //setShowGatePass(!showGatePass);
              Zbox.GatePass === "GatePass-in"
                ? ValidationIn()
                : ValidationOut();
            }}
          />
        </View>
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
  dropdown: {
    height: 40,
    borderColor: "silver",
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: colors.black,
    fontFamily: Config.font.regular,
  },
  dropdown2: {
    height: 40,
    backgroundColor: colors.textbackgroundclr,
    borderWidth: 1,
    borderColor: colors.borderclr,
    borderRadius: 5,
    color: colors.black,
    // marginTop: 10,
    paddingVertical: 5,
    paddingHorizontal: 5,
    width: "80%",
  },
  placeholderStyles: {
    color: colors.placeholdertxt1,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  normalTitle: {
    color: colors.black, // Normal text color
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  selectedTitle: {
    color: colors.button, // Selected text color
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  accordion: {
    //height: 50, // Adjust the height according to your requirements
    backgroundColor: colors.bgColor,
    // marginBottom: 2,
  },
  closebox: {
    // alignItems: "flex-end",
    // alignContent: "flex-end",
    // justifyContent: "flex-end",
    // position: "absolute",
  },
});
