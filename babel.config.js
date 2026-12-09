const presets = ['module:@react-native/babel-preset'];
const plugins = ['react-native-paper/babel'];

plugins.push([
  'module-resolver',
  {
    root: ['./src'],
    extensions: [
      '.ios.js',
      '.android.js',
      '.ios.jsx',
      '.android.jsx',
      '.js',
      '.jsx',
      '.json',
      '.ts',
      '.tsx',
    ],
    alias: {
      '@': './src',
    },
  },
]);

module.exports = {
  presets,
  plugins,
};