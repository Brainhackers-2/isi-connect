import { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useAssistant } from '../hooks/useAssistant';
import { Colors } from '../constants/colors';
import { Typography } from '../constants/typography';
import { Spacing } from '../constants/spacing';

const SUGGESTIONS = [
  'Explique-moi le modèle OSI',
  'C\'est quoi la différence TCP / UDP ?',
  'Aide-moi à comprendre les jointures SQL',
  'Comment fonctionne le routage OSPF ?',
  'Qu\'est-ce que la complexité algorithmique ?',
];

function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.bubbleRow, isUser && styles.bubbleRowUser]}>
      {!isUser && (
        <View style={styles.botAvatar}>
          <Ionicons name="sparkles" size={14} color={Colors.accent} />
        </View>
      )}
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
        {isUser ? (
          <LinearGradient
            colors={Colors.gradient.primary}
            style={styles.bubbleGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.bubbleTextUser}>{message.content}</Text>
          </LinearGradient>
        ) : (
          <View style={styles.bubbleBotInner}>
            <Text style={styles.bubbleTextBot}>{message.content}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function TypingIndicator() {
  return (
    <View style={styles.bubbleRow}>
      <View style={styles.botAvatar}>
        <Ionicons name="sparkles" size={14} color={Colors.accent} />
      </View>
      <View style={styles.typingBubble}>
        <ActivityIndicator size="small" color={Colors.accent} />
        <Text style={styles.typingText}>ISI Assistant réfléchit...</Text>
      </View>
    </View>
  );
}

export default function AssistantScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef(null);
  const { messages, isLoading, error, sendMessage, clearConversation } = useAssistant();

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length, isLoading]);

  useEffect(() => {
    if (error) {
      Alert.alert('Erreur', error, [{ text: 'OK' }]);
    }
  }, [error]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;
    const text = inputText.trim();
    setInputText('');
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(text);
  };

  const handleSuggestion = async (suggestion) => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    sendMessage(suggestion);
  };

  const handleClear = () => {
    Alert.alert(
      'Nouvelle conversation',
      'Effacer l\'historique de cette conversation ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Effacer', style: 'destructive', onPress: clearConversation },
      ]
    );
  };

  const isEmpty = messages.length === 0;

  return (
    <View style={styles.root}>
      {/* Header */}
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <LinearGradient
              colors={[Colors.accent, Colors.primary]}
              style={styles.headerIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="sparkles" size={16} color={Colors.white} />
            </LinearGradient>
            <View>
              <Text style={styles.headerTitle}>ISI Assistant</Text>
              <Text style={styles.headerSubtitle}>Propulsé par Groq · Llama 3.3</Text>
            </View>
          </View>

          {messages.length > 0 && (
            <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
              <Ionicons name="trash-outline" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Messages / Empty state */}
        {isEmpty ? (
          <View style={styles.emptyContainer}>
            <LinearGradient
              colors={[Colors.accent + '25', Colors.primary + '15']}
              style={styles.emptyIcon}
            >
              <Ionicons name="sparkles" size={40} color={Colors.accent} />
            </LinearGradient>
            <Text style={styles.emptyTitle}>Bonjour ! Je suis ISI Assistant 👋</Text>
            <Text style={styles.emptySubtitle}>
              Pose-moi toutes tes questions sur tes cours, tes examens ou la programmation.
            </Text>

            <View style={styles.suggestionsContainer}>
              <Text style={styles.suggestionsLabel}>Suggestions :</Text>
              {SUGGESTIONS.map((s, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.suggestionChip}
                  onPress={() => handleSuggestion(s)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="bulb-outline" size={14} color={Colors.accent} />
                  <Text style={styles.suggestionText}>{s}</Text>
                  <Ionicons name="arrow-forward" size={12} color={Colors.textMuted} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item }) => <MessageBubble message={item} />}
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={isLoading ? <TypingIndicator /> : null}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
          />
        )}

        {/* Input */}
        <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, 8) }]}>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Pose ta question..."
              placeholderTextColor={Colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={2000}
              selectionColor={Colors.accent}
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity
              style={[styles.sendBtn, (inputText.trim() && !isLoading) && styles.sendBtnActive]}
              onPress={handleSend}
              disabled={!inputText.trim() || isLoading}
            >
              <LinearGradient
                colors={(inputText.trim() && !isLoading)
                  ? [Colors.accent, Colors.primary]
                  : [Colors.surfaceLight, Colors.surfaceLight]}
                style={styles.sendBtnGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons
                  name="send"
                  size={18}
                  color={(inputText.trim() && !isLoading) ? Colors.white : Colors.textMuted}
                />
              </LinearGradient>
            </TouchableOpacity>
          </View>
          <Text style={styles.disclaimer}>
            Les réponses peuvent contenir des erreurs. Vérifiez toujours.
          </Text>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },

  headerSafe: { backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border },
  header: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md, gap: Spacing.md,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  headerInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerIcon: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontFamily: 'Poppins_600SemiBold', fontSize: Typography.sizes.base, color: Colors.textPrimary },
  headerSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 10, color: Colors.accent },
  clearBtn: {
    width: 34, height: 34, borderRadius: 10,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },

  // Empty state
  emptyContainer: { flex: 1, alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.xxxl },
  emptyIcon: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.xl,
  },
  emptyTitle: {
    fontFamily: 'Poppins_600SemiBold', fontSize: Typography.sizes.md,
    color: Colors.textPrimary, textAlign: 'center', marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base,
    color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xl,
  },
  suggestionsContainer: { width: '100%', gap: Spacing.sm },
  suggestionsLabel: { fontFamily: 'Inter_500Medium', fontSize: Typography.sizes.sm, color: Colors.textMuted, marginBottom: 4 },
  suggestionChip: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Spacing.radius.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
  },
  suggestionText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textPrimary },

  // Messages
  messageList: { padding: Spacing.base, paddingBottom: Spacing.md, gap: Spacing.md },
  bubbleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  bubbleRowUser: { flexDirection: 'row-reverse' },
  botAvatar: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: Colors.accent + '20', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  bubble: { maxWidth: '80%' },
  bubbleUser: {},
  bubbleBot: {},
  bubbleGradient: { borderRadius: 18, borderBottomRightRadius: 4, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  bubbleTextUser: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.white, lineHeight: 22 },
  bubbleBotInner: {
    backgroundColor: Colors.surface, borderRadius: 18, borderBottomLeftRadius: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  bubbleTextBot: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary, lineHeight: 22 },

  // Typing indicator
  typingBubble: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, borderRadius: 18, borderBottomLeftRadius: 4,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  typingText: { fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.sm, color: Colors.textSecondary },

  // Input
  inputContainer: {
    backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.border,
    paddingTop: Spacing.sm, paddingHorizontal: Spacing.base,
  },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm, marginBottom: 4 },
  input: {
    flex: 1, minHeight: 44, maxHeight: 120,
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 22, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    fontFamily: 'Inter_400Regular', fontSize: Typography.sizes.base, color: Colors.textPrimary,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 22, overflow: 'hidden' },
  sendBtnActive: {},
  sendBtnGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  disclaimer: {
    fontFamily: 'Inter_400Regular', fontSize: 10,
    color: Colors.textMuted, textAlign: 'center', paddingBottom: 4,
  },
});
