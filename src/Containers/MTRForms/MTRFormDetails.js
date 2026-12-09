import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MTRBooking from './MTRBooking';
import { ZText, formatNumberWithCommas } from '@/Components/zComps';
import { colors, Config, EndPoints } from '@/Config';
import moment from 'moment';
import { SeperatorLine } from '@/Components/appComps';
import ZPhotos from '@/Components/ZPhotos';
import { ZConsole, ZCommon, is_DeleteFile } from '@/Services/zFunctions';
import {
  apiMTRChildSave,
  apiMTRMasterSave,
  apiMTRPhotoDetails,
} from '@/Services/getDBData';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { navigateAndSimpleReset } from '@/Navigators/utils';

var img_count_uploaded = 0;

let MTRRequestId;
export default MTRFormDetails = props => {
  const { navigation } = props;
  const insets = useSafeAreaInsets();
  const [netTotal, setnetTotal] = useState('');
  /* Image */
  const [imgList, setIMGList] = useState(MTRBooking.imgList);
  const [bookedMaterial, setBookedMaterial] = useState(MTRBooking.bookingList);

  const Validation = async from => {
    await MTRMasterSave(from);
  };

  const MTRMasterSave = async saveFrom => {
    ZCommon.ShowLoading(true);
    const params = {
      MaterialTRNo: MTRBooking.DocNo,
      MaterialTRDate: MTRBooking.VDocDate,
      ToStoreId: MTRBooking.Store.Id,
      Remarks: MTRBooking.Remarks,
      StatusId: saveFrom,
      AttachedFiles: '',
      PriorityId: MTRBooking.Priority.Id,
      MTRCategory1Id: MTRBooking.MTRCategory1.Id,
      MTRCategory2Id: MTRBooking.MTRCategory2.Id,
      MTRCategory3Id: MTRBooking.MTRCategory3.Id,
      NetValue: netTotal,
      SupplyingStoreId: MTRBooking.Supply.Id,
    };
    ZConsole('Master Header ', params);
    const response = await apiMTRMasterSave(params);

    if (response && response.Status === '1') {
      MTRRequestId = response.MTRRequestId;

      MTRChildSave(MTRRequestId);
    }
  };

  const MTRChildSave = async id => {
    /* {
      "AvailableQty": "135.00",
      "Billable": "1",
      "ItemCategoryId": "5",
      "ItemCategoryName": "CHEMICALS",
      "ItemId": "39022",
      "ItemName": "001032024",
      "ItemSubCategoryId": "138",
      "ItemSubCategoryName": "TEST1234",
      "ItemUnitId": "82",
      "ItemUnitName": "BT",
      "NetValue": 6250,
      "Quantity": "50",
      "Rate": "125",
      "StoreId": "1",
      "StoreName": "Central Store"
    }, */

    var count = 0;
    for (let i = 0; i < bookedMaterial.length; i++) {
      const params = {
        MasterId: id,
        ItemId: bookedMaterial[i]['ItemId'],
        ReqQty: bookedMaterial[i]['Quantity'],
        UnitId: bookedMaterial[i]['ItemUnitId'],
        Rate: bookedMaterial[i]['Rate'],
        ToStoreId: bookedMaterial[i]['StoreId'],
        NetAmount: bookedMaterial[i]['NetValue'],
        IsBillable: bookedMaterial[i]['Billable'] === '1' ? 'True' : 'False',
        AvailableStock: bookedMaterial[i]['AvailableQty'],
      };
      ZConsole('Child Header ', params);
      const response = await apiMTRChildSave(params);
      ZConsole('Response', JSON.stringify(response));
      if (response && response.Status === '1') {
        count += 1;
        ZConsole('Count ', count);
      }
    }

    // if (count === bookedMaterial.length) {
    if (count > 0) {
      // setBookedMaterial([])
      // props.route.params.onSuccess(count)
      // navigation.pop()

      if (imgList?.length) {
        await submitMedia();
      } else {
        await CloseMTR();
      }
    }
  };

  const CloseMTR = async () => {
    ZCommon.ShowLoading(false);
    MTRBooking.bookingList = [];
    MTRBooking.imgList = [];
    ZCommon.ShowSnack('MTR Successfully Updated');
    navigateAndSimpleReset('Main');
  };

  const submitMedia = async () => {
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
            SavePhotoDetails(imageDateTime, ftype);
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
      DocumentFileName: fName,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: ftype,
      MasterId: MTRRequestId,
      DocumentTypeId: '49',
      DocumentSource: 'MTR Request',
      DocumentSourceId: '19',
      ReferenceId: '0',
    };
    ZConsole('Save Photo Data ', params);
    const response = await apiMTRPhotoDetails(params);

    if (response && response.Status === '1') {
      img_count_uploaded = img_count_uploaded + 1;
      ZConsole('img_count_uploaded ', img_count_uploaded);
      ZConsole(' imgList.length ', imgList.length);

      if (img_count_uploaded === imgList.length) {
        for (let i = 0; i < imgList.length; i++) {
          is_DeleteFile(imgList[i]['uri']);
        }

        ZConsole('Successfully updated SavePhotosInfo');
        await CloseMTR();
      }
    }
  };

  const PhotoView = index => {
    props.navigation.navigate('PhotoView', {
      Photos: photosList,
      Page: '2',
      item_index: index,
    });
  };

  const deleteAlert = name => {
    Alert.alert('Warning!', 'Are you sure want to delete!', [
      {
        text: 'No',
        onPress: () => ZConsole('Cancel Pressed'),
        style: 'cancel',
      },
      { text: 'Yes', onPress: () => delete2(name) },
    ]);
  };

  const delete2 = name => {
    const temparr = imgList.slice();
    const index = temparr.findIndex(ele => ele.fileName === name);
    ZConsole('File Name  ' + name + ' ' + index);
    is_DeleteFile(imgList[index].uri);
    temparr.splice(index, 1);
    setIMGList(temparr);
  };

  const deleteMTR = name => {
    Alert.alert('Confirmation !', 'Are you sure you want to delete this !', [
      {
        text: 'Cancel',
        onPress: () => ZConsole('Cancel Pressed'),
        style: 'cancel',
      },
      { text: 'Yes', onPress: () => delect(name) },
    ]);
  };

  const renderMBItems = ({ item }) => {
    return (
      <View
        style={{
          marginTop: 10,
          paddingHorizontal: 10,
          paddingVertical: 10,
          borderWidth: 1,
          borderColor: 'silver',
          borderRadius: 5,
          backgroundColor: '#F4F8FB',
          flexDirection: 'row',
        }}
      >
        <View style={{ flex: 1 }}>
          <ZText style={styles.rateLable}>Item Name</ZText>
          <ZText style={styles.rateValue}>{item.ItemName}</ZText>

          <View style={{ flexDirection: 'row', marginTop: 5 }}>
            <View style={{ flex: 1 }}>
              <ZText style={styles.rateLable}>Item Category</ZText>
              <ZText style={styles.rateValue}>{item.ItemCategoryName}</ZText>
            </View>
            <View style={{ marginRight: 10 }}>
              <ZText style={styles.rateLable}>Item Qty/Rate</ZText>
              <ZText style={styles.rateValue}>
                {item.Quantity} X {item.Rate}
              </ZText>
            </View>
          </View>
        </View>
        <View
          style={{
            backgroundColor: 'lightgray',
            height: '100%',
            width: 1,
          }}
        />
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 5,
          }}
        >
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
            }}
            onPress={() => deleteMTR(item.ItemName)}
          >
            <Ionicons name={'trash-outline'} size={25} color={colors.button} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const delect = name => {
    const temparr = bookedMaterial.slice();
    const index = temparr.findIndex(ele => ele.ItemName === name);
    ZConsole('Name  ' + name + ' ' + index);
    temparr.splice(index, 1);

    setBookedMaterial(temparr);
  };

  /* initials the APi Call */
  const PageData = async () => {};

  useEffect(() => {
    img_count_uploaded = 0;
    PageData();
  }, []);

  useEffect(() => {
    let total = 0;
    bookedMaterial.forEach(ele => {
      total = total + ele.NetValue;
    });
    ZConsole('Total Net Value', total);

    setnetTotal(total);
  }, [bookedMaterial]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      <ScrollView>
        <View
          style={{
            backgroundColor: colors.pagebackground,
            paddingHorizontal: 15,
          }}
        >
          <FlatList
            data={bookedMaterial}
            renderItem={renderMBItems}
            keyExtractor={(item, index) => '' + index}
            contentContainerStyle={{
              flexGrow: 1,
            }}
          />

          <ZText
            style={{
              //  color: colors.black,
              fontSize: 16,
              fontWeight: 'bold',
              marginTop: 10,
              //opacity: IsPhoto ? 0.5 : 1,
            }}
          >
            {`Photos (${imgList?.length || 0})`}
          </ZText>
          <ZPhotos
            rawdata={imgList}
            enableClose={true}
            OnPhotoPress={PhotoView}
            OnDelectPress={deleteAlert}
          />
        </View>
      </ScrollView>

      <View
        style={{
          flexDirection: 'row-reverse',
          paddingHorizontal: 10,
          marginVertical: 10,
        }}
      >
        <ZText
          style={{
            borderRadius: 5,
            paddingHorizontal: 15,
            paddingVertical: 10,
            borderColor: colors.button,
            borderWidth: 1,
            borderRadius: 12,
            color: colors.button,
          }}
        >{`Total (AED): ${formatNumberWithCommas(Number(netTotal))}`}</ZText>
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <View
          style={{
            paddingHorizontal: 10,
            flexDirection: 'row',
            marginVertical: 10,
          }}
        >
          <TouchableOpacity
            onPress={() => {
              Validation('1');
            }}
            style={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: colors.button,
              paddingHorizontal: 10,
              paddingVertical: 10,
              borderRadius: 5,
            }}
          >
            <ZText style={{ marginLeft: 10, color: colors.white }}>
              Save as Draft
            </ZText>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              Validation('2');
            }}
            style={{
              marginLeft: 10,
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: colors.button,
              paddingHorizontal: 10,
              paddingVertical: 10,
              borderRadius: 5,
            }}
          >
            <ZText style={{ marginLeft: 10, color: colors.white }}>
              Submit
            </ZText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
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
    color: '#A9AFB3',
    fontSize: 13,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: 'lightgray',
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: '#ECEFF1',
  },
});
