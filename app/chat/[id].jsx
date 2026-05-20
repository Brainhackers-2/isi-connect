import { useRef, useEffect } from 'react';
import {
  View, FlatList, StyleSheet, Text,
  TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMessages, useSendMessage } from '../../hooks/useDiscussion';
import { useAuthStore } from '../../store/authStore';
import MessageBubble from '../../components/discussion/MessageBubble';
import MessageInput from '../../components/discussion/MessageInput';
import EmptyState from '../../components/ui/EmptyState';
import { Colors } from '../../constants/colors';
import { Typography } from '../../constants/typography';
import { Spacing } from '../../constants/spacing';

export default function ChatScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const flatListRef = useRef(null);

  const { data: messages, isLoading } = useMessages(id);
  const sendMutation = useSendMessage(id);

  useEffect(() => {
    if (messages?.length) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages?.length]);

  const handleSend = (content) => {
    sendMutation.mutate({ userId: user.id, content });
  };

  const renderMessage = ({ item, index }) => {
    const isOwn = item.user_id === user?.id;
    const prevMsg = messages?.[index - 1];
    const showAvatar = !prevMsg || prevMsg.user_id !== item.user_id;
    return <MessageBubble message={item} isOwn={isOwn} showAvatar={showAvatar} />;
  };

  return (
    <View style={styles.root}>
      {/* Header */}
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <View style={styles.onlineDot} />
            <Text style={styles.headerTitle} numberOfLines={1}>Discussion</Text>
          </View>
          <View style={styles.headerRight}>
            <Ionicons name="people-outline" size={20} color={Colors.textSecondary} />
          </View>
        </View>
      </SafeAreaView>

      {/* Messages */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {isLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator color={Colors.primary} size="large" />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages ?? []}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={
              <EmptyState
                icon="chatbubble-ellipses-outline"
                title="Démarrez la conversation"
                subtitle="Soyez le premier à envoyer un message dans ce fil."
              />
            }
          />
        )}

        <MessageInput onSend={handleSend} sending={sendMutation.isPending} />
        <View style={{ height: insets.bottom }} />
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  headerSafe: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md, gap: Spacing.md,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  headerTitle: {
    fontFamily: 'Poppins_600SemiBold',
    fontSize: Typography.sizes.md, color: Colors.textPrimary, flex: 1,
  },
  headerRight: { padding: Spacing.xs },
  messageList: { paddingVertical: Spacing.md, paddingBottom: Spacing.base },
});
