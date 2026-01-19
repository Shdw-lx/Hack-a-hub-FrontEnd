import { createNativeStackNavigator } from '@react-navigation/native-stack';

import CommunityHubScreen from '../Community/CommunityHubScreen';
import HackathonListScreen from '../Hackathons/HackathonListScreen';
import HackathonDetailScreen from '../Hackathons/HackathonDetailScreen';
import TeamsProjectsScreen from '../Teams/TeamsProjectsScreen';

const Stack = createNativeStackNavigator();

export default function CommunityStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CommunityHub">
        {(props) => (
          <CommunityHubScreen
            {...props}
            onOpenHackathons={() => props.navigation.navigate('Hackathons')}
            onOpenTeams={() => props.navigation.navigate('Teams')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Hackathons">
        {(props) => (
          <HackathonListScreen
            {...props}
            onOpenDetail={(hackathon) =>
              props.navigation.navigate('HackathonDetail', { hackathon })
            }
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="HackathonDetail">
        {(props) => (
          <HackathonDetailScreen
            {...props}
            onBack={() => props.navigation.goBack()}
            hackathon={props.route.params?.hackathon}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Teams">
        {(props) => (
          <TeamsProjectsScreen {...props} onBack={() => props.navigation.goBack()} />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
