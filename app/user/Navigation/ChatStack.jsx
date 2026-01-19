import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ChatListScreen from '../Chat/ChatListScreen';
import ChatRoomScreen from '../Chat/ChatRoomScreen';
import NewChatScreen from '../Chat/NewChatScreen';
import CallScreen from '../Chat/CallScreen';
import CallHistoryScreen from '../Chat/CallHistoryScreen';
import UserProfileScreen from '../Authentication & User profile/UserProfileScreen';

const Stack = createNativeStackNavigator();

export default function ChatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ChatList">
        {(props) => (
          <ChatListScreen
            {...props}
            onOpenChat={(chat) =>
              props.navigation.navigate('ChatRoom', {
                chatId: chat?.id,
                receiver: chat?.receiver,
              })
            }
            onNewChat={() => props.navigation.navigate('NewChat')}
            onViewHistory={() => props.navigation.navigate('CallHistory')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="ChatRoom">
        {(props) => (
          <ChatRoomScreen
            {...props}
            onBack={() => props.navigation.goBack()}
            onStartCall={(mode) =>
              props.navigation.navigate('Call', { mode: mode ?? 'audio' })
            }
            onStartVideo={(mode) =>
              props.navigation.navigate('Call', { mode: mode ?? 'video' })
            }
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="NewChat">
        {(props) => <NewChatScreen {...props} onBack={() => props.navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="CallHistory">
        {(props) => <CallHistoryScreen {...props} onBack={() => props.navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Call">
        {(props) => (
          <CallScreen
            {...props}
            mode={props.route.params?.mode}
            onBack={() => props.navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="UserProfile">
        {(props) => (
          <UserProfileScreen
            {...props}
            uid={props.route.params?.uid}
            onBack={() => props.navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
