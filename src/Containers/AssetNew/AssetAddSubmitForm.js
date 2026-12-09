import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Modal, Provider, Portal } from 'react-native-paper';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import moment from 'moment';
import { CommonActions } from '@react-navigation/native';
import {
  ZConsole,
  ZCommon,
  is_DeleteFile,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionTitle, ZAppButton } from '@/Components/appComps';

import { navigateAndSimpleReset } from '@/Navigators/utils';
import AddNewAssetForm from './AddNewAssetForm';
import {
  apiCreateAsset,
  apisavePhotoDetails,
  apiUploadImageBlob,
} from '@/Services/getDBData';
import AsyncStorage from '@react-native-async-storage/async-storage';
var imgList = [];
var img_count_uploaded;

//Change the URL for Live and Local

let NewAssetId;

const sectionList = {
  'Asset Info': 0,
  Location: 0,
  Categorization: 0,
  'Product Details': 0,
  'Asset Condition': 0,
  Photos: 0,
};
let assetCreatedFrom = '';

export default AssetAddSubmitForm = props => {
  const { navigation } = props;
  const { isEdit } = props.route?.params;
  const insets = useSafeAreaInsets();
  const [selectTitle, setSelectTitle] = React.useState({ name: '' });
  const [showedit, setShowEdit] = React.useState(false);
  const [IsPhoto, setIsPhoto] = useState('');
  const refScroll = React.useRef();

  const [showBaseUnit, setShowBaseUnit] = useState(false);
  const [showAssetSimilar, setShowAssetSimilar] = useState(false);

  const arrayVerification = [
    { title: 'Area', field: AddNewAssetForm.community.AreaGroupName },
    { title: 'Customer', field: AddNewAssetForm.customer.ClientName },
    { title: 'Property', field: AddNewAssetForm.building.PropertyName },
    { title: 'Zone', field: AddNewAssetForm.zone.ZoneName },
    { title: 'Sub Zone', field: AddNewAssetForm.subzone.SubZoneName },
    { title: 'Base Unit', field: AddNewAssetForm.baseunit.BaseUnitName },

    {
      title: 'Master Category',
      field: AddNewAssetForm.mastercategory.AssetMasterCategoryName,
    },
    { title: 'Category', field: AddNewAssetForm.category.AssetCategoryName },
    {
      title: 'Sub Category',
      field: AddNewAssetForm.subcatogory.AssetSubCategoryName,
    },

    { title: 'OEM', field: AddNewAssetForm.Oem.Name },
    { title: 'Make', field: AddNewAssetForm.Make.BrandName },
    { title: 'Model', field: AddNewAssetForm.Model.Model },
    { title: 'Serial Number', field: AddNewAssetForm.SerialNumber },
    { title: 'MFG Year', field: AddNewAssetForm.Year },

    {
      title: 'Functional Status',
      field: AddNewAssetForm.FunctionalStatus.NAME,
    },
    {
      title: 'Asset Condition',
      field: AddNewAssetForm.AssetCondition.AssetConditionName,
    },
    /*   { title: "Obsolete", field: AddNewAssetForm.Obsolete.name }, */

    { title: 'Asset Code', field: AddNewAssetForm.AssetCode },
    { title: 'Asset Name', field: AddNewAssetForm.Assetname },
    { title: 'Notes', field: AddNewAssetForm.Note },
  ];

  const assetInfo = [
    { title: 'Area', field: AddNewAssetForm.community.AreaGroupName },
    { title: 'Asset Code', field: AddNewAssetForm.AssetCode },
    { title: 'Asset Name', field: AddNewAssetForm.Assetname },
  ];

  const locationInfo = [
    { title: 'Client', field: AddNewAssetForm.customer.ClientName },
    { title: 'Property', field: AddNewAssetForm.building.PropertyName },
    { title: 'Zone', field: AddNewAssetForm.zone.ZoneName },
    { title: 'Subzone', field: AddNewAssetForm.subzone.SubZoneName },
    { title: 'Baseunit', field: AddNewAssetForm.baseunit.BaseUnitName },
  ];

  const categoryInfo = [
    {
      title: 'Master Category',
      field: AddNewAssetForm.mastercategory.AssetMasterCategoryName,
    },
    { title: 'Category', field: AddNewAssetForm.category.AssetCategoryName },
    {
      title: 'Sub Category',
      field: AddNewAssetForm.subcatogory.AssetSubCategoryName,
    },
  ];

  const productInfo = [
    { title: 'OEM', field: AddNewAssetForm.Oem.Name },
    { title: 'Make', field: AddNewAssetForm.Make.BrandName },
    { title: 'Model', field: AddNewAssetForm.Model.Model },
    { title: 'Serial Number', field: AddNewAssetForm.SerialNumber },
    { title: 'Year of Manufacturing', field: AddNewAssetForm.Year },
  ];

  const assetConditioninfo = [
    {
      title: 'Functional Status',
      field: AddNewAssetForm.FunctionalStatus.NAME,
    },
    {
      title: 'Asset Condition',
      field: AddNewAssetForm.AssetCondition.AssetConditionName,
    },
    /*   { title: "Obsolete", field: AddNewAssetForm.Obsolete.name }, */
    { title: 'Notes', field: AddNewAssetForm.Note },
  ];

  const title = [
    { name: 'Location', onPress: null },
    {
      name: 'Categorization',
      onPress: () => props.navigation.navigate('Editcategory'),
    },
    { name: 'Product Details', onPress: null },
    { name: 'Asset Condition', onPress: null },
    { name: 'Asset Info', onPress: null },
    { name: 'Photos', onPress: null },
  ];

  const SubmitAddNewAssetForm = async () => {
    /* 
 validation
 setup params
 call api
 if success goto details
 */

    ZCommon.ShowLoading(true);

    try {
      img_count_uploaded = 0;
      imgList = AddNewAssetForm.imgList;
      const params = {
        AssetCode: AddNewAssetForm.AssetCode,
        AssetName: AddNewAssetForm.Assetname,
        AssetSubCategoryId: AddNewAssetForm.subcatogory.Id,
        BaseUnitId: AddNewAssetForm.baseunit.BaseUnitId,
        OEMDetailId: AddNewAssetForm.Oem.Id,
        Brand: AddNewAssetForm.Make.Id,
        Model: AddNewAssetForm.Model.Model,
        ModelId: AddNewAssetForm.Model.Id,
        SerialNo: AddNewAssetForm.SerialNumber,
        ManufacturingYear: AddNewAssetForm.Year,
        WarrantyDate: moment().format('yyyy-MM-DD'),
        FunctionalStatusId: AddNewAssetForm.FunctionalStatus.ID,
        AssetConditionId: AddNewAssetForm.AssetCondition.Id,
        ClientContractId: AddNewAssetForm.contract.Id,
        Notes: !isNullOrEmpty(AddNewAssetForm.Note)
          ? AddNewAssetForm.Note.replace(/\n/g, ' ')
          : AddNewAssetForm.Note,
        Obsolete: AddNewAssetForm.Obsolete.name === 'Yes' ? 'True' : 'False',
      };
      ZConsole('submitting ');
      ZConsole('Submit Add NewAssetForm params', params);
      const response = await apiCreateAsset(params);

      ZConsole('Submit Add response ', response);
      if (response && response.Status === '1') {
        if (response.NewAsset.Status === 'true') {
          NewAssetId = response.NewAsset.Id;
          IsPhoto ? await submitMediaWithout() : await submitMedia();
        } else {
          ZCommon.ShowSnack(response.Message);
        }
      }
    } catch (error) {
      ZConsole('New Asset Error ', error);
    }

    ZCommon.ShowLoading(false);
  };

  const submitMediaWithout = async () => {
    ZCommon.ShowSnack('Asset created successfully.');
    await Pops();
  };

  const Pops = async () => {
    ZConsole('AddNewAssetForm.AssetCreationFrom ', assetCreatedFrom);
    if (assetCreatedFrom === '101') {
      // Base Unit Asset Creation
      setShowBaseUnit(true);
    } else if (assetCreatedFrom === '201') {
      await clearDate();
    } else {
      await clearDate();
    }
  };

  const clearDate = async () => {
    AddNewAssetForm.imgList = [];

    (AddNewAssetForm.mastercategory = ''),
      (AddNewAssetForm.category = ''),
      (AddNewAssetForm.subcatogory = ''),
      (AddNewAssetForm.Oem = '');
    AddNewAssetForm.Make = '';
    AddNewAssetForm.Model = '';

    AddNewAssetForm.Note = '';
    AddNewAssetForm.SerialNumber = '';
    AddNewAssetForm.Year = '';

    AddNewAssetForm.AssetCondition = '';
    AddNewAssetForm.FunctionalStatus = '';
    AddNewAssetForm.Obsolete = '';

    AddNewAssetForm.AssetCode = '';
    AddNewAssetForm.Assetname = '';

    navigateAndSimpleReset('Main');
  };

  const ResetLocation = () => {
    AddNewAssetForm.imgList = [];

    (AddNewAssetForm.mastercategory = ''),
      (AddNewAssetForm.category = ''),
      (AddNewAssetForm.subcatogory = ''),
      (AddNewAssetForm.Oem = '');
    AddNewAssetForm.Make = '';
    AddNewAssetForm.Model = '';

    AddNewAssetForm.Note = '';
    AddNewAssetForm.SerialNumber = '';
    AddNewAssetForm.Year = '';

    AddNewAssetForm.AssetCondition = '';
    AddNewAssetForm.FunctionalStatus = '';
    AddNewAssetForm.Obsolete = '';

    AddNewAssetForm.AssetCode = '';
    AddNewAssetForm.Assetname = '';

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'AddLocationBaseScan',
            params: {
              isFrom: 1,
              work_order_item: null,
              baseUnitCode: AddNewAssetForm.ScannedCode,
            },
          },
        ],
      }),
    );
  };

  const ResetLocationWithCategory = () => {
    AddNewAssetForm.imgList = [];

    /* (AddNewAssetForm.mastercategory = ""),
      (AddNewAssetForm.category = ""),
      (AddNewAssetForm.subcatogory = ""), */
    AddNewAssetForm.Oem = '';
    AddNewAssetForm.Make = '';
    AddNewAssetForm.Model = '';

    AddNewAssetForm.Note = '';
    AddNewAssetForm.SerialNumber = '';
    AddNewAssetForm.Year = '';

    AddNewAssetForm.AssetCondition = '';
    AddNewAssetForm.FunctionalStatus = '';
    AddNewAssetForm.Obsolete = '';

    AddNewAssetForm.AssetCode = '';
    AddNewAssetForm.Assetname = '';

    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'AddLocationBaseScan',
            params: {
              isFrom: 1,
              work_order_item: null,
              baseUnitCode: AddNewAssetForm.ScannedCode,
            },
          },
        ],
      }),
    );
  };

  const submitMedia = async () => {
    if (imgList.length < 1) {
      return 0;
    }

    if (imgList.length < 1) return;
    for (let i = 0; i < imgList.length; i++) {
      const img = imgList[i];
      const imageDateTime = img['imageDateTime'] + '.png';

      ZConsole('Image Upload ', img);
      ZConsole('Image Upload URI ', img.uri);

      const response = await apiUploadImageBlob(imageDateTime, img.uri);
      if (response) {
        await SavePhotoDetails(imageDateTime);
      }
    }

    if (img_count_uploaded === imgList.length) {
      ZCommon.ShowSnack('Asset created successfully.');
      //navigateAndSimpleReset('Main')

      for (let i = 0; i < imgList.length; i++) {
        is_DeleteFile(imgList[i]['uri']);
      }

      await Pops();
    }
    ZCommon.ShowLoading(false);
  };

  const SavePhotoDetails = async fName => {
    ZConsole('fName ', fName);
    const params = {
      WorkOrderId: NewAssetId,
      DocumentTypeId: 'AS',
      DocumentSource: 'Asset',
      DocumentSourceId: '12',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: 'png',
      StatusId: '0',
      WOTaskId: '0',
    };
    ZConsole('Save Photo Data ', params);

    //  //{"data":{"Error":null,"ImageDetails":{"Photo":[{"DocumentID":"228465"}]},"Message":"Success","Status":"1"}}
    /* {
  "Error": null,
  "ImageDetails": {
    "Photo": [
      {
        "DocumentID": "742629"
      }
    ]
  },
  "Message": "Success",
  "Status": "1"
} */
    const response = await apisavePhotoDetails(params);
    if (response) {
      if (response.Status === '1') {
        img_count_uploaded = img_count_uploaded + 1;
      }
    }
  };

  const renderTitle = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => {
          refScroll.current.scrollTo({
            x: 0,
            y: sectionList[item] - 20,
            animated: true,
          });
          setSelectTitle(item);
        }}
        style={{ marginHorizontal: 10 }}
      >
        <ZText
          style={{
            color: selectTitle === item ? colors.black : 'silver',
            fontSize: 16,
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          {item}
        </ZText>
        <View
          style={{
            height: 2,
            backgroundColor:
              selectTitle === item ? colors.black : 'transparent',
            borderRadius: 5,
            marginTop: 10,
            width: '70%',
            alignSelf: 'center',
          }}
        />
      </TouchableOpacity>
    );
  };

  const renderVerify = ({ item }) => {
    return (
      <View style={{ marginTop: 10, paddingHorizontal: 15 }}>
        <ZText style={{ color: 'silver', fontSize: 13, fontWeight: '500' }}>
          {item.title}
        </ZText>
        <ZText
          bold
          style={{
            fontSize: 13,
            marginTop: 5,
          }}
        >
          {item.field}
        </ZText>
      </View>
    );
  };

  const renderPhotos = ({ item }) => {
    return (
      <Image
        style={{
          width: Config.devWidth * 0.18,
          height: Config.devHeight * 0.1,
          borderRadius: 5,
          marginLeft: 5,
        }}
        source={{ uri: item.uri }}
      />
    );
  };

  const Seperaterline = () => {
    return (
      <View
        style={{
          height: 1,
          backgroundColor: 'lightgray',
          marginVertical: 10,
          marginHorizontal: -15,
        }}
      />
    );
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={item.onPress}
        style={{
          paddingHorizontal: 10,
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: 5,
          justifyContent: 'space-between',
        }}
      >
        <ZText
          color2="t2"
          style={
            {
              // color: colors.text1
            }
          }
        >
          {item.name}
        </ZText>
        <Ionicons name="chevron-forward-outline" size={20} color={'gray'} />
      </TouchableOpacity>
    );
  };

  const RenderPhoto = ({ uri }) => (
    <Image
      style={{
        width: Config.devWidth * 0.18,
        height: Config.devHeight * 0.1,
        borderRadius: 5,
        marginLeft: 5,
      }}
      source={{ uri: uri }}
    />
  );

  const Photos = () => {
    return (
      <View style={{ padding: 10 }}>
        <ZText
          style={{
            marginLeft: 10,
            // color: colors.black,
            fontWeight: '600',
            fontSize: 16,
          }}
        >
          {`Photos (${AddNewAssetForm.imgList.length})`}
        </ZText>

        <View
          style={{
            flexDirection: 'row',
            marginVertical: 10,
            marginHorizontal: 10,
            flexWrap: 'wrap',
          }}
        >
          {AddNewAssetForm.imgList.map((img, indx) => (
            <RenderPhoto uri={img.uri} key={'img_' + indx} />
          ))}
          {/*  <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={require('@/Assets/Images/photo3.png')}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginHorizontal: 15,
            }}
            source={require('@/Assets/Images/photo3.png')}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
            }}
            source={require('@/Assets/Images/photo3.png')}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginHorizontal: 15,
            }}
            source={require('@/Assets/Images/photo3.png')}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginVertical: 10,
            }}
            source={require('@/Assets/Images/photo3.png')}
          />
          <Image
            style={{
              width: Config.devWidth * 0.18,
              height: Config.devHeight * 0.1,
              borderRadius: 5,
              marginHorizontal: 15,
              marginVertical: 10,
            }}
            source={require('@/Assets/Images/photo3.png')}
          /> */}
        </View>
      </View>
    );
  };

  const PageData = async () => {
    assetCreatedFrom = await AsyncStorage.getItem('IsFromAC');
    AddNewAssetForm.contract.isPhotoRestricted === 'False'
      ? setIsPhoto(false)
      : setIsPhoto(true);
  };
  React.useEffect(() => {
    PageData();
  }, []);

  return (
    <Provider>
      <View style={{ flex: 1, backgroundColor: 'white' }}>
        <FlatList
          data={Object.keys(sectionList)}
          renderItem={renderTitle}
          keyExtractor={(Item, index) => 'secLine_' + index}
          horizontal={true}
          contentContainerStyle={{ paddingVertical: 10 }}
        />
        <ScrollView
          keyboardShouldPersistTaps={'handled'}
          ref={refScroll}
          style={styles.container}
        >
          <SectionTitle style={styles.sectionTitle} title={'Asset Info'} />
          <FlatList
            onLayout={event =>
              (sectionList['Asset Info'] = event.nativeEvent.layout.y)
            }
            data={assetInfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => 'AssetInfo_Item' + index}
            ItemSeparatorComponent={Seperaterline}
          />
          <SectionTitle style={styles.sectionTitle} title={'Location'} />
          <FlatList
            onLayout={event =>
              (sectionList.Location = event.nativeEvent.layout.y)
            }
            data={locationInfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => 'Location_Item' + index}
            ItemSeparatorComponent={Seperaterline}
          />

          <SectionTitle style={styles.sectionTitle} title={'Categorization'} />
          <FlatList
            onLayout={event =>
              (sectionList.Categorization = event.nativeEvent.layout.y)
            }
            data={categoryInfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => 'Categorization_item' + index}
            ItemSeparatorComponent={Seperaterline}
          />

          <SectionTitle style={styles.sectionTitle} title={'Product Details'} />
          <FlatList
            onLayout={event =>
              (sectionList['Product Details'] = event.nativeEvent.layout.y)
            }
            data={productInfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => 'ProductDetails_Item' + index}
            ItemSeparatorComponent={Seperaterline}
          />
          <SectionTitle style={styles.sectionTitle} title={'Asset Condition'} />
          <FlatList
            onLayout={event =>
              (sectionList['Asset Condition'] = event.nativeEvent.layout.y)
            }
            data={assetConditioninfo}
            renderItem={renderVerify}
            keyExtractor={(Item, index) => 'AssetCondition_Item' + index}
            ItemSeparatorComponent={Seperaterline}
          />
          <SectionTitle
            style={styles.sectionTitle}
            title={`Photos (${AddNewAssetForm.imgList.length})`}
          />

          <FlatList
            onLayout={event =>
              (sectionList['Photos'] = event.nativeEvent.layout.y)
            }
            contentContainerStyle={{ paddingHorizontal: 5, paddingVertical: 5 }}
            horizontal={true}
            data={AddNewAssetForm.imgList}
            renderItem={renderPhotos}
            keyExtractor={(Item, index) => 'Photos_Item' + index}
          />
        </ScrollView>
        <View style={{ paddingBottom: insets.bottom }}>
          <TouchableOpacity
            onPress={() => SubmitAddNewAssetForm()}
            style={{
              //  flexDirection: 'row',
              alignItems: 'center',
              //  backgroundColor: isEdit ? 'white' : colors.button,
              backgroundColor: colors.button,
              // alignSelf: 'center',
              // borderRadius: 30,
              paddingHorizontal: 20,
              paddingVertical: 10,
              // marginVertical: 10,
            }}
          >
            {/* <Ionicons name="pencil-outline" size={20} color={'white'} /> */}
            <ZText style={{ color: 'white', paddingLeft: 10 }}>
              Review and Confirm
            </ZText>
          </TouchableOpacity>
        </View>
      </View>
      <Portal>
        <Modal style={{ justifyContent: 'flex-end' }} visible={showedit}>
          <TouchableOpacity
            style={{
              alignItems: 'flex-end',
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowEdit(!showedit)}
          >
            <Ionicons name="close-circle" size={25} color={'white'} />
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 15,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              // marginHorizontal: 20,
              //  alignItems:'center'
            }}
          >
            <ZText style={{ fontSize: 18, fontWeight: 'bold' }}>
              Edit Details
            </ZText>
            <FlatList
              data={title}
              renderItem={renderItem}
              keyExtractor={(Item, index) => 'EditPopup_Item' + index}
              ItemSeparatorComponent={Seperaterline}
            />
          </View>
        </Modal>

        {/* Another asset using the same base unit */}
        <Modal style={{ justifyContent: 'center' }} visible={showBaseUnit}>
          {/*   <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowBaseUnit(!showBaseUnit)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity> */}
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 10,
              borderRadius: 20,
              marginHorizontal: 20,
              // marginHorizontal: 20,
              //  alignItems:'center'
            }}
          >
            <ZText style={{ fontSize: 20 }}>
              Do you want to create another asset using the same base unit?
            </ZText>

            <ZText
              style={{
                fontSize: 14,
                //  fontWeight: 'bold',
                color: colors.button,
                marginVertical: 15,
                textAlign: 'center',
              }}
            >
              {AddNewAssetForm.ScannedCode}
            </ZText>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                marginVertical: 10,
              }}
            >
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={'No'}
                onPress={() => {
                  navigateAndSimpleReset('Main');
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={'Yes'}
                onPress={() => {
                  //  ResetLocation();
                  setShowBaseUnit(false);
                  setShowAssetSimilar(true);
                }}
              />
            </View>
          </View>
        </Modal>

        {/* Similar Asset */}
        <Modal style={{ justifyContent: 'center' }} visible={showAssetSimilar}>
          {/*  <TouchableOpacity
            style={{
              alignItems: "flex-end",
              marginBottom: 15,
              marginRight: 15,
            }}
            onPress={() => setShowAssetSimilar(!showAssetSimilar)}
          >
            <Ionicons name="close-circle" size={25} color={"white"} />
          </TouchableOpacity> */}
          <View
            style={{
              backgroundColor: 'white',
              paddingVertical: 20,
              paddingHorizontal: 10,
              borderRadius: 20,
              marginHorizontal: 20,
              // marginHorizontal: 20,
              //  alignItems:'center'
            }}
          >
            <ZText style={{ fontSize: 20 }}>
              Do you want to create similar asset?
            </ZText>

            <ZText
              style={{
                fontSize: 14,
                //  fontWeight: 'bold',
                color: colors.button,
                marginVertical: 15,
                textAlign: 'center',
              }}
            >
              {AddNewAssetForm.ScannedCode}
            </ZText>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                marginVertical: 10,
              }}
            >
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={'No'}
                onPress={() => {
                  // navigateAndSimpleReset("Main");
                  ResetLocation();
                }}
              />
              <ZAppButton
                style={{ marginHorizontal: 15, paddingHorizontal: 15 }}
                caption={'Yes'}
                onPress={() => {
                  ResetLocationWithCategory();
                }}
              />
            </View>
          </View>
        </Modal>
      </Portal>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: colors.mainBackground,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginLeft: 15,
    marginVertical: 15,
    marginTop: 15,
  },
});
