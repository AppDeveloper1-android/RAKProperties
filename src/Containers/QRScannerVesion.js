import { ZConsole } from '@/Services/zFunctions';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
} from 'react-native-vision-camera';

const BarcodeQrScanner = ({ onResult, onClose }) => {
  const device = useCameraDevice('back');
  const [hasPermission, setHasPermission] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const scannedRef = useRef(false);

  /*  useEffect(() => {
    (async () => {
      const permission = await Camera.requestCameraPermission();
      setHasPermission(permission === "granted");
    })();
  }, []); */

  const stopScanner = value => {
    if (scannedRef.current) return;
    scannedRef.current = true;
    setIsActive(false);

    setTimeout(() => {
      onResult?.(value);
      onClose?.();
    }, 250);
  };

  const codeScanner = useCodeScanner({
    codeTypes: [
      'qr',
      'ean-13',
      'ean-8',
      'code-128',
      'code-39',
      'upc-a',
      'upc-e',
      'pdf-417',
      'aztec',
      'data-matrix',
    ],
    onCodeScanned: codes => {
      if (!codes.length) return;

      const code = codes[0];
      ZConsole('SCANNED:', code.type, code.value);

      stopScanner({
        type: code.type,
        value: code.value,
      });
    },
  });

  /*   if (!device || !hasPermission) {
    return (
      <View style={styles.center}>
        <Text>Camera not ready</Text>
      </View>
    );
  } */

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isActive}
        codeScanner={codeScanner}
      />

      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => stopScanner(null)}
        >
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default BarcodeQrScanner;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'black',
  },
  text: {
    color: 'white',
  },
  header: {
    position: 'absolute',
    top: 0,
    width: '100%',
    height: 60,
    backgroundColor: '#00000080',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    height: 60,
    paddingTop: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#00000055',
  },
  headerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    height: 120,
    backgroundColor: '#00000080',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    borderWidth: 1,
    borderColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 6,
  },
  closeText: {
    color: 'white',
    fontSize: 16,
  },
});
