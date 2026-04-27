import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, Alert, Platform, Dimensions } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BarChart } from 'react-native-chart-kit';
import { ScreenContainer } from '../components/ScreenContainer';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useTheme } from '../theme/ThemeContext';
import {
  SleepEntry,
  addEntry,
  durationHours,
  entryDateKey,
  getEntries,
  removeEntry,
} from '../storage/sleep';
import { formatDate, formatTime, lastNDays, shortDayLabel } from '../utils/date';

export const SleepScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [entries, setEntries] = useState<SleepEntry[]>([]);
  const [bedTime, setBedTime] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    d.setHours(23, 0, 0, 0);
    return d;
  });
  const [wakeTime, setWakeTime] = useState<Date>(() => {
    const d = new Date();
    d.setHours(7, 0, 0, 0);
    return d;
  });
  const [quality, setQuality] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [showBed, setShowBed] = useState(false);
  const [showWake, setShowWake] = useState(false);

  const refresh = useCallback(async () => {
    setEntries(await getEntries());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleSave = async () => {
    if (wakeTime.getTime() <= bedTime.getTime()) {
      Alert.alert('Invalid times', 'Wake time must be after bed time.');
      return;
    }
    await addEntry({
      bedTimeISO: bedTime.toISOString(),
      wakeTimeISO: wakeTime.toISOString(),
      quality,
    });
    await refresh();
  };

  const chart = useMemo(() => {
    const days = lastNDays(7);
    const totals = days.map((d) => {
      const dayEntries = entries.filter((e) => entryDateKey(e) === d);
      return dayEntries.reduce((s, e) => s + durationHours(e), 0);
    });
    return { labels: days.map(shortDayLabel), totals };
  }, [entries]);

  const screenWidth = Dimensions.get('window').width - 32;
  const hasChart = chart.totals.some((v) => v > 0);

  const lastEntry = entries[0];
  const lastHours = lastEntry ? durationHours(lastEntry) : 0;
  const weeklyAvg =
    chart.totals.filter((v) => v > 0).length > 0
      ? chart.totals.reduce((s, v) => s + v, 0) /
        Math.max(1, chart.totals.filter((v) => v > 0).length)
      : 0;

  const showBedPicker = () => {
    if (Platform.OS === 'android') setShowBed(true);
    else setShowBed((s) => !s);
  };
  const showWakePicker = () => {
    if (Platform.OS === 'android') setShowWake(true);
    else setShowWake((s) => !s);
  };

  return (
    <ScreenContainer title="Sleep" subtitle="Log and track sleep patterns" onRefresh={refresh}>
      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>Last night</Text>
        <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 4 }}>
          {lastEntry
            ? `${lastHours.toFixed(1)} h · quality ${'⭐'.repeat(lastEntry.quality)}`
            : 'No sleep logged yet.'}
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 4 }}>
          7-day average: {weeklyAvg.toFixed(1)} h
        </Text>
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          Weekly sleep
        </Text>
        {hasChart ? (
          <BarChart
            data={{
              labels: chart.labels,
              datasets: [{ data: chart.totals }],
            }}
            width={screenWidth - 32}
            height={200}
            yAxisLabel=""
            yAxisSuffix="h"
            fromZero
            showValuesOnTopOfBars
            chartConfig={{
              backgroundColor: colors.chartBackground,
              backgroundGradientFrom: colors.chartBackground,
              backgroundGradientTo: colors.chartBackground,
              decimalPlaces: 1,
              color: (opacity = 1) =>
                isDark
                  ? `rgba(52, 211, 153, ${opacity})`
                  : `rgba(16, 185, 129, ${opacity})`,
              labelColor: () => colors.textMuted,
              barPercentage: 0.6,
            }}
            style={{ borderRadius: 12 }}
          />
        ) : (
          <Text style={{ color: colors.textMuted }}>Log sleep to see your weekly chart.</Text>
        )}
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          Log sleep
        </Text>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <Pressable
            onPress={showBedPicker}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 10,
              backgroundColor: colors.surfaceAlt,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Bed time</Text>
            <Text style={{ color: colors.text, fontWeight: '600', marginTop: 2 }}>
              {formatDate(bedTime)} · {formatTime(bedTime)}
            </Text>
          </Pressable>
          <Pressable
            onPress={showWakePicker}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 10,
              backgroundColor: colors.surfaceAlt,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text style={{ color: colors.textMuted, fontSize: 12 }}>Wake time</Text>
            <Text style={{ color: colors.text, fontWeight: '600', marginTop: 2 }}>
              {formatDate(wakeTime)} · {formatTime(wakeTime)}
            </Text>
          </Pressable>
        </View>

        {showBed && Platform.OS !== 'web' ? (
          <DateTimePicker
            value={bedTime}
            mode="datetime"
            onChange={(_, d) => {
              if (Platform.OS === 'android') setShowBed(false);
              if (d) setBedTime(d);
            }}
          />
        ) : null}
        {showWake && Platform.OS !== 'web' ? (
          <DateTimePicker
            value={wakeTime}
            mode="datetime"
            onChange={(_, d) => {
              if (Platform.OS === 'android') setShowWake(false);
              if (d) setWakeTime(d);
            }}
          />
        ) : null}

        <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 8 }}>
          Quality: {'⭐'.repeat(quality)}
        </Text>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 6, marginBottom: 12 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable
              key={n}
              onPress={() => setQuality(n as 1 | 2 | 3 | 4 | 5)}
              style={{
                flex: 1,
                paddingVertical: 10,
                alignItems: 'center',
                borderRadius: 10,
                backgroundColor: quality === n ? colors.primary : colors.surfaceAlt,
                borderWidth: 1,
                borderColor: quality === n ? colors.primary : colors.border,
              }}
            >
              <Text
                style={{
                  color: quality === n ? colors.primaryText : colors.text,
                  fontWeight: '600',
                }}
              >
                {n}
              </Text>
            </Pressable>
          ))}
        </View>
        <Button title="Save sleep" onPress={handleSave} />
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          History
        </Text>
        {entries.length === 0 ? (
          <Text style={{ color: colors.textMuted }}>No entries yet.</Text>
        ) : (
          entries.slice(0, 30).map((e) => (
            <View
              key={e.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 8,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>
                  {durationHours(e).toFixed(1)} h · {'⭐'.repeat(e.quality)}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  {formatDate(new Date(e.bedTimeISO))} {formatTime(new Date(e.bedTimeISO))} →{' '}
                  {formatTime(new Date(e.wakeTimeISO))}
                </Text>
              </View>
              <Pressable
                onPress={async () => {
                  await removeEntry(e.id);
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
