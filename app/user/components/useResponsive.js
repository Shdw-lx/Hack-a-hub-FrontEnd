import { useWindowDimensions } from 'react-native';

import { Spacing } from '../styles/theme';

export default function useResponsive() {
  const { width } = useWindowDimensions();
  const horizontal =
    width >= 1200 ? Spacing.xl * 2 : width >= 900 ? Spacing.xl * 1.5 : width >= 600 ? Spacing.xl : Spacing.lg;
  const maxWidth = width >= 1200 ? 980 : width >= 900 ? 900 : width >= 600 ? 760 : width;

  return {
    contentStyle: {
      width: '100%',
      maxWidth,
      alignSelf: 'center',
      paddingHorizontal: horizontal,
    },
  };
}
