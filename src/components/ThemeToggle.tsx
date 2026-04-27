import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemeMode, useTheme } from '../theme/ThemeContext';

const ORDER: ThemeMode[] = ['system', 'light', 'dark'];
const LABEL: Record<ThemeMode, string> = {
  system: '🌗',
  light: '☀️',
  dark: '🌙',
};

export const ThemeToggle: React.FC = () => {
  const { mode, setMode, colors } = useTheme();
  const next = () => {
    const idx = ORDER.indexOf(mode);
    setMode(ORDER[(idx + 1) % ORDER.length]);
  };
  return (
    <SafeAreaView
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: 0,
        right: 0,
      }}
      edges={['top']}
    >
      <View style={{ padding: 12 }} pointerEvents="box-none">
        <Pressable
          onPress={next}
          accessibilityLabel={`Theme: ${mode}`}
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: 999,
            paddingVertical: 6,
            paddingHorizontal: 12,
          }}
        >
          <Text style={{ color: colors.text, fontSize: 16 }}>{LABEL[mode]}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};
