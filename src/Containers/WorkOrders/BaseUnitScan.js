import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { Config, colors } from '@/Config';
import { apiScanBaseUnit } from '@/Services/getDBData';
import { ZConsole, ZCommon } from '@/Services/zFunctions';
import BarcodeQrScanner from '../QRScannerVesion';

export default BaseUnitScan = props => {
  /* Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();

  const onSuccess = code => {
    ZConsole('Data ' + code);
    setResult(code);
    setScan(false);

    setTimeout(() => {
      loadScanBaseUnitDetails(code);
    }, 2000);

    return;
  };

  const loadScanBaseUnitDetails = async id => {
    ZCommon.ShowLoading(true);
    const params = {
      Baseunitid: id,
    };

    ZConsole('Sacn Header ', params);
    const response = await apiScanBaseUnit(params);

    if (response && response.BaseUnitDetails[0]?.BaseUnit?.length) {
      var data = response.BaseUnitDetails[0]?.BaseUnit[0];
      ZCommon.ShowLoading(false);
      props.navigation.pop();
      props.navigation.navigate('BaseUnitVerification', {
        baseUnitVerify: data,
      });
    } else {
      ZCommon.ShowLoading(false);
      props.navigation.pop();
      props.navigation.navigate('BaseUnit');
    }
    ZCommon.ShowLoading(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <BarcodeQrScanner
        onResult={data => {
          ZConsole('RESULT:', data);

          if (!data) {
            ZConsole('Scanner closed without result');
            setScan(false);
            return;
          }

          onSuccess(data.value);
        }}
        onClose={() => setScan(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pagebackground,
  },
  dropdown: {
    height: 45,
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginTop: 10,
    borderColor: 'lightgray',
    marginHorizontal: 15,
    marginVertical: 10,
    backgroundColor: '#ECEFF1',
  },
  placeholderStyles: {
    color: '#A9AFB3',
    fontSize: 13,
  },

  buttonText: {
    fontSize: 21,
    fontWeight: 'bold',
    color: 'white',
  },
  buttonTouchable: {
    flex: 1,
    width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: Config.devHeight - 60,
  },
  closebox: {
    alignItems: 'flex-end',
    alignContent: 'flex-end',
    justifyContent: 'flex-end',
    position: 'absolute',
  },
});
