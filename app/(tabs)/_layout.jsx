import { Tabs } from 'expo-router';
import TabBar from '../../components/ui/TabBar';
import { Colors } from '../../constants/colors';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Tabs.Screen name="index"      options={{ title: 'Accueil'    }} />
      <Tabs.Screen name="documents"  options={{ title: 'Cours'      }} />
      <Tabs.Screen name="exams"      options={{ title: 'Examens'    }} />
      <Tabs.Screen name="discussion" options={{ title: 'Discussion' }} />
      <Tabs.Screen name="profile"    options={{ title: 'Profil'     }} />
    </Tabs>
  );
}
