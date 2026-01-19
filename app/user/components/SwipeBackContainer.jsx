import { PanResponder, View } from 'react-native';

export default function SwipeBackContainer({ onBack, children, style }) {
  const responder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => {
      const isHorizontal = Math.abs(gesture.dx) > Math.abs(gesture.dy);
      return isHorizontal && gesture.dx > 12;
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx > 80 && gesture.vx > 0.3) {
        onBack?.();
      }
    },
  });

  return (
    <View style={style} {...responder.panHandlers}>
      {children}
    </View>
  );
}
