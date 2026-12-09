import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { colors, Config } from '@/Config';
import {
  ZAppButton,
  SeperatorLine,
  ZFormField,
  ZFldTextBox2,
} from '@/Components/appComps';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ZConsole, ZCommon, isNullOrEmpty } from '@/Services/zFunctions';
import NewRequest from '../NewRequest';
import { Modal, Provider, Portal } from 'react-native-paper';
import {
  apiCustomer_FMD,
  apiCustomerContractNew_FMD,
  apiLocationLevel_FMD,
  apiLocationSearch_FMD,
  apiPropertyNew_FMD,
  apiZoneGroupList_FMD,
  apiZoneByZoneGroupId_FMD,
  apiSubZone_FMD,
  apiBaseUnit_FMD,
  apiSubBaseUnitList_FMD,
} from '@/Services/getDBData';
import IncidentForm from './IncidentForm';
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

  const [subZone, setSubZone] = useState([]);
  const [selectSubZone, setSelectSubZone] = useState({});
  const [baseUnit, setBaseUnit] = useState([]);
  const [selectBaseUnit, setSelectBaseUnit] = useState({});

  const [subUnit, setSubUnit] = useState([]);
  const [selectSubUnit, setSelectSubUnit] = useState({});

  const [subZoneEnable, setsubZoneEnable] = useState(false);
  const [baseUnitEnable, setBaseUnitEnable] = useState(false);
  const [subUnitEnable, setSubUnitEnable] = useState(false);

  const [locationdescription, setLocationDescription] = useState('');

  const [issuedescription, setIssueDescription] = useState('');

  const LoadCustomer = async () => {
    const params = {
      AreaId: '0',
      WorkOrderId: 0,
    };
    const response = await apiCustomer_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response?.Customerlist;
      if (arr) {
        setCustomer(arr);

        if (arr.length === 1) {
          IncidentForm.Customer = arr[0];
          setSelectCustomer(arr[0]);

          await LoadContract();
        }
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };

  const LoadContract = async () => {
    setContract([]);
    setSelectContract('');
    setIsPhotoRestricted_flag(false);

    const params = {
      CustomerId: IncidentForm.Customer.Id,
    };

    const response = await apiCustomerContractNew_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.CustomerContractNewList;
      if (arr) {
        setContract(arr);

        if (arr.length === 1) {
          IncidentForm.Contract = arr[0];
          setSelectContract(arr[0]);
          await LoadPropertyList(IncidentForm.Customer.Id);
          await LoadLocationLevel();
        }
      } else {
        ZCommon.ShowSnack('No Data Found');
      }
    }
  };

  const LoadLocationLevel = async () => {
    const params = {};
    const response = await apiLocationLevel_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.LocationLevel;
      if (arr) {
        const defaultSelected = arr.find(
          item => item.DefaultSelected === 'True',
        );
        setLocation(arr);

        if (defaultSelected?.DefaultSelected === 'True') {
          setSelectLocation(defaultSelected);
          IncidentForm.LocationLevel = defaultSelected;
          IncidentForm.ReportingLevel = defaultSelected;
          LocationLevelValidation(defaultSelected.Id);
          LoadLocationSearch(defaultSelected.Id);
        }
      }
    }
  };

  const LoadLocationSearch = async id => {
    IncidentForm.IsfromLocationSearch = false;
    setLocationSearch([]);

    const params = {
      LocationTypeId: id,
      ClientContractId: IncidentForm.Contract.Id,
      AreaId: '0',
    };
    const response = await apiLocationSearch_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.LocationDetailsSearch;
      if (arr) {
        setLocationSearch(arr);
      }
    }
  };

  const LoadPropertyList = async id => {
    setBuildingList([]);
    setSelectBuilding({});

    setZoneGroup([]);
    setSelectZoneGroup({});

    setZone([]);
    setSelectZone({});

    const params = {
      AreaId: 0,
      IsSelf: Isself,
      ClientId: id,
      ClientContractId: IncidentForm.Contract.Id,
    };

    ZConsole('LoadPropertyList ', params);
    const response = await apiPropertyNew_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.Property;

      if (arr && arr.length) {
        setBuildingList(arr);
        if (arr.length === 1) {
          IncidentForm.Property = arr[0];
          setSelectBuilding(arr[0]);
          IncidentForm.ReportingLevelBaseUnit = arr[0].BaseUnitId;

          if (IncidentForm.LocationLevel.Id !== '1') {
            await LoadZoneGroupList(arr[0].Id);
          }
        }
      }
    }
  };

  const SearchProperty = async id => {
    const params = {
      AreaId: 0,
      IsSelf: Isself,
      ClientId: id,
      ClientContractId: IncidentForm.Contract.Id,
    };

    ZConsole('LoadPropertyList ', params);
    const response = await apiPropertyNew_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.Property;

      if (arr && arr.length) {
        setBuildingList(arr);
      }
    }
  };

  const LoadZoneGroupList = async id => {
    setZoneGroup([]);
    setSelectZoneGroup({});

    setZone([]);
    setSelectZone({});

    const params = {
      PropertyId: id,
    };
    const response = await apiZoneGroupList_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.ZoneGroupList;
      if (arr) {
        setZoneGroup(arr);
        if (arr.length === 1) {
          IncidentForm.ZoneGroup = arr[0];
          IncidentForm.ReportingLevelBaseUnit = arr[0].BaseUnitId;

          setSelectZoneGroup(arr[0]);

          if (IncidentForm.LocationLevel.Id !== '2') {
            await LoadZoneByZoneGroupId(arr[0].ZoneGroupId);
          }
        }
      }
    }
  };

  const SearchZoneGroup = async id => {
    const params = {
      PropertyId: id,
    };
    const response = await apiZoneGroupList_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.ZoneGroupList;
      if (arr) {
        setZoneGroup(arr);
      }
    }
  };
  const LoadZoneByZoneGroupId = async id => {
    setZone([]);
    setSelectZone({});

    const params = {
      SubCommunityId: IncidentForm.Property.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneByZoneGroupId_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response?.Zone;
      if (arr) {
        setZone(arr);

        if (arr.length === 1) {
          IncidentForm.Zone = arr[0];
          IncidentForm.ReportingLevelBaseUnit = arr[0].BaseUnitId;

          setSelectZone(arr[0]);

          if (IncidentForm.LocationLevel.Id !== '3') {
            await LoadSubZoneList(IncidentForm.Zone.Id);
          }
        }
      }
    }
  };

  const SearchZoneByZoneGroupId = async id => {
    const params = {
      SubCommunityId: IncidentForm.Property.Id,
      ZoneGroupId: id,
    };
    const response = await apiZoneByZoneGroupId_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response?.Zone;
      if (arr) {
        setZone(arr);
      }
    }
  };

  const LoadSubZoneList = async id => {
    const params = {
      ZoneId: id,
    };
    const response = await apiSubZone_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.SubZone;
      if (arr) {
        setSubZone(arr);

        if (arr.length === 1) {
          IncidentForm.SubZone = arr[0];
          IncidentForm.ReportingLevelBaseUnit = arr[0].BaseUnitId;

          setSelectSubZone(arr[0]);
          if (IncidentForm.LocationLevel.Id !== '4') {
            await LoadBaseUnit(arr[0].SubZoneId);
          }
        }
      }
    }
  };
  const SearchSubZoneList = async id => {
    const params = {
      ZoneId: id,
    };
    const response = await apiSubZone_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.SubZone;
      if (arr) {
        setSubZone(arr);
      }
    }
  };

  const LoadBaseUnit = async id => {
    setBaseUnit([]);
    setSelectBaseUnit('');
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiBaseUnit_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.BaseUnit;
      if (arr) {
        setBaseUnit(arr);
        if (arr.length === 1) {
          IncidentForm.BaseUnit = arr[0];
          baseUnitID = arr[0].BaseUnitId;
          IncidentForm.ReportingLevelBaseUnit = arr[0].BaseUnitId;

          setSelectBaseUnit(arr[0]);

          LoadSubBaseUnit(arr[0].BaseUnitId);
        }
      }
    }
  };

  const SearchBaseUnit = async id => {
    const params = {
      SubZoneId: id,
      IsHIM: false,
    };
    const response = await apiBaseUnit_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.BaseUnit;
      if (arr) {
        setBaseUnit(arr);
      }
    }
  };

  const LoadSubBaseUnit = async id => {
    setSubUnit([]);
    setSelectSubUnit('');

    const params = {
      BaseUnitId: id,
      IsHIM: false,
    };
    const response = await apiSubBaseUnitList_FMD(params);
    if (response && response.Status === 'true') {
      const arr = response.SubBaseUnitList;
      if (arr) {
        setSubUnit(arr);
        setSubUnitEnable(true);
      }
    } else {
      setSubUnitEnable(false);
    }
  };

  /* --------------------------------------- */
  /* FMD Validations */

  const all_level_check = () => {
    level_property();
    level_zoneGroup();
    level_zone();
    level_subZone();
    level_baseUnit();
    level_subUnit();
  };
  const level_property = () => {
    setPropertyEnable(true);
  };

  const level_zoneGroup = () => {
    setZoneGroupEnable(true);
    setSelectZoneGroup('');
  };

  const level_zone = () => {
    setZoneEnable(true);
    setSelectZone('');
  };

  const disable_zone_group = () => {
    setZoneGroupEnable(false);
    NewRequest.ZoneGroup = {
      ZoneGroupCode: '0',
      ZoneGroupId: '0',
      ZoneGroupName: '',
    };
    setSelectZoneGroup({
      ZoneGroupCode: '0',
      ZoneGroupId: '0',
      ZoneGroupName: '',
    });
  };
  const disable_zone = () => {
    setZoneEnable(false);
    NewRequest.Zone = {
      Id: '0',
      ZoneName: '',
    };
    setSelectZone({
      Id: '0',
      ZoneName: '',
    });
  };

  const level_subZone = () => {
    setsubZoneEnable(true);
    setSelectSubZone('');
  };

  const level_baseUnit = () => {
    setBaseUnitEnable(true);
    setSelectBaseUnit('');
  };

  const level_subUnit = () => {
    setSubUnitEnable(true);
    setSelectSubUnit('');
  };

  const disable_sub_zone = () => {
    setsubZoneEnable(false);
    NewRequest.SubZone = {
      SubZoneId: '0',
      SubZoneName: '',
    };
    setSelectSubZone({
      SubZoneId: '0',
      SubZoneName: '',
    });
  };

  const disable_base_unit = () => {
    setBaseUnitEnable(false);
    NewRequest.BaseUnit = {
      BaseUnitCode: '0',
      BaseUnitId: '0',
      BaseUnitName: '0',
    };
    setSelectBaseUnit({
      BaseUnitCode: '0',
      BaseUnitId: '0',
      BaseUnitName: '0',
    });
  };

  const disable_sub_unit = () => {
    setSubUnitEnable(false);
    NewRequest.SubUnit = {
      SubBaseUnitId: '0',
      SubBaseUnitName: '',
    };
    setSelectSubUnit({
      SubBaseUnitId: '0',
      SubBaseUnitName: '',
    });
  };

  /* --------------------------------------- */

  const Validation = () => {
    if (Object.keys(selectCustomer).length == 0) {
      ZCommon.ShowSnack('Please fill Client !');
      return;
    }

    if (Object.keys(selectContract).length == 0) {
      ZCommon.ShowSnack('Please fill Client Contract / Facility !');
      return;
    }

    if (Object.keys(selectLocation).length == 0) {
      ZCommon.ShowSnack('Please select Location level to proceed !');
      return;
    }

    if (Object.keys(selectBuilding).length == 0) {
      ZCommon.ShowSnack('Please fill Property !');
      return;
    }

    if (zoneGroupEnable) {
      if (Object.keys(selectZoneGroup).length == 0) {
        ZCommon.ShowSnack('Please fill Zone Group !');
        return;
      }
    } else {
      IncidentForm.ZoneGroup = {
        BaseUnitId: '0',
        ZoneGroupCode: '',
        ZoneGroupId: '0',
        ZoneGroupName: '',
        isPhotoRestricted: 'False',
      };
    }

    if (zoneEnable) {
      if (Object.keys(selectZone).length == 0) {
        ZCommon.ShowSnack('Please fill Zone !');
        return;
      }
    } else {
      IncidentForm.Zone = {
        Id: '0',
        ZoneName: '',
        BaseUnitId: '0',
        isPhotoRestricted: 'False',
      };
    }

    if (subZoneEnable) {
      if (Object.keys(selectSubZone).length == 0) {
        ZCommon.ShowSnack('Please fill Subzone !');
        return;
      }
    } else {
      IncidentForm.SubZone = {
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
      IncidentForm.BaseUnit = {
        BaseUnitCode: '0',
        BaseUnitId: '0',
        BaseUnitName: '',
        isPhotoRestricted: 'False',
      };
    }

    if (subUnitEnable) {
      if (Object.keys(selectSubUnit).length == 0) {
      }
    } else {
      IncidentForm.SubUnit = {
        BaseUnitId: '0',
        SubBaseUnitId: '0',
        SubBaseUnitName: '',
        isPhotoRestricted: 'False',
      };
    }

    ZConsole('IncidentForm.Customer ', IncidentForm.Customer);
    ZConsole('IncidentForm.Contract ', IncidentForm.Contract);
    ZConsole('IncidentForm.LocationLevel ', IncidentForm.LocationLevel);
    ZConsole('IncidentForm.Property ', IncidentForm.Property);
    ZConsole('IncidentForm.ZoneGroup ', IncidentForm.ZoneGroup);
    ZConsole('IncidentForm.Zone ', IncidentForm.Zone);
    ZConsole('IncidentForm.SubZone ', IncidentForm.SubZone);
    ZConsole('IncidentForm.BaseUnit ', IncidentForm.BaseUnit);
    ZConsole('IncidentForm.SubUnit ', IncidentForm.SubUnit);
    //  ZConsole('locationdescription ', locationdescription);
    //   ZConsole('issuedescription ', issuedescription);

    IncidentForm.isEnabled = true;
    props.navigation.pop();
  };

  const LocationLevelValidation = level => {
    if (level === '1') {
      level_property();

      disable_zone_group();
      disable_zone();
      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === '2') {
      level_property();
      level_zoneGroup();

      disable_zone();
      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === '3') {
      level_property();
      level_zoneGroup();
      level_zone();

      disable_sub_zone();
      disable_base_unit();
      disable_sub_unit();
    } else if (level === '4') {
      level_property();
      level_zoneGroup();
      level_zone();
      level_subZone();

      disable_base_unit();
      disable_sub_unit();
    } else if (level === '5') {
      all_level_check();
    }
  };

  const SearchSelected = async item => {
    await SearchProperty(IncidentForm.Customer.Id);
    IncidentForm.Property = {
      PropertyName: item.PropertyName,
      Id: item.PropertyId,
      BaseUnitId: item.BaseUnitId,
      BaseUnitName: item.BaseUnitName,
      BaseUnitCode: item.BaseUnitCode,
    };

    setSelectBuilding(IncidentForm.Property);

    // Zone Group
    if (IncidentForm.Property.Id !== null) {
      await SearchZoneGroup(IncidentForm.Property.Id);

      IncidentForm.ZoneGroup = {
        ZoneGroupName: item.ZoneGroupName,
        ZoneGroupId: item.ZoneGroupId,
        BaseUnitId: item.BaseUnitId,
        BaseUnitName: item.BaseUnitName,
        BaseUnitCode: item.BaseUnitCode,
      };

      setSelectZoneGroup(IncidentForm.ZoneGroup);
    }

    // Zone
    if (IncidentForm.ZoneGroup.ZoneGroupId !== null) {
      await SearchZoneByZoneGroupId(IncidentForm.ZoneGroup.ZoneGroupId);
      IncidentForm.Zone = {
        ZoneName: item.ZoneName,
        Id: item.ZoneId,
        BaseUnitId: item.BaseUnitId,
        BaseUnitName: item.BaseUnitName,
        BaseUnitCode: item.BaseUnitCode,
      };

      setSelectZone(IncidentForm.Zone);
    }

    // Sub Zone
    if (IncidentForm.Zone.Id !== null) {
      await SearchSubZoneList(IncidentForm.Zone.Id);

      IncidentForm.SubZone = {
        SubZoneName: item.SubZoneName,
        SubZoneId: item.SubZoneId,
        BaseUnitId: item.BaseUnitId,
        //  BaseUnitName: item.BaseUnitName,
        //  BaseUnitCode: item.BaseUnitCode,
      };

      setSelectSubZone(IncidentForm.SubZone);
    }
    //Baseunit
    if (IncidentForm.SubZone.SubZoneId !== null) {
      await SearchBaseUnit(IncidentForm.SubZone.SubZoneId);

      IncidentForm.BaseUnit = {
        BaseUnitCode: item.BaseUnitCode,
        BaseUnitName: item.BaseUnitName,
        BaseUnitId: item.BaseUnitId,
        BaseUnitName: item.BaseUnitName,
      };

      setSelectBaseUnit(IncidentForm.BaseUnit);
    }

    IncidentForm.ReportingLevelBaseUnit = item.BaseUnitId;
    IncidentForm.IsfromLocationSearch = true;
  };

  const PageData = async () => {
    await LoadCustomer();
  };

  React.useEffect(() => {
    PageData();
  }, []);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
        paddingHorizontal: 15,
      }}
    >
      <ScrollView keyboardShouldPersistTaps="handled">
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

                setZoneGroup([]);
                setSelectZoneGroup({});

                setZone([]);
                setSelectZone({});
              }}
            />
          }
        />

        <ZFormField
          mt={5}
          label={'Client Contract / Facility'}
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
              labelField="ContractName"
              searchField="ContractName"
              valueField="Id"
              placeholder={'Select Client Contract / Facility'}
              data={contract}
              value={selectContract}
              onChange={item => {
                IncidentForm.Contract = item;
                setSelectContract(item);
                LoadPropertyList(IncidentForm.Customer.Id);
                LoadLocationLevel();
              }}
            />
          }
        />
        <ZFormField
          mt={5}
          label={'Location Level'}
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
              labelField="LocationType"
              searchField="LocationType"
              valueField="Id"
              placeholder={'Select Location Level'}
              data={location}
              value={selectLocation.Id}
              onChange={item => {
                IncidentForm.LocationLevel = item;
                IncidentForm.ReportingLevel = item;
                setSelectLocation(item);
                LocationLevelValidation(item.Id);
                LoadLocationSearch(item.Id);

                if (Object.keys(selectContract).length == 0) {
                  ZCommon.ShowSnack('Please fill Client Contract / Facility !');
                  return;
                }
                LoadPropertyList(IncidentForm.Customer.Id);
              }}
            />
          }
        />

        <ZFormField
          mt={5}
          label={'Location Search'}
          mandatory={false}
          valueField={
            <Dropdown
              selectedTextStyle={{
                color: colors.black,
                fontFamily: Config.font.regular,
                fontSize: 13,
              }}
              style={[styles.dropdown2, { height: 50 }]}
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
              labelField="LocationName"
              searchField="LocationName"
              valueField="LocationId"
              placeholder={'Select Location Search'}
              data={locationSearch}
              value={selectLocationSearch.LocationId}
              onChange={item => {
                SearchSelected(item);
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
                  IncidentForm.Property = item;
                  IncidentForm.ReportingLevelBaseUnit = item.BaseUnitId;
                  setSelectBuilding(item);
                  if (IncidentForm.LocationLevel.Id !== '1') {
                    LoadZoneGroupList(item.Id);
                  }
                }}
              />
            }
          />
        ) : null}

        {zoneGroupEnable ? (
          <ZFormField
            mt={5}
            label={'Zone Group'}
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
                labelField="ZoneGroupName"
                searchField="ZoneGroupName"
                valueField="ZoneGroupId"
                placeholder={'Select Zone Group'}
                data={zoneGroup}
                value={selectZoneGroup}
                dropdownPosition="top"
                onChange={item => {
                  IncidentForm.ZoneGroup = item;
                  IncidentForm.ReportingLevelBaseUnit = item.BaseUnitId;

                  setSelectZoneGroup(item);
                  if (IncidentForm.LocationLevel.Id !== '2') {
                    LoadZoneByZoneGroupId(item.ZoneGroupId);
                  }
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
                dropdownPosition="top"
                onChange={item => {
                  IncidentForm.Zone = item;
                  IncidentForm.ReportingLevelBaseUnit = item.BaseUnitId;
                  setSelectZone(item);
                  if (IncidentForm.LocationLevel.Id !== '3') {
                    LoadSubZoneList(IncidentForm.Zone.Id);
                  }
                }}
              />
            }
          />
        ) : null}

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
                dropdownPosition="top"
                onChange={item => {
                  IncidentForm.SubZone = item;
                  IncidentForm.ReportingLevelBaseUnit = item.BaseUnitId;

                  setSelectSubZone(item);
                  if (IncidentForm.LocationLevel.Id !== '4') {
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
            mb={subUnitEnable ? 0 : 5}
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
                dropdownPosition="top"
                onChange={item => {
                  IncidentForm.BaseUnit = item;
                  baseUnitID = item.BaseUnitId;
                  ZConsole('Selected BaseUnitId ', baseUnitID);
                  IncidentForm.ReportingLevelBaseUnit = item.BaseUnitId;

                  setSelectBaseUnit(item);

                  LoadSubBaseUnit(item.BaseUnitId);
                }}
              />
            }
          />
        ) : null}

        {subUnitEnable ? (
          <ZFormField
            mt={5}
            mb={5}
            label={'Sub Unit (optional)'}
            mandatory={false}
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
                labelField="SubBaseUnitName"
                searchField="SubBaseUnitName"
                valueField="SubBaseUnitId"
                placeholder={'Select Sub Unit'}
                data={subUnit}
                value={selectSubUnit}
                dropdownPosition="top"
                onChange={item => {
                  IncidentForm.SubUnit = item;
                  IncidentForm.ReportingLevelBaseUnit = item.BaseUnitId;
                  setSelectSubUnit(item);
                }}
              />
            }
          />
        ) : null}

        {/*  <ZFldTextBox2
          style={{ backgroundColor: colors.textbackgroundclr, marginTop: 5 }}
          label={'Additional Location Details'}
          mandatory={false}
          onChangeText={setLocationDescription}
          value={locationdescription}
          placeholder={'Location Details'}
        />
        <ZFldTextBox2
          style={{ backgroundColor: colors.textbackgroundclr }}
          label={'Issue Details'}
          mandatory={false}
          onChangeText={setIssueDescription}
          value={issuedescription}
          placeholder={'Issue Details'}
        /> 
 */}
        <View style={{ marginBottom: 30 }} />
      </ScrollView>

      <SeperatorLine style={{ marginHorizontal: -15 }} />
      <View style={{ paddingBottom: insets.bottom }}>
        <ZAppButton
          style={{ marginVertical: 10 }}
          caption={'Submit'}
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
