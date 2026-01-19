import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

export default function LogoField({ opacity = 0.12 }) {
  const { width, height } = useWindowDimensions();

  return (
    <View pointerEvents="none" style={styles.container}>
      <Image
        source={require('../../../assets/images/hackahublogo.png')}
        style={[styles.logo, { width, height, opacity }]}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  logo: {
    position: 'absolute',
  },
});
