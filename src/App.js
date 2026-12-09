import 'react-native-gesture-handler';
import React from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/lib/integration/react';
import { store, persistor } from '@/Store';
import ApplicationNavigator from '@/Navigators/Application';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import './Translations';

const App = () => (
  <Provider store={store}>
    <PersistGate loading={null} persistor={persistor}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ApplicationNavigator />
      </GestureHandlerRootView>
    </PersistGate>
  </Provider>
);

export default App;
