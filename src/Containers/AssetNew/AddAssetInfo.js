import React, { useState, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ZText } from '@/Components/zComps';
import { colors, Config } from '@/Config';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ZAppButton,
  SeperatorLine,
  ZFldTextBox,
  ZFldTextBox2,
} from '@/Components/appComps';
import AddNewAssetForm from './AddNewAssetForm';
import { checkValidString, ZCommon, ZConsole } from '@/Services/zFunctions';
import BarcodeQrScanner from '../QRScannerVesion';

export default AddAssetInfo = props => {
  const refAssetCode = useRef();
  const refAssetName = useRef();
  const refNotes = useRef();
  const insets = useSafeAreaInsets();
  /* Bar or QR Scanner  */
  const [scan, setScan] = useState(false);
  const [result, setResult] = useState();
  const [assetCode, setAssetCode] = useState('');
  //const [assetName, setAssetName] = useState(AddNewAssetForm?.Assetname)
  const [assetName, setAssetName] = useState(
    AddNewAssetForm.subcatogory.AssetSubCategoryName,
  );
  const [notes, setNotes] = useState('');

  const Validation = () => {
    AddNewAssetForm.AssetCode = assetCode;
    AddNewAssetForm.Assetname = assetName;
    AddNewAssetForm.Note = notes;

    if (!checkValidString(assetCode)) {
      ZCommon.ShowSnack('Please fill Above Details !');
      return;
    }

    if (!checkValidString(assetName)) {
      ZCommon.ShowSnack('Please fill Asset Name !');
      return;
    }

    if (!checkValidString(notes)) {
      ZCommon.ShowSnack('Please fill Notes !');
      return;
    }

    props.navigation.navigate('AddPhotos');
  };

  const onSuccess = code => {
    let scanCode = code;
    setResult(code);
    setScan(false);
    setAssetCode(code);
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.mainBackground,
      }}
    >
      {!scan && (
        <KeyboardAvoidingView
          style={{
            flex: 1,
            paddingHorizontal: 15,
          }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 70}
        >
          <ScrollView
            contentContainerStyle={{ paddingBottom: 20 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 15,
                marginBottom: 10,
              }}
            >
              <ZText style={{ fontSize: 14, fontWeight: 'bold' }}>
                Add Asset Info
              </ZText>
              <ZText style={{ fontSize: 12, color: '#BBC1C3' }}>
                Step 5 of 6
              </ZText>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: 10 }}>
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.black,
                  paddingVertical: 3,
                  marginVertical: 10,
                  borderTopLeftRadius: 5,
                  borderBottomLeftRadius: 5,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.black,
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.black,
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.black,
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: colors.black,
                  paddingVertical: 3,
                  marginVertical: 10,
                }}
              />
              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: '#D5D9DA',
                  paddingVertical: 3,
                  marginVertical: 10,
                  borderTopRightRadius: 5,
                  borderBottomRightRadius: 5,
                }}
              />
            </View>
            <SeperatorLine style={{ marginHorizontal: -15 }} />

            <View style={{ flexDirection: 'row', marginVertical: 20 }}>
              <View style={{ flex: 1 }}>
                <ZFldTextBox
                  mt={10}
                  ref={refAssetCode}
                  label={'Asset Code'}
                  mandatory={true}
                  onChangeText={setAssetCode}
                  placeholder={'Asset Code'}
                  value={assetCode}
                  style={{
                    backgroundColor: colors.textbackgroundclr,
                    color: colors.text1,
                  }}
                />
              </View>
              <View
                style={{
                  justifyContent: 'center',
                  marginLeft: 10,
                }}
              >
                <TouchableOpacity
                  style={{
                    padding: 5,
                    borderWidth: 1,
                    borderColor: colors.borderclr,
                    borderRadius: 5,
                    marginTop: 35,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onPress={async () => {
                    setScan(true);
                    setResult();
                  }}
                >
                  <Ionicons
                    name="qr-code-outline"
                    size={34}
                    color={colors.button}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <ZFldTextBox
              mt={5}
              ref={refAssetName}
              label={'Asset Name'}
              mandatory={true}
              onChangeText={setAssetName}
              placeholder={'Asset Name'}
              value={assetName}
              style={{
                backgroundColor: colors.textbackgroundclr,
                color: colors.text1,
              }}
            />
            <ZFldTextBox2
              mt={10}
              ref={refNotes}
              label={'Notes'}
              mandatory={true}
              onChangeText={setNotes}
              onSubmitEditing={() => {
                if (assetCode) {
                  Validation();
                }
              }}
              value={notes}
              placeholder={'Notes'}
              style={{ backgroundColor: colors.textbackgroundclr }}
            />
          </ScrollView>
          <SeperatorLine
            style={{ marginHorizontal: -15, marginVertical: 10 }}
          />
          <View style={{ paddingBottom: insets.bottom }}>
            <ZAppButton
              style={{ marginVertical: 10 }}
              caption={'Continue'}
              onPress={() => {
                Validation();
              }}
            />
          </View>
        </KeyboardAvoidingView>
      )}

      {scan && (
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
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  buttonText: {
    color: 'white',
    fontSize: 13,
  },
  buttonTouchable: {
    //  flex: 1,
    //width: Config.devWidth,
    backgroundColor: colors.button,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    // position: 'absolute',
    //top: Config.devHeight - 60,
  },
});
