import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TerminalScreen from '../Community/TerminalScreen';

const Stack = createNativeStackNavigator();

export default function TerminalStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Terminal">
        {(props) => <TerminalScreen {...props} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
