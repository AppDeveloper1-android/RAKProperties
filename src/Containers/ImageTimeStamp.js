import React, { useState, useEffect, useRef } from 'react';
import { Dimensions, Image, StyleSheet, View } from 'react-native';
import ViewShot from 'react-native-view-shot';
import { ZText } from '@/Components/zComps';
import moment from 'moment';
import { colors, Config } from '@/Config';
import {
  ZConsole,
  ZCommon,
  is_DeleteFile,
  isNullOrEmpty,
} from '@/Services/zFunctions';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import RNFS from 'react-native-fs';

const SCREEN_WIDTH = Dimensions.get('screen').width;

const ImageTimeStamp = props => {
  const { image_obj } = props.route.params;
  const img1 = image_obj.uri;
  const viewShot = useRef(null);
  const [imageSize, setImageSize] = useState(null);

  const captureCompressure = async () => {
    try {
      const uri = await viewShot.current.capture();

      const resized = await ImageResizer.createResizedImage(
        uri,
        Config.CompressImgWidth,
        Config.CompressImgHeight,
        'PNG',
        70,
        0,
        undefined,
        false,
        { mode: 'contain' },
      );

      ZConsole('Compressed Result', resized);
      await ReLocate(resized);
    } catch (error) {
      console.error('Failed to capture screenshot:', error);
    }
  };

  const ReLocate = async resized => {
    try {
      // Android-safe source path
      const sourcePath = resized.path || resized.uri.replace('file://', '');

      ZConsole('Source Path', sourcePath);

      // Ensure source exists
      const sourceExists = await RNFS.exists(sourcePath);
      if (!sourceExists) {
        throw new Error('Source image does not exist');
      }

      // Destination folder
      const folderPath = `${RNFS.DocumentDirectoryPath}/Screenshots`;
      if (!(await RNFS.exists(folderPath))) {
        await RNFS.mkdir(folderPath);
      }

      // Keep correct extension
      const ext = sourcePath.split('.').pop();
      const destPath = `${folderPath}/screenshot-${Date.now()}.${ext}`;

      // SAFEST on Android
      await RNFS.copyFile(sourcePath, destPath);
      await RNFS.unlink(sourcePath);

      const newPath = `file://${destPath}`;

      const iobj = { ...image_obj };
      iobj.uri = newPath;
      iobj.DocumentDestination = newPath;

      ZConsole('Final Result', iobj);

      ZCommon.ShowLoading(false);

      deleteImage(img1);
      props.route.params.onTimeStampAdded(iobj);
      props.navigation.pop();
    } catch (err) {
      console.error('ReLocate failed:', err);
    }
  };

  const ReLocateOld = async resizeURi => {
    ZConsole('Resized Image Path ', resizeURi);
    // Define your custom folder path
    const folderPath = `${RNFS.DocumentDirectoryPath}/Screenshots`;
    ZConsole('folderPath ', folderPath);
    // Create the folder if it doesn't exist
    await RNFS.mkdir(folderPath);

    // Define the file path
    const filePath = `${folderPath}/screenshot-${Date.now()}.png`;
    ZConsole('folderPath ', filePath);
    // Move the captured screenshot to your custom folder
    await RNFS.moveFile(resizeURi, filePath);

    const newPath = 'file://' + filePath;
    const iobj = { ...image_obj };
    iobj.uri = newPath;
    iobj.DocumentDestination = newPath;
    ZConsole('Result ', iobj);

    ZCommon.ShowLoading(false);

    is_DeleteFile(resizeURi);
    deleteImage(img1);

    props.route.params.onTimeStampAdded(iobj);
    props.navigation.pop();
  };

  const deleteImage = imagePath => {
    RNFS.unlink(imagePath)
      .then(() => {
        ZConsole('Image deleted successfully');
      })
      .catch(err => {
        ZConsole('Error deleting image:', err.message);
      });
  };

  useEffect(() => {
    ZCommon.ShowLoading(true);

    Image.getSize(img1, (width, height) => {
      const aspectRatio = height / width;
      setImageSize({
        width: SCREEN_WIDTH,
        height: SCREEN_WIDTH * aspectRatio,
      });

      setTimeout(() => {
        captureCompressure();
      }, 5000);
    });
  }, []);

  return (
    <View style={styles.container}>
      {imageSize && (
        <ViewShot
          ref={viewShot}
          style={{
            width: imageSize.width,
            height: imageSize.height,
            backgroundColor: 'white',
          }}
          options={{ format: 'png', quality: 1 }}
        >
          <Image
            source={{ uri: img1 }}
            style={{
              width: imageSize.width,
              height: imageSize.height,
            }}
            resizeMode="contain"
          />

          <View
            style={{
              position: 'absolute',
              top: imageSize.height - 40,

              left: 35,
              right: 0,
              bottom: 0,
            }}
          >
            <ZText style={styles.text}>
              {moment().format('DD-MMM-yyyy h:mm:ss a')}
            </ZText>
          </View>
        </ViewShot>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  text: {
    flex: 1,
    marginLeft: 20,
    fontFamily: Config.font.regular,
    fontSize: 20,
    color: colors.timeStamp,
  },
});
export default ImageTimeStamp;
