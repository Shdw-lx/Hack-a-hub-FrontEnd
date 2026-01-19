import { createNativeStackNavigator } from '@react-navigation/native-stack';

import FeedScreen from '../Feed/FeedScreen';
import PostDetailScreen from '../Feed/PostDetailScreen';
import CommentScreen from '../Feed/CommentScreen';
import CreatePostScreen from '../Feed/CreatePostScreen';
import SearchScreen from '../Feed/SearchScreen';
import HackathonListScreen from '../Hackathons/HackathonListScreen';
import HackathonDetailScreen from '../Hackathons/HackathonDetailScreen';
import TeamsProjectsScreen from '../Teams/TeamsProjectsScreen';

const Stack = createNativeStackNavigator();

export default function FeedStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Feed">
        {(props) => (
          <FeedScreen
            {...props}
            onOpenPost={(post) =>
              props.navigation.navigate('PostDetail', { postId: post?.id })
            }
            onComment={(post) =>
              props.navigation.navigate('Comment', {
                postId: post?.id,
                post,
                returnTo: 'Feed',
              })
            }
            onSearch={() => props.navigation.navigate('Search')}
            onOpenHackathons={() => props.navigation.navigate('Hackathons')}
            onOpenTeams={() => props.navigation.navigate('Teams')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="PostDetail">
        {(props) => (
          <PostDetailScreen
            {...props}
            postId={props.route.params?.postId}
            onBack={() => props.navigation.goBack()}
            onComment={(post) =>
              props.navigation.navigate('Comment', {
                postId: post?.id ?? props.route.params?.postId,
                post: post ?? props.route.params?.post,
                returnTo: 'PostDetail',
              })
            }
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Comment">
        {(props) => (
          <CommentScreen
            {...props}
            post={props.route.params?.post}
            postId={props.route.params?.postId}
            onBack={() => props.navigation.goBack()}
            onSubmit={() => {}}
            onSaveDraft={() => props.navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="CreatePost">
        {(props) => (
          <CreatePostScreen
            {...props}
            postType={props.route.params?.postType}
            onBack={() => props.navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Search">
        {(props) => <SearchScreen {...props} onBack={() => props.navigation.goBack()} />}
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
        {(props) => <TeamsProjectsScreen {...props} onBack={() => props.navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
