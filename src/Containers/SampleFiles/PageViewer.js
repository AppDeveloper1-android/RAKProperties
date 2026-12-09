import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import PagerView from 'react-native-pager-view';

import { colors } from '@/Config';
import { ZCommon, ZConsole } from '@/Services/zFunctions';

const items = [
  { id: 1, name: 'Item 1' },
  { id: 2, name: 'Item 2' },
  { id: 3, name: 'Item 3' },
  { id: 4, name: 'Item 4' },
  { id: 5, name: 'Item 5' },
  { id: 6, name: 'Item 6' },
];

export default function PageViewer() {
  const [currentIndex, setCurrentIndex] = useState(false);
  const pagerRef = useRef(null);

  const [scan2, setScan2] = useState(false);
  const [qrData, setQrData] = useState('');
  const [enable, setEnable] = useState(true);

  /*   const goToSecondPage = () => {
          if (pagerRef.current) {
              pagerRef.current.setPage(1);
          }
      };
  
      const goToSecondPage1 = () => {
          if (pagerRef.current) {
              pagerRef.current.setPage(0);
          }
      }; */

  const [currentPage, setCurrentPage] = useState(0);

  const goToNextPage = () => {
    if (enable) {
      ZConsole('next' + enable);
      if (pagerRef.current && currentPage < items.length) {
        pagerRef.current.setPage(currentPage + 1);
        setCurrentPage(currentPage + 1);
      }
    } else {
      ZCommon.ShowSnack('Add Photo 1');
    }
  };

  const goToPreviousPage = () => {
    if (enable) {
      if (pagerRef.current && currentPage > 0) {
        pagerRef.current.setPage(currentPage - 1);
        setCurrentPage(currentPage - 1);
        // setEnable(true)
      }
    } else {
      ZCommon.ShowSnack('Add Photo 2');
    }
  };

  const goToPage = page => {
    if (pagerRef.current) {
      pagerRef.current.setPage(page);
      setEnable(false);
    }
  };

  const onPageSelected = e => {
    const index = e.nativeEvent.position;
    //  ZConsole('Evernt ', e.nativeEvent)
    //  ZConsole('Evernt ', e)
    ZConsole('Index ' + index);
    ZConsole('Enable ' + enable);

    if (!enable) {
      ZCommon.ShowSnack('Add Photo 3');
    } else {
      if (index === 4) {
        ZCommon.ShowSnack('Add Photo 4');
        goToPage(currentPage);
      } else {
        setCurrentPage(index);
        // setEnable(true)
      }
    }

    //index > 0 ? ZConsole('yes') : ZConsole('no')
    /*   const a = false;
          if(a){
             setCurrentIndex(false)
          }else{
             setCurrentIndex(true)
          } */
  };

  const renderPagerViewItem = ({ item }) => (
    <View
      key={item.id}
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'ligtgray',
      }}
    >
      <Text>{item.name}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <TouchableOpacity
        style={{ height: 50 }}
        //  disabled={enable}
        disabled={currentPage === 0}
        //onPress={goToPreviousPage}
        onPress={goToPreviousPage}
        // onPress={()=>setScan2(true)}
      >
        <Text
          style={{
            fontSize: 20,
            color: currentPage === 0 ? colors.bgColor : colors.button,
          }}
        >
          Previous
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        disabled={currentPage === items.length - 1}
        style={{ height: 50 }}
        onPress={goToNextPage}
      >
        <Text
          style={{
            fontSize: 20,
            color:
              currentPage === items.length - 1 ? colors.bgColor : colors.button,
          }}
        >
          Next
        </Text>
      </TouchableOpacity>

      <Text style={{ fontSize: 20, alignSelf: 'center' }}>
        {currentPage + 1}
      </Text>

      <PagerView
        scrollEnabled={enable}
        ref={pagerRef}
        style={{ flex: 1 }}
        onPageSelected={e => onPageSelected(e)}
        initialPage={currentPage}
      >
        {items.map(item => renderPagerViewItem({ item }))}
      </PagerView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    backgroundColor: 'lightgray',
  },
});
