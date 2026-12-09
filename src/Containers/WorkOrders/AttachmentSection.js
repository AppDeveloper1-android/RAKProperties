import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { ZText } from '@/Components/zComps';
import { Config } from '@/Config';
const formatDate = date => {
  if (!date) {
    return '';
  }

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const AttachmentSection = ({
  expiryApplicable = true,
  issueDate: initialIssueDate = new Date(),
  //issueDate: initialIssueDate = null,
  expiryDate: initialExpiryDate = null,
  onIssueDateChange,
  onExpiryDateChange,
  onSelectFile,
  onTakePhoto,
  IsPhotoRestricted,
}) => {
  const [issueDate, setIssueDate] = useState(initialIssueDate);
  const [expiryDate, setExpiryDate] = useState(initialExpiryDate);
  const [activeDate, setActiveDate] = useState(null);

  console.log('IsPhotoRestricted ', IsPhotoRestricted);

  const openDatePicker = type => {
    setActiveDate(type);
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setActiveDate(null);
    }

    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    if (activeDate === 'issue') {
      setIssueDate(selectedDate);
      onIssueDateChange?.(selectedDate);
    } else if (activeDate === 'expiry') {
      setExpiryDate(selectedDate);
      onExpiryDateChange?.(selectedDate);
    }

    if (Platform.OS === 'ios') {
      setActiveDate(null);
    }
  };

  const renderDateField = (label, value, type) => (
    <View style={styles.dateColumn}>
      <ZText style={styles.dateLabel}>
        {label}
        <Text style={styles.required}>*</Text>
      </ZText>

      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.dateInput}
        onPress={() => openDatePicker(type)}
      >
        <ZText style={[styles.dateValue, !value && styles.placeholderText]}>
          {value ? formatDate(value) : 'Select date'}
        </ZText>

        <ZText style={styles.calendarIcon}>📅</ZText>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {expiryApplicable && (
        <View style={styles.dateSection}>
          <View style={styles.dateRow}>
            {renderDateField('Document Issue Date', issueDate, 'issue')}

            {renderDateField('Document Expiry Date', expiryDate, 'expiry')}
          </View>
        </View>
      )}

      <ZText style={styles.attachmentTitle}>
        Attachment<ZText style={styles.required}>*</ZText>
      </ZText>

      {IsPhotoRestricted ? (
        <View style={styles.attachmentRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.attachmentButton}
            onPress={onSelectFile}
          >
            <Text style={styles.attachmentIcon}>📂</Text>
            <ZText style={styles.buttonTitle}>Select File</ZText>
            <ZText style={styles.buttonSubtitle}>
              Choose from device storage
            </ZText>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.attachmentRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.attachmentButton}
            onPress={onSelectFile}
          >
            <Text style={styles.attachmentIcon}>📂</Text>
            <ZText style={styles.buttonTitle}>Select File</ZText>
            <ZText style={styles.buttonSubtitle}>
              Choose from device storage
            </ZText>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.attachmentButton}
            onPress={onTakePhoto}
          >
            <Text style={styles.attachmentIcon}>📷</Text>
            <ZText style={styles.buttonTitle}>Take Photo</ZText>
            <ZText style={styles.buttonSubtitle}>Capture using camera</ZText>
          </TouchableOpacity>
        </View>
      )}

      {activeDate !== null && (
        <DateTimePicker
          value={
            activeDate === 'issue'
              ? issueDate || new Date()
              : expiryDate || issueDate || new Date()
          }
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          maximumDate={
            activeDate === 'issue' && expiryDate ? expiryDate : undefined
          }
          minimumDate={
            activeDate === 'expiry' && issueDate ? issueDate : undefined
          }
        />
      )}
    </View>
  );
};

export default AttachmentSection;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#FFFFFF',
  },

  dateSection: {
    marginHorizontal: 13,
    marginTop: 8,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 5,
    borderWidth: 1,
    borderColor: '#F5A623',
    borderStyle: 'dashed',
    borderRadius: 10,
    backgroundColor: '#FFFCF6',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },

  warningIcon: {
    fontSize: 15,
    marginRight: 8,
    marginTop: 1,
  },

  infoText: {
    flex: 1,
    color: '#94702D',
    fontSize: 12,
    lineHeight: 17,
    fontFamily: Config.font.bold,
  },

  dateRow: {
    flexDirection: 'row',
    gap: 16,
  },

  dateColumn: {
    flex: 1,
    minWidth: 0,
  },

  dateLabel: {
    color: '#252525',
    fontSize: 14,
    fontFamily: Config.font.bold,
    marginBottom: 7,
  },

  required: {
    color: '#E85D25',
    fontFamily: Config.font.bold,
  },

  dateInput: {
    height: 53,
    borderWidth: 1,
    borderColor: '#D2D2D2',
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
  },

  dateValue: {
    color: '#292929',
    fontSize: 15,
    flexShrink: 1,
  },

  placeholderText: {
    color: '#9AA0A6',
  },

  calendarIcon: {
    fontSize: 15,
    marginLeft: 4,
  },

  attachmentTitle: {
    marginTop: 23,
    marginHorizontal: 13,
    marginBottom: 10,
    color: '#222222',
    fontSize: 19,
    fontFamily: Config.font.bold,
  },

  attachmentRow: {
    flexDirection: 'row',
    gap: 18,
    marginHorizontal: 13,
    marginBottom: 15,
  },

  attachmentButton: {
    flex: 1,
    height: 153,
    borderWidth: 2,
    borderColor: '#00AAA5',
    borderStyle: 'dashed',
    borderRadius: 10,
    backgroundColor: '#F3FAFA',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  attachmentIcon: {
    fontSize: 34,
    marginBottom: 7,
  },

  buttonTitle: {
    color: '#202020',
    fontSize: 16,
    fontFamily: Config.font.bold,
    marginBottom: 7,
  },

  buttonSubtitle: {
    color: '#8A9699',
    fontSize: 12,
    textAlign: 'center',
  },
});
