import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, ScrollView, Alert } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal } from 'react-native-paper';
import { ZText } from '@/Components/zComps';
import { colors, Config, EndPoints } from '@/Config';
import { ZAppButton, SeperatorLine, ZAppButton2 } from '@/Components/appComps';
import {
  apiCreateMaintenanceRequest,
  apiCreateMaintenanceRequestFMD,
  apiWorkorderSelfAssignUpdate,
  apisavePhotoDetails,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ZConsole,
  mediaCamera,
  mediaVideo,
  ZCommon,
  is_DeleteFile,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import ZPhotos from '@/Components/ZPhotos';
import NewRequest from '../NewRequest';
//Image Upload
import ReactNativeBlobUtil from 'react-native-blob-util';
import moment from 'moment';
import { navigateAndSimpleReset } from '@/Navigators/utils';

let ImageDateAndTime, TodayDate, DateAndTime, ImageFileName;
let Workorderno;
let WorkOrderId;
var img_count_uploaded = 0;
var post_count_uploaded = 0;
//Change the URL for Live and Local

export default CreateNewRequest3 = props => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const [IsPhoto, setIsPhoto] = useState(false);

  const [imgList, setIMGList] = useState([]);
  /* Photo and Video*/
  const [photosList, setPhotosList] = useState([]);
  const [videosList, setVideosList] = useState([]);

  const [showModel, setShowModel] = useState(false);
  const [successModel, setSuccessModel] = useState(false);

  const SubmitForm = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MRNumber: 1,
      SubZone: NewRequest.SubZone.SubZoneId,
      Location:
        NewRequest.Zone.ZoneName + '/' + NewRequest.BaseUnit.BaseUnitName,
      Details: NewRequest.Description,
      ServiceGroup: NewRequest.Servicedetails.Id,
      Priority: NewRequest.Priority.Id,
      ServiceProviderId: 0,
      SubCommunityId: NewRequest.Customer.SubCommunityId,
      AssetId: NewRequest.Asset.Id,
      BaseUnitId: NewRequest.ReportingLevelBaseUnit,
      FaultCodeId: NewRequest.FaultCode.Id,
      SourceId: 1,
      ClientContractId: NewRequest.Contract.Id,
      ParentId: 1,
      PriorityChangeReasonId: NewRequest.PriorityReason.Id,
      PriorityChangeRemarks: NewRequest.PriorityRemarks,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      IsCustomerSignature: !isNullOrEmpty(
        NewRequest.Contract.IsCustomerSignature,
      )
        ? NewRequest.Contract.IsCustomerSignature.toString()
        : 'false',
      IsTechnicianSignature: !isNullOrEmpty(
        NewRequest.Contract.IsTechnicianSignature,
      )
        ? NewRequest.Contract.IsTechnicianSignature.toString()
        : 'false',
      IsBulkSignature: !isNullOrEmpty(NewRequest.Contract.IsBulkSignature)
        ? NewRequest.Contract.IsBulkSignature.toString()
        : 'false',
      IsRequesterNotAvailable: !isNullOrEmpty(
        NewRequest.Contract.IsRequesterNotAvailable,
      )
        ? NewRequest.Contract.IsRequesterNotAvailable.toString()
        : 'false',
      RCAApplicabilityId: NewRequest.FaultCode.RCAApplicabilityId,
    };

    ZConsole('apiCreateMaintenanceRequest ', params);

    const response = await apiCreateMaintenanceRequest(params);
    ZConsole(response);
    if (response && response.Message === 'Success') {
      Workorderno = response.MRRequest[0].MRRequestDetail[0].Wono;
      WorkOrderId = response.MRRequest[0].MRRequestDetail[0].WoId;
      //setSubmit(arr)
      // setWorkOrderNo(Workorderno)
      ZConsole(Workorderno);
      ZConsole(WorkOrderId);

      IsPhoto
        ? (ZCommon.ShowLoading(false), setShowModel(true))
        : await uploadPhotoDetails();
    }
  };
  const SubmitFormFMD = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      MRNumber: 1,
      SubZone: NewRequest.SubZone.SubZoneId,
      Location:
        NewRequest.Zone.ZoneName + '/' + NewRequest.BaseUnit.BaseUnitName,
      Details: NewRequest.Description,
      ServiceGroup: NewRequest.Servicedetails.Id,
      Priority: NewRequest.Priority.Id,
      ServiceProviderId: 0,
      SubCommunityId: NewRequest.Customer.SubCommunityId,
      AssetId: NewRequest.Asset.Id,
      BaseUnitId: NewRequest.ReportingLevelBaseUnit,
      ZoneGroupId: NewRequest.ZoneGroup.ZoneGroupId,
      SubBaseUnitId: NewRequest.SubUnit.SubBaseUnitId,
      FaultCodeId: NewRequest.FaultCode.Id,
      SourceId: 1,
      ClientContractId: NewRequest.Contract.Id,
      ParentId: 1,
      PriorityChangeReasonId: NewRequest.PriorityReason.Id,
      PriorityChangeRemarks: NewRequest.PriorityRemarks,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
      ReportingLevel: NewRequest.LocationLevel.Id,
      ReportedBy: NewRequest.ReportedBy.ContactName,
      ContactNumber: NewRequest.ReportedBy.MobileNumber,
      PropertyId: NewRequest.Property.Id,
      IsCustomerSignature: !isNullOrEmpty(
        NewRequest.Contract.IsCustomerSignature,
      )
        ? NewRequest.Contract.IsCustomerSignature.toString()
        : 'false',
      IsTechnicianSignature: !isNullOrEmpty(
        NewRequest.Contract.IsTechnicianSignature,
      )
        ? NewRequest.Contract.IsTechnicianSignature.toString()
        : 'false',
      IsBulkSignature: !isNullOrEmpty(NewRequest.Contract.IsBulkSignature)
        ? NewRequest.Contract.IsBulkSignature.toString()
        : 'false',
      IsRequesterNotAvailable: !isNullOrEmpty(
        NewRequest.Contract.IsRequesterNotAvailable,
      )
        ? NewRequest.Contract.IsRequesterNotAvailable.toString()
        : 'false',
      RCAApplicabilityId: NewRequest.FaultCode.RCAApplicabilityId,
    };

    ZConsole('apiCreateMaintenanceRequest FMD ', params);

    const response = await apiCreateMaintenanceRequestFMD(params);
    ZConsole(response);
    if (response && response.Message === 'Success') {
      Workorderno = response.MRRequests[0].MRRequestDetails[0].Wono;
      WorkOrderId = response.MRRequests[0].MRRequestDetails[0].WoId;
      //setSubmit(arr)
      // setWorkOrderNo(Workorderno)
      ZConsole(Workorderno);
      ZConsole(WorkOrderId);

      IsPhoto
        ? (ZCommon.ShowLoading(false), setShowModel(true))
        : await uploadPhotoDetails();
    }
  };

  const uploadPhotoDetails = async () => {
    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]['uri'];
      const imageDateTime = imgList[i]['imageDateTime'];
      const fileName = imgList[i]['fileName'];
      const fileTypes = imgList[i]['type'];
      const ftype = imgList[i]['ftype'];

      SavePhotoDetails(imageDateTime, ftype);
    }
  };

  const LoadWorkorderSelfAssignUpdate = async () => {
    ZCommon.ShowLoading(true);
    setShowModel(false);
    const params = {
      workorderNo: Workorderno,
      AppVersion: Config.AppVersion,
      Latitude: Config.latitude,
      Longitude: Config.longitude,
    };
    ZConsole('workorderself', params);
    const response = await apiWorkorderSelfAssignUpdate(params);
    if (response && response?.WorkorderselfAssign?.Status === 'true') {
      ZConsole(response);
      setSuccessModel(true);
    }
    ZCommon.ShowLoading(false);
  };

  const openCamera = async () => {
    ZConsole('Open Camera');
    const pictures = await mediaCamera();
    if (pictures) {
      // uploadMedia(pictures[0])
      ZConsole('response', JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = 'NR_' + moment().format('DDMMYYYYHHmmssA') + '.png';

      ZConsole('File Name ', ImageFileName);

      if (imgList.find(ele => ele.uri === img.uri)) {
        ZCommon.ShowSnack('it seems image already exists');
        return;
      }

      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: 'png',
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };

      props.navigation.navigate('imageTimeStamp', {
        image_obj: new_Item,
        onTimeStampAdded: OnTimeStampAdded,
      });

      return;

      /* const arr = [...imgList]
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype:'png',
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      }
      arr.push(new_Item)
      var photos = arr.filter(item => item.type.startsWith('i'))
      setPhotosList(photos)
      setIMGList(arr) */
    }
  };

  const OnTimeStampAdded = new_Item => {
    ZConsole('Added Item ', new_Item);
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
    var photos = arr.filter(item => item.type.startsWith('i'));
    setPhotosList(photos);
    setIMGList(arr);
  };

  const openVideo = async () => {
    ZConsole('Open Camera');
    const pictures = await mediaVideo();
    if (pictures) {
      ZConsole('response', JSON.stringify(pictures));
      const img = pictures[0];

      ImageFileName = 'NR_' + moment().format('DDMMYYYYHHmmssA') + '.mp4';

      ZConsole('File Name ', ImageFileName);

      if (imgList.find(ele => ele.uri === img.uri)) {
        ZCommon.ShowSnack('it seems video already exists');
        return;
      }
      const arr = [...imgList];
      const new_Item = {
        uri: img.uri,
        fileName: img.fileName,
        type: img.type,
        ftype: 'mp4',
        DocumentDestination: img.uri,
        imageDateTime: ImageFileName,
        Id: Math.floor(Math.random() * 100) + 1,
      };
      arr.push(new_Item);
      var videos = arr.filter(item => item.type.startsWith('v'));
      setVideosList(videos);
      setIMGList(arr);
    }
  };

  const deleteAlert = name => {
    Alert.alert('Warning!', 'Are you sure want to delete photo!', [
      {
        text: 'No',
        onPress: () => ZConsole('Cancel Pressed'),
        style: 'cancel',
      },
      { text: 'Yes', onPress: () => delete2(name) },
    ]);
  };

  const PhotoView = index => {
    props.navigation.navigate('PhotoView', {
      Photos: imgList,
      Page: '2',
      item_index: index,
    });
  };

  const VideoView = index => {
    props.navigation.navigate('PhotoView', {
      Photos: videosList,
      Page: '2',
      item_index: index,
    });
  };

  const delete2 = name => {
    const temparr = imgList.slice();
    const index = temparr.findIndex(ele => ele.fileName === name);
    ZConsole('File Name  ' + name + ' ' + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);
    var videos = temparr.filter(item => item.type.startsWith('v'));
    setVideosList(videos);
    var photos = temparr.filter(item => item.type.startsWith('i'));
    setPhotosList(photos);
  };

  const submitMediaWithout = async () => {
    setShowModel(true);
    ZCommon.ShowLoading(false);
  };
  const submitMedia = async () => {
    img_count_uploaded = 0;
    post_count_uploaded = 0;

    if (imgList.length < 1) {
      return 0;
    }
    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]['uri'];
      const imageDateTime = imgList[i]['imageDateTime'];
      const fileName = imgList[i]['fileName'];
      const fileTypes = imgList[i]['type'];
      const ftype = imgList[i]['ftype'];

      ZConsole('fileTypes ', fileTypes);
      ZConsole('imageDateTime ', imageDateTime);
      ZConsole('fileUri ', fileUri);
      ZConsole('fileName ', fileName);
      // const ext2 = fileTypes.substring(fileTypes.lastIndexOf('.') + 1)
      ZConsole('ReactNativeBlobUtil');
      ZConsole('FileName ', imageDateTime);
      ReactNativeBlobUtil.fetch(
        'POST',
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: imageDateTime,
          SessionId: Config.deviceID,
          Token: Config.Token,
          DeviceName: Config.DeviceName,
          IPAddress: Config.IpAddress,
          UniqueReferenceKey: Config.deviceID,
          Accept: 'application/json',
          'Content-Type': 'application/octet-stream',
        },
        ReactNativeBlobUtil.wrap(fileUri),
      )
        .then(res => {
          const json1 = res.json();
          ZConsole('Submit Media ', json1);
          if (
            json1 &&
            json1.Project?.Message === 'Recieved the image on server'
          ) {
            ZConsole('Upload success');
            post_count_uploaded = post_count_uploaded + 1;

            ZConsole('Upload success');
            ZConsole('post_count_uploaded ', post_count_uploaded);
            ZConsole('imgList.length ', imgList.length);
            if (post_count_uploaded === imgList.length) {
              if (Config.CompanyType === 'FMD') {
                SubmitFormFMD();
              } else {
                SubmitForm();
              }
            }
            // SavePhotoDetails(imageDateTime, ftype)
          }
        })
        .catch(err => {
          ZConsole('Submit Media Error', err);
        });
    }
  };

  const SavePhotoDetails = async (fName, ftype) => {
    ZConsole('fName ', fName);
    ZConsole('ftype ', ftype);
    const params = {
      WorkOrderId: WorkOrderId,
      DocumentTypeId: 'MR',
      DocumentSource: 'New Request',
      DocumentSourceId: '9',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: ftype,
      StatusId: '0',
      WOTaskId: '0',
    };
    ZConsole('Save Photo Data ', params);
    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === '1') {
        img_count_uploaded = img_count_uploaded + 1;
        ZConsole('img_count_uploaded ', img_count_uploaded);
        ZConsole(' imgList.length ', imgList.length);

        if (img_count_uploaded === imgList.length) {
          for (let i = 0; i < imgList.length; i++) {
            is_DeleteFile(imgList[i]['uri']);
          }
          ZConsole('Successfully updated SavePhotosInfo');
          setShowModel(true);
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const ImgVaildation = async () => {
    if (imgList.length < 1) {
      ZCommon.ShowSnack(
        'Minimum mandatory photographs restriction applicable for this action. Please attach the photographs. 1 photo or 1 video.',
      );
      return 0;
    }

    //  SubmitForm()
    await submitMedia();
  };

  const Validation = () => {
    IsPhoto ? SubmitForm() : ImgVaildation();
  };

  const ValidationFMD = () => {
    IsPhoto ? SubmitFormFMD() : ImgVaildation();
  };

  useEffect(() => {
    /*   Config.isPhotoRestricted
      ? setIsPhoto(true)
      : NewRequest.Contract.isPhotoRestricted === "False"
      ? setIsPhoto(false)
      : setIsPhoto(true);
 */

    ZConsole(
      'NewRequest.PhotoRestrictedLevel',
      NewRequest.PhotoRestrictedLevel,
    );
    Config.isPhotoRestricted
      ? setIsPhoto(true)
      : NewRequest.PhotoRestricted
      ? setIsPhoto(true)
      : setIsPhoto(false);

    img_count_uploaded = 0;
    post_count_uploaded = 0;
  }, []);

  return (
    <Provider>
      <View
        style={{
          flex: 1,
          backgroundColor: colors.mainBackground,
          paddingHorizontal: 15,
        }}
      >
        <View style={{ flexDirection: 'row', marginVertical: 10 }}>
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: colors.black,
              paddingVertical: 3,
              marginVertical: 10,
              borderRadius: 5,
              marginHorizontal: 10,
            }}
          />
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: colors.black,
              paddingVertical: 3,
              marginVertical: 10,
              borderRadius: 5,
              marginHorizontal: 10,
            }}
          />
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: colors.black,
              paddingVertical: 3,
              marginVertical: 10,
              borderRadius: 5,
              marginHorizontal: 10,
            }}
          />
          <View
            style={{
              flex: 1,
              height: 1,
              backgroundColor: colors.black,
              paddingVertical: 3,
              marginVertical: 10,
              borderRadius: 5,
              marginHorizontal: 10,
            }}
          />
        </View>
        <SeperatorLine style={{ marginHorizontal: -15 }} />
        <ScrollView>
          <View>
            <ZText
              style={{
                color: colors.black,
                fontSize: 16,
                fontWeight: 'bold',
                marginTop: 10,
                opacity: IsPhoto ? 0.5 : 1,
              }}
            >
              {`Photos (${photosList?.length || 0})`}
              {IsPhoto ? null : (
                <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
              )}
            </ZText>
            <ZPhotos
              rawdata={photosList}
              OnPhotoPress={PhotoView}
              //  getImageList={null}
              enableClose={true}
              OnDelectPress={deleteAlert}
            />
            <TouchableOpacity
              disabled={IsPhoto}
              onPress={() => openCamera()}
              style={{
                borderWidth: 1,
                borderStyle: 'dashed',
                opacity: IsPhoto ? 0.5 : 1,
                borderColor: colors.button,
                paddingVertical: 20,
                marginVertical: 20,
                borderRadius: 5,
                alignItems: 'center',
              }}
            >
              <Ionicons name="camera-outline" size={30} color={colors.button} />
              <ZText
                style={{
                  paddingVertical: 10,
                  color: colors.black,
                  fontWeight: 'bold',
                }}
              >
                Add new photo
              </ZText>
              <ZText style={{ color: 'gray', fontSize: 10 }}>
                Click thumbnail to view photo
              </ZText>
            </TouchableOpacity>
          </View>
          <View>
            <ZText
              style={{
                color: colors.black,
                fontSize: 16,
                fontWeight: 'bold',
                marginTop: 10,
                opacity: IsPhoto ? 0.5 : 1,
              }}
            >
              {`Videos (${videosList?.length || 0})`}
              {/*    <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText> */}
            </ZText>
            <ZPhotos
              // rawdata={imgList}
              rawdata={videosList}
              //  getImageList={null}
              OnPhotoPress={VideoView}
              enableClose={true}
              OnDelectPress={deleteAlert}
            />
            <TouchableOpacity
              disabled={IsPhoto}
              onPress={() => openVideo()}
              style={{
                borderWidth: 1,
                borderStyle: 'dashed',
                opacity: IsPhoto ? 0.5 : 1,
                borderColor: colors.button,
                paddingVertical: 20,
                marginVertical: 20,
                borderRadius: 5,
                alignItems: 'center',
              }}
            >
              <Ionicons
                name="videocam-outline"
                size={30}
                color={colors.button}
              />
              <ZText
                style={{
                  paddingVertical: 10,
                  //  color: colors.black,
                  fontWeight: 'bold',
                }}
              >
                Add new video
              </ZText>
              <ZText
                color2="t2"
                style={{
                  //color: 'gray',
                  fontSize: 10,
                }}
              >
                Click thumbnail to view video
              </ZText>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
        <View style={{ paddingBottom: insets.bottom }}>
          <ZAppButton
            style={{ marginVertical: 10 }}
            caption={'Submit'}
            onPress={() => {
              if (Config.CompanyType === 'FMD') {
                ValidationFMD();
              } else {
                Validation();
              }
            }}
          />
        </View>
        <Portal>
          <Modal style={{ justifyContent: 'center' }} visible={showModel}>
            <View
              style={{
                backgroundColor: 'white',
                paddingVertical: 20,
                paddingHorizontal: 15,
                borderRadius: 20,
                // borderTopLeftRadius: 20,
                marginHorizontal: 10,
              }}
            >
              <ZText style={{ fontSize: 18, fontWeight: 'bold' }}>
                Request # {Workorderno} Saved Successfully
              </ZText>
              <ZText style={{ paddingVertical: 10 }}>
                Do you want to Self Assign?
              </ZText>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginVertical: 10,
                }}
              >
                <ZAppButton2
                  style={{ width: '40%' }}
                  caption={'No'}
                  onPress={() => {
                    setShowModel(!showModel), navigateAndSimpleReset('Main');
                  }}
                />
                <ZAppButton
                  style={{ width: '40%' }}
                  caption={'Yes'}
                  onPress={() => {
                    LoadWorkorderSelfAssignUpdate();
                  }}
                />
              </View>
            </View>
          </Modal>
          <Modal style={{ justifyContent: 'center' }} visible={successModel}>
            <View
              style={{
                backgroundColor: 'white',
                paddingVertical: 20,
                paddingHorizontal: 15,
                borderRadius: 20,
                // borderTopLeftRadius: 20,
                marginHorizontal: 10,
              }}
            >
              <ZText style={{ fontSize: 18, fontWeight: 'bold' }}>
                Request # {Workorderno} Assigned Successfully
              </ZText>
              <View style={{ alignItems: 'center' }}>
                <ZAppButton
                  style={{ width: '40%' }}
                  caption={'Ok'}
                  onPress={() => {
                    setSuccessModel(!successModel),
                      navigateAndSimpleReset('Main');
                  }}
                />
              </View>
            </View>
          </Modal>
        </Portal>
      </View>
    </Provider>
  );
};
