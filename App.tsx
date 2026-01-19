import { SafeAreaProvider } from 'react-native-safe-area-context';

import Index from './app/index';
import { AppAlertProvider } from './app/user/components/AppAlertProvider';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppAlertProvider>
        <Index />
      </AppAlertProvider>
    </SafeAreaProvider>
  );
}
