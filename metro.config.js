const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

const emptyModule = path.resolve(__dirname, 'utils/empty-module.js');
const reanimatedMock = path.resolve(__dirname, 'utils/reanimated-mock.js');

config.resolver.extraNodeModules = {
  // Shim Reanimated → composants React Native natifs (compatible Expo Go)
  'react-native-reanimated': reanimatedMock,

  // Polyfills Node.js pour @supabase/realtime-js (ws)
  stream: require.resolve('readable-stream'),
  crypto: emptyModule,
  net:    emptyModule,
  tls:    emptyModule,
  zlib:   emptyModule,
  os:     emptyModule,
  fs:     emptyModule,
  http:   emptyModule,
  https:  emptyModule,
  path:   emptyModule,
  url:    emptyModule,
};

module.exports = config;
