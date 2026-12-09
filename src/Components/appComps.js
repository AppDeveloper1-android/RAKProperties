/**
 

 */

import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  TextInput,
  ImageBackground,
} from 'react-native';

import { useSelector } from 'react-redux';
import { Dropdown } from 'react-native-element-dropdown';
import Ionicons from 'react-native-vector-icons/Ionicons';

import Icon from 'react-native-vector-icons/FontAwesome';
import { Checkbox, Searchbar, Button } from 'react-native-paper';

import { colors, Config } from '@/Config';

import { ZText, ZTextInput, ZRow } from './zComps';

const ZFormLabel = ({ label = '', labelStyle = {}, mandatory }) => {
  return (
    <View style={{ flexDirection: 'row', marginBottom: 5 }}>
      <ZText style={(styles.formLabel, labelStyle)}>{label}</ZText>
      {mandatory ? (
        <ZText style={{ color: colors.red, marginLeft: 3 }}>*</ZText>
      ) : null}
    </View>
  );
};

/* 
label, value, mandatory,  
*/
const ZFormField = ({ style = {}, ...props }) => {
  const margin1 = { marginTop: props.mt || 1, marginBottom: props.mb || 0 };
  return (
    <View style={[styles.formField, margin1, props.style]}>
      <ZFormLabel label={props.label} mandatory={props.mandatory} />
      {props.valueField}
    </View>
  );
};

const ZFldDropDown = React.forwardRef(
  (
    {
      mandatory = true,
      highlightFocus = false,
      dropdownPosition = 'auto',
      disable = false,
      ...props
    },
    ref = null,
  ) => {
    const [value, setValue] = useState(props.value);
    const [isFocus, setIsFocus] = useState(false);

    return (
      <ZFormField
        mt={props.mt}
        mb={props.mb}
        mandatory={props.mandatory}
        label={props.label}
        labelStyle={
          props.highlightFocus && isFocus ? { color: colors.button } : {}
        }
        valueField={
          <Dropdown
            disable={props.disable}
            ref={ref}
            autoScroll={false}
            style={[
              styles.dropdown,
              isFocus ? { borderColor: colors.button, borderWidth: 2 } : {},
            ]}
            itemTextStyle={{
              color: colors.text1,
              fontFamily: Config.font.regular,
            }}
            dropdownPosition={props.dropdownPosition}
            placeholderStyle={styles.placeholderStyle}
            selectedTextStyle={styles.selectedTextStyle}
            inputSearchStyle={styles.inputSearchStyle}
            searchPlaceholder={'Search'}
            containerStyle={{}}
            data={props.list}
            search={props.list?.length > 5}
            maxHeight={Config.devHeight * 0.65}
            labelField={props.ddLabelProp}
            valueField={props.ddValueProp}
            searchField={props.ddSearchProp}
            placeholder={!isFocus ? props.placeholder : '...'}
            value={value}
            onFocus={() => setIsFocus(true)}
            onBlur={() => setIsFocus(false)}
            onChange={item => {
              setValue(item[props.ddValueProp]);
              props.onChange(item);
              setIsFocus(false);
            }}
          />
        }
      />
    );
  },
);

const ZFldTextBox = ({
  label,
  mandatory,
  value,
  onChangeText,
  onSubmitEditing = null,
  placeholder,
  secureTextEntry = false,
  style = {},
  mt = null,
  mb = null,
  edit = null,
  max = null,
  keyboard = null,
  ref,
  ...props
}) => {
  return (
    <ZFormField
      mt={mt}
      mb={mb}
      label={label}
      mandatory={mandatory}
      valueField={
        <ZTextInput
          editable={edit}
          maxLength={max}
          keyboardType={keyboard}
          ref={ref}
          secureTextEntry={secureTextEntry}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          placeholder={placeholder}
          multiline={false}
          style={style}
        />
      }
    />
  );
};

const ZFldTextBox2 = React.forwardRef(
  (
    {
      label,
      mandatory,
      value,
      onChangeText,
      onSubmitEditing = null,
      placeholder,
      style = {},
      mt = null,
      mb = null,
      editable = true,
    },
    ref = null,
  ) => {
    return (
      <ZFormField
        mt={mt}
        mb={mb}
        label={label}
        mandatory={mandatory}
        valueField={
          <ZTextInput
            editable={editable}
            ref={ref}
            value={value}
            onChangeText={onChangeText}
            onSubmitEditing={onSubmitEditing}
            placeholder={placeholder}
            multiline={true}
            style={style}
          />
        }
      />
    );
  },
);

const ZAppButton = ({ caption, onPress, style = {}, disabled = false }) => {
  return (
    <TouchableOpacity
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, style]}
    >
      <ZText style={styles.buttonText}>{caption}</ZText>
    </TouchableOpacity>
  );
};

const ZAppButton2 = ({
  caption,
  onPress,
  style = {},
  disabled = false,
  bColor = '',
  fColor = '',
  border = true,
}) => {
  const sobj = { ...styles.button2Text };
  if (fColor) sobj.color = fColor;

  var obj = { ...styles.button2 };
  bColor && (obj.backgroundColor = bColor);
  !border && (obj.borderWidth = 0);
  obj = { ...obj, ...style };

  return (
    <TouchableOpacity disabled={disabled} onPress={onPress} style={obj}>
      <ZText style={sobj}>{caption}</ZText>
    </TouchableOpacity>
  );
};

const ZFooter = ({
  line1 = '',
  line2 = '',
  caption = '',
  onPress = () => {},
}) => {
  return (
    <ZRow style={styles.footer}>
      <View style={{ flex: 2 }}>
        <ZText style={styles.footerLine1}>{line1}</ZText>
        <ZText style={styles.footerLine2}>{line2}</ZText>
      </View>
      <ZAppButton caption={caption} onPress={onPress} />
    </ZRow>
  );
};

const ZOptionButtons = ({
  list = [{}],
  lfield = '',
  onItemSelect = () => {},
  defaultSelectedValue = null,
}) => {
  const [selectedValue, setSelectedValue] = useState(defaultSelectedValue);

  return (
    <View>
      {list.map((ele, index) => {
        let isActive = selectedValue === index;
        return (
          <TouchableOpacity
            key={'' + index + ele[lfield]}
            onPress={() => {
              setSelectedValue(index);
              onItemSelect(ele);
            }}
            style={styles.optionBtnRow}
          >
            <ZText style={{ flex: 1 }}>{ele[lfield]}</ZText>
            <Ionicons
              style={{ marginLeft: 10 }}
              name={
                isActive
                  ? 'radio-button-on-outline'
                  : 'radio-button-off-outline'
              }
              size={20}
              color={isActive ? colors.button : colors.black}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const ZFormRadioButtons = ({
  list = [{}],
  lfield = '',
  onItemSelect = () => {},
  defaultSelectedValue = null,
  value = '',
  setValue = () => {},
  containerStyle = {},
  horizontal = false,
}) => {
  return (
    <View
      style={[{ flexDirection: horizontal ? 'row' : 'column' }, containerStyle]}
    >
      {list.map((ele, index) => {
        let isActive = value === ele[lfield];
        return (
          <TouchableOpacity
            key={'' + index + ele[lfield]}
            onPress={() => {
              setValue(ele[lfield]);
              onItemSelect(ele);
            }}
            style={[
              styles.radioButton,
              { flex: horizontal ? 1 : null },
              list.length > 1
                ? {
                    marginTop: horizontal ? 0 : 5,
                    marginLeft: horizontal ? 15 : 0,
                  }
                : {},
              isActive
                ? {
                    // backgroundColor: colors.button + '30',
                    //  borderColor: colors.button,
                  }
                : {},
            ]}
          >
            <Ionicons
              style={{ marginRight: 10 }}
              name={
                isActive
                  ? 'radio-button-on-outline'
                  : 'radio-button-off-outline'
              }
              size={20}
              color={isActive ? colors.button : 'gray'}
            />
            <ZText style={{ flex: 1 }}>{ele[lfield]}</ZText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const ZRadioButtonsSimple = ({
  list = [{}],
  lfield = '',
  onItemSelect = () => {},
  value = '',
  setValue = () => {},
  containerStyle = {},
  horizontal = false,
}) => {
  return (
    <View
      style={[{ flexDirection: horizontal ? 'row' : 'column' }, containerStyle]}
    >
      {list.map((ele, index) => {
        let isActive = value === ele[lfield];
        return (
          <TouchableOpacity
            key={'' + index + ele[lfield]}
            onPress={() => {
              setValue(ele[lfield]);
              onItemSelect(ele);
            }}
            style={[
              styles.radioButton2,
              { flex: horizontal ? 1 : null },
              list.length > 1
                ? {
                    marginTop: horizontal ? 0 : 10,
                    marginLeft: horizontal ? 10 : 0,
                  }
                : {},
              isActive ? {} : {},
            ]}
          >
            <Ionicons
              style={{ marginRight: 10 }}
              name={
                isActive
                  ? 'radio-button-on-outline'
                  : 'radio-button-off-outline'
              }
              size={20}
              color={isActive ? colors.button : colors.black}
            />
            <ZText style={{ flex: 1 }}>{ele[lfield]}</ZText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const ZOptionIconButtons = ({
  list = [{}],
  lfield = '',
  onItemSelect = () => {},
  defaultSelectedValue = -1,
  containerStyle = {},
}) => {
  const [selectedValue, setSelectedValue] = useState(defaultSelectedValue);

  useEffect(() => {}, []);

  return (
    <View style={containerStyle}>
      {list.map((ele, index) => {
        let isActive = selectedValue === index;
        return (
          <TouchableOpacity
            key={'' + index + ele[lfield]}
            onPress={() => {
              onItemSelect(ele);
              setSelectedValue(index);
            }}
            style={[
              styles.optionBtnRow,
              isActive
                ? {
                    backgroundColor: colors.button + '30',
                    borderColor: colors.button,
                  }
                : {},
            ]}
          >
            <Ionicons
              style={{ marginRight: 15 }}
              name={ele.iname}
              size={20}
              color={colors.black}
            />
            <ZText style={{ flex: 1 }}>{ele[lfield]}</ZText>
            <Ionicons
              style={{ marginLeft: 10 }}
              name={
                isActive
                  ? 'radio-button-on-outline'
                  : 'radio-button-off-outline'
              }
              size={20}
              color={isActive ? colors.button : colors.black}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const RightArrow = ({ size = 25, color = colors.black, style = {} }) => (
  <Ionicons
    style={style}
    name={'chevron-forward-outline'}
    size={size}
    color={color}
  />
);

const ImageRowProductsList = ({
  list = {},
  nameField = '',
  amtField = '',
  imgField = '',
  LImgField = '',
  onPressItem = () => {},
}) => {
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={{
          paddingBottom: 10,
          borderRadius: 10,
          borderWidth: 0.5,
          borderColor: 'silver',
          marginLeft: 15,
          width: Config.devWidth * 0.35,
          overflow: 'hidden',
        }}
      >
        <Image
          resizeMode={'stretch'}
          style={{
            height: Config.devHeight * 0.1,
            borderTopLeftRadius: 10,
            borderTopRightRadius: 10,
            backgroundColor: 'transparent',
          }}
          source={item[imgField] ? { uri: item[imgField] } : item[LImgField]}
        />
        <View style={{ paddingHorizontal: 5, paddingVertical: 10 }}>
          <View
            style={{
              marginTop: 10,
              height: Config.devHeight * 0.08,
              // backgroundColor: 'gold',
              //alignItems: 'flex-start',
            }}
          >
            <ZRow space={true} style={{}}>
              <ZText style={{ fontWeight: '600', flex: 1 }}>
                {item[nameField]}
              </ZText>
              <RightArrow style={{ marginLeft: 3 }} />
            </ZRow>
            <ZText style={{ marginTop: 0 }} fs={14}>
              {item[amtField]}
            </ZText>
          </View>

          <TouchableOpacity
            onPress={() => onPressItem(item)}
            style={{
              padding: 10,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: colors.button,
              borderRadius: 5,
              // marginTop: 15,
              marginHorizontal: 10,
            }}
          >
            <ZText color={colors.button}>{'+   Add'}</ZText>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={list}
      renderItem={renderItem}
      keyExtractor={(item, index) => '' + index + item[nameField]}
      horizontal={true}
      style={{ marginTop: 20 }}
      contentContainerStyle={{ flexGrow: 0 }}
    />
  );
};

const SectionTitle = ({
  title,
  fs = 18,
  style = {},
  mt = 0,
  mb = 0,
  ml = 0,
}) => (
  <ZText
    style={{ marginTop: mt, marginBottom: mb, marginLeft: ml, ...style }}
    fs={fs}
  >
    {title}
  </ZText>
);

const PhoneInputBox = ({ value, onChangeText }) => (
  <ZRow
    style={{
      ...styles.field,
      paddingLeft: 15,
      paddingRight: 5,
      color: '#333',
    }}
  >
    <ZText
      style={{
        fontSize: 14,
        //  paddingVertical: 5,
        paddingRight: 10,
        borderRightWidth: 1,
        borderColor: 'silver',
      }}
    >
      {Config.phoneExt}
    </ZText>
    <TextInput
      keyboardType={'phone-pad'}
      placeholderTextColor={colors.placeholdertxt1}
      placeholder={'Enter Your Phone Number'}
      underlineColorAndroid={'transparent'}
      style={styles.phoneInput}
      value={value}
      onChangeText={onChangeText}
    />
  </ZRow>
);

const CityRow = ({
  list,
  value,
  onChangeValue,
  cityField = '',
  imgField = '',
}) => {
  const renderItem = ({ item }) => {
    const b = item[cityField] === value;
    return (
      <TouchableOpacity
        style={{
          overflow: 'hidden',
          borderRadius: 10,
          marginLeft: 10,
          height: Config.devHeight * 0.1,
          width: Config.devWidth * 0.35,
        }}
        onPress={() => onChangeValue(item)}
      >
        <ImageBackground
          source={{ uri: item[imgField] }}
          resizeMode={'stretch'}
          style={{
            height: '100%',
            width: '100%',
            justifyContent: 'flex-end',
            //  padding: 50,
          }}
        >
          <ZRow space>
            <ZText
              style={{ marginBottom: 10, marginHorizontal: 10 }}
              fs={14}
              color={b ? 'white' : 'snow'}
            >
              {item[cityField]}
            </ZText>
            <Ionicons
              name={b ? 'checkmark-circle-outline' : 'radio-button-off-outline'}
              size={20}
              color={b ? 'white' : 'snow'}
            />
          </ZRow>
        </ImageBackground>
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      contentContainerStyle={{ flexGrow: 0 }}
      horizontal={true}
      data={list}
      renderItem={renderItem}
      keyExtractor={(item, index) => '' + index + item[cityField]}
    />
  );
};

const ZSearchBar = ({ caption, style }) => {
  return (
    <View style={{ paddingHorizontal: 15, backgroundColor: 'white' }}>
      <View
        style={{
          borderWidth: 1,
          borderColor: 'lightgray',
          borderRadius: 5,
          flexDirection: 'row',
          alignItems: 'center',
          paddingLeft: 10,
          marginTop: 15,
          marginBottom: 10,
          backgroundColor: colors.textbackgroundclr,
          ...style,
        }}
      >
        <Ionicons name="search-outline" size={20} color={colors.button} />
        <TextInput
          style={{
            marginLeft: 5,
            paddingVertical: 5,
            fontFamily: Config.font.regular,
            color: colors.black,
          }}
          placeholder={caption}
          placeholderTextColor={colors.placeholdertxt1}
        />
      </View>
    </View>
  );
};

const ZSlider = ({
  containerStyle = {},
  list = [],
  local = false,
  imgFieldName = '',
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = React.useRef(null);

  const _renderItem = ({ item, index }) => {
    return (
      <Image
        style={{ width: '100%', height: '100%' }}
        resizeMode="cover"
        source={local ? item[imgFieldName] : { uri: item[imgFieldName] }}
      />
    );
  };

  return (
    <View
      style={{
        height: Config.devHeight * 0.35,
        ...containerStyle,
      }}
    >
      <Carousel
        layout={'default'}
        ref={carouselRef}
        data={list}
        sliderWidth={Config.devWidth}
        itemWidth={Config.devWidth}
        renderItem={_renderItem}
        onSnapToItem={index => setActiveIndex(index)}
        sliderHeight={Config.devHeight * 0.35}
        itemHeight={Config.devHeight * 0.35}
      />
      <Pagination
        dotsLength={list.length}
        activeDotIndex={activeIndex}
        carouselRef={carouselRef}
        // dotColor={'black'}
        inactiveDotStyle={styles.inactiveDotStyle}
        inactiveDotScale={1}
        dotStyle={styles.activeDotStyle}
        dotContainerStyle={{ marginTop: -100 }}
      />
    </View>
  );
};

const IconButton = ({
  iname,
  title,
  onPress,
  style = {},
  count = 0,
  iflag,
  disabled = false,
  useImage,
  image,
}) => {
  return (
    <View>
      <TouchableOpacity
        disabled={disabled}
        onPress={onPress}
        style={{
          borderWidth: 1,
          borderColor: 'lightgray',
          paddingHorizontal: 15,
          paddingVertical: 15,
          marginHorizontal: 3,
          borderRadius: 8,
          // width:'50%',
          justifyContent: 'center',
          alignItems: 'center',
          height: Config.devHeight * 0.13,
          width: Config.devWidth * 0.27,
          marginLeft: 15,
          opacity: disabled ? 0.5 : 1,
          ...style,
        }}
      >
        {useImage ? (
          <Image source={image} style={{ width: 40, height: 40 }} />
        ) : (
          <Icon
            name={iname}
            size={32}
            color={disabled ? colors.offline : colors.iconcolor}
          />
        )}

        {/*  <Ionicons name={iname} size={20} color={colors.iconcolor} /> */}
        {/*  <Image source={require('../Assets/Images/map.png')}
       style={{width: 20, height: 20}} /> */}
        <Text
          style={{
            marginTop: 10,
            color: disabled ? colors.offline : colors.text1,
            textAlign: 'center',
            fontSize: 13,
            fontFamily: Config.font.regular,
          }}
        >
          {title}
        </Text>
      </TouchableOpacity>
      {/* Check the flag its 1 show the count section if its greater then 0 hide the view*/}
      {count > 0 ? (
        <View
          style={{
            marginLeft: 10,
            backgroundColor: colors.red,
            height: 25,
            width: 25,
            borderRadius: 15,
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            right: -2,
            top: -5,
          }}
        >
          <Text
            style={{
              color: colors.white,
              fontSize: 12,
              fontFamily: Config.font.regular,
            }}
          >
            {' '}
            {count}{' '}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const ZRowButton = ({
  list = [
    {
      iname: '',
      title: '',
      onPress: null,
      iflag: '',
      count: 0,
      isDisable: false,
      useImage: false,
      image: '',
    },
  ],
}) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
      }}
    >
      {list.map((ele, index) => {
        return (
          <IconButton
            disabled={ele.isDisable}
            key={ele.title + index}
            iname={ele.iname}
            title={ele.title}
            onPress={ele.onPress}
            iflag={ele.iflag}
            useImage={ele.useImage}
            image={ele.image}
            count={ele.count || 0}
          />
        );
      })}
    </View>
  );
};

const IconButton2 = ({
  iname,
  title,
  onPress,
  count = 0,
  iflag,
  disabled = false,
  useImage = false,
  image,
}) => {
  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity
        disabled={disabled}
        onPress={onPress}
        style={{
          borderWidth: 1,
          borderColor: 'lightgray',
          paddingHorizontal: 15,
          // paddingVertical: 15,
          marginHorizontal: 10,
          borderRadius: 8,
          // width:'50%',
          alignItems: 'center',
          height: Config.devHeight * 0.07,
          width: Config.devWidth * 0.38,
          // marginLeft:15,
          flexDirection: 'row',
          opacity: disabled ? 0.5 : 1,
          //justifyContent:'space-between'
          //flex: 1,
        }}
      >
        {useImage ? (
          <Image source={image} style={{ width: 40, height: 40 }} />
        ) : (
          <Ionicons
            name={iname}
            size={20}
            color={disabled ? colors.offline : colors.iconcolor}
          />
        )}

        <Text
          style={{
            color: disabled ? colors.offline : colors.text1,
            marginLeft: 10,
            fontSize: 13,
            fontFamily: Config.font.regular,
          }}
        >
          {title}
        </Text>
      </TouchableOpacity>
      {/* Check the flag its 1 show the count section if its greater then 0 hide the view*/}
      {count > 0 ? (
        <View
          style={{
            marginLeft: 10,
            backgroundColor: colors.red,
            height: 25,
            width: 25,
            borderRadius: 15,
            alignItems: 'center',
            justifyContent: 'center',
            position: 'absolute',
            //right: ,
            top: -5,
            left: 120,
          }}
        >
          <Text
            style={{
              color: colors.white,
              fontSize: 12,
              fontFamily: Config.font.regular,
            }}
          >
            {' '}
            {count}{' '}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const ZRowButton2 = ({
  list = [
    {
      iname: '',
      title: '',
      onPress: null,
      iflag: '',
      count: 0,
      isDisable: false,
      useImage: false,
      image: '',
    },
  ],
}) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        // alignItems: 'center',
        paddingVertical: 10,
        justifyContent: 'space-between',
        paddingHorizontal: 5,
      }}
    >
      {list.map((ele, index) => {
        return (
          <IconButton2
            disabled={ele.isDisable}
            key={ele.title + index}
            iname={ele.iname}
            title={ele.title}
            onPress={ele.onPress}
            useImage={ele.useImage}
            image={ele.image}
            iflag={ele.iflag}
            count={ele.count || 0}
          />
        );
      })}
    </View>
  );
};

const SeperatorLine = ({ style = {} }) => {
  return (
    <View style={{ height: 1, backgroundColor: colors.borderclr, ...style }} />
  );
};

const Photo = () => {
  return (
    <View>
      <ZText
        style={{
          color: colors.black + 'df',
          fontSize: 16,
          fontWeight: 'bold',
          marginTop: 10,
        }}
      >
        Photos
      </ZText>

      <TouchableOpacity
        style={{
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: colors.button,
          paddingVertical: 20,
          marginVertical: 20,
          borderRadius: 5,
          alignItems: 'center',
        }}
      >
        <Ionicons name="camera-outline" size={30} color={colors.button} />
        <ZText
          style={{
            paddingVertical: 10,
            color: colors.black,
            fontWeight: 'bold',
          }}
        >
          Add new photo
        </ZText>
        <ZText style={{ color: 'gray', fontSize: 10 }}>
          Click thumbnail to view photo
        </ZText>
      </TouchableOpacity>
    </View>
  );
};

const Video = () => {
  return (
    <View>
      <ZText
        style={{
          color: colors.black + 'df',
          fontSize: 16,
          fontWeight: 'bold',
        }}
      >
        Videos
      </ZText>
      <TouchableOpacity
        style={{
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: colors.button,
          paddingVertical: 20,
          marginVertical: 20,
          borderRadius: 5,
          alignItems: 'center',
        }}
      >
        <Ionicons name="videocam-outline" size={30} color={colors.button} />
        <ZText
          style={{
            paddingVertical: 10,
            color: colors.black,
            fontWeight: 'bold',
          }}
        >
          Add new video
        </ZText>
        <ZText style={{ color: 'gray', fontSize: 10 }}>
          Click thumbnail to view video
        </ZText>
      </TouchableOpacity>
    </View>
  );
};

ZFormField.propTypes = {
  label: PropTypes.string,
  mandatory: PropTypes.bool,
  valueField: PropTypes.node,
  style: PropTypes.object,
  mt: PropTypes.number || PropTypes.string,
  mb: PropTypes.number || PropTypes.string,
};

ZFldDropDown.propTypes = {
  label: PropTypes.string,
  mandatory: PropTypes.bool,
  list: PropTypes.array,
  ddLabelProp: PropTypes.string,
  ddValueProp: PropTypes.string,
  placeholder: PropTypes.string,
  onChange: PropTypes.func,
  value: PropTypes.string,
  mt: PropTypes.number || PropTypes.string,
  mb: PropTypes.number || PropTypes.string,
  highlightFocus: PropTypes.bool,
  dropdownPosition: 'auto' | 'top' | 'bottom',
  disable: PropTypes.bool,
};

ZFldDropDown.defaultProps = {
  mandatory: true,
  value: null,
  highlightFocus: false,
  dropdownPosition: 'auto',
  disable: false,
};

const styles = StyleSheet.create({
  formField: {
    // marginTop: 15,
    zIndex: 9999,
    elevation: 20,
    overflow: 'visible',
  },
  formLabel: {
    // marginBottom: 10,
    color: colors.black + 'df',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dropdown: {
    // height: Config.devHeight * 0.07,
    // elevation: 5,
    height: 45,
    borderColor: 'silver',
    borderWidth: 0.5,
    borderRadius: 5,
    paddingHorizontal: 5,
    backgroundColor: colors.textbackgroundclr,
    color: 'red',
    paddingVertical: 5,
  },
  placeholderStyle: {
    color: colors.text2,
    fontSize: 13,
    fontFamily: Config.font.regular,
  },
  selectedTextStyle: {
    fontSize: 16,
    color: 'black',
    //marginVertical: 5,
    fontFamily: Config.font.regular,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 13,
    color: colors.text1,
    fontFamily: Config.font.regular,
  },
  input: {
    color: colors.text1,
    backgroundColor: '#eaeaea',
  },
  button: {
    backgroundColor: colors.button,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 5,
    elevation: 1,
    alignItems: 'center',
    // marginBottom:10
    // flex: 1,
    // height:Config.devHeight*0.07
  },
  button2: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderColor: colors.button,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 5,
    //elevation: 1,
  },
  buttonText: {
    color: 'white',
    fontSize: 13,
  },
  button2Text: {
    fontSize: 13,
    color: colors.button,
  },
  footerLine1: {
    color: 'silver',
    fontSize: 12,
  },
  footerLine2: {
    fontSize: 18,
  },
  optionBtnRow: {
    //paddingHorizontal: 5,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'silver',
    borderRadius: 10,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    // borderWidth: 1,
    borderColor: 'silver',
    borderRadius: 10,
    //paddingHorizontal: 10,
    height: Config.devHeight * 0.04,
  },
  radioButton2: {
    flexDirection: 'row',
    alignItems: 'center',
    //borderWidth: 1,
    //borderColor: 'silver',
    //borderRadius: 10,
    //paddingHorizontal: 10,
    //height: Config.devHeight * 0.06,
  },
  footer: {
    paddingVertical: 13,
    paddingHorizontal: 10,
    borderTopWidth: 0.5,
    borderColor: 'silver',
  },
  field: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 0.5,
    borderColor: 'silver',
    borderRadius: 5,
    backgroundColor: colors.mainBackground,
  },
  phoneInput: {
    //  paddingHorizontal: 8,
    //  borderWidth: 0.5,
    //  borderColor: 'silver',
    //  borderRadius: 5,
    color: colors.black,
    marginLeft: 10,
    fontFamily: Config.font.regular,
  },
  activeDotStyle: {
    width: 20,
    height: 5,
    borderRadius: 5,
    marginHorizontal: 8,
    backgroundColor: 'white',
  },
  inactiveDotStyle: {
    width: 20,
    height: 5,
    borderRadius: 5,
    marginHorizontal: 0,
  },
});

export {
  ZSearchBar,
  ZAppButton,
  ZFooter,
  ZFldTextBox,
  ZFldTextBox2,
  ZOptionButtons,
  SectionTitle,
  ZOptionIconButtons,
  ImageRowProductsList,
  ZAppButton2,
  RightArrow,
  ZFldDropDown,
  ZFormField,
  ZFormLabel,
  ZFormRadioButtons,
  ZRadioButtonsSimple,
  PhoneInputBox,
  CityRow,
  ZSlider,
  IconButton,
  ZRowButton,
  IconButton2,
  ZRowButton2,
  SeperatorLine,
  Photo,
  Video,
};
