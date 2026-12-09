import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { apiPhotoDetails, apisavePhotoDetails } from '@/Services/getDBData';
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';

import {
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { TabBar, TabView } from 'react-native-tab-view';
import { ZCommon, ZConsole } from '@/Services/zFunctions';
import { getFilteredRawTable } from '@/Services/Realm/realmDBFunction';
import moment from 'moment';
import { useSelector } from 'react-redux';

let TypeOfWorkOrder;
let img_count_uploaded;

const WHITE = '#FFFFFF';
const BLACK = '#000000';

export default function ViewMedia(props) {
  const { offline } = useSelector(state => state.global);

  const { WOcount, work_order_item } = props.route.params;

  const [imgCount, setImgCount] = useState(WOcount);
  const [rawdataImg, setRawdataImg] = useState([]);
  const [photo, setPhoto] = useState([]);
  const [video, setVideo] = useState([]);

  const [index, setIndex] = useState(0);

  const [routes] = useState([
    { key: 'first', title: 'Photos' },
    { key: 'second', title: 'Videos' },
  ]);

  const arrWOType = [
    { woType: 'Reactive Maintenance', value: 'RM' },
    { woType: 'Preventive Maintenance', value: 'PPM' },
    { woType: 'Soft Services', value: 'SS' },
  ];

  useLayoutEffect(() => {
    props.navigation.setOptions({
      headerTitle: `Photo / Video (${imgCount})`,
    });
  }, [props.navigation, imgCount]);

  // Load offline photos and videos
  const OFFLINE_PHOTOS = async () => {
    ZCommon.ShowLoading(true);

    try {
      const WODocPhotos =
        (await getFilteredRawTable('WorkOrderDocument', {
          WorkOrderId: work_order_item.WOId,
        })) || [];

      const WOPhotos =
        (await getFilteredRawTable('WorkorderPhotos', {
          workorderid: work_order_item.WOId,
        })) || [];

      const combinedPhotos = [...WODocPhotos, ...WOPhotos];

      props.navigation.setOptions({
        headerTitle: `Photo / Video (${combinedPhotos.length})`,
      });

      const images = combinedPhotos.filter(item =>
        item.FileType?.toLowerCase().startsWith('p'),
      );

      const videos = combinedPhotos.filter(item =>
        item.FileType?.toLowerCase().startsWith('m'),
      );

      setImgCount(combinedPhotos.length);
      setRawdataImg(WOPhotos);
      setPhoto(images);
      setVideo(videos);

      ZConsole('Offline image count', images.length);
      ZConsole('Offline video count', videos.length);
    } catch (error) {
      ZConsole('OFFLINE_PHOTOS error', error);
    } finally {
      ZCommon.ShowLoading(false);
    }
  };

  // Load online photos and videos
  const loadWOPhoto = async () => {
    if (offline) {
      await OFFLINE_PHOTOS();
      return;
    }

    ZCommon.ShowLoading(true);

    try {
      const params = {
        WorkOrderId: work_order_item.WOId,
        PhotoSource: Zbox.WorkOrder,
      };

      const response = await apiPhotoDetails(params);

      if (response?.Status === '1') {
        const originalPhotos = response?.Photos?.[0]?.Photo || [];

        const arr = originalPhotos.map((item, i) => ({
          ...item,
          IsExit: 1,
          Uri: '',
          Id: i + 1,
        }));

        const images = arr.filter(item =>
          item.FileType?.toLowerCase().startsWith('p'),
        );

        const videos = arr.filter(item =>
          item.FileType?.toLowerCase().startsWith('m'),
        );

        setImgCount(arr.length);
        setRawdataImg(arr);
        setPhoto(images);
        setVideo(videos);

        ZConsole('Online image count', images.length);
        ZConsole('Online video count', videos.length);
      } else {
        setRawdataImg([]);
        setPhoto([]);
        setVideo([]);
        setImgCount(0);
      }
    } catch (error) {
      ZConsole('apiPhotoDetails error', error);
    } finally {
      ZCommon.ShowLoading(false);
    }
  };

  // Render photo item
  const renderImageItem = useCallback(
    ({ item, index: itemIndex }) => (
      <TouchableOpacity
        style={styles.mediaItem}
        activeOpacity={0.8}
        onPress={() =>
          props.navigation.navigate('PhotoView', {
            Photos: photo,
            Page: '1',
            item_index: itemIndex,
          })
        }
      >
        {!item.photoBase64String && !item.Uri ? (
          <Image
            style={styles.photoThumbnail}
            source={require('@/Assets/Images/thumbnail.jpg')}
            resizeMode="cover"
          />
        ) : (
          <Image
            style={styles.photoThumbnail}
            source={{
              uri:
                item.IsExit === 1
                  ? `data:image/jpeg;base64,${item.photoBase64String}`
                  : item.Uri,
            }}
            resizeMode="cover"
          />
        )}
      </TouchableOpacity>
    ),
    [photo, props.navigation],
  );

  // Render video item
  const renderVideoItem = useCallback(
    ({ index: itemIndex }) => (
      <TouchableOpacity
        style={styles.mediaItem}
        activeOpacity={0.8}
        onPress={() =>
          props.navigation.navigate('PhotoView', {
            Photos: video,
            Page: '1',
            item_index: itemIndex,
          })
        }
      >
        <View style={styles.videoThumbnailContainer}>
          <Image
            style={styles.videoThumbnail}
            source={require('@/Assets/Images/video_thumbnail.png')}
            resizeMode="contain"
          />
        </View>
      </TouchableOpacity>
    ),
    [video, props.navigation],
  );

  // Shared list styles ensure white backgrounds
  const renderScene = ({ route }) => {
    switch (route.key) {
      case 'first':
        return (
          <View style={styles.scene}>
            <FlatList
              style={styles.list}
              contentContainerStyle={styles.listContent}
              data={photo}
              renderItem={renderImageItem}
              numColumns={2}
              keyExtractor={(item, i) =>
                String(item.DocumentFileName || item.Id || i)
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <ZText style={styles.emptyText}>No photos available</ZText>
                </View>
              }
            />
          </View>
        );

      case 'second':
        return (
          <View style={styles.scene}>
            <FlatList
              style={styles.list}
              contentContainerStyle={styles.listContent}
              data={video}
              renderItem={renderVideoItem}
              numColumns={2}
              keyExtractor={(item, i) =>
                String(item.DocumentFileName || item.Id || i)
              }
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <ZText style={styles.emptyText}>No videos available</ZText>
                </View>
              }
            />
          </View>
        );

      default:
        return <View style={styles.scene} />;
    }
  };

  // Retained for compatibility with your existing upload workflow
  const SavePhotoDetails = async fName => {
    const params = {
      WorkOrderId: work_order_item.WOId,
      DocumentTypeId: TypeOfWorkOrder,
      DocumentSource: 'Status Change',
      DocumentSourceId: '2',
      DocumentFileName: fName,
      AttachedBy: Config.userInfo.ID,
      IssueDate: moment().format('YYYY-MM-DD'),
      AttachDate: moment().format('YYYY-MM-DD'),
      FileSize: '0',
      FileType: 'png',
      StatusId: work_order_item.StatusId,
      WOTaskId: '0',
      Description: '',
    };

    ZConsole('Save Photo Data', params);

    try {
      const response = await apisavePhotoDetails(params);

      if (response?.Status === '1') {
        img_count_uploaded = (img_count_uploaded || 0) + 1;

        if (img_count_uploaded === rawdataImg.length) {
          for (let i = 0; i < rawdataImg.length; i++) {
            if (rawdataImg[i].IsExit === 0) {
              is_DeleteFile(rawdataImg[i].Uri);
            }
          }

          ZCommon.ShowLoading(false);
          props.navigation.pop();
          ZCommon.ShowSnack('Saved Successfully');
        }
      }
    } catch (error) {
      ZConsole('SavePhotoDetails error', error);
      ZCommon.ShowLoading(false);
    }
  };

  // Initial API call
  useEffect(() => {
    const workOrderType = arrWOType.find(
      item => item.woType === work_order_item.WorkorderType,
    );

    TypeOfWorkOrder = workOrderType?.value;

    loadWOPhoto();
  }, []);

  return (
    <View style={styles.root}>
      <TabView
        navigationState={{ index, routes }}
        onIndexChange={setIndex}
        initialLayout={{
          width: Dimensions.get('window').width,
        }}
        lazy={false}
        renderTabBar={tabBarProps => (
          <TabBar
            {...tabBarProps}
            style={styles.tabBar}
            tabStyle={styles.tab}
            indicatorStyle={styles.indicator}
            activeColor="#000000"
            inactiveColor="#000000"
            pressColor="#EEEEEE"
            renderLabel={({ route }) => (
              <ZText style={styles.label}>{route.title}</ZText>
            )}
          />
        )}
        renderScene={renderScene}
        sceneContainerStyle={styles.sceneContainer}
        style={styles.tabView}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: WHITE,
  },

  tabView: {
    flex: 1,
    backgroundColor: WHITE,
  },

  sceneContainer: {
    flex: 1,
    backgroundColor: WHITE,
  },

  scene: {
    flex: 1,
    backgroundColor: WHITE,
    paddingHorizontal: 17,
    paddingTop: 10,
  },

  tabBar: {
    backgroundColor: WHITE,
    elevation: 0,
    shadowColor: 'transparent',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
  },

  tab: {
    backgroundColor: WHITE,
  },

  indicator: {
    backgroundColor: BLACK,
    height: 2,
  },

  label: {
    color: BLACK,
    fontSize: 14,
    fontWeight: '600',
  },

  list: {
    flex: 1,
    backgroundColor: WHITE,
  },

  listContent: {
    flexGrow: 1,
    backgroundColor: WHITE,
    paddingBottom: 16,
  },

  mediaItem: {
    width: Config.devWidth * 0.4,
    margin: 8,
    backgroundColor: WHITE,
  },

  photoThumbnail: {
    width: '100%',
    height: Config.devHeight * 0.15,
    borderRadius: 5,
    backgroundColor: WHITE,
  },

  videoThumbnailContainer: {
    width: '100%',
    height: Config.devHeight * 0.15,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: WHITE,
  },

  videoThumbnail: {
    width: 50,
    height: 50,
  },

  emptyContainer: {
    flex: 1,
    minHeight: 150,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: WHITE,
  },

  emptyText: {
    color: '#666666',
    fontSize: 14,
  },
});
