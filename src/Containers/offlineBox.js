/**
 on offline starts
 get and store necessary predefined data from api to local storage
 store user activities like wo status update, wo history update into local storage

 on online starts
 load user saved data from storage
 iterate through data and send it to server through api
 after data pushed to server remove user saved data and predefined data which was got from api
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import ReactNativeBlobUtil from "react-native-blob-util";

import { ZCommon, ZConsole } from "@/Services/zFunctions";

import {
  apiQuotation,
  apiSaveStatusChange,
  apiUploadMedia,
  apisavePhotoDetails,
  apiGetTechOfflineDetails,
  apiGetTechOfflineDetailsMaster,
  apiGetTechOfflineDetailsMasterPhotoByRowNo,
  apiQuotationdetails,
  apiUpdatePpm,
  apiAcknowleged,
  apiUploadOfflineImage,
} from "@/Services/getDBData";
import { Config, EndPoints } from "@/Config";
import { object } from "prop-types";

export var listPendingWorkOrders = [];
export var listOfflineDetails1 = {};
export var listOfflineDetails2 = {};
export var listWorkOrderPhotoDetails = [];

var newChanges = false;

export var listEditingWorkOrders = [];
export var listEditingPhotos = {};
export var listEditingPhotos2 = {};
export var listEditingTasks = {};
export var listEditingAcknowledgeSS = {};
export var listEditingAcknowledge = {};

/**
 123:{list1:[],list2:[],list3:[]}
 */

export const loadPendingWorkOrders = async () => {
  var response = await AsyncStorage.getItem("pending_wo");
  if (response) {
    response = JSON.parse(response);
    //  ZConsole("AsyncStorage.getItem pending_wo length", response.length);
    listPendingWorkOrders = [...response];
    ZConsole(
      "listPendingWorkOrders setup done length",
      listPendingWorkOrders.length
    );
    return true;
  }
  return false;
};

export const loadWorkOrderMetaDetails = async () => {
  // console.warn('loadWorkOrderMetaDetails starts')
  var response = await AsyncStorage.getItem("wo_offline_details1");
  if (response) {
    //  console.warn("wo_offline_details1 response", response);
    console.warn("wo_offline_details1 response", response.length);
    response = JSON.parse(response);
    listOfflineDetails1 = { ...response };
  }
  console.warn("wo_offline_details1 done");
};

export const loadWorkOrderMetaDetails1 = async () => {
  var response = await AsyncStorage.getItem("wo_offline_details1_estimated");
  if (response) {
    try {
      /*console.warn(
        "wo_offline_details1 EstimationLineItems response ",
        response
      );
      */
      response = JSON.parse(response);
    } catch (error) {
      //response = {};
      response = [];
    }
    listOfflineDetails1["EstimationLineItems"] = [...response];
  }
  console.warn("wo_offline_details1 EstimationLineItems done");
};
export const loadWorkOrderMetaDetails2 = async () => {
  var response = await AsyncStorage.getItem("wo_offline_details2");
  if (response) {
    response = JSON.parse(response);
    //console.warn("wo_offline_details2 response", response);
    console.warn("wo_offline_details2 response", typeof response);
    listOfflineDetails2 = { ...response };
  }
  console.warn("wo_offline_details2 done");
};
export const loadWorkOrderMetaDetails3 = async () => {
  var response = await AsyncStorage.getItem("wo_photo_details");
  if (response) {
    response = JSON.parse(response);
    listWorkOrderPhotoDetails = [...response];
  }
  console.warn("wo_photo_details done");
  ZConsole("loadWorkOrderMetaDetails done");
};

export const loadEditingItems = async () => {
  await loadEditingWorkOrderList();
  await loadEditingPhotoList();
  await loadEditingTasks();
  await loadEditingAcknowledgeSS();
  await loadEditingAcknowledge();
};

export const loadEditingWorkOrderList = async () => {
  var response = await AsyncStorage.getItem("editing_wo");
  if (response) {
    response = JSON.parse(response);
    listEditingWorkOrders = [...response];
  }
  ZConsole("loadEditingWorkOrderList done");
};

export const loadEditingPhotoList = async () => {
  var response = await AsyncStorage.getItem("editing_photo");
  if (response) {
    response = JSON.parse(response);
    listEditingPhotos = { ...response };
  }

  response = null;
  response = await AsyncStorage.getItem("editing_photo2");
  if (response) {
    response = JSON.parse(response);
    listEditingPhotos2 = { ...response };
  }

  ZConsole("loadEditingPhotoList done");
};

export const loadEditingTasks = async () => {
  var response = await AsyncStorage.getItem("editing_task");
  if (response) {
    response = JSON.parse(response);
    listEditingTasks = { ...response };
  }
  ZConsole("loadEditingTasks done");
};

export const loadEditingAcknowledgeSS = async () => {
  var response = await AsyncStorage.getItem("editing_acknowledge_ss");
  if (response) {
    response = JSON.parse(response);
    listEditingAcknowledgeSS = { ...response };
  }
  ZConsole("listEditingAcknowledgeSS done");
};

export const loadEditingAcknowledge = async () => {
  var response = await AsyncStorage.getItem("editing_acknowledge");
  if (response) {
    response = JSON.parse(response);
    listEditingAcknowledge = { ...response };
  }
  ZConsole("loadEditingAcknowledge done");
};

export const updatePendingWorkOrders = (arr) => {
  listPendingWorkOrders = arr;
  AsyncStorage.setItem("pending_wo", JSON.stringify(listPendingWorkOrders));
  ZConsole("updatePendingWorkOrders save local done");
};

export const savePendingWOListLocal = async () => {
  if (newChanges) {
    await AsyncStorage.setItem(
      "pending_wo",
      JSON.stringify(listPendingWorkOrders)
    );
    ZConsole("savePendingWOListLocal save local done");
    newChanges = false;
  }
};

export const getLocal_WorkOrder_MetaDetails_Offline = async () => {
  await loadWorkOrderMetaDetails();
  await loadWorkOrderMetaDetails1();
  await loadWorkOrderMetaDetails2();
  await loadWorkOrderMetaDetails3();
};

export const getWorkOrderMetaDetailsOffline = async () => {
  /*
  await loadWorkOrderMetaDetails();
  await loadWorkOrderMetaDetails1();
  await loadWorkOrderMetaDetails2();
  await loadWorkOrderMetaDetails3();
  */

  var response = null;
  //  if (!Object.keys(listOfflineDetails1).length) {

  try {
    response = await apiGetTechOfflineDetails();
    if (
      response &&
      response.Status === "1" &&
      response.TechOfflineDetails?.length
    ) {
      listOfflineDetails1 = response.TechOfflineDetails[0];
      for (let kee in listOfflineDetails1) {
        ZConsole(kee + "length ", listOfflineDetails1[kee]?.length);
      }
      const obj1 = { ...listOfflineDetails1 };
      delete obj1["EstimationLineItems"];
      const obj2 =
        listOfflineDetails1["EstimationLineItems"] &&
        listOfflineDetails1["EstimationLineItems"].length
          ? listOfflineDetails1["EstimationLineItems"]
          : [];
      await AsyncStorage.setItem("wo_offline_details1", JSON.stringify(obj1));
      await AsyncStorage.setItem(
        "wo_offline_details1_estimated",
        JSON.stringify(obj2)
      );
    }
  } catch (error) {
    ZConsole("wo_offline_details1 storing error", error);
  }
  // }

  //if (!Object.keys(listOfflineDetails2).length) {
  try {
    response = null;
    response = await apiGetTechOfflineDetailsMaster();
    if (
      response &&
      response.Status === "1" &&
      response.TechOfflineDetailsMaster?.length
    ) {
      listOfflineDetails2 = response.TechOfflineDetailsMaster[0];
      await AsyncStorage.setItem(
        "wo_offline_details2",
        JSON.stringify(listOfflineDetails2)
      );
    }
  } catch (error) {
    ZConsole("wo_offline_details2 storing error", error);
  }
  //}

  console.warn("Calling apiGetTechOfflineDetailsMasterPhotoByRowNo");

  ZConsole(
    "listWorkOrderPhotoDetails ",
    JSON.stringify(listWorkOrderPhotoDetails)
  );

  ZConsole("listWorkOrderPhotoDetails ", listWorkOrderPhotoDetails.length);

  // if (!listWorkOrderPhotoDetails.length) {
  try {
    response = null;

    response = await apiGetTechOfflineDetailsMasterPhotoByRowNo();
    await AsyncStorage.setItem("offline_data_api_wo_photo_details", "true");
    if (
      response &&
      response.Status === "1" &&
      response.TechOfflinePhoto[0]?.OfflinePhoto?.length
    ) {
      listWorkOrderPhotoDetails = response.TechOfflinePhoto[0].OfflinePhoto;
      await AsyncStorage.setItem(
        "wo_photo_details",
        JSON.stringify(listWorkOrderPhotoDetails)
      );
    }
  } catch (error) {
    ZConsole("wo_photo_details storing error", error);
  }
  // }

  ZConsole("getWorkOrderMetaDetailsOffline done");
};

// fetch local data
export const fetchLocalWOMeta1 = (section = "", kee, value) => {
  //ZConsole('From fetchLocalWOMeta1 ',Object.keys(listOfflineDetails1))
  ZConsole(section + " fetchLocalWOMeta1 starts");
  var arr = listOfflineDetails1[section];
  if (arr && arr.length) {
    if (
      section === "LineChartGraphOffline" ||
      section === "WorkOrderRating" ||
      section === "HSECHeckList" ||
      section === "QuotationLineType"
    ) {
      ZConsole(section + " fetchLocalWOMeta1 data found for ");
      return arr;
    } else {
      arr = arr.filter((ele) => ele[kee] === value);
      if (arr.length) {
        ZConsole(section + " fetchLocalWOMeta1 data found for ", kee, value);
        return arr;
      }
    }
  }
  return null;
};

export const fetchLocalWOMeta2 = (section = "", kee, value) => {
  // ZConsole('listOfflineDetails2', listOfflineDetails2)
  //ZConsole('From fetchLocalWOMeta1 ',Object.keys(listOfflineDetails1))
  ZConsole(section + " fetchLocalWOMeta2 starts");

  var arr = listOfflineDetails2[section];
  if (arr && arr.length) {
    ZConsole(section + " fetchLocalMeta2 data found for ");
    return arr;
  }
};

export const fetchLocalPhoto = (woId) => {
  ZConsole("Offline listWorkOrderPhotoDetails ", listWorkOrderPhotoDetails);
  const arr = listWorkOrderPhotoDetails.filter(
    (ele) => ele.workorderid === woId
  );
  if (arr.length) {
    return arr;
  } else return null;
};

export const fetchEditingPhoto = (woId) => {
  ZConsole("Offline fetchEditingPhoto ", listEditingPhotos);
  const obj = listEditingPhotos[woId];
  if (obj) {
    return obj;
  } else return null;
};

export const fetchEditingPhoto2 = (woId) => {
  ZConsole("Offline listEditingPhotos2 ", listEditingPhotos2);
  const obj = listEditingPhotos2[woId];
  if (obj) {
    return obj;
  } else return null;
};

// insert data
export const insertEditingWorkOrderList = async (woItem) => {
  const obj = listPendingWorkOrders.find(
    (ele) => ele.WOId === woItem.WorkOrderId
  );
  if (obj) {
    newChanges = true;
    ZConsole("listPendingWorkOrders wo before change", obj);
    obj.StatusId = woItem.StatusId;
    obj.Status = woItem.Status;
    ZConsole("listPendingWorkOrders wo after change", obj);
    AsyncStorage.setItem("pending_wo", JSON.stringify(listPendingWorkOrders));
    ZConsole("savePendingWOListLocal save local done");
  }

  ZConsole("insertEditingWorkOrderList starts", woItem);
  //  listEditingWorkOrders[woItem.WorkOrderId] = woItem
  listEditingWorkOrders.push(woItem);
  await AsyncStorage.setItem(
    "editing_wo",
    JSON.stringify(listEditingWorkOrders)
  ).then(() => {
    ZConsole("insertEditingWorkOrderList end");
  });
};

export const insertEditingPhotoList = (
  woId,
  additionalData = {
    imgList: [],
    imgMetaData: {},
    savedInServerStatusImg: false,
    signature: {},
    signatureTech: {},
    quotation: {},
    savedInServerQuotation: false,
    rateCardListParams: [],
    savedInServerRateCard: false,
  }
) => {
  ZConsole("insertEditingPhotoList starts", woId);
  ZConsole("insertEditingPhotoList starts additionalData ", additionalData);

  if (listEditingPhotos[woId]) {
    for (let kee in additionalData) {
      listEditingPhotos[woId][kee] = additionalData[kee];
    }
  } else {
    listEditingPhotos[woId] = additionalData;
  }

  //listEditingPhotos[woId] = additionalData;
  ZConsole(" listEditingPhotos[woId] ", listEditingPhotos[woId]);
  AsyncStorage.setItem("editing_photo", JSON.stringify(listEditingPhotos)).then(
    () => {
      ZConsole("insertEditingPhotoList end");
    }
  );
};

export const insertEditingPhotoList2 = (
  woId,
  additionalData = {
    imgList: [],
    imgMetaData: {},
  }
) => {
  ZConsole("insertEditingPhoto2List2 starts", woId);
  listEditingPhotos2[woId] = additionalData;
  AsyncStorage.setItem(
    "editing_photo2",
    JSON.stringify(listEditingPhotos2)
  ).then(() => {
    ZConsole("insertEditingPhotoList2 end");
  });
};

export const insertEditingTasks = async (
  woId,
  additionalData = {
    taskParams: {},
    imgList: [],
    imgParams: {},
    taskSaved: false,
    mediaSaved: false,
    //taskMediaSaved: false,
    taskId: "",
  }
) => {
  ZConsole("insertEditingTasks starts", woId);
  if (listEditingTasks[woId]) {
    const arr = listEditingTasks[woId].taskList;
    const itmInd = arr.findIndex(
      (ele2) => ele2.taskId === additionalData.taskId
    );
    //ZConsole("insertEditingTasks taskId index ", itmInd);
    if (itmInd < 0) {
      listEditingTasks[woId].taskList.push(additionalData);
    } else {
      /*   ZConsole(
        "insertEditingTasks previous task params ",
        listEditingTasks[woId].taskList[itmInd]
      ); */
      listEditingTasks[woId].taskList[itmInd] = additionalData;
      /*ZConsole(
        "insertEditingTasks after task params ",
        listEditingTasks[woId].taskList[itmInd]
      );*/
    }
  } else {
    listEditingTasks[woId] = { taskList: [additionalData] };
  }

  //ZConsole("listEditingTasks[woId]  ", listEditingTasks[woId]);
  await AsyncStorage.setItem(
    "editing_task",
    JSON.stringify(listEditingTasks)
  ).then(() => {
    ZConsole("insertEditingTasks end");
  });
};

export const insertEditingAcknowledgeSS = async (
  woId,
  additionalData = {
    list1Params: {},
    list2Params: {},
    list3Params: {},
  }
) => {
  ZConsole("insertEditingAcknowledgeSS starts", woId);
  if (!listEditingAcknowledgeSS[woId]) {
    listEditingAcknowledgeSS[woId] = { list1: [], list2: [], list3: [] };
  }

  if (additionalData.list1Params)
    listEditingAcknowledgeSS[woId].list1.push(additionalData.list1Params);
  if (additionalData.list2Params)
    listEditingAcknowledgeSS[woId].list2.push(additionalData.list2Params);
  if (additionalData.list3Params)
    listEditingAcknowledgeSS[woId].list3.push(additionalData.list3Params);

  await AsyncStorage.setItem(
    "editing_acknowledge_ss",
    JSON.stringify(listEditingAcknowledgeSS)
  ).then(() => {
    ZConsole("insertEditingAcknowledgeSS end");
  });
};

export const insertEditingAcknowledge = async (
  woId,
  additionalData = {
    list1Params: {},
    list2Params: {},
  }
) => {
  ZConsole("insertEditingAcknowledge starts", woId);
  if (!listEditingAcknowledge[woId]) {
    listEditingAcknowledge[woId] = { list1: [], list2: [] };
  }

  if (additionalData.list1Params)
    listEditingAcknowledge[woId].list1.push(additionalData.list1Params);
  if (additionalData.list2Params)
    listEditingAcknowledge[woId].list2.push(additionalData.list2Params);

  await AsyncStorage.setItem(
    "editing_acknowledge",
    JSON.stringify(listEditingAcknowledge)
  ).then(() => {
    ZConsole("insertEditingAcknowledge end");
  });
};

export const fetchEditingTask = (woId) => {
  ZConsole("Offline fetchEditingTask call for woID ", woId);
  const obj = listEditingTasks[woId];
  if (obj && obj.taskList && obj.taskList.length) {
    ZConsole("listEditingTasks[woId] ", obj.taskList);
    return obj.taskList;
  } else return null;
};

export const UpdateStatusLocal = (woItem) => {
  const obj = listPendingWorkOrders.find(
    (ele) => ele.WOId === woItem.WorkOrderId
  );
  if (obj) {
    newChanges = true;
    ZConsole("listPendingWorkOrders wo before change", obj);
    obj.StatusId = woItem.StatusId;
    obj.Status = woItem.Status;
    ZConsole("listPendingWorkOrders wo after change", obj);
    AsyncStorage.setItem("pending_wo", JSON.stringify(listPendingWorkOrders));
    ZConsole("savePendingWOListLocal save local done");
  }
};

// push data
// status, photo, photoDetails, signature, quotation
export const pushStatusChangeRequests = async () => {
  ZCommon.ShowLoading(true);
  // pushing wo details and photo details
  if (listEditingWorkOrders.length) {
    var Status_params, response, StatusID;
    let woID, woItem;

    for (let i = 0; i < listEditingWorkOrders.length; i++) {
      woItem = listEditingWorkOrders[i];
      woID = woItem.WorkOrderId;
      StatusID = woItem.StatusId;
      ZConsole("pushStatusChangeRequests ", StatusID);
      if (!woItem.savedInServerStatus) {
        Status_params = woItem;
        ZConsole(
          "pushStatusChangeRequests Status_params ",
          JSON.stringify(Status_params)
        );
        response = await apiSaveStatusChange(Status_params);
        // console.warn('pushStatusChangeRequests ', JSON.stringify(response))
        if (
          response &&
          response?.MRRequestStatus === "true" &&
          response?.Status === "true"
        ) {
          listEditingWorkOrders[i].savedInServerStatus = true;
          await pushWOPhotoDetails(woID);
          //  await pushWOPhotos2(woItem)
        } else {
          ZConsole("pushStatusChangeRequests ", JSON.stringify(response));
          ZCommon.ShowSnack(response?.Message);
          return;
        }
      } else {
        await pushWOPhotoDetails(woID);
        //  await pushWOPhotos2(woItem)
      }

      if (StatusID === "401") {
        //Out of Scope - RCQ
        await pushQuotationDetails(woID);
      }

      if (StatusID === "7") {
        //Out of Scope - RCQ

        await pushSignatureDetails(woID);
      }

      removeData(woID);
    }

    for (let i = 0; i < listEditingWorkOrders.length; i++) {
      if (
        listEditingWorkOrders[i].savedInServerStatus &&
        !listEditingPhotos[listEditingWorkOrders[i].WorkOrderId]
      ) {
        listEditingWorkOrders[i] = null;
      }
    }

    listEditingWorkOrders = listEditingWorkOrders.filter((ele) => ele != null);

    AsyncStorage.setItem(
      "editing_wo",
      JSON.stringify(listEditingWorkOrders)
    ).then(() => {
      ZConsole(
        "listEditingWorkOrders after pushing server save to local storage"
      );
    });
    AsyncStorage.setItem(
      "editing_photo",
      JSON.stringify(listEditingPhotos)
    ).then(() => {
      ZConsole("listEditingPhotos after pushing server save to local storage");
    });
  }

  // pushing photo details 2
  if (Object.keys(listEditingPhotos2).length) {
    for (let woItem in listEditingPhotos2) {
      await pushWOPhotos2(woItem);
    }

    Object.keys(listEditingPhotos2).forEach((woItem) => {
      if (listEditingPhotos2[woItem].uploadSuccess) {
        delete listEditingPhotos2[woItem];
      }
    });
    AsyncStorage.setItem(
      "editing_photo2",
      JSON.stringify(listEditingPhotos2)
    ).then(() => {
      ZConsole(
        "listEditingPhotos2 pushed , local obj key removed and updated in local storage "
      );
    });
  }

  // pushing tasks
  console.warn("listEditingTasks ", listEditingTasks);
  ZConsole("listEditingTasks ", Object.keys(listEditingTasks).length);

  if (Object.keys(listEditingTasks).length) {
    for (let woItem in listEditingTasks) {
      ZConsole("listEditingTasks woItem ", woItem);
      await pushTaskDetails(woItem);
    }

    Object.keys(listEditingTasks).forEach((woItem) => {
      if (listEditingTasks[woItem].allTaskSaved) {
        delete listEditingTasks[woItem];
      }
    });
    AsyncStorage.setItem("editing_task", JSON.stringify(listEditingTasks)).then(
      () => {
        ZConsole(
          "listEditingTasks pushed , local obj key removed and updated in local storage "
        );
      }
    );
  }

  // pushing acknowledge ss
  if (Object.keys(listEditingAcknowledgeSS).length) {
    for (let woItem in listEditingAcknowledgeSS) {
      await pushAcknowledgeSS(woItem);
    }

    Object.keys(listEditingAcknowledgeSS).forEach((woItem) => {
      if (listEditingAcknowledgeSS[woItem].allListSaved) {
        delete listEditingAcknowledgeSS[woItem];
      }
    });
    AsyncStorage.setItem(
      "editing_acknowledge_ss",
      JSON.stringify(listEditingAcknowledgeSS)
    ).then(() => {
      ZConsole(
        "listEditingAcknowledgeSS pushed , local obj key removed and updated in local storage "
      );
    });
  }

  // pushing acknowledge
  if (Object.keys(listEditingAcknowledge).length) {
    for (let woItem in listEditingAcknowledge) {
      await pushAcknowledge(woItem);
    }

    Object.keys(listEditingAcknowledge).forEach((woItem) => {
      if (listEditingAcknowledge[woItem].allListSaved) {
        delete listEditingAcknowledge[woItem];
      }
    });
    AsyncStorage.setItem(
      "editing_acknowledge",
      JSON.stringify(listEditingAcknowledge)
    ).then(() => {
      ZConsole(
        "listEditingAcknowledge pushed , local obj key removed and updated in local storage "
      );
    });
  }

  // remove meta data from storage
  await AsyncStorage.removeItem("pending_wo");
  await AsyncStorage.removeItem("wo_offline_details1");
  await AsyncStorage.removeItem("wo_offline_details1_estimated");
  await AsyncStorage.removeItem("wo_offline_details2");
  await AsyncStorage.removeItem("wo_photo_details");
  await AsyncStorage.removeItem("offline_data_api_wo_photo_details");

  ZCommon.ShowLoading(false);
};

export const clearOfflineData_PhoneStorage = async () => {
  await AsyncStorage.removeItem("pending_wo");
  await AsyncStorage.removeItem("wo_offline_details1");
  await AsyncStorage.removeItem("wo_offline_details1_estimated");
  await AsyncStorage.removeItem("wo_offline_details2");
  await AsyncStorage.removeItem("wo_photo_details");
  await AsyncStorage.removeItem("offline_data_api_wo_photo_details");
};

export const pushWOPhotoDetails = async (woId) => {
  if (listEditingPhotos[woId]) {
    var imgList = [],
      imageDateTime = "",
      img = {},
      params = {},
      imgMetaParams = {},
      response = {},
      response2 = {};

    imgList = listEditingPhotos[woId].imgList;
    if (imgList && imgList.length > 0) {
      let cnt = 0,
        imgFileName,
        imgUri;
      for (let i = 0; i < imgList.length; i++) {
        /*
        img = imgList[i]
        //imageDateTime = img['imageDateTime'] + '.png'
        imageDateTime = img['imageDateTime']
        params = {
          image: img,
        }
        response = await apiUploadMedia(params)
        if (response && response.Status === '1') {
          ZConsole('offline image posted ', imageDateTime)
          //pushPhotoDetailsMeta(woId, imageDateTime)
          imgMetaParams = listEditingPhotos[woId].imgMetaData
          imgMetaParams['DocumentFileName'] = imageDateTime
          response2 = await apisavePhotoDetails(imgMetaParams)
          if (response2 && response2.Status === '1') {
            cnt++
          }
        }
*/

        imgFileName = imgList[i].imageDateTime;
        imgUri = imgList[i].uri;

        response = await uploadImage(imgFileName, imgUri);
        if (response) {
          imgMetaParams = listEditingPhotos[woId].imgMetaData;
          imgMetaParams["DocumentFileName"] = imgFileName;
          response2 = await apisavePhotoDetails(imgMetaParams);
          if (response2 && response2.Status === "1") {
            cnt++;
          }
        }
      }

      listEditingPhotos[woId].savedInServerStatusImg = cnt === imgList.length;
    }
  }
};

const pushPhotoDetailsMeta = async (woId, imgName) => {
  const imgMetaParams = listEditingPhotos[woId].imgMetaData;
  imgMetaParams["DocumentFileName"] = imgName;
  const response = await apisavePhotoDetails(imgMetaParams);
  if (response && response.Status === "1") {
  }
};

const pushWOPhotos2 = async (woId) => {
  if (listEditingPhotos2[woId]) {
    var imgList = [],
      imageDateTime = "",
      img = {},
      params = {},
      imgMetaParams = {},
      response = {},
      response2 = {};

    imgList = listEditingPhotos2[woId].imgList;
    if (imgList.length > 0) {
      var upCount = 0;
      for (let i = 0; i < imgList.length; i++) {
        img = imgList[i];
        imageDateTime = img["imageDateTime"];

        await ReactNativeBlobUtil.fetch(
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
          ReactNativeBlobUtil.wrap(img.uri)
        )
          .then(async (res) => {
            const json1 = res.json();
            if (
              json1 &&
              json1.Project?.Message === "Recieved the image on server"
            ) {
              imgMetaParams = listEditingPhotos2[woId].imgMetaData;
              imgMetaParams["DocumentFileName"] = imageDateTime;
              response2 = await apisavePhotoDetails(imgMetaParams);
              if (response2 && response2.Status === "1") {
                upCount += 1;
              }
            }
          })
          .catch((err) => {
            ZConsole("pushWOPhotos2 Submit Media Error", err);
          });
      }

      listEditingPhotos2[woId].uploadSuccess = imgList.length === upCount;
    }
  }
};

const pushWOPhotoDetails2 = async (woId, imgName) => {
  const imgMetaParams = listEditingPhotos2[woId].imgMetaData;
  imgMetaParams["DocumentFileName"] = imgName;
  const response = await apisavePhotoDetails(imgMetaParams);
  if (response && response.Status === "1") {
  }
};

const pushQuotationDetails = async (woId) => {
  const qtParams = listEditingPhotos[woId]?.quotation;
  if (qtParams) {
    const response = await apiQuotation(qtParams);
    if (response && response?.Expense[0]?.ResponseStatus === "Success") {
      listEditingPhotos[woId].savedInServerQuotation = true;
      let RateCardID = response.Expense[0]?.Id;
      let CountRC = 0;
      const rateCardListParams = listEditingPhotos[woId]?.rateCardListParams;
      if (rateCardListParams && rateCardListParams.length) {
        for (let i = 0; i < rateCardListParams.length; i++) {
          const rcParams = {
            ...rateCardListParams[0],
            quotationid: RateCardID,
          };
          const response2 = await apiQuotationdetails(rcParams);
          if (
            response2 &&
            response2?.Expense[0]?.ResponseStatus === "Success"
          ) {
            CountRC = CountRC + 1;
          }
        }
        if (CountRC === rateCardListParams.length) {
          listEditingPhotos[woId].savedInServerRateCard = true;
          if (qtParams.woIsEOL === "YES") {
            ZConsole("EOL Quotation submitted successfully");
            // ZCommon.ShowSnack('EOL Quotation submitted successfully')
          } else {
            ZConsole(
              "Quotation submitted, please request the custome to make payment either by cash (or) online from Customer portal or Customer App"
            );
            /*   ZCommon.ShowSnack(
              'Quotation submitted, please request the custome to make payment either by cash (or) online from Customer portal or Customer App',
              )*/
          }
        }
      }
    }
  }
};

const pushSignatureDetails = async (woId) => {
  ZConsole("pushSignatureDetails calling ", woId);

  try {
    const signObj = listEditingPhotos[woId]?.signature;
    ZConsole("pushSignatureDetails ", listEditingPhotos[woId]);
    ZConsole("pushSignatureDetails ", signObj);
    if (!signObj) {
      return;
    }
    params = {
      image: signObj.image,
    };

    const response = await apiUploadOfflineImage(
      signObj.image.uri,
      signObj.imageMeta.DocumentFileName,
      signObj.imageMeta
    );
    if (response && response.Status === "1") {
      ZConsole("offline signature image posted");
      //const signMetaParams = signObj.imageMeta;
      listEditingPhotos[woId].signature.savedInServerSignature = true;
      // const response2 = await apisavePhotoDetails(signMetaParams);
      //  if (response2 && response2.Status === "1") {
      // }
    }
  } catch (error) {}

  try {
    const signObjTech = listEditingPhotos[woId]?.signatureTech;
    ZConsole("pushSignatureDetails Tech", signObjTech);
    if (!signObjTech) {
      return;
    }
    params = {
      image: signObjTech.image,
    };

    const response = await apiUploadOfflineImage(
      signObjTech.image.uri,
      signObjTech.imageMeta.DocumentFileName,
      signObjTech.imageMeta
    );
    if (response && response.Status === "1") {
      ZConsole("offline signature image posted");
      listEditingPhotos[woId].signatureTech.savedInServerSignatureTech = true;
    }
  } catch (error) {}
};

const pushTaskDetails = async (woId) => {
  const taskList = listEditingTasks[woId]?.taskList;
  ZConsole("pushTaskDetails taskList ", taskList);

  try {
    if (taskList && taskList.length) {
      let i, j, response, response2, response3;
      let taskItem,
        taskParams,
        imgList,
        imgParams,
        imgFileName,
        imgUri,
        iucnt = 0;

      for (i = 0; i < taskList.length; i++) {
        taskItem = taskList[i];

        if (!taskItem.taskSaved) {
          taskParams = taskItem.taskParams;

          response = await apiUpdatePpm(taskParams);
          if (response && response.Status === "1") {
            listEditingTasks[woId].taskList[i].taskSaved = true;
            imgList = taskItem.imgList;

            if (imgList && imgList.length && !taskItem.mediaSaved) {
              iucnt = 0;
              for (j = 0; j < imgList.length; j++) {
                imgFileName = imgList[j].DocumentFileName;
                imgUri = imgList[j].DocumentDestination;

                response2 = await uploadImage(imgFileName, imgUri);
                if (response2) {
                  imgParams = taskItem.imgParams;
                  imgParams["DocumentFileName"] = imgFileName;

                  response3 = await apisavePhotoDetails(imgParams);
                  if (response3) {
                    iucnt++;
                  }
                }
              }
              listEditingTasks[woId].taskList[i].mediaSaved =
                iucnt === imgList.length;
            }
          }
        } else if (!taskItem.mediaSaved) {
          imgList = taskItem.imgList;
          if (imgList && imgList.length) {
            iucnt = 0;
            for (j = 0; j < imgList.length; j++) {
              imgFileName = imgList[j].DocumentFileName;
              imgUri = imgList[j].DocumentDestination;

              response2 = await uploadImage(imgFileName, imgUri);
              if (response2) {
                imgParams = taskItem.imgParams;
                imgParams["DocumentFileName"] = imgFileName;

                response3 = await apisavePhotoDetails(imgParams);
                if (response3) {
                  iucnt++;
                }
              }
            }
            listEditingTasks[woId].taskList[i].mediaSaved =
              iucnt === imgList.length;
          }
        }
      }

      const allTaskSaved = listEditingTasks[woId].taskList.every(
        (ele) => ele.taskSaved && ele.mediaSaved
      );
      listEditingTasks[woId].allTaskSaved = allTaskSaved;
    }
  } catch (error) {
    ZConsole("problem on pushing task details to server ", error);
  }
};

const pushAcknowledgeSS = async (woId) => {
  /**
   push list 1 params
   push list 2 params
   push list 3 params

   if all items of list saved in server then set status list 1 true
   if all 3 list params pushed set wo all saved true
   */

  const objAcknowledgeSS = listEditingAcknowledgeSS[woId];
  try {
    if (objAcknowledgeSS) {
      let i, response, params;

      const list1 = listEditingAcknowledgeSS[woId].list1;
      if (list1.length) {
        for (i = 0; i < list1.length; i++) {
          if (!list1[i].savedInServer) {
            params = list1[i];
            response = await apiAcknowleged(params);
            if (response && response?.Message === "Success") {
              listEditingAcknowledgeSS[woId].list1[i].savedInServer = true;
            }
          }
        }
      }

      const list2 = listEditingAcknowledgeSS[woId].list2;
      if (list2.length) {
        for (i = 0; i < list2.length; i++) {
          if (!list2[i].savedInServer) {
            params = list2[i];
            response = await apiSaveStatusChange(params);
            //  console.warn('listEditingAcknowledgeSS ', JSON.stringify(response))
            if (
              response &&
              response?.MRRequestStatus === "true" &&
              response?.Status === "true"
            ) {
              listEditingAcknowledgeSS[woId].list2[i].savedInServer = true;
            }
          }
        }
      }

      const list3 = listEditingAcknowledgeSS[woId].list3;
      if (list3.length) {
        for (i = 0; i < list3.length; i++) {
          if (!list3[i].savedInServer) {
            params = list3[i];
            response = await apiSaveStatusChange(params);
            //  console.warn('listEditingAcknowledgeSS ', JSON.stringify(response))
            if (
              response &&
              response?.MRRequestStatus === "true" &&
              response?.Status === "true"
            ) {
              listEditingAcknowledgeSS[woId].list3[i].savedInServer = true;
            }
          }
        }
      }

      const stsl1 = listEditingAcknowledgeSS[woId].list1.every(
        (ele) => ele.savedInServer
      );
      const stsl2 = listEditingAcknowledgeSS[woId].list2.every(
        (ele) => ele.savedInServer
      );
      const stsl3 = listEditingAcknowledgeSS[woId].list3.every(
        (ele) => ele.savedInServer
      );
      listEditingAcknowledgeSS[woId].allListSaved = stsl1 && stsl2 && stsl3;
    }
  } catch (error) {
    ZConsole("problem on pushing acknowledge SS to server ", error);
  }
};

const pushAcknowledge = async (woId) => {
  const objAcknowledgeSS = listEditingAcknowledge[woId];
  try {
    if (objAcknowledgeSS) {
      let i, response, params;

      const list1 = listEditingAcknowledge[woId].list1;
      if (list1.length) {
        for (i = 0; i < list1.length; i++) {
          if (!list1[i].savedInServer) {
            params = list1[i];
            response = await apiAcknowleged(params);
            if (response && response?.Message === "Success") {
              listEditingAcknowledge[woId].list1[i].savedInServer = true;
            }
          }
        }
      }

      const list2 = listEditingAcknowledge[woId].list2;
      if (list2.length) {
        for (i = 0; i < list2.length; i++) {
          if (!list2[i].savedInServer) {
            params = list2[i];
            response = await apiSaveStatusChange(params);
            //console.warn('listEditingAcknowledge ', JSON.stringify(response))
            if (
              response &&
              response?.MRRequestStatus === "true" &&
              response?.Status === "true"
            ) {
              listEditingAcknowledge[woId].list2[i].savedInServer = true;
            }
          }
        }
      }

      const stsl1 = listEditingAcknowledge[woId].list1.every(
        (ele) => ele.savedInServer
      );
      const stsl2 = listEditingAcknowledge[woId].list2.every(
        (ele) => ele.savedInServer
      );
      listEditingAcknowledge[woId].allListSaved = stsl1 && stsl2;
    }
  } catch (error) {
    ZConsole("problem on pushing acknowledge SS to server ", error);
  }
};

const uploadImage = async (FileName, URI) => {
  let result = false;
  try {
    let response = await ReactNativeBlobUtil.fetch(
      "POST",
      Config.baseURLLocal + EndPoints.postImageAPI,
      {
        FileName: FileName,
        SessionId: Config.deviceID,
        Token: Config.Token,
        DeviceName: Config.DeviceName,
        IPAddress: Config.IpAddress,
        UniqueReferenceKey: Config.deviceID,
        Accept: "application/json",
        "Content-Type": "application/octet-stream",
      },
      ReactNativeBlobUtil.wrap(URI)
    );
    if (response) {
      response = await response.json();
      ZConsole(FileName, " Submit Media response", response);
      if (
        response &&
        response.Project?.Message === "Recieved the image on server"
      ) {
        ZConsole(FileName, " Submit Media success");
        result = true;
      }
    }
  } catch (err) {
    ZConsole(FileName, " Submit Media Error", err);
    result = false;
  }
  return result;
};

// erase data

const removeData = (woId) => {
  if (listEditingPhotos[woId]?.savedInServerStatusImg === true) {
    listEditingPhotos[woId].imgMetaData = null;
    listEditingPhotos[woId].imgList = null;
  }

  if (listEditingPhotos[woId]?.signature?.savedInServerSignature === true) {
    listEditingPhotos[woId].signature = null;
  }

  if (
    listEditingPhotos[woId]?.signatureTech?.savedInServerSignatureTech === true
  ) {
    listEditingPhotos[woId].signatureTech = null;
  }

  if (listEditingPhotos[woId]?.savedInServerQuotation === true) {
    listEditingPhotos[woId].quotation = null;
  }

  if (listEditingPhotos[woId]?.savedInServerRateCard === true) {
    listEditingPhotos[woId].rateCardListParams = null;
  }

  if (
    !listEditingPhotos[woId]?.imgList &&
    !listEditingPhotos[woId]?.signature &&
    !listEditingPhotos[woId]?.signatureTech &&
    !listEditingPhotos[woId]?.quotation &&
    !listEditingPhotos[woId]?.rateCardListParams
  ) {
    delete listEditingPhotos[woId];
  }
};

export const eraseOfflineData = async () => {
  //await AsyncStorage.removeItem("pending_wo");
  listPendingWorkOrders = [];
  //await AsyncStorage.removeItem("wo_offline_details1");
  listOfflineDetails1 = {};
  //await AsyncStorage.removeItem("wo_offline_details1_estimated");

  //await AsyncStorage.removeItem("wo_offline_details2");
  listOfflineDetails2 = {};

  //await AsyncStorage.removeItem("wo_photo_details");
  listWorkOrderPhotoDetails = [];

  //await AsyncStorage.removeItem("editing_wo");
  listEditingWorkOrders = [];

  //await AsyncStorage.removeItem("editing_photo");
  listEditingPhotos = {};

  //await AsyncStorage.removeItem("editing_photo2");
  listEditingPhotos2 = {};

  //await AsyncStorage.removeItem("editing_task");
  listEditingTasks = {};

  //await AsyncStorage.removeItem("editing_acknowledge_ss");
  listEditingAcknowledgeSS = {};

  //await AsyncStorage.removeItem("editing_acknowledge");
  listEditingAcknowledge = {};

  const removeKeys = [
    "editing_acknowledge",
    "editing_acknowledge_ss",
    "editing_task",
    "editing_photo2",
    "editing_photo",
    "editing_wo",
    "wo_photo_details",
    "wo_offline_details2",
    "wo_offline_details1_estimated",
    "wo_offline_details1",
    "pending_wo",
  ];

  await AsyncStorage.multiRemove(removeKeys);
};

/**
 user switch on offline
 collect data from api and store in phone
 load wo list from local
 user change status
 update local obj editing wo
 user add photo
 update local obj editing photo

 user switch online
 take local obj editing obj, save item through api one by one
 take local obj editing photo, save item through api one by one
 clear storage , editing wo, editing photo

 user close app
 user open app
 load wo list, load editing wo, load editing photos from storage to local obj
 user change status, insert record in editing wo local obj and storage
 user change photo list, insert record in editing photo, local obj and storage

 online
 iterate through editing wo, and api call and update
 iterate through editing photo, and api call and update
 erase local obj and storage
 */

/**
  need to complete online offline functionality

  get master data from api and save it to storage
  prepare local obj from storage
  load wo list from local obj
  change status
  upload photo
  */

/**
   home page
   online task
   loop through editing wo
   loop through editing photo
   */

/**
variable
load from storage
insert into variable
push data to server
remove item
update to local storage
*/
