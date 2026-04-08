import * as Font from 'expo-font';
import { Asset } from 'expo-asset';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';

let warmupPromise;

const STATIC_ASSETS = [
  require('../../../assets/images/hackahublogo.png'),
  require('../../../assets/images/logohah.png'),
];

export function warmStartupCache() {
  if (!warmupPromise) {
    warmupPromise = Promise.allSettled([
      Font.loadAsync({
        ...MaterialIcons.font,
        ...MaterialCommunityIcons.font,
      }),
      Asset.loadAsync(STATIC_ASSETS),
    ]);
  }
  return warmupPromise;
}

