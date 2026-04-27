import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Switch, Alert, Platform } from 'react-native';
import { ScreenContainer } from '../components/ScreenContainer';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useTheme } from '../theme/ThemeContext';
import {
  WaterDay,
  WaterSettings,
  addGlass,
  getDay,
  getSettings,
  removeLastGlass,
  saveSettings,
  totalMlForDay,
} from '../storage/water';
import { cancelHourlyReminders, scheduleHourlyReminders } from '../utils/notifications';

export const WaterScreen: React.FC = () => {
  const { colors } = useTheme();
  const [day, setDay] = useState<WaterDay>({ date: '', glassesMl: [] });
  const [settings, setSettings] = useState<WaterSettings>({
    goalLiters: 2.5,
    glassMl: 250,
    remindersEnabled: false,
  });
  const [goalInput, setGoalInput] = useState('2.5');
  const [glassInput, setGlassInput] = useState('250');

  const refresh = useCallback(async () => {
    const [d, s] = await Promise.all([getDay(), getSettings()]);
    setDay(d);
    setSettings(s);
    setGoalInput(String(s.goalLiters));
    setGlassInput(String(s.glassMl));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const totalMl = useMemo(() => totalMlForDay(day), [day]);
  const goalMl = settings.goalLiters * 1000;
  const progress = Math.min(1, goalMl > 0 ? totalMl / goalMl : 0);
  const remainingMl = Math.max(0, goalMl - totalMl);

  const handleAdd = async () => {
    const updated = await addGlass(settings.glassMl);
    setDay(updated);
  };

  const handleUndo = async () => {
    const updated = await removeLastGlass();
    setDay(updated);
  };

  const handleSaveSettings = async () => {
    const goal = parseFloat(goalInput);
    const glass = parseInt(glassInput, 10);
    if (!Number.isFinite(goal) || goal <= 0 || !Number.isFinite(glass) || glass <= 0) {
      Alert.alert('Invalid input', 'Enter a positive goal (liters) and glass size (ml).');
      return;
    }
    const next: WaterSettings = { ...settings, goalLiters: goal, glassMl: glass };
    await saveSettings(next);
    setSettings(next);
  };

  const handleToggleReminders = async (value: boolean) => {
    if (Platform.OS === 'web') {
      Alert.alert('Notifications', 'Hourly reminders work on iOS / Android devices.');
      return;
    }
    if (value) {
      const ok = await scheduleHourlyReminders();
      if (!ok) {
        Alert.alert('Permission denied', 'Enable notifications in system settings to use reminders.');
        return;
      }
    } else {
      await cancelHourlyReminders();
    }
    const next = { ...settings, remindersEnabled: value };
    await saveSettings(next);
    setSettings(next);
  };

  return (
    <ScreenContainer
      title="Water"
      subtitle="Stay hydrated, hour by hour"
      onRefresh={refresh}
    >
      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>Today</Text>
        <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 4 }}>
          {(totalMl / 1000).toFixed(2)} L of {settings.goalLiters.toFixed(2)} L
        </Text>
        <View
          style={{
            height: 14,
            backgroundColor: colors.surfaceAlt,
            borderRadius: 8,
            overflow: 'hidden',
            marginTop: 12,
          }}
        >
          <View
            style={{
              width: `${progress * 100}%`,
              backgroundColor: colors.primary,
              height: '100%',
            }}
          />
        </View>
        <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 6 }}>
          {remainingMl > 0
            ? `${(remainingMl / 1000).toFixed(2)} L to go`
            : 'Goal reached! 🎉'}
        </Text>

        <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
          <Button title={`+1 glass (${settings.glassMl} ml)`} onPress={handleAdd} style={{ flex: 1 }} />
          <Button
            title="Undo"
            variant="secondary"
            onPress={handleUndo}
            disabled={day.glassesMl.length === 0}
          />
        </View>
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          Settings
        </Text>
        <Input
          label="Daily goal (liters)"
          value={goalInput}
          onChangeText={setGoalInput}
          keyboardType="numeric"
        />
        <Input
          label="Glass size (ml)"
          value={glassInput}
          onChangeText={setGlassInput}
          keyboardType="numeric"
        />
        <Button title="Save" onPress={handleSaveSettings} />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: 16,
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>Hourly reminders</Text>
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
              Notify me to drink water every hour
            </Text>
          </View>
          <Switch value={settings.remindersEnabled} onValueChange={handleToggleReminders} />
        </View>
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          Glasses today ({day.glassesMl.length})
        </Text>
        {day.glassesMl.length === 0 ? (
          <Text style={{ color: colors.textMuted }}>No glasses logged yet.</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {day.glassesMl.map((ml, i) => (
              <View
                key={i}
                style={{
                  paddingVertical: 6,
                  paddingHorizontal: 10,
                  borderRadius: 999,
                  backgroundColor: colors.surfaceAlt,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ color: colors.text, fontSize: 12 }}>{ml} ml</Text>
              </View>
            ))}
          </View>
        )}
      </Card>
    </ScreenContainer>
  );
};
