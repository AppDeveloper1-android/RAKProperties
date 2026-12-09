import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  FlatList,
  StyleProp,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Colors } from '@/Theme';
import { navObject, ZConsole } from '../Services/zFunctions';
import { colors, Config } from '@/Config';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Card } from 'react-native-paper';
import Icon from 'react-native-vector-icons/FontAwesome';
import { ZText } from './zComps';
import FileIcon from './FileIcon';

function ZAttachements({
  rawdata = [],
  getImageList,
  OnPhotoPress = null,
  enableClose,
  OnDelectPress = null,
  uriOrBase64,
}) {
  const renderImageItem = ({ item, index }) => {
    return (
      <Card
        style={{
          backgroundColor: '#ffffff',
          marginHorizontal: 10,
          paddingVertical: 10,
          marginVertical: 5,
          borderRadius: 5,
          paddingHorizontal: 5,
        }}
      >
        <View style={{ justifyContent: 'center', alignItems: 'center' }}>
          <TouchableOpacity
            style={{
              width: Config.devWidth * 0.2,
              height: Config.devWidth * 0.28,
              justifyContent: 'center',
              alignItems: 'center',
              padding: 10,
            }}
          >
            <FileIcon file={item} size={45} />

            <Text
              numberOfLines={1}
              ellipsizeMode="middle"
              style={{
                marginVertical: 10,
                fontSize: 10,

                //    flexShrink: 1,
                //  flexWrap: 'wrap',
              }}
            >
              {item.ogFileName}
            </Text>
          </TouchableOpacity>
        </View>

        {enableClose ? (
          <View style={[styles.closebox, { marginLeft: 20 }]}>
            <TouchableOpacity
              style={{ bottom: 5, left: 18 }}
              onPress={() => OnDelectPress(item.fileName)}
            >
              <Image
                style={{ marginLeft: 25, height: 20, width: 20 }}
                source={require('@/Assets/Images/close.png')}
              />
            </TouchableOpacity>
          </View>
        ) : null}
      </Card>
    );
  };

  return (
    <FlatList
      data={rawdata}
      contentContainerStyle={{ paddingHorizontal: 5, paddingVertical: 5 }}
      renderItem={renderImageItem}
      //  horizontal={true}
      numColumns={4}
      keyExtractor={item => item.DocumentFileName}
    />
  );
}

export default ZAttachements;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //   justifyContent: 'center',
    backgroundColor: colors.black,
    padding: 8,
    //marginBottom:30,
  },
  popupTxt: {
    color: 'black',
    alignItems: 'center',
    marginLeft: 10,
    fontSize: 12,
    textTransform: 'uppercase',
  },
  imgbox: {
    height: 100,
    width: 80,
    borderWidth: 2,
    borderRadius: 1,
    borderColor: 'red',
  },
  closebox: {
    alignItems: 'flex-end',
    alignContent: 'flex-end',
    justifyContent: 'flex-end',
    position: 'absolute',
  },
});
