import React from 'react';
import { TextInput, TextInputProps, View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface Props extends TextInputProps {
  label?: string;
}

export const Input: React.FC<Props> = ({ label, style, ...rest }) => {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 10 }}>
      {label ? (
        <Text style={{ color: colors.textMuted, marginBottom: 4, fontSize: 13 }}>{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[
          {
            backgroundColor: colors.surfaceAlt,
            borderColor: colors.border,
            borderWidth: 1,
            color: colors.text,
            paddingHorizontal: 12,
            paddingVertical: 10,
            borderRadius: 10,
            fontSize: 15,
          },
          style,
        ]}
        {...rest}
      />
    </View>
  );
};
