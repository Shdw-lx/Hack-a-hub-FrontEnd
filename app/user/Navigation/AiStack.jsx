import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AIScreen from '../AI Assistant/AIScreen';
import AILogScreen from '../AI Assistant/AILogScreen';

const Stack = createNativeStackNavigator();

export default function AiStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AIChat">
        {(props) => <AIScreen {...props} />}
      </Stack.Screen>
      <Stack.Screen name="AILog">
        {(props) => <AILogScreen {...props} onBack={() => props.navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
