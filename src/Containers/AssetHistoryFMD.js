import React, { useState, useEffect } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  Text,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { SeperatorLine } from '@/Components/appComps';
import {
  apiGetAssetHistoryFMD,
  apiGetAssetHistoryUser,
} from '@/Services/getDBData';
import { ZCommon, ZConsole } from '@/Services/zFunctions';

const searchColumns = [
  'AssetBarCode',
  'AssetCode',
  'AssetName',
  'ClientName',
  'ContractName',
  'PropertyName',
  'ZoneGroupName',
  'ZoneName',
  'SubZoneName',
  'BaseUnitName',
  'AssetCategoryName',
  'AssetSubCategoryName',
  'AssetMasterCategoryName',
  'TransactionType',
];
export default AssetHistoryFMD = props => {
  const { navigation } = props;
  const [assetList, setAssetList] = useState([]);

  /* Search Option */
  const [search, setSearch] = useState('');

  const [filteredDataSource, setFilteredDataSource] = useState([]);
  const [masterDataSource, setMasterDataSource] = useState([]);

  const searchInList = txt => {
    setSearch(txt);

    if (txt.trim().length < 1) {
      setMasterDataSource(filteredDataSource);
      return;
    }

    txt = txt.toLowerCase();

    const arr = filteredDataSource.filter(ele => ele.searchField.includes(txt));
    setMasterDataSource(arr);
  };

  const renderHistory = ({ item }) => {
    return (
      <View
        style={{
          marginVertical: 5,
          paddingHorizontal: 15,
          backgroundColor: 'white',
          paddingVertical: 20,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              flexShrink: 1,
              fontFamily: Config.font.regular,
            }}
            numberOfLines={1}
          >
            {item.AssetCode}
            {item.AssetBarCode ? ` / ${item.AssetBarCode}` : ''}
          </Text>

          <Ionicons
            name="ellipse"
            size={6}
            color="gray"
            style={{ marginHorizontal: 8 }}
          />

          <Text
            style={{
              fontSize: 14,
              flex: 1,
              minWidth: 0,
              fontFamily: Config.font.regular,
            }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.AssetName}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 10,
          }}
        >
          <ZText
            style={{
              //color: colors.black,
              fontSize: 10,
              backgroundColor: item.id === '1' ? '#E8F5E9' : '#EFEBE9',
              color: item.id === '1' ? '#6CB56F' : '#6D4C41',
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 20,
            }}
          >
            {item.AssetstatusName}
          </ZText>
          <ZText
            style={{
              color: item.id === '1' ? '#4527A0' : '#0277BD',
              fontSize: 10,
              paddingLeft: 20,
            }}
          >
            {item.UserName}
          </ZText>
        </View>
        <SeperatorLine />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginVertical: 15,
          }}
        >
          <Ionicons name="map-outline" size={20} color={colors.text2} />
          <ZText
            style={{
              // color: colors.black,
              paddingLeft: 10,
              fontWeight: '500',
              fontSize: 13,
              width: '85%',
            }}
          >
            {item.AssetMasterCategoryName +
              ' / ' +
              item.AssetCategoryName +
              ' / ' +
              item.AssetSubCategoryName}
          </ZText>
        </View>
        <View
          style={{
            flexDirection: 'row',
          }}
        >
          <Ionicons name="location-outline" size={20} color={colors.text2} />
          <ZText
            style={{
              // color: colors.black,
              paddingLeft: 10,
              fontWeight: '500',
              width: '85%',
              fontSize: 13,
            }}
          >
            {item.AreaName +
              ',' +
              item.PropertyName +
              ',' +
              item.PropertyName +
              ',' +
              item.ZoneName +
              ',' +
              item.SubZoneName +
              ',' +
              item.BaseUnitName}
          </ZText>
        </View>
        <View
          style={{
            height: 1,
            backgroundColor: 'lightgray',
            marginVertical: 10,
          }}
        />
        <TouchableOpacity
          onPress={() =>
            props.navigation.navigate('AssetVerificationFMD', {
              asset_items: item,
            })
          }
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <ZText
            style={{ color: colors.button, fontSize: 14, fontWeight: '400' }}
          >
            View Details
          </ZText>

          <ZText
            style={{ color: colors.black, fontSize: 14, fontWeight: '400' }}
          >
            {item.TransactionType}
          </ZText>
          <Ionicons
            name="chevron-forward-outline"
            size={20}
            color={colors.button}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const loadAssetHistory = async () => {
    ZCommon.ShowLoading(true);
    ZConsole('calling asset History');
    //  const response = await apiGetAssetHistoryUser();
    const response = await apiGetAssetHistoryFMD();
    // if (response && response.Assets_History_Byuser?.Asset?.length) {
    if (response && response.GetAssetHistory?.AssetHistory?.length) {
      //  const arr = response.Assets_History_Byuser.Asset;
      const arr = response.GetAssetHistory.AssetHistory;

      const arr2 = arr.map(ele => {
        let newField;

        searchColumns.forEach(clm => (newField = newField + ele[clm] + ' '));
        const obj = {
          ...ele,
          searchField: newField.toLowerCase(),
        };
        return obj;
      });

      setFilteredDataSource(arr2);
      setMasterDataSource(arr2);
    }
    ZCommon.ShowLoading(false);
  };

  useEffect(() => {
    loadAssetHistory();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.pagebackground }}>
      <View style={{ paddingHorizontal: 10, paddingVertical: 5 }}>
        <View
          style={{
            borderWidth: 1,
            borderColor: 'lightgray',
            borderRadius: 5,
            flexDirection: 'row',
            alignItems: 'center',
            paddingLeft: 10,
            // marginTop: 15,
            //  marginBottom: 10,
            backgroundColor: colors.textbackgroundclr,
          }}
        >
          <Ionicons name="search-outline" size={20} color={colors.button} />

          <TextInput
            style={{
              marginLeft: 5,
              paddingVertical: 5,
              color: colors.black,
              fontFamily: Config.font.regular,
            }}
            value={search}
            onChangeText={searchInList}
            placeholderTextColor={'grey'}
            placeholder={'Search'}
          />
        </View>
      </View>
      <FlatList
        data={masterDataSource}
        renderItem={renderHistory}
        keyExtractor={(item, index) => '' + index}
      />
    </View>
  );
};
