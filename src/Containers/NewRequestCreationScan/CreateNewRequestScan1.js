import React, { useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { ZAppButton, SeperatorLine, ZFormField } from '@/Components/appComps';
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
import { ZConsole, ZCommon, checkValidString } from '@/Services/zFunctions';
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
  S_PropertyName,
  S_SubZoneName,
  S_ZoneId,
  S_BaseUnitCode,
  S_ClientCode;
let S_BaseUnitId, S_BaseUnitName, S_ClientContractId;
let S_SubUnitId, S_SubUnitName;
let S_isPhotoRestricted, S_ContractEndDate, S_ContractName, S_ContractCode;

export default CreateNewRequest1 = props => {
  const { isFrom } = props.route.params;
  const { fromItem } = props.route.params;
  const { firsts } = props.route.params;
  const { nRTypes } = props.route.params;
  const insets = useSafeAreaInsets();
  const [first, setfirst] = useState(firsts);
  const [nRType, setNRType] = useState(nRTypes);
  const [contract, setContract] = useState([]);
  const [selectContract, setSelectContract] = useState({});
  const [balanceCallOut, setbalanceCallOut] = useState('0');

  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState({});
  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  const [subUnit, setSubUnit] = useState([]);
  const [selectSubUnit, setSelectSubUnit] = useState({});

  /* Asset */
  const [asset, setAsset] = useState([]);
  const [selectAsset, setSelectAsset] = useState([]);
  const [enableAsset, setenableAsset] = useState(false);

  const [subZoneEnable, setsubZoneEnable] = useState(false);
  const [baseUnitEnable, setBaseUnitEnable] = useState(false);
  const [subUnitEnable, setSubUnitEnable] = useState(false);

  ZConsole('nRTypes 2 ', nRTypes);
  // ZConsole('fromItem 2 ', fromItem)

  const LoadContract = async props => {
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

      /* arr = arr.map(obj => {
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

  const LoadZoneList = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      SubCommunityId: id,
    };
    const response = await apiGetZone(params);
    if (response && response.Zones[0]?.Zone?.length) {
      const arr = response.Zones[0]?.Zone;
      if (arr) {
        setZone(arr);
      }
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
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadBaseUnit = async id => {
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
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadSubBaseUnit = async id => {
    setSubUnit([]);
    setSelectSubUnit('');
    ZCommon.ShowLoading(true);
    const params = {
      BaseUnitId: id,
      IsHIM: false,
    };
    const response = await apiSubBaseUnitList(params);
    if (response && response.SubBaseUnitList?.length) {
      const arr = response.SubBaseUnitList;
      if (arr) {
        setSubUnit(arr);
      }
    }
    ZCommon.ShowLoading(false);
  };

  const LoadAsset = async () => {
    ZCommon.ShowLoading(true);
    const params = {
      Assetcode: 0,
      BaseUnitId: NewRequest.BaseUnit.BaseUnitId,
      WotypeId: NewRequest.Contract.Id,
    };
    ZConsole('load Service', params);
    const response = await apiGetAsset(params);

    if (response && response?.Assets[0]?.Asset?.length) {
      const arr = response.Assets[0]?.Asset;

      const isValuePresent = arr.some(obj => obj.Id === fromItem.Id);

      if (isFrom === 1) {
        if (!first) {
          if (isValuePresent) {
            setAsset(arr);
          }
        } else {
          setAsset(arr);
        }
      } else {
        setAsset(arr);
      }
    } else {
      NewRequest.Asset = {
        Id: '0',
        AssetCode: '',
        AssetName: '',
      };
    }

    ZCommon.ShowLoading(false);
  };
  const LoadPageData = async () => {
    await LoadSubZoneList(NewRequest.Zone.Id);
  };

  const Validation = () => {
    if (Object.keys(selectSubZone).length == 0) {
      ZCommon.ShowSnack('Please fill SubZone ');
      return;
    }

    if (Object.keys(selectBaseUnit).length == 0) {
      ZCommon.ShowSnack('Please fill Base Unit !');
      return;
    }
    if (Config.CompanyType === 'FMD') {
      /*  if (Object.keys(selectSubUnit).length == 0) {
              ZCommon.ShowSnack("Please fill Sub Unit !");
              return;
            } */
      if (Object.keys(selectSubUnit).length == 0) {
        NewRequest.SubUnit = {
          SubBaseUnitId: '0',
          SubBaseUnitName: '',
        };
      }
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

    ZConsole('going to CreateNewRequest2');
    // props.navigation.navigate('CreateNewRequest2')

    props.navigation.navigate('CreateNewRequest2', {
      fromItem: fromItem,
      isFrom: isFrom,
      firsts: firsts,
      nRTypes: nRType,
    });
  };

  const all_level_check = () => {
    level_subZone();
    level_baseUnit();
    level_subUnit();
  };

  const level_subZone = () => {
    setsubZoneEnable(true);
  };

  const level_baseUnit = () => {
    setBaseUnitEnable(true);
  };

  const level_subUnit = () => {
    setSubUnitEnable(true);
  };

  const disable_sub_zone = () => {
    setsubZoneEnable(false);
  };

  const disable_base_unit = () => {
    setBaseUnitEnable(false);
  };

  const disable_sub_unit = () => {
    setSubUnitEnable(false);
  };

  /* --------------------------------------- */

  React.useEffect(() => {
    if (isFrom === 1) {
      S_Area = fromItem.AreaName;
      S_AreaId = fromItem.AreaId;
      S_SubCommunityId = fromItem.PropertyId;
      S_PropertyName = fromItem.PropertyName;
      S_ClientName = fromItem.ClientName;
      S_ClientId = fromItem.ClientId;
      S_ClientCode = fromItem.ClientCode;
      S_ClientContractId = fromItem.ClientContractId;
      S_BaseUnitCode = '';
      S_BaseUnitId = fromItem.BaseUnitId;
      S_BaseUnitName = fromItem.BaseUnitName;

      S_SubUnitId = fromItem.SubBaseUnitId;
      S_SubUnitName = fromItem.SubBaseUnitName;

      S_SubZoneName = fromItem.SubZoneName;
      S_SubZoneId = fromItem.SubZoneId;
      S_ZoneId = fromItem.ZoneId;
      // S_ZoneName = fromItem.ZoneName
      S_Customer = fromItem.ContractName;
      S_isPhotoRestricted = fromItem.isPhotoRestricted;
      S_ContractCode = fromItem.ContractCode;
      S_ContractEndDate = fromItem.ContractEndDate;

      setAsset([NewRequest.Asset]);
      setSelectAsset(NewRequest.Asset);
      setenableAsset(true);
    } else {
      S_Area = fromItem.AreaName;
      S_AreaId = fromItem.AreaId;
      S_SubCommunityId = fromItem.propertyid;
      S_PropertyName = fromItem.propertyname;

      S_ClientName = fromItem.ClientName; //
      S_ClientId = fromItem.ClientId;
      S_ClientCode = fromItem.ClientCode; //
      S_ClientContractId = fromItem.ClientContractId;

      S_BaseUnitCode = fromItem.baseunitcode;
      S_BaseUnitId = fromItem.baseunitid;
      S_BaseUnitName = fromItem.baseunitname;

      S_SubUnitId = fromItem.SubBaseUnitId;
      S_SubUnitName = fromItem.SubBaseUnitName;

      S_SubZoneName = fromItem.SubZoneName;
      S_SubZoneId = fromItem.SubZoneId;

      S_ZoneId = fromItem.Zoneid;
      //S_ZoneName = fromItem.Zonename

      S_Customer = fromItem.ContractName;
      S_isPhotoRestricted = fromItem.isPhotoRestricted;
      S_ContractCode = '';
      S_ContractEndDate = '';

      LoadAsset();
      // setenableAsset(false);
    }

    if (!checkValidString(fromItem.IsTechnicianSignature)) {
      S_IsTechnicianSignature = 'False';
    } else {
      S_IsTechnicianSignature = fromItem.IsTechnicianSignature;
    }

    if (!checkValidString(fromItem.IsCustomerSignature)) {
      S_IsCustomerSignature = 'False';
    } else {
      S_IsCustomerSignature = fromItem.IsCustomerSignature;
    }

    if (!checkValidString(fromItem.IsBulkSignature)) {
      S_IsBulkSignature = 'False';
    } else {
      S_IsBulkSignature = fromItem.IsBulkSignature;
    }

    if (nRType === 2) {
      setSubZone([
        {
          SubZoneId: S_SubZoneId,
          SubZoneName: S_SubZoneName,
        },
      ]);

      setSelectSubZone({
        SubZoneId: S_SubZoneId,
        SubZoneName: S_SubZoneName,
      });
      NewRequest.SubZone = {
        SubZoneId: S_SubZoneId,
        SubZoneName: S_SubZoneName,
      };

      setBaseUnit([
        {
          BaseUnitCode: '',
          BaseUnitId: S_BaseUnitId,
          BaseUnitName: S_BaseUnitName,
        },
      ]);

      setSelectBaseUnit({
        BaseUnitCode: '',
        BaseUnitId: S_BaseUnitId,
        BaseUnitName: S_BaseUnitName,
      });

      NewRequest.BaseUnit = {
        BaseUnitCode: '',
        BaseUnitId: S_BaseUnitId,
        BaseUnitName: S_BaseUnitName,
      };

      setSubUnit([
        {
          SubBaseUnitId: S_SubUnitId,
          SubBaseUnitName: S_SubUnitName,
        },
      ]);

      setSelectSubUnit({
        SubBaseUnitId: S_SubUnitId,
        SubBaseUnitName: S_SubUnitName,
      });

      NewRequest.SubUnit = {
        SubBaseUnitId: S_SubUnitId,
        SubBaseUnitName: S_SubUnitName,
      };

      // LoadContract(NewRequest.BaseUnit)

      NewRequest.Contract = {
        Balancecallout: '',
        ContractCode: S_ContractCode,
        ContractEndDate: S_ContractEndDate,
        ContractName: S_Customer,
        Id: S_ClientContractId,
        SubCommunityId: S_SubCommunityId,
        isPhotoRestricted: S_isPhotoRestricted,
        IsCustomerSignature: S_IsCustomerSignature,
        IsTechnicianSignature: S_IsTechnicianSignature,
        IsBulkSignature: S_IsBulkSignature,
      };

      setContract([
        {
          Balancecallout: '',
          ContractCode: S_ContractCode,
          ContractEndDate: S_ContractEndDate,
          ContractName: S_Customer,
          Id: S_ClientContractId,
          SubCommunityId: S_SubCommunityId,
          isPhotoRestricted: S_isPhotoRestricted,
          IsCustomerSignature: S_IsCustomerSignature,
          IsTechnicianSignature: S_IsTechnicianSignature,
          IsBulkSignature: S_IsBulkSignature,
        },
      ]);

      setSelectContract({
        Balancecallout: '',
        ContractCode: S_ContractCode,
        ContractEndDate: S_ContractEndDate,
        ContractName: S_Customer,
        Id: S_ClientContractId,
        SubCommunityId: S_SubCommunityId,
        isPhotoRestricted: S_isPhotoRestricted,
        IsCustomerSignature: S_IsCustomerSignature,
        IsTechnicianSignature: S_IsTechnicianSignature,
        IsBulkSignature: S_IsBulkSignature,
      });

      all_level_check();

      if (Config.CompanyType === 'FMD') {
        if (
          NewRequest.LocationLevel.Id === '1' ||
          NewRequest.LocationLevel.Id === '2' ||
          NewRequest.LocationLevel.Id === '3'
        ) {
          disable_sub_zone();
          disable_base_unit();
          disable_sub_unit();
        } else if (NewRequest.LocationLevel.Id === '4') {
          disable_base_unit();
          disable_sub_unit();
        } else if (NewRequest.LocationLevel.Id === '5') {
          if (!checkValidString(S_SubUnitId)) {
            disable_sub_unit();
          } else {
            level_subUnit();
          }
        }
      } else {
        setsubZoneEnable(true);
        setBaseUnitEnable(true);
      }
    } else {
      LoadPageData();
    }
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
                labelField="SubZoneName"
                searchField="SubZoneName"
                valueField="SubZoneId"
                placeholder={'Select SubZone'}
                data={subZone}
                value={selectSubZone}
                onChange={item => {
                  LoadBaseUnit(item.SubZoneId);
                  NewRequest.SubZone = item;
                  setSelectSubZone(item);
                }}
              />
            }
          />
        ) : null}
        {baseUnitEnable ? (
          <ZFormField
            mt={5}
            label={'Base Unit'}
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
                labelField="BaseUnitName"
                searchField="BaseUnitName"
                valueField="BaseUnitId"
                placeholder={'Select Base Unit'}
                data={baseUnit}
                value={selectBaseUnit}
                onChange={item => {
                  NewRequest.BaseUnit = item;
                  baseUnitID = item.BaseUnitId;
                  ZConsole('Selected BaseUnitId ', baseUnitID);
                  setSelectBaseUnit(item);
                  LoadContract(item);
                  if (Config.CompanyType === 'FMD') {
                    LoadSubBaseUnit(item.BaseUnitId);
                  }
                }}
              />
            }
          />
        ) : null}
        {Config.CompanyType === 'FMD' ? (
          subUnitEnable ? (
            <ZFormField
              mt={5}
              label={'Sub Unit (optional)'}
              mandatory={false}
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
                  labelField="SubBaseUnitName"
                  searchField="SubBaseUnitName"
                  valueField="SubBaseUnitId"
                  placeholder={'Select Sub Unit'}
                  data={subUnit}
                  value={selectSubUnit}
                  onChange={item => {
                    NewRequest.SubUnit = item;
                    setSelectSubUnit(item);
                  }}
                />
              }
            />
          ) : null
        ) : null}

        {Config.CompanyType === 'FMC' ? (
          <>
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
              {!first ? null : Config.IsTechAppCalloutApplicable ? (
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
              disable={!first}
              selectedTextStyle={styles.selectedStyle}
              style={styles.dropdown}
              search
              data={contract}
              inputSearchStyle={{
                color: colors.text1,
                fontFamily: Config.font.regular,
              }}
              labelField="ContractName"
              searchField="ContractName"
              valueField="Id"
              //  placeholder={nRType === 1 ? 'Select Contract' : S_Contract}
              placeholder={'Select Contract'}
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
                setSelectContract(item);
                LoadAsset();
              }}
            />
          </>
        ) : null}
        <ZFormField
          label={'Asset (optional)'}
          mt={5}
          valueField={
            <Dropdown
              disable={enableAsset}
              selectedTextStyle={{
                color: isFrom === '1' ? colors.text2 : colors.black,
                fontFamily: Config.font.regular,
              }}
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
              labelField="AssetName"
              searchField="AssetName"
              valueField="Id"
              placeholder={'Select Asset'}
              dropdownPosition="top"
              data={asset}
              value={selectAsset}
              onChange={item => {
                NewRequest.Asset = item;

                ZConsole('Asset ', item);
                setSelectAsset(item);
              }}
            />
          }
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
    // marginVertical: 3,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    paddingVertical: 12,
  },
  placeholderStyles: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  selectedStyle: {
    color: colors.text2,
    fontFamily: Config.font.regular,
  },
});
