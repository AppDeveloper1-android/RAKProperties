import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  View,
  Text,
  StyleSheet,
  TextPropTypes,
  TouchableOpacity,
  ScrollView,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Dropdown } from 'react-native-element-dropdown';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { colors, Config } from '@/Config';

import { useTheme } from '@/Hooks';

const txtColors = {
  p: 'color1',
  t1: 'text1',
  t2: 'text2',
};

/**
 *
 * @param {color2} color2 'p','t1','t2'
 * @returns
 */
const ZText = props => {
  const { theme2 } = useSelector(state => state.global);

  if (!props.renderEmpty) {
    if (typeof props.children === 'string') {
      if (!props.children) return null;
    }
  }

  const sobj = {};
  sobj.color = theme2.text1;
  if (props.color2) sobj.color = theme2[txtColors[props.color2]];
  if (props.color) sobj.color = props.color;
  if (props.bold) {
    sobj.fontWeight = 'bold';
    //  sobj.marginTop = -1
  }
  if (props.fs) sobj.fontSize = props.fs;
  if (props.defaultFontFamily) sobj.fontFamily = null;

  return (
    <Text
      numberOfLines={props.lineCount}
      style={[styles.text, sobj, props.style]}
    >
      {props.children}
    </Text>
  );
};

const ZPage = props => {
  return <View style={[styles.page, props.style || {}]}>{props.children}</View>;
};

const ZScrollPage = props => {
  const { darkMode2, theme2 } = useSelector(state => state.global);
  const [refreshing, setRefreshing] = useState(false);

  return (
    <ScrollView
      refreshControl={
        props.pullRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={props.onPullRefresh}
          />
        ) : null
      }
      nestedScrollEnabled={true}
      contentContainerStyle={[
        styles.scrollPage,
        { backgroundColor: theme2.mainBackground },
        props.style || {},
      ]}
    >
      {props.children}
    </ScrollView>
  );
};

const marPad = {
  ma: 'margin',
  mt: 'marginTop',
  mb: 'marginBottom',
  ml: 'marginLeft',
  mr: 'marginRight',
  mh: 'marginHorizontal',
  mv: 'marginVertical',
  pa: 'padding',
  pt: 'paddingTop',
  pb: 'paddingBottom',
  pl: 'paddingLeft',
  pr: 'paddingRight',
  ph: 'paddingHorizontal',
  pv: 'paddingVertical',
};

const ZRow = props => {
  const style2 = {};
  if (props.style2) {
    const arr = props.style2.split(',');
    let sok, sov;
    arr.forEach(ele => {
      sok = marPad[ele.substring(0, 2)];
      sov = ele.substring(2);
      if (!sov.includes('%')) sov = +sov;
      style2[sok] = sov;
    });
  }
  return (
    <View
      style={[
        styles.row,
        props.space ? { justifyContent: 'space-between' } : {},
        style2,
        props.style,
      ]}
    >
      {props.children}
    </View>
  );
};

const ZButton1 = props => {
  return (
    <TouchableOpacity
      onPress={props.onPress}
      style={[
        styles.button1,
        props.roundCorner ? {} : { borderRadius: 0 },
        props.style,
      ]}
      disabled={props.disabled}
    >
      <Text style={styles.button1Text}>{props.caption}</Text>
    </TouchableOpacity>
  );
};

const ZButton2 = props => {
  return (
    <TouchableOpacity
      onPress={props.onPress}
      style={[styles.button2, props.style]}
      disabled={props.disabled}
    >
      <Text style={styles.button2Text}>{props.caption}</Text>
    </TouchableOpacity>
  );
};


const ZTextInput = React.forwardRef((props, ref) => {
  return (
    <TextInput
      ref={ref}
      secureTextEntry={props.secureTextEntry}
      editable={props.editable}
      maxLength={props.maxLength}
      multiline={props.multiline}
      keyboardType={props.keyboardType}
      value={props.value}
      onChangeText={props.onChangeText}
      onSubmitEditing={props.onSubmitEditing}
      placeholder={props.placeholder}
      placeholderTextColor={colors.placeholdertxt1}
      style={[
        styles.input,
        props.multiline
          ? {
              height: Config.devHeight * 0.15,
              textAlignVertical: 'top',
            }
          : {},
        props.style,
      ]}
    />
  );
});


/* label, value, mandatory,  */
const ZFormField = props => {
  return (
    <View style={[styles.formField, props.style]}>
      <ZText style={styles.formLabel}>
        {props.label}
        {props.mandatory ? (
          <Text style={{ color: 'red', marginLeft: 5, fontWeight: 'bold' }}>
            *
          </Text>
        ) : null}
      </ZText>
      {props.valueField}
    </View>
  );
};

const ZFldDropDown = props => {
  const [value, setValue] = React.useState(null);
  const [isFocus, setIsFocus] = React.useState(false);

  return (
    <ZFormField
      mandatory={props.mandatory}
      label={props.label}
      valueField={
        <Dropdown
          style={[styles.dropdown, isFocus && { borderColor: colors.color1 }]}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          itemTextStyle={{
            color: colors.text1,
            fontFamily: Config.font.regular,
          }}
          inputSearchStyle={styles.inputSearchStyle}
          data={props.list}
          search={props.list?.length > 5}
          maxHeight={300}
          labelField={props.labelProp}
          valueField={props.valueProp}
          placeholder={!isFocus ? props.placeholder : '...'}
          value={value}
          onFocus={() => setIsFocus(true)}
          onBlur={() => setIsFocus(false)}
          onChange={item => {
            setValue(item[props.valueProp]);
            setIsFocus(false);
            props.onChange(item);
          }}
        />
      }
    />
  );
};

const ZFldTextBox = ({
  label,
  mandatory,
  value,
  onChangeText,
  placeholder,
  style = {},
  ...props
}) => {
  return (
    <ZFormField
      label={label}
      mandatory={mandatory}
      valueField={
        <ZTextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          multiline={false}
          style={style}
        />
      }
    />
  );
};

ZText.propTypes = {
  style: PropTypes.object,
  bold: PropTypes.bool,
  fs: PropTypes.number || PropTypes.string,
  renderEmpty: PropTypes.bool,
  color2: PropTypes.oneOf(['p', 't1', 't2']),
  color: PropTypes.string,
  lineCount: PropTypes.number,
  defaultFontFamily: PropTypes.bool,
};

ZPage.propTypes = {
  style: PropTypes.object,
};

ZRow.propTypes = {
  style: PropTypes.object,
  space: PropTypes.bool,
  style2: PropTypes.string,
};

ZFormField.propTypes = {
  label: PropTypes.string,
  mandatory: PropTypes.bool,
  valueField: PropTypes.node,
  style: PropTypes.object,
};

ZFormField.defaultProps = {
  mandatory: true,
  style: {},
};

ZFldDropDown.propTypes = {
  label: PropTypes.string,
  mandatory: PropTypes.bool,
  list: PropTypes.array,
  labelProp: PropTypes.string,
  valueProp: PropTypes.string,
  placeholder: PropTypes.string,
  onChange: PropTypes.func,
};

ZFldDropDown.defaultProps = {
  mandatory: true,
};

ZTextInput.propTypes = {
  ref: PropTypes.any,
  value: PropTypes.any,
  onChangeText: PropTypes.func,
  onSubmitEditing: PropTypes.func,
  placeholder: PropTypes.string,
  style: PropTypes.object,
  multiline: PropTypes.bool,
  editable: PropTypes.bool,
  secureTextEntry: PropTypes.bool,
};

ZTextInput.defaultProps = {
  ref: null,
  style: {},
  multiline: false,
  editable: true,
  secureTextEntry: false,
};

ZRow.defaultProps = {
  style: {},
  space: false,
  style2: null,
};

ZText.defaultProps = {
  style: {},
  bold: false,
  fs: null,
  renderEmpty: true,
  color: null,
  color2: null,
  lineCount: null,
  defaultFontFamily: false,
};

ZButton1.propTypes = {
  style: PropTypes.object,
  onPress: PropTypes.func,
  caption: PropTypes.string,
  disabled: PropTypes.bool,
  roundCorner: PropTypes.bool,
};

ZButton1.defaultProps = {
  style: {},
  onPress: null,
  caption: 'Click',
  disabled: false,
  roundCorner: true,
};

ZButton2.propTypes = {
  style: PropTypes.object,
  onPress: PropTypes.func,
  caption: PropTypes.string,
  disabled: PropTypes.bool,
  roundCorner: PropTypes.bool,
};

ZButton2.defaultProps = {
  style: {},
  onPress: null,
  caption: 'Click',
  disabled: false,
  roundCorner: true,
};

const NoRecords = ({ caption = 'No Records' }) => {
  return (
    <ZPage style={{ alignItems: 'center', justifyContent: 'center' }}>
      <ZText style={{ color: 'grey' }}>{caption}</ZText>
    </ZPage>
  );
};

const NoItems = () => (
  <View style={{ alignItems: 'center', justifyContent: 'center' }}>
    <ZText style={{ color: 'gray' }}>No items . . .</ZText>
  </View>
);

const formatNumberWithCommas = number => {
  if (isNaN(number)) return '0.00';

  const parts = number.toFixed(2).split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return parts.join('.');
  // return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.mainBackground,
    padding: '4%',
  },
  scrollPage: {
    flexGrow: 1,
    padding: '4%',
  },
  text: {
    color: Config.darkMode ? colors.white : colors.black,
    fontSize: 16,
    fontFamily: Config.font.regular,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button1: {
    backgroundColor: colors.button,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 15,
  },
  button1Text: {
    color: 'white',
    fontSize: 14,
  },
  button2: {
    borderColor: colors.button,
    borderWidth: 1,
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 15,
  },
  button2Text: {
    color: colors.button,
    fontSize: 14,
  },
  formField: {
    marginTop: 15,
  },
  formLabel: {
    marginBottom: 10,
    //color: colors.color1,
    // fontWeight: 'bold',
  },
  dropdown: {
    height: 50,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 4,
    fontFamily: Config.font.regular,
  },
  placeholderStyle: {
    fontSize: 14,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
    color: colors.text1,
  },
  input: {
    paddingHorizontal: 8,
    borderWidth: 0.5,
    borderColor: 'silver',
    borderRadius: 5,
    color: colors.black,
    backgroundColor: colors.mainBackground,
    //elevation: 0,
    fontFamily: Config.font.regular,
  },
  itemTextStyle: {
    fontFamily: Config.font.regular,
  },
});

export {
  ZText,
  ZPage,
  ZRow,
  NoRecords,
  NoItems,
  ZButton1,
  ZButton2,
  ZScrollPage,
  ZFldTextBox,
  ZFormField,
  ZFldDropDown,
  ZTextInput,
  formatNumberWithCommas,
};
