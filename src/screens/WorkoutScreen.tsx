import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, Dimensions, Alert } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { ScreenContainer } from '../components/ScreenContainer';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useTheme } from '../theme/ThemeContext';
import {
  WorkoutLog,
  WorkoutTemplate,
  addLog,
  addTemplate,
  getLogs,
  getTemplates,
  removeLog,
  removeTemplate,
} from '../storage/workouts';
import { todayKey, formatDate, lastNDays, shortDayLabel } from '../utils/date';

export const WorkoutScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [name, setName] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weight, setWeight] = useState('');

  const refresh = useCallback(async () => {
    const [t, l] = await Promise.all([getTemplates(), getLogs()]);
    setTemplates(t);
    setLogs(l);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleAddTemplate = async () => {
    const s = parseInt(sets, 10);
    const r = parseInt(reps, 10);
    const w = parseFloat(weight);
    if (!name.trim() || !Number.isFinite(s) || !Number.isFinite(r) || !Number.isFinite(w)) {
      Alert.alert('Invalid input', 'Enter a name, sets, reps, and weight (numbers).');
      return;
    }
    await addTemplate({ name: name.trim(), sets: s, reps: r, weight: w });
    setName('');
    setSets('');
    setReps('');
    setWeight('');
    await refresh();
  };

  const handleLog = async (t: WorkoutTemplate) => {
    await addLog({
      templateId: t.id,
      name: t.name,
      sets: t.sets,
      reps: t.reps,
      weight: t.weight,
      date: todayKey(),
    });
    await refresh();
  };

  const handleDeleteTemplate = (t: WorkoutTemplate) => {
    Alert.alert('Delete workout?', `Remove "${t.name}" template?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await removeTemplate(t.id);
          await refresh();
        },
      },
    ]);
  };

  const chartData = useMemo(() => {
    const days = lastNDays(7);
    const totalsByDay = days.map((d) => {
      const dayLogs = logs.filter((l) => l.date === d);
      return dayLogs.reduce((s, l) => s + l.sets * l.reps * l.weight, 0);
    });
    const labels = days.map(shortDayLabel);
    return { labels, totals: totalsByDay };
  }, [logs]);

  const screenWidth = Dimensions.get('window').width - 32;
  const hasChartData = chartData.totals.some((v) => v > 0);

  return (
    <ScreenContainer
      title="Workout"
      subtitle="Plan, log, and track strength training"
      onRefresh={refresh}
    >
      <Card>
        <Text style={{ color: colors.text, fontWeight: '600', fontSize: 16, marginBottom: 8 }}>
          New custom workout
        </Text>
        <Input label="Name" value={name} onChangeText={setName} placeholder="Bench Press" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Input
              label="Sets"
              value={sets}
              onChangeText={setSets}
              keyboardType="numeric"
              placeholder="3"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Reps"
              value={reps}
              onChangeText={setReps}
              keyboardType="numeric"
              placeholder="10"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Weight"
              value={weight}
              onChangeText={setWeight}
              keyboardType="numeric"
              placeholder="60"
            />
          </View>
        </View>
        <Button title="Add workout" onPress={handleAddTemplate} />
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontWeight: '600', fontSize: 16, marginBottom: 8 }}>
          Volume (last 7 days)
        </Text>
        {hasChartData ? (
          <LineChart
            data={{
              labels: chartData.labels,
              datasets: [{ data: chartData.totals }],
            }}
            width={screenWidth - 32}
            height={200}
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: colors.chartBackground,
              backgroundGradientFrom: colors.chartBackground,
              backgroundGradientTo: colors.chartBackground,
              decimalPlaces: 0,
              color: (opacity = 1) =>
                isDark
                  ? `rgba(59, 130, 246, ${opacity})`
                  : `rgba(37, 99, 235, ${opacity})`,
              labelColor: () => colors.textMuted,
              propsForDots: { r: '4', strokeWidth: '2', stroke: colors.primary },
            }}
            bezier
            style={{ borderRadius: 12 }}
          />
        ) : (
          <Text style={{ color: colors.textMuted }}>Log a workout to see your progress.</Text>
        )}
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontWeight: '600', fontSize: 16, marginBottom: 8 }}>
          My workouts
        </Text>
        {templates.length === 0 ? (
          <Text style={{ color: colors.textMuted }}>No workouts yet.</Text>
        ) : (
          templates.map((t) => (
            <View
              key={t.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 8,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>{t.name}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  {t.sets} × {t.reps} @ {t.weight} kg
                </Text>
              </View>
              <Button title="Log" onPress={() => handleLog(t)} style={{ marginRight: 8 }} />
              <Pressable onPress={() => handleDeleteTemplate(t)}>
                <Text style={{ color: colors.danger, paddingHorizontal: 6 }}>✕</Text>
              </Pressable>
            </View>
          ))
        )}
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontWeight: '600', fontSize: 16, marginBottom: 8 }}>
          History
        </Text>
        {logs.length === 0 ? (
          <Text style={{ color: colors.textMuted }}>No sessions logged yet.</Text>
        ) : (
          logs.slice(0, 30).map((l) => (
            <View
              key={l.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 8,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>{l.name}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  {formatDate(new Date(l.loggedAt))} · {l.sets}×{l.reps} @ {l.weight} kg
                </Text>
              </View>
              <Pressable
                onPress={async () => {
                  await removeLog(l.id);
                  await refresh();
                }}
              >
                <Text style={{ color: colors.danger, paddingHorizontal: 6 }}>✕</Text>
              </Pressable>
            </View>
          ))
        )}
      </Card>
    </ScreenContainer>
  );
};
