import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Dropdown } from 'react-native-element-dropdown';
import { ZText } from '@/Components/zComps';
import Zbox from '@/Config/Zbox';
import { colors, Config } from '@/Config';
import { ZAppButton, SeperatorLine, ZFormField } from '@/Components/appComps';
import {
  apiGetAreaGroupList,
  apiGetCustomer,
  apiGetLocation,
  apiGetCustomerContractbyunit,
  apiGetServiceGroup,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ZConsole, ZCommon, checkValidString } from '@/Services/zFunctions';
import NewRequest from '../NewRequest';

let clientId;
let MRNumber = 1;
let ServiceProviderId = 0;
let NR_item;
let NR_type;
let Workorderno;
let S_Area,
  S_Customer,
  S_Location,
  S_Contract,
  S_Balancecallout,
  S_isPhotoRestricted;
let S_AreaId;

let S_ClientId,
  S_SubCommunityId,
  S_ClientName,
  S_SubZoneId,
  S_ZoneId,
  S_ZoneGroupId,
  S_ZoneGroupName,
  S_BaseUnitCode,
  S_ClientCode;
let S_SubUnitId, S_SubUnitName;
let S_BaseUnitId, S_ClientContractId;
let S_IsBulkSignature,
  S_IsCustomerSignature,
  S_IsTechnicianSignature,
  S_IsRequesterNotAvailable;
export default CreateNewRequestWO = props => {
  ZConsole('Create New Request Loaded');
  const [nRType, setNRType] = useState();
  const [first, setfirst] = useState(false);
  const insets = useSafeAreaInsets();
  const [area, setArea] = useState([]);
  const [selectArea, setSelectArea] = useState({});
  const [customer, setCustomer] = useState([]);
  const [selectCustomer, setSelectCustomer] = useState({});
  const [unit, setUnit] = useState([]);
  const [selectUnit, setSelectUnit] = useState({});
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});
  const [balanceCallOut, setbalanceCallOut] = useState('0');

  const data = [
    { label: 'Item 1', value: '1' },
    { label: 'Item 2', value: '2' },
    { label: 'Item 3', value: '3' },
    { label: 'Item 4', value: '4' },
    { label: 'Item 5', value: '5' },
    { label: 'Item 6', value: '6' },
    { label: 'Item 7', value: '7' },
    { label: 'Item 8', value: '8' },
  ];

  const arrayPriority = [
    { name: 'P1' },
    { name: 'P2' },
    { name: 'P3' },
    { name: 'P4' },
  ];

  const loadAreaGroupList = async () => {
    ZCommon.ShowLoading(true);
    const params = {};
    const response = await apiGetAreaGroupList(params);
    ZConsole('loadAreaGroupList ', response);
    if (response && response.Message === 'Success') {
      const arr = response.AreaGroupType[0]?.GetAreaGroupList;
      if (arr) {
        setArea(arr);
      } /*  else {
        ZCommon.ShowSnack('No Data Found')
      } */
    }

    ZCommon.ShowLoading(false);
  };

  const LoadCustomer = async id => {
    setCustomer([]);
    setSelectCustomer('');
    setUnit([]);
    setSelectUnit('');
    setContract([]);
    setSelectContract('');
    setbalanceCallOut('0');
    ZCommon.ShowLoading(true);
    const params = {
      AreaId: id,
      WorkOrderId: 0,
    };
    const response = await apiGetCustomer(params);
    if (response && response.Message === 'Success') {
      const arr = response.Customers[0]?.Customerlist;
      if (arr) {
        setCustomer(arr);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }

    ZCommon.ShowLoading(false);
  };

  const LoadUnit = async props => {
    setUnit([]);
    setSelectUnit('');
    setContract([]);
    setSelectContract('');
    setbalanceCallOut('0');
    ZCommon.ShowLoading(true);
    ZConsole(props);
    const params = {
      SubCommunityId: props.SubCommunityId,
      ClientContractId: '',
      Clientid: props.Id,
      AreaId: clientId,
    };
    ZConsole('load unit', params);
    const response = await apiGetLocation(params);

    if (response && response.Message === 'Success') {
      const arr = response.Zones[0]?.ZoneList;
      if (arr) {
        setUnit(arr);
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }

    ZCommon.ShowLoading(false);
  };
  const LoadContract = async props => {
    setContract([]);
    setSelectContract('');
    setbalanceCallOut('0');
    ZCommon.ShowLoading(true);
    const params = {
      UnitId: props.BaseUnitId,
    };
    const response = await apiGetCustomerContractbyunit(params);
    if (
      response &&
      response.Message === 'Success' &&
      response.CustomerContracts[0]?.CustomerContract?.length
    ) {
      var arr = response.CustomerContracts[0]?.CustomerContract;
      ZConsole('Array ', arr);
      /*  arr = arr.map(obj => {
         const updatedObj = {
           ...obj,
           isPhotoRestricted: obj.isPhotoRestricted === 'False' ? false : true
         }
         return updatedObj
       })
       ZConsole('New Array ', arr) */

      setContract(arr);
    } else {
      ZCommon.ShowSnack('No Data Found');
    }
    ZCommon.ShowLoading(false);
  };

  const LoadServiceGroup = async props => {
    ZCommon.ShowLoading(true);
    const params = {
      ClientContractId: props.Id,
    };
    ZConsole('load Service', params);
    const response = await apiGetServiceGroup(params);
    if (response && response.Message === 'Success') {
      const arr = response.ServiceGroups[0]?.ServiceGroup;
      // setServiceGroup(arr)
    }
    ZCommon.ShowLoading(false);
  };

  const LoadPageData = async () => {
    //await loadAreaGroupList();
    await LoadCustomer();
    //   ZConsole('CreateNewRequest ', Zbox.CreateNewRequest)
    ZConsole('WOcount ', Zbox.CreateNewRequest.WOType);
    ZConsole('WOcount ', Zbox.CreateNewRequest.work_order_item);
    NewRequest.WOId = Zbox.CreateNewRequest.work_order_item.WOId;

    NR_type = Zbox.CreateNewRequest.WOType;

    setNRType(NR_type);
    if (Zbox.CreateNewRequest.WOType === 2) {
      NR_item = Zbox.CreateNewRequest.work_order_item;

      S_Area = NR_item.Area;
      S_AreaId = NR_item.AreaId;
      S_SubCommunityId = NR_item.PropertyId;
      S_ClientName = NR_item.ReceiptTo;
      S_ClientId = NR_item.ClientId;
      S_BaseUnitId = NR_item.BaseUnitId;
      S_ClientContractId = NR_item.ClientContractId;
      S_BaseUnitCode = NR_item.BaseUnitCode;
      S_ClientCode = NR_item.ClientCode;
      S_SubZoneId = NR_item.SubZoneId;
      S_ZoneId = NR_item.ZoneId;
      S_ZoneGroupId = NR_item.ZoneGroupId;
      S_SubUnitId = NR_item.SubBaseUnitId;
      S_Customer = NR_item.CustomerContract;
      S_Location = NR_item.Location;
      S_Contract = NR_item.ContractName + '-' + NR_item.ClientContractId;
      S_Balancecallout = NR_item.Balancecallout;
      S_isPhotoRestricted = NR_item.isPhotoRestricted;

      NewRequest.LocationLevel = {
        ActiveFlag: 'True',
        Id: NR_item.LocationTypeId,
        LocationType: NR_item.LocationTypeName,
        LocationTypeDescription: NR_item.LocationTypeDescription,
      };
      NewRequest.ReportedBy = {
        ContactName: NR_item.AssignedToName,
        MobileNumber: NR_item.AssignedToMobile,
      };

      if (!checkValidString(NR_item.IsTechnicianSignature.toString())) {
        S_IsTechnicianSignature = false;
      } else {
        S_IsTechnicianSignature = NR_item.IsTechnicianSignature;
      }

      if (!checkValidString(NR_item.IsCustomerSignature.toString())) {
        S_IsCustomerSignature = false;
      } else {
        S_IsCustomerSignature = NR_item.IsCustomerSignature;
      }

      if (!checkValidString(NR_item.IsBulkSignature.toString())) {
        S_IsBulkSignature = false;
      } else {
        S_IsBulkSignature = NR_item.IsBulkSignature;
      }

      if (!checkValidString(NR_item.IsRequesterNotAvailable.toString())) {
        S_IsRequesterNotAvailable = false;
      } else {
        S_IsRequesterNotAvailable = NR_item.IsRequesterNotAvailable;
      }

      setbalanceCallOut(S_Balancecallout);

      /*  {
            "ClientCode": "CA-85225",
            "ClientName": "Demo Client", ReceiptTo
            "Id": "8579", ClientId
            "SubCommunityId": "201" PropertyId
          }, */

      /* Area */
      setArea([
        {
          AreaGroupName: S_Area,
          id: S_AreaId,
        },
      ]);
      setSelectArea({
        AreaGroupName: S_Area,
        id: S_AreaId,
      });

      NewRequest.Area = {
        AreaGroupName: S_Area,
        id: S_AreaId,
      };

      /* Customer */
      setCustomer([
        {
          ClientCode: S_ClientCode,
          ClientName: S_ClientName,
          Id: S_ClientId,
          SubCommunityId: S_SubCommunityId,
        },
      ]);
      setSelectCustomer({
        ClientCode: S_ClientCode,
        ClientName: S_ClientName,
        Id: S_ClientId,
        SubCommunityId: S_SubCommunityId,
      });

      NewRequest.Customer = {
        ClientCode: S_ClientCode,
        ClientName: S_ClientName,
        Id: S_ClientId,
        SubCommunityId: S_SubCommunityId,
      };

      /* {
            "AreaId": "26",
            "AreaName": "Emirates Living",
            "BaseUnitCode": "7627",
            "BaseUnitId": "9321", BaseUnitId
            "BaseUnitName": "Villa 44",
            "ClientContractId": "9321",  BaseUnitId
            "PropertyId": "201",
            "PropertyName": "The Springs",
            "SubZoneId": "677",
            "SubZoneName": "Street 2",
            "ZoneId": "474",
            "ZoneName": "Springs 5"
          } */

      const Unit = {
        AreaId: S_AreaId,
        AreaName: S_Location,
        BaseUnitCode: S_BaseUnitCode,
        BaseUnitId: S_BaseUnitId,
        BaseUnitName: '',
        ClientContractId: S_ClientContractId,
        PropertyId: S_SubCommunityId,
        PropertyName: S_Location,
        SubZoneId: S_SubZoneId,
        SubZoneName: '',
        ZoneId: S_ZoneId,
        ZoneName: '',
        ZoneGroupId: S_ZoneGroupId,
        ZoneGroupName: '',
        SubBaseUnitId: S_SubUnitId,
        SubBaseUnitName: '',
      };

      ZConsole('Unit', JSON.stringify(Unit));

      /* Unit  */
      setUnit([
        {
          AreaId: S_AreaId,
          AreaName: S_Location,
          BaseUnitCode: S_BaseUnitCode,
          BaseUnitId: S_BaseUnitId,
          BaseUnitName: '',
          ClientContractId: S_ClientContractId,
          PropertyId: S_SubCommunityId,
          PropertyName: S_Location,
          SubZoneId: S_SubZoneId,
          SubZoneName: '',
          ZoneId: S_ZoneId,
          ZoneName: '',
        },
      ]);

      setSelectUnit({
        AreaId: S_AreaId,
        AreaName: S_Location,
        BaseUnitCode: S_BaseUnitCode,
        BaseUnitId: S_BaseUnitId,
        BaseUnitName: '',
        ClientContractId: S_ClientContractId,
        PropertyId: S_SubCommunityId,
        PropertyName: S_Location,
        SubZoneId: S_SubZoneId,
        SubZoneName: '',
        ZoneId: S_ZoneId,
        ZoneName: '',
      });

      NewRequest.Unit = Unit;
      /* Contract  */
      setContract([
        {
          Balancecallout: S_Balancecallout,
          ContractCode: '',
          ContractEndDate: '',
          ContractName: S_Contract,
          Id: S_ClientContractId,
          SubCommunityId: S_SubCommunityId,
          IsCustomerSignature: S_IsCustomerSignature,
          IsTechnicianSignature: S_IsTechnicianSignature,
          IsBulkSignature: S_IsBulkSignature,
          IsRequesterNotAvailable: S_IsRequesterNotAvailable,
        },
      ]);

      setSelectContract({
        Balancecallout: S_Balancecallout,
        ContractCode: '',
        ContractEndDate: '',
        ContractName: S_Contract,
        Id: S_ClientContractId,
        SubCommunityId: S_SubCommunityId,
        isPhotoRestricted: S_isPhotoRestricted,
        IsCustomerSignature: S_IsCustomerSignature,
        IsTechnicianSignature: S_IsTechnicianSignature,
        IsBulkSignature: S_IsBulkSignature,
        IsRequesterNotAvailable: S_IsRequesterNotAvailable,
      });

      NewRequest.Contract = {
        Balancecallout: S_Balancecallout,
        ContractCode: '',
        ContractEndDate: '',
        ContractName: S_Contract,
        Id: S_ClientContractId,
        SubCommunityId: S_SubCommunityId,
        isPhotoRestricted: S_isPhotoRestricted,
        IsCustomerSignature: S_IsCustomerSignature,
        IsTechnicianSignature: S_IsTechnicianSignature,
        IsBulkSignature: S_IsBulkSignature,
        IsRequesterNotAvailable: S_IsRequesterNotAvailable,
      };
    }
  };

  const Validation = () => {
    /*   if (Object.keys(selectArea).length == 0) {
      ZCommon.ShowSnack("Please fill Above Details ");
      return;
    } */

    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack('Please fill Client !');
      return;
    }
    if (Object.keys(selectUnit).length == 0) {
      ZCommon.ShowSnack('Please fill Unit !');
      return;
    }
    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack('Please fill Contract !');
      return;
    }
    props.navigation.navigate('CreateNewRequest2');
  };

  const formPress = () => {
    setNRType(1);
    setfirst(!first);
    setArea([]);
    setContract([]);
    setUnit([]);
    setCustomer([]);

    setSelectArea({});
    setSelectContract({});
    setSelectUnit({});
    setSelectCustomer({});

    //loadAreaGroupList();
  };

  React.useEffect(() => {
    ZConsole('NR_From', Zbox.NR_From);
    LoadPageData();
    //  ZConsole(moment().format('yyyy-MM-DD'))
  }, []);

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
      </View>
      <SeperatorLine style={{ marginHorizontal: -15 }} />

      <ScrollView>
        {/*   {nRType === 2 ? (
          <ZFormField
            label={"Area"}
            mandatory={true}
            valueField={
              <TouchableOpacity
                onPress={() => formPress()}
                style={{
                  flexDirection: "row",
                  marginVertical: 10,
                  borderColor: "silver",
                  borderWidth: 0.5,
                  borderRadius: 5,
                  paddingHorizontal: 5,
                  backgroundColor: colors.textbackgroundclr,
                  color: "red",
                  paddingVertical: 5,
                  //  alignItems:'center',
                }}
              >
                <ZText
                  style={[
                    styles.placeholderStyles,
                    {
                      //height: 30,
                      fontSize: 16,
                      //  color: colors.black,
                      marginVertical: 5,
                      flex: 1,
                    },
                  ]}
                >
                  {S_Area}
                </ZText>

                <View style={{ justifyContent: "center" }}>
                  <Ionicons
                    name="chevron-down-outline"
                    size={16}
                    color={"gray"}
                  />
                </View>
              </TouchableOpacity>
            }
          />
        ) : ( */}
        {/*    <ZFormField
          label={"Area"}
          mandatory={true}
          valueField={
            <Dropdown
              disable={!first}
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              data={area}
              labelField="AreaGroupName"
              valueField="id"
              placeholder={"Select Area"}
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
              value={selectArea.id}
              onChange={(item) => {
                ZConsole("OnClick");
                setNRType(1);
                clientId = item.id;
                LoadCustomer(item.id);
                NewRequest.Area = item;
                setSelectArea(item);
              }}
            />
          }
        /> */}
        {/*  )}
         */}
        <ZFormField
          label={'Client'}
          mandatory={true}
          valueField={
            <Dropdown
              disable={!first}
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
              valueField="Id"
              placeholder={'Select Client'}
              data={customer}
              value={selectCustomer.Id}
              onChange={item => {
                LoadUnit(item);
                NewRequest.Customer = item;
                setSelectCustomer(item);
              }}
            />
          }
        />

        <ZFormField
          label={'Unit'}
          mandatory={true}
          valueField={
            <Dropdown
              disable={!first}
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
              labelField="AreaName"
              valueField="AreaId"
              placeholder={'Select Unit'}
              data={unit}
              value={selectUnit.AreaId}
              onChange={item => {
                LoadContract(item);
                NewRequest.Unit = item;
                setSelectUnit(item);
              }}
            />
          }
        />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 10,
          }}
        >
          <View style={{ flexDirection: 'row' }}>
            <ZText
              style={{
                // color: colors.black + 'df',
                fontSize: 16,
                // fontWeight: 'bold',
              }}
            >
              Client Contract / Facility
            </ZText>
            <ZText
              style={{
                color: 'red',
                //fontSize: 16,
                // fontWeight: 'bold',
                paddindLeft: 5,
              }}
            >
              *
            </ZText>
          </View>
          {Config.IsTechAppCalloutApplicable ? (
            <ZText
              color2="t2"
              style={{
                // color: colors.text2,
                fontSize: 10,
              }}
            >
              {' '}
              {`BAL: ${balanceCallOut}`}{' '}
            </ZText>
          ) : null}
        </View>
        <Dropdown
          selectedTextStyle={styles.selectedStyle}
          style={styles.dropdown}
          search
          data={contract}
          labelField="ContractName"
          valueField="Id"
          //  placeholder={nRType === 1 ? 'Select Contract' : S_Contract}
          placeholder={'Select Client Contract / Facility'}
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
          value={selectContract.Id}
          dropdownPosition="top"
          onChange={item => {
            setbalanceCallOut(item.Balancecallout);
            ZConsole('Balance Call Out ', item.Balancecallout);
            LoadServiceGroup(item);
            NewRequest.Contract = item;
            setSelectContract(item);
          }}
        />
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
    //marginVertical: 3,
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
  selectedStyle: {
    color: colors.black,
    fontFamily: Config.font.regular,
  },
});
