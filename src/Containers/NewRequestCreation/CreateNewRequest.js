import React, { useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { colors, Config } from '@/Config';
import { ZAppButton, SeperatorLine, ZFormField } from '@/Components/appComps';
import {
  apiGetCustomer,
  apiGetPropertyNewRequest,
  apiGetZone,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ZConsole, ZCommon, isNullOrEmpty } from '@/Services/zFunctions';
import NewRequest from '../NewRequest';
let clientId;
let MRNumber = 1;
let Isself = 0;
let ServiceProviderId = 0;
let NR_item;
let NR_type;
let Workorderno;
let S_Area, S_Customer, S_Location, S_Contract, S_Balancecallout;
let S_AreaId;
let baseUnitID;
let S_ClientId,
  S_SubCommunityId,
  S_ClientName,
  S_SubZoneId,
  S_ZoneId,
  S_BaseUnitCode,
  S_ClientCode;
let S_BaseUnitId, S_ClientContractId;

export default CreateNewRequest = props => {
  const insets = useSafeAreaInsets();
  const { navigation } = props;
  const [area, setArea] = useState([]);
  const [selectArea, setSelectArea] = useState({});
  const [customer, setCustomer] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});

  const [isPhotoRestricted_flag, setIsPhotoRestricted_flag] = useState(false);

  const [buildingList, setBuildingList] = useState([]);
  const [selectBuilding, setSelectBuilding] = useState({});
  const [zone, setZone] = useState([]);
  const [selectZone, setSelectZone] = useState({});

  const [zoneGroup, setZoneGroup] = useState([]);
  const [selectZoneGroup, setSelectZoneGroup] = useState({});

  const [location, setLocation] = useState([]);
  const [selectLocation, setSelectLocation] = useState({});

  const [propertyEnable, setPropertyEnable] = useState(false);
  const [zoneGroupEnable, setZoneGroupEnable] = useState(false);
  const [zoneEnable, setZoneEnable] = useState(false);

  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});

  const [reportedBy, setReportedBy] = useState([]);
  const [selectedReportedBy, setSelectedReportedBy] = useState({});

  const [locationSearch, setLocationSearch] = useState([]);

  const [selectLocationSearch, setSelectLocationSearch] = useState({});

  const LoadCustomer = async id => {
    //ZCommon.ShowLoading(true);
    const params = {
      AreaId: '0',
      WorkOrderId: 0,
    };
    const response = await apiGetCustomer(params);
    if (response && response.Message === 'Success') {
      const arr = response.Customers[0]?.Customerlist;
      if (arr) {
        setCustomer(arr);

        if (arr.length === 1) {
          NewRequest.Customer = arr[0];
          setSelectCustomer(arr[0]);

          LoadPropertyList(arr[0].Id);
        }
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }

    // ZCommon.ShowLoading(false);
  };

  const LoadPropertyList = async id => {
    setBuildingList([]);
    setSelectBuilding({});



    setZone([]);
    setSelectZone({});

    const params = {
      AreaId: 0,
      IsSelf: Isself,
      ClientId: id,
      ClientContractId: '0',
    };

    ZConsole('LoadPropertyList ', params);
    const response = await apiGetPropertyNewRequest(params);
    if (response && response?.Properties[0]?.Property?.length) {
      const arr = response.Properties[0].Property;

      if (arr && arr.length) {
        setBuildingList(arr);
        if (arr.length === 1) {
          NewRequest.Property = arr[0];
          setSelectBuilding(arr[0]);
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.Property.isPhotoRestricted === 'True') {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }

          await LoadZoneList(arr[0].Id);
        }
      }
    }
  };

  const LoadZoneList = async id => {
    setZone([]);
    setSelectZone({});
   

    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response?.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
        if (arr.length === 1) {
          NewRequest.Zone = arr[0];
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.Zone.isPhotoRestricted === 'True') {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }
          setSelectZone(arr[0]);
        }
      }
    }
  };

  const LoadPageData = async () => {
    await LoadCustomer();

    setPropertyEnable(true);
    setZoneEnable(true);
  };

  /* --------------------------------------- */

  const Validation = () => {
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack('Please fill Client !');
      return;
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack('Please fill Property !');
      return;
    }

    if (zoneEnable) {
      if (Object.keys(selectZone).length == 0) {
        ZCommon.ShowSnack('Please fill Zone !');
        return;
      }
    } else {
      NewRequest.Zone = {
        Id: '0',
        ZoneName: '',
        BaseUnitId: '0',
        isPhotoRestricted: 'False',
      };
    }

    NewRequest.PhotoRestricted = isPhotoRestricted_flag;
    ZConsole(
      'NewRequest.PhotoRestricted ',
      NewRequest.PhotoRestricted.toString(),
    );
    props.navigation.navigate('CreateNewRequest1');
  };

  React.useEffect(() => {
    LoadPageData();
  }, []);

  React.useEffect(() => {
    const willFocusSubscription = navigation.addListener('focus', () => {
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
    });
    return willFocusSubscription;
  }, [navigation]);

  return (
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
            backgroundColor: '#D5D9DA',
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
            backgroundColor: '#D5D9DA',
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
            backgroundColor: '#D5D9DA',
            paddingVertical: 3,
            marginVertical: 10,
            borderRadius: 5,
            marginHorizontal: 10,
          }}
        />
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />

      <ScrollView>
        <ZFormField
          mt={5}
          label={'Client'}
          mandatory={true}
          valueField={
            <Dropdown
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
              labelField="ClientName"
              searchField="ClientName"
              valueField="Id"
              placeholder={'Select Client'}
              data={customer}
              value={selectCustomer.Id}
              onChange={item => {
                setBuildingList([]);
                setSelectBuilding({});

                setZone([]);
                setSelectZone({});

                NewRequest.Customer = item;
                setSelectCustomer(item);

                LoadPropertyList(item.Id);
              }}
            />
          }
        />

        {propertyEnable ? (
          <ZFormField
            mt={5}
            label={'Property'}
            mandatory={true}
            valueField={
              <Dropdown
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
                labelField="PropertyName"
                searchField="PropertyName"
                valueField="Id"
                placeholder={'Select Property'}
                data={buildingList}
                value={selectBuilding}
                onChange={item => {
                  NewRequest.Property = item;
                  setSelectBuilding(item);
                  NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                  if (isPhotoRestricted_flag === false) {
                    if (item.isPhotoRestricted === 'True') {
                      NewRequest.PhotoRestrictedLevel = item;
                      setIsPhotoRestricted_flag(true);
                    }
                  }

                  LoadZoneList(item.Id);
                }}
              />
            }
          />
        ) : null}

        {zoneEnable ? (
          <ZFormField
            mt={5}
            mb={10}
            label={'Zone'}
            mandatory={true}
            valueField={
              <Dropdown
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
                labelField="ZoneName"
                searchField="ZoneName"
                valueField="Id"
                placeholder={'Select Zone'}
                data={zone}
                value={selectZone}
               // dropdownPosition="top"
                onChange={item => {
                  NewRequest.Zone = item;
                  NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                  if (isPhotoRestricted_flag === false) {
                    if (item.isPhotoRestricted === 'True') {
                      NewRequest.PhotoRestrictedLevel = item;
                      setIsPhotoRestricted_flag(true);
                    }
                  }

                  setSelectZone(item);
                }}
              />
            }
          />
        ) : null}
      </ScrollView>

      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={'Continue'}
          onPress={() => {
            Validation();
          }}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    height: 45,
    //  marginVertical: 3,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    fontFamily: Config.font.regular,
  },
  dropdown2: {
    // marginVertical: 3,
    height: 45,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.white,
    color: 'red',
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
