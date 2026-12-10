import React, { useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import {
  ZAppButton,
  SeperatorLine,
  ZFormField,
  ZFldDropDown,
} from '@/Components/appComps';
import {
  apiGetCustomerContractbyunit,
  apiGetServiceGroup,
  apiGetZone,
  apiGetSubZone,
  apiGetBaseUnit,
  apiGetAsset,
  apiSubBaseUnitList,
} from '@/Services/getDBData';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ZConsole, ZCommon } from '@/Services/zFunctions';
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

export default CreateNewRequest1 = props => {
  const insets = useSafeAreaInsets();
  const [contract, setContract] = useState([]);

  const [isPhotoRestricted_flag, setIsPhotoRestricted_flag] = useState(
    NewRequest.PhotoRestricted,
  );
  const [selectContract, setSelectContract] = useState({});
  const [balanceCallOut, setbalanceCallOut] = useState('0');

  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState({});
  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  const [subUnit, setSubUnit] = useState([]);
  const [selectSubUnit, setSelectSubUnit] = useState({});

  const [subZoneEnable, setsubZoneEnable] = useState(false);
  const [baseUnitEnable, setBaseUnitEnable] = useState(false);
  const [subUnitEnable, setSubUnitEnable] = useState(false);

  /* Asset */
  const [asset, setAsset] = useState([]);
  const [selectAsset, setSelectAsset] = useState([]);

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

      /*    arr = arr.map(obj => {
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




  const LoadSubZoneList = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      ZoneId: id,
    };
    const response = await apiGetSubZone(params);
    if (response && response.SubZones[0]?.SubZone?.length) {
      const arr = response.SubZones[0]?.SubZone;
      if (arr) {
        setSubZone(arr);

        if (arr.length === 1) {
          NewRequest.SubZone = arr[0];
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.SubZone.isPhotoRestricted === 'True') {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }
          setSelectSubZone(arr[0]);
          if (NewRequest.LocationLevel.Id !== '4') {
            await LoadBaseUnit(arr[0].SubZoneId);
          }
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadBaseUnit = async id => {
    setBaseUnit([]);
    setSelectBaseUnit('');

    setContract([]);
    setSelectContract('');
    setbalanceCallOut('0');
    ZCommon.ShowLoading(true);
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiGetBaseUnit(params);
    if (response && response.BaseUnits[0]?.BaseUnit?.length) {
      const arr = response.BaseUnits[0].BaseUnit;
      if (arr) {
        setBaseUnit(arr);
        if (arr.length === 1) {
          NewRequest.BaseUnit = arr[0];
          baseUnitID = arr[0].BaseUnitId;
          NewRequest.ReportingLevelBaseUnit = arr[0].BaseUnitId;
          if (isPhotoRestricted_flag === false) {
            if (NewRequest.BaseUnit.isPhotoRestricted === 'True') {
              NewRequest.PhotoRestrictedLevel = arr[0];
              setIsPhotoRestricted_flag(true);
            }
          }

          setSelectBaseUnit(arr[0]);

          LoadContract(arr[0]);
        }
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadAsset = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Assetcode: 0,
      BaseUnitId: NewRequest.ReportingLevelBaseUnit,
      WotypeId: NewRequest.Contract.Id,
    };
    ZConsole('load Service', params);
    const response = await apiGetAsset(params);
    if (response && response?.Assets[0].Asset?.length) {
      const arr = response.Assets[0].Asset;
      setAsset(arr);
    } else {
      NewRequest.Asset = {
        Id: '0',
        AssetCode: '',
        AssetName: '',
      };

      //      ZCommon.ShowSnack('No Data Found')
    }
    ZCommon.ShowLoading(false);
  };

  const LoadPageData = async () => {
    setsubZoneEnable(true);
    setBaseUnitEnable(true);

    await LoadSubZoneList(NewRequest.Zone.Id);
  };

  /* --------------------------------------- */

  const Validation = () => {
    if (subZoneEnable) {
      if (Object.keys(selectSubZone).length == 0) {
        ZCommon.ShowSnack('Please fill Subzone !');
        return;
      }
    } else {
      NewRequest.SubZone = {
        SubZoneId: '0',
        SubZoneName: '0',
        BaseUnitId: '0',
        isPhotoRestricted: 'False',
      };
    }

    if (baseUnitEnable) {
      if (Object.keys(selectBaseUnit).length == 0) {
        ZCommon.ShowSnack('Please fill Baseunit !');
        return;
      }
    } else {
      NewRequest.BaseUnit = {
        BaseUnitCode: '0',
        BaseUnitId: '0',
        BaseUnitName: '',
        isPhotoRestricted: 'False',
      };
    }

    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack('Please fill Contract !');
      return;
    }

    if (Object.keys(selectAsset).length == 0) {
      NewRequest.Asset = {
        Id: '0',
        AssetCode: '',
        AssetName: '',
      };
    }

    ZConsole(
      'NewRequest.PhotoRestrictedLevel',
      NewRequest.PhotoRestrictedLevel,
    );

    NewRequest.PhotoRestricted = isPhotoRestricted_flag;
    ZConsole(
      'NewRequest.PhotoRestricted ',
      NewRequest.PhotoRestricted.toString(),
    );

    ZConsole('going to CreateNewRequest2');
    props.navigation.navigate('CreateNewRequest2');
  };

  React.useEffect(() => {
    LoadPageData();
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
        {subZoneEnable ? (
          <ZFormField
            mt={5}
            label={'SubZone'}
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
                labelField="SubZoneName"
                searchField="SubZoneName"
                valueField="SubZoneId"
                placeholder={'Select SubZone'}
                data={subZone}
                value={selectSubZone}
                onChange={item => {
                  NewRequest.SubZone = item;
                  NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                  if (isPhotoRestricted_flag === false) {
                    if (item.isPhotoRestricted === 'True') {
                      NewRequest.PhotoRestrictedLevel = item;
                      setIsPhotoRestricted_flag(true);
                    }
                  }
                  setSelectSubZone(item);
                  if (NewRequest.LocationLevel.Id !== '4') {
                    LoadBaseUnit(item.SubZoneId);
                  }
                }}
              />
            }
          />
        ) : null}

        {baseUnitEnable ? (
          <ZFormField
            mt={5}
            label={'Baseunit'}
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
                labelField="BaseUnitName"
                searchField="BaseUnitName"
                valueField="BaseUnitId"
                placeholder={'Select Baseunit'}
                data={baseUnit}
                value={selectBaseUnit}
                onChange={item => {
                  NewRequest.BaseUnit = item;
                  baseUnitID = item.BaseUnitId;
                  ZConsole('Selected BaseUnitId ', baseUnitID);
                  NewRequest.ReportingLevelBaseUnit = item.BaseUnitId;
                  if (isPhotoRestricted_flag === false) {
                    if (item.isPhotoRestricted === 'True') {
                      NewRequest.PhotoRestrictedLevel = item;
                      setIsPhotoRestricted_flag(true);
                    }
                  }

                  setSelectBaseUnit(item);

                  LoadContract(item);
                }}
              />
            }
          />
        ) : null}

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
              Contract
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
          searchField="ContractName"
          valueField="Id"
          //  placeholder={nRType === 1 ? 'Select Contract' : S_Contract}
          placeholder={'Select Contract'}
          inputSearchStyle={{
            color: colors.text1,
            fontFamily: Config.font.regular,
          }}
          placeholderStyle={styles.placeholderStyles}
          itemTextStyle={{
            color: colors.black,
            fontFamily: Config.font.regular,
          }}
          searchPlaceholder="Search..."
          value={selectContract}
          onChange={item => {
            setbalanceCallOut(item.Balancecallout);
            ZConsole('Balance Call Out ', item.Balancecallout);
            //  LoadServiceGroup(item)
            NewRequest.Contract = item;

            if (isPhotoRestricted_flag === false) {
              if (NewRequest.Contract.isPhotoRestricted === 'True') {
                NewRequest.PhotoRestrictedLevel = item;
                setIsPhotoRestricted_flag(true);
              }
            }

            setSelectContract(item);
            LoadAsset();
          }}
        />

        <ZFldDropDown
          mb={5}
          mt={5}
          ddSearchProp={'AssetName'}
          ddLabelProp={'AssetName'}
          ddValueProp={'Id'}
          label={'Asset (optional)'}
          mandatory={false}
          list={asset}
          value={selectAsset}
          placeholder={'Asset'}
          onChange={item => {
            NewRequest.Asset = item;

            ZConsole('Asset ', item);
            setSelectAsset(item);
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
    //  marginVertical: 3,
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
