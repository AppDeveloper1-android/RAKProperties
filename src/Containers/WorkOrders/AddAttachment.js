import React, { useState, useEffect } from 'react';
import { View, Alert, StyleSheet, ScrollView } from 'react-native';
import AttachmentSection from './AttachmentSection';
import ZAttachements from '@/Components/ZAttachements';
import ReactNativeBlobUtil from 'react-native-blob-util';
import moment from 'moment';
import {
  apiGetAttachementType,
  apisavePhotoDetails,
  apiSavePhotoDetailsForFMD,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dropdown } from 'react-native-element-dropdown';
import {
  copyDocumentToCache,
  selectDocument,
  ZConsole,
  mediaCamera,
  generateFileName,
  ZCommon,
  is_DeleteFile,
} from '@/Services/zFunctions';
import { colors, Config, EndPoints } from '@/Config';
import { List } from 'react-native-paper';
import { ZAppButton, SeperatorLine, ZFormField } from '@/Components/appComps';

var img_count_uploaded;
let TypeOfWorkOrder;

const AddAttachment = props => {
  const { navigation } = props;
  const { work_order_item } = props.route.params;
  const insets = useSafeAreaInsets();
  const [IsPhoto, setIsPhoto] = useState(false);
  const [attchements, setAttchements] = useState([]);
  const [mediaExpanded, setMediaExpanded] = useState(false);

  const [attcheType, setAttcheType] = useState([]);
  const [selectedType, setSelectedType] = useState({});
  const [expiryApplicable, setExpiryApplicable] = useState(false);

  /// const [issueDate, setIssueDate] = useState('');
  const [issueDate, setIssueDate] = useState(moment().format('YYYY-MM-DD'));
  const [expiryDate, setExpiryDate] = useState('');

  const arrWOType = [
    { woType: 'Reactive Maintenance', value: 'RM' },
    { woType: 'Preventive Maintenance', value: 'PPM' },
    { woType: 'Soft Services', value: 'SS' },
  ];

  const handleSelectFile = async () => {
    let cachedFilePath;
    try {
      /* File Picker */
      const document = await selectDocument();

      if (!document) {
        return;
      }

      ZConsole('document.fileUri ', document.fileUri);
      ZConsole('document.fileName ', document.fileName);

      if (attchements.find(ele => ele.ogFileName === document.fileName)) {
        ZCommon.ShowSnack('it seems file already exists');
        return;
      }

      /* Copy in cache  */
      cachedFilePath = await copyDocumentToCache(
        document.fileUri,
        document.fileName,
      );

      ZConsole('cachedFilePath ', cachedFilePath);
      /* File Rename and extension  */
      const generate_doc = generateFileName(
        document,
        work_order_item.WOId,
        work_order_item.StatusId,
      );

      ZConsole('generate_doc ', generate_doc);

      const new_Item = {
        ogFileName: document.fileName,
        uri: cachedFilePath,
        fileName: generate_doc.docName,
        type: generate_doc.docType,
        Id: Math.floor(Math.random() * 100) + 1,
      };

      OnPushData(new_Item);

      ZConsole('new_Item ', new_Item);
    } catch (error) {
      console.log(error);
    }
  };

  const handleTakePhoto = () => {
    openCamera();
  };

  const openCamera = async () => {
    ZConsole('Open Camera');
    const pictures = await mediaCamera();
    if (pictures) {
      const img = pictures[0];
      ZConsole('response', JSON.stringify(pictures));
      /* File Rename and extension  */
      const generate_doc = generateFileName(
        img,
        work_order_item.WOId,
        work_order_item.StatusId,
      );

      ZConsole('File Name openCamera ', generate_doc);

      if (attchements.find(ele => ele.uri === img.uri)) {
        ZCommon.ShowSnack('it seems image already exists');
        return;
      }

      const new_Item = {
        ogFileName: img.fileName,
        uri: img.uri,
        fileName: generate_doc.docName,
        type: generate_doc.docType,
        Id: Math.floor(Math.random() * 100) + 1,
      };

      ZConsole(new_Item);

      props.navigation.navigate('imageTimeStamp', {
        image_obj: new_Item,
        onTimeStampAdded: OnPushData,
      });

      return;
    }
  };

  const OnPushData = new_Item => {
    ZConsole('Added Item ', new_Item);
    const arr = [...attchements];

    arr.push(new_Item);

    ZConsole(arr);
    setAttchements(arr);
  };

  const handleIssueDateChange = date => {
    console.log('Issue date:', date);

    const formattedDate = moment(date).format('YYYY-MM-DD');
    console.log(formattedDate);

    setIssueDate(formattedDate);
  };

  const handleExpiryDateChange = date => {
    console.log('Expiry date:', date);

    const formattedDate = moment(date).format('YYYY-MM-DD');
    console.log(formattedDate);
    setExpiryDate(formattedDate);
  };

  const deleteAlert = name => {
    Alert.alert('Warning!', 'Are you sure want to delete !', [
      {
        text: 'No',
        onPress: () => ZConsole('Cancel Pressed'),
        style: 'cancel',
      },
      { text: 'Yes', onPress: () => deleteFile(name) },
    ]);
  };

  const deleteFile = name => {
    const temparr = attchements.slice();
    const index = temparr.findIndex(ele => ele.fileName === name);
    ZConsole('File Name  ' + name + ' ' + index);
    ZConsole('File URI  ' + attchements[index].uri);
    is_DeleteFile(attchements[index].uri);
    temparr.splice(index, 1);
    setAttchements(temparr);
  };

  const Vaildation = async () => {
    if (!selectedType || Object.keys(selectedType).length < 1) {
      ZCommon.ShowSnack('Please select the Attachment Type');
      return;
    }

    if (expiryApplicable) {
      if (issueDate.length === 0) {
        ZCommon.ShowSnack('Please Select the Document Issue Date !');
        return;
      }

      if (expiryDate.length === 0) {
        ZCommon.ShowSnack('Please Select the Document Expiry Date!');
        return;
      }
    }

    if (attchements.length < 1) {
      ZCommon.ShowSnack('Please attach the file !');
      return 0;
    }

    ZConsole('success');

    await submitMedia();
  };

  const submitMedia = async () => {
    ZCommon.ShowLoading(true);
    img_count_uploaded = 0;
    if (attchements.length < 1) {
      return 0;
    }

    if (attchements.length < 1) return;
    for (let i = 0; i < attchements.length; i++) {
      const fileUri = attchements[i]['uri'];
      const fileName = attchements[i]['fileName'];
      const fileTypes = attchements[i]['type'];

      ZConsole('File ', fileName);
      ZConsole('File Type ', fileTypes);
      ZConsole('File URI ', fileUri);

      ReactNativeBlobUtil.fetch(
        'POST',
        Config.baseURLLocal + EndPoints.postImageAPI,
        {
          FileName: fileName,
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
            AttchmentDetailsCall(fileName, fileTypes);
          }
        })
        .catch(err => {
          ZConsole('Submit Media Error', err);
        });
    }
  };

  const AttchmentDetailsCall = async (fName, ftype) => {
    ZConsole('fName ', fName);
    ZConsole('ftype ', ftype);
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: TypeOfWorkOrder,
      DocumentSource: 'Attchment',
      DocumentSourceId: '33',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('yyyy-MM-DD'),
      AttachDate: moment().format('yyyy-MM-DD'),
      FileSize: '0',
      FileType: ftype,
      StatusId: work_order_item.StatusId,
      WOTaskId: '0',
      AttachementTypeId: selectedType.Id,
      DocIssueDate: issueDate,
      DocExpiryDate: expiryDate,
    };

    ZConsole('Save Photo Data ', params);

    const response = await apiSavePhotoDetailsForFMD(params);
    if (response) {
      img_count_uploaded = img_count_uploaded + 1;
    }

    if (img_count_uploaded === attchements.length) {
      ZConsole('Successfully updated SavePhotosInfo');

      for (let i = 0; i < attchements.length; i++) {
        is_DeleteFile(attchements[i]['uri']);
      }
      ZCommon.ShowLoading(false);

      ZCommon.ShowSnack('Successfully updated !');
      
      props.route.params.onAttachment(attchements.length);
      navigation.pop();
    }
  };

  const loadTypes = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      WorkOrderId: work_order_item.WOId,
    };
    const response = await apiGetAttachementType(params);

    if (response && response.Message === 'Success') {
      const arr = response.AttachementType;
      if (arr) {
        setAttcheType(arr);
      }
    }

    ZCommon.ShowLoading(false);
  };

  const PageData = async () => {
    await loadTypes();
  };
  useEffect(() => {
    console.log('Expiry date:', work_order_item.isPhotoRestricted);
    setIsPhoto(Config.isPhotoRestricted || work_order_item.isPhotoRestricted);

    for (let i = 0; i < arrWOType.length; i++) {
      if (arrWOType[i].woType === work_order_item.WorkorderType) {
        TypeOfWorkOrder = arrWOType[i].value;
      }
    }

    PageData();
  }, []);

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{
          flexGrow: 1,
          backgroundColor: colors.pagebackground,
        }}
      >
        <View
          style={{
            paddingHorizontal: 10,
            backgroundColor: '#fff',
            paddingTop: 10,
          }}
        >
          <ZFormField
            label={'Attachment Type'}
            mandatory={true}
            valueField={
              <Dropdown
                selectedTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                style={styles.dropdown}
                //  search
                data={attcheType}
                searchField={'TypeName'}
                labelField="TypeName"
                inputSearchStyle={{
                  color: colors.text1,
                  fontFamily: Config.font.regular,
                }}
                valueField="Id"
                placeholder={'Select Type'}
                placeholderStyle={styles.placeholderStyles}
                itemTextStyle={{
                  color: colors.black,
                  fontFamily: Config.font.regular,
                }}
                searchPlaceholder="Search..."
                value={selectedType.Id}
                onChange={item => {
                  setSelectedType(item);

                  setExpiryApplicable(item.ExpiryApplicable === 'True');

                  if (item.ExpiryApplicable !== 'True') {
                    setExpiryDate(moment().format('YYYY-MM-DD'));
                  }
                }}
              />
            }
          />
        </View>

        <AttachmentSection
          expiryApplicable={expiryApplicable}
          onSelectFile={handleSelectFile}
          onTakePhoto={handleTakePhoto}
          onIssueDateChange={handleIssueDateChange}
          onExpiryDateChange={handleExpiryDateChange}
          IsPhotoRestricted={IsPhoto}
        />
        <View style={{ marginTop: 10 }} />

        <List.AccordionGroup>
          <List.Accordion
            title={`Attachment (${attchements?.length || 0})`}
            titleStyle={
              mediaExpanded ? styles.selectedTitle : styles.normalTitle
            }
            id={'1'}
          >
            <ZAttachements
              rawdata={attchements}
              //  OnPhotoPress={MediaView}
              enableClose={true}
              OnDelectPress={deleteAlert}
            />
          </List.Accordion>
        </List.AccordionGroup>
      </ScrollView>
      <SeperatorLine style={{ marginHorizontal: -15, marginVertical: 10 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          disabled={IsPhoto}
          style={{ opacity: IsPhoto ? 0.5 : 1, marginHorizontal: 10 }}
          caption={'Submit'}
          onPress={() => Vaildation()}
        />
      </View>
    </View>
  );
};

export default AddAttachment;
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    //  paddingHorizontal: 15,
  },
  normalTitle: {
    color: colors.black,
    fontSize: 16,
  },
  selectedTitle: {
    color: colors.button,
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: 'lightgray',
    // marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: '#ECEFF1',
  },
});
