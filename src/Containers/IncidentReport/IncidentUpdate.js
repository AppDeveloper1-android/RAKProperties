import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import IncidentForm from './IncidentForm';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {
  apiGetIncidentCauseType,
  apiGetIncidentNo,
  apiGetIncidentType,
  apiGetSectionStructure,
  apiGetSeverityType,
  apiSaveDocuments,
  apiSaveIncidentDetails,
  apiSaveInspection,
  apiSaveInspectionFMD,
} from '@/Services/getDBData';
import moment from 'moment';
import {
  ZAppButton,
  SeperatorLine,
  ZFldTextBox2,
  ZFormField,
} from '@/Components/appComps';
import { colors, Config, EndPoints } from '@/Config';
import { ZText } from '@/Components/zComps';
import {
  ZConsole,
  ZCommon,
  is_DeleteFile,
  isNullOrEmpty,
  checkValidString,
} from '@/Services/zFunctions';
import { navigateAndSimpleReset } from '@/Navigators/utils';

var img_count_uploaded = 0;
var imgList = [];
let inspectionId = '';
let inspectionNo = '';
export default IncidentUpdate = props => {
  const { navigation } = props;

  const insets = useSafeAreaInsets();

  /* Incident  Type */
  const [incidentType, setIncidentType] = useState([]);
  const [selectedIncType, setselectedIncType] = useState({});

  /* Incident Cause Type*/
  const [incidentCauseType, setincidentCauseType] = useState([]);
  const [selectedIncCauseType, setselectedIncCauseType] = useState({});

  /* Severity Type */
  const [severityType, setSeverityType] = useState([]);
  const [selectedSeverityType, setselectedSeverityType] = useState({});

  /* Section Structure */
  const [rawSection, setrawSection] = useState([]);

  const [incidentLocation, setincidentLocation] = useState('');
  const [location, setlocation] = useState('');
  const [description, setDescription] = useState('');

  const [sectionStructure, setSectionStructure] = useState({});

  const Vaildation = async () => {
    if (Object.keys(selectedIncType).length == 0) {
      ZCommon.ShowSnack('Please select Incident Type !');
      return;
    }
    if (Object.keys(location).length == 0) {
      ZCommon.ShowSnack('Please select Location !');
      return;
    }
    if (Object.keys(selectedIncCauseType).length == 0) {
      ZCommon.ShowSnack('Please select Incident Cause Type !');
      return;
    }
    if (Object.keys(selectedSeverityType).length == 0) {
      ZCommon.ShowSnack('Please select Incident Severity Type!');
      return;
    }
    if (Object.keys(description).length == 0) {
      ZCommon.ShowSnack('Please enter the Incident Description !');
      return;
    }

    ZConsole('Success');
     await SaveInspection_FMD();

 /*    const body = {
      IncidentDescription: !isNullOrEmpty(description)
        ? description.replace(/\n/g, ' ')
        : description,
      IncidentTypeId: IncidentForm.incidentType.TypeID,

      IncidentNo: IncidentForm.incidentNo,
      SevirityId: IncidentForm.incidentServerity.TypeID,
      CausedById: IncidentForm.incidentCauseType.TypeID,
      Baseunitid: IncidentForm.ReportingLevelBaseUnit,
      Subzone:
        IncidentForm.SubZone.SubZoneId !== null
          ? IncidentForm.SubZone.SubZoneId
          : '0',
      Location: location,
      ClientContractId: IncidentForm.Contract.Id,
    };

    ZConsole('Body', JSON.stringify(body)); */
  };

  const SaveInspection = async () => {
    ZCommon.ShowLoading(true);
    const body = {
      IncidentDescription: !isNullOrEmpty(description)
        ? description.replace(/\n/g, ' ')
        : description,
      IncidentTypeId: IncidentForm.incidentType.TypeID,
      MasterCommunityID: IncidentForm.incidentMaseterCom.AreaId,
      SubCommunityID: IncidentForm.incidentSubCom.SubCommunityId,
      IncidentNo: IncidentForm.incidentNo,
      SevirityId: IncidentForm.incidentServerity.TypeID,
      CausedById: IncidentForm.incidentCauseType.TypeID,
      Baseunitid: IncidentForm.incidentBaseUnit.BaseUnitId,
    };

    ZConsole('Body', JSON.stringify(body));

    const response = await apiSaveInspection(body);
    if (response && response.Status === 'true') {
      inspectionId = response.InspectionID;

      // ZCommon.ShowSnack('Incident successfully submitted')

      // VaildationImage()
      await SaveIncidentDetails();
    }

    ZConsole('response', JSON.stringify(response));
  };

  const SaveInspection_FMD = async () => {
    ZCommon.ShowLoading(true);
    const body = {
      IncidentDescription: !isNullOrEmpty(description)
        ? description.replace(/\n/g, ' ')
        : description,
      IncidentTypeId: IncidentForm.incidentType.TypeID,

      IncidentNo: IncidentForm.incidentNo,
      SevirityId: IncidentForm.incidentServerity.TypeID,
      CausedById: IncidentForm.incidentCauseType.TypeID,
      Baseunitid: IncidentForm.ReportingLevelBaseUnit,
      Subzone:
        IncidentForm.SubZone.SubZoneId !== null
          ? IncidentForm.SubZone.SubZoneId
          : '0',
      Location: location,
      ClientContractId: IncidentForm.Contract.Id,
    };

    ZConsole('Body', JSON.stringify(body));

    const response = await apiSaveInspectionFMD(body);
    if (response && response.Status === 'true') {
      inspectionId = response.InspectionID;

      // ZCommon.ShowSnack('Incident successfully submitted')

      // VaildationImage()
      await SaveIncidentDetails();
    }

    ZConsole('response', JSON.stringify(response));
  };

  const SaveIncidentDetails = async () => {
    ZConsole('Section Structure', JSON.stringify(sectionStructure));

    if (Object.keys(sectionStructure).length > 0) {
      var params = {};
      for (let kee in sectionStructure) {
        const Fields = sectionStructure[kee];
        for (let kee2 in Fields) {
          params = {
            incidentId: inspectionId,
            sectionId: kee,
            fieldId: kee2,
            value: Fields[kee2],
          };

          ZConsole('Fields Values', params);
          const response = await apiSaveIncidentDetails(params);
          if (response && response.Status === 'true') {
          }
        }
      }
    }

    await VaildationImage();
  };

  const VaildationImage = async () => {
    if (imgList.length < 1) {
      ZCommon.ShowLoading(false);
      await onBack();
      return 0;
    } else {
      submitMedia();
    }
  };

  const onBack = async () => {
    ZCommon.ShowSnack('Incident successfully submitted');
    navigateAndSimpleReset('Main');
  };

  const loadIncidentType = async () => {
    ZCommon.ShowLoading(true);
    const response = await apiGetIncidentType();
    if (response && response.Status === 'true') {
      const arr = response?.IncidentType_Details?.length;
      if (arr) {
        setIncidentType(response?.IncidentType_Details);
      }
    }

    await loadIncidentCauseType();
    await loadSeverityType();

    ZCommon.ShowLoading(false);
  };

  const loadIncidentNo = async TypeId => {
    ZCommon.ShowLoading(true);
    const body = {
      IncidentTypeId: TypeId,
    };
    const response = await apiGetIncidentNo(body);

    if (response && response.Status === 'true') {
      IncidentForm.incidentNo = response.IncidentNo;
    }

    await loadIncidentSection(TypeId);
  };

  const loadIncidentSection = async TypeId => {
    setrawSection([]);
    const body = {
      IncidentTypeId: TypeId,
    };
    const response = await apiGetSectionStructure(body);

    if (response && response.Status === 'true') {
      const arr = response?.Section_Details?.length;
      if (arr) {
        setrawSection(response?.Section_Details);

        const obj = {};

        for (let ele of response.Section_Details) {
          if (ele.Fields && ele.Fields.length) {
            obj[ele.SectionID] = {};

            ele.Fields.forEach(ele2 => {
              obj[ele.SectionID][ele2.FieldID] = '';
            });
          }
        }

        setSectionStructure(obj);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const loadIncidentCauseType = async () => {
    const response = await apiGetIncidentCauseType();
    if (response && response.Status === 'true') {
      const arr = response?.ServiceGroup_Details?.length;
      if (arr) {
        setincidentCauseType(response?.ServiceGroup_Details);
      }
    }
  };
  const loadSeverityType = async () => {
    const response = await apiGetSeverityType();
    if (response && response.Status === 'true') {
      const arr = response?.ServiceGroup_Details?.length;
      if (arr) {
        setSeverityType(response?.ServiceGroup_Details);
      }
    }
  };

  const submitMedia = async () => {
    img_count_uploaded = 0;

    for (let i = 0; i < imgList.length; i++) {
      const fileUri = imgList[i]['uri'];
      const imageDateTime = imgList[i]['imageDateTime'];
      const fileName = imgList[i]['fileName'];
      const fileTypes = imgList[i]['type'];
      const ftype = imgList[i]['ftype'];
      const fileSize = imgList[i]['fileSize'];

      ReactNativeBlobUtil.fetch(
        'POST',
        Config.Security_URL + EndPoints.postImageAPI,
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
            SavePhotoDetails(imageDateTime, ftype, fileSize);
          }
        })
        .catch(err => {
          ZConsole('Submit Media Error', err);
        });
    }
  };

  const SavePhotoDetails = async (fName, ftype, fsize) => {
    const params = {
      incidentId: inspectionId,
      fileName: fName,
      issueDate: moment().format('yyyy-MM-DD'),
      fileSize: fsize,
      fileType: ftype,
    };
    const response = await apiSaveDocuments(params);
    ZConsole('SavePhotoDetails ', JSON.stringify(response));
    if (response && response.Status === 'true') {
      img_count_uploaded = img_count_uploaded + 1;
      if (img_count_uploaded === imgList.length) {
        for (let i = 0; i < imgList.length; i++) {
          const fileUri = imgList[i]['uri'];
          is_DeleteFile(fileUri);
        }
        await onBack();
      }
    }
    ZCommon.ShowLoading(false);
  };

  const renderSection = ({ item }) => {
    const arr = item.Fields;
    return (
      <View
        style={{
          backgroundColor: colors.button,
          paddingVertical: 10,
          marginVertical: 5,
          borderRadius: 5,
          borderColor: colors.button,
          borderWidth: 1,
        }}
      >
        <ZText
          style={{
            fontSize: 18,
            color: colors.white,
            paddingHorizontal: 10,
            marginVertical: 5,
          }}
        >
          {item.SectionName}
        </ZText>

        {arr && arr.length
          ? arr.map(ele => (
              <View key={ele.key} style={styles.inputs}>
                <TextInput
                  style={{
                    fontFamily: Config.font.regular,
                    color: colors.black,
                  }}
                  placeholderTextColor={'gray'}
                  onChangeText={txt => {
                    const obj = { ...sectionStructure };
                    obj[item.SectionID][ele.FieldID] = txt;
                    setSectionStructure(obj);
                  }}
                  placeholder={ele.FieldName}
                />
              </View>
            ))
          : null}
      </View>
    );
  };

  /* initials the APi Call */
  const PageData = async () => {
    await loadIncidentType();
  };

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener('focus', () => {
      if (IncidentForm.isEnabled) {
        const Cliend_Details =
          IncidentForm.Customer.ClientName +
          ' / ' +
          IncidentForm.Contract.ContractName;

        ZConsole('Cliend_Details ', Cliend_Details);
        ZConsole('IncidentForm.ReportingLevel ', IncidentForm.ReportingLevel);

        //   IncidentForm.LocationLevel.LocationTypeDescription

        if (IncidentForm.ReportingLevel.Id === '1') {
          ZConsole('From 1');
          const Locations =
            Cliend_Details + ' / ' + IncidentForm.building.PropertyName;

          setlocation(Locations);
          setincidentLocation(Locations);
        } else if (IncidentForm.ReportingLevel.Id === '2') {
          ZConsole('From 2');
          const Locations =
            Cliend_Details +
            ' / ' +
            IncidentForm.Property.PropertyName +
            ' / ' +
            IncidentForm.ZoneGroup.ZoneGroupName;
          setlocation(Locations);
          setincidentLocation(Locations);
        } else if (IncidentForm.ReportingLevel.Id === '3') {
          ZConsole('From 3');
          const Locations =
            Cliend_Details +
            ' / ' +
            IncidentForm.Property.PropertyName +
            ' / ' +
            IncidentForm.ZoneGroup.ZoneGroupName +
            ' / ' +
            IncidentForm.Zone.ZoneName;

          setlocation(Locations);
          setincidentLocation(Locations);
        } else if (IncidentForm.ReportingLevel.Id === '4') {
          ZConsole('From 4');
          const Locations =
            Cliend_Details +
            ' / ' +
            IncidentForm.Property.PropertyName +
            ' / ' +
            IncidentForm.ZoneGroup.ZoneGroupName +
            ' / ' +
            IncidentForm.Zone.ZoneName +
            ' / ' +
            IncidentForm.SubZone.SubZoneName;

          setlocation(Locations);
          setincidentLocation(Locations);
        } else if (IncidentForm.ReportingLevel.Id === '5') {
          var Locations_base = '';

          if (!checkValidString(IncidentForm.SubUnit.SubBaseUnitName)) {
            Locations_base =
              Cliend_Details +
              ' / ' +
              IncidentForm.Property.PropertyName +
              ' / ' +
              IncidentForm.ZoneGroup.ZoneGroupName +
              ' / ' +
              IncidentForm.Zone.ZoneName +
              ' / ' +
              IncidentForm.SubZone.SubZoneName +
              ' / ' +
              IncidentForm.BaseUnit.BaseUnitName;
          } else {
            Locations_base =
              Cliend_Details +
              ' / ' +
              IncidentForm.Property.PropertyName +
              ' / ' +
              IncidentForm.ZoneGroup.ZoneGroupName +
              ' / ' +
              IncidentForm.Zone.ZoneName +
              ' / ' +
              IncidentForm.SubZone.SubZoneName +
              ' / ' +
              IncidentForm.BaseUnit.BaseUnitName +
              ' / ' +
              IncidentForm.SubUnit.SubBaseUnitName;
          }

          setlocation(Locations_base);
          setincidentLocation(Locations_base);
        }
      } else {
        setincidentLocation('Incident Location');
        setlocation('');
      }
    });
    return willFocusSubscription;
  }, [navigation]);

  useEffect(() => {
    IncidentForm.isEnabled = false;

    imgList = IncidentForm.imgList;

    ZConsole('Files Length ', IncidentForm.imgList.length);
    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        paddingHorizontal: 5,
        backgroundColor: colors.mainBackground,
      }}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingVertical: 10,
          paddingHorizontal: 10,
        }}
      >
        <ZFormField
          label={'Incident Type'}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              data={incidentType}
              labelField="TypeName"
              searchField="TypeName"
              valueField="TypeID"
              placeholder={'Incident Type'}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedIncType}
              onChange={item => {
                ZConsole('Incident Type', item);
                setselectedIncType(item);
                IncidentForm.incidentType = item;
                loadIncidentNo(item.TypeID);
              }}
            />
          }
        />

        <ZFormField
          label={'Incident Location'}
          mandatory={true}
          mb={10}
          valueField={
            <TouchableOpacity
              onPress={() => props.navigation.navigate('IncidentLocation')}
              style={{
                flexDirection: 'row',
                marginVertical: 5,
                borderColor: 'silver',
                borderWidth: 0.5,
                borderRadius: 5,
                paddingHorizontal: 5,
                backgroundColor: colors.textbackgroundclr,
                color: 'red',
                paddingVertical: 5,
              }}
            >
              <ZText
                placeholder={'Incident Location'}
                style={[
                  styles.placeholderStyles,
                  {
                    fontSize: 13,
                    color: location ? colors.black : colors.text2,
                    marginVertical: 5,
                    flex: 1,
                  },
                ]}
              >
                {incidentLocation}
              </ZText>
            </TouchableOpacity>
          }
        />

        <ZFormField
          label={'Incident Cause Type'}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={incidentCauseType}
              labelField="TypeName"
              searchField="TypeName"
              valueField="TypeID"
              placeholder={'Incident Cause Type'}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedIncCauseType}
              onChange={item => {
                ZConsole('Incident Cause Type', item);
                IncidentForm.incidentCauseType = item;
                setselectedIncCauseType(item);
              }}
            />
          }
        />

        <ZFormField
          label={'Incident Severity Type'}
          mandatory={true}
          mb={10}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              style={styles.dropdown}
              search
              data={severityType}
              labelField="TypeName"
              searchField="TypeName"
              valueField="TypeID"
              placeholder={'Incident Severity Type'}
              placeholderStyle={styles.placeholderStyles}
              itemTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
              }}
              searchPlaceholder="Search..."
              value={selectedSeverityType}
              onChange={item => {
                ZConsole('Incident Severity Type', item);
                IncidentForm.incidentServerity = item;
                setselectedSeverityType(item);
              }}
            />
          }
        />

        <ZFldTextBox2
          style={{ backgroundColor: colors.textbackgroundclr }}
          label={'Incident Description'}
          mandatory={true}
          onChangeText={setDescription}
          value={description}
          placeholder={'Type Description'}
        />

        <FlatList
          data={rawSection}
          renderItem={renderSection}
          keyExtractor={(item, index) => item.SectionID + '' + index}
        />
      </ScrollView>
      <SeperatorLine />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={'Submit'}
          onPress={() => Vaildation()}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  label: {
    color: colors.black,
  },
  activeColor: {
    color: colors.black,
  },
  dropdown: {
    height: 45,
    marginVertical: 3,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    fontFamily: Config.font.regular,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  inputs: {
    marginVertical: 3,
    marginHorizontal: 3,
    paddingHorizontal: 8,
    borderWidth: 0.5,
    borderColor: 'silver',
    borderRadius: 5,
    color: colors.black,
    backgroundColor: colors.mainBackground,
    fontFamily: Config.font.regular,
  },
});
