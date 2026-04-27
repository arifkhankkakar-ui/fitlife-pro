import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, Pressable, Alert, ActivityIndicator, Dimensions } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { ScreenContainer } from '../components/ScreenContainer';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useTheme } from '../theme/ThemeContext';
import {
  CalorieSettings,
  FoodEntry,
  MealType,
  addEntry,
  entriesForDate,
  getSettings,
  removeEntry,
  saveSettings,
  totalsFor,
} from '../storage/calories';
import { FoodSearchResult, searchFood } from '../utils/foodApi';

const MEALS: { key: MealType; label: string; emoji: string }[] = [
  { key: 'breakfast', label: 'Breakfast', emoji: '🥣' },
  { key: 'lunch', label: 'Lunch', emoji: '🥗' },
  { key: 'dinner', label: 'Dinner', emoji: '🍝' },
  { key: 'snack', label: 'Snack', emoji: '🍎' },
];

export const CaloriesScreen: React.FC = () => {
  const { colors } = useTheme();
  const [entries, setEntries] = useState<FoodEntry[]>([]);
  const [settings, setSettings] = useState<CalorieSettings>({ dailyGoal: 2000 });
  const [goalInput, setGoalInput] = useState('2000');
  const [meal, setMeal] = useState<MealType>('breakfast');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<FoodSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [servingFor, setServingFor] = useState<{ id: string; grams: string } | null>(null);

  const refresh = useCallback(async () => {
    const [e, s] = await Promise.all([entriesForDate(), getSettings()]);
    setEntries(e);
    setSettings(s);
    setGoalInput(String(s.dailyGoal));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const totals = useMemo(() => totalsFor(entries), [entries]);
  const remaining = Math.max(0, settings.dailyGoal - totals.calories);
  const screenWidth = Dimensions.get('window').width - 32;

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const r = await searchFood(query);
      setResults(r);
      if (r.length === 0) Alert.alert('No results', 'Try a different query.');
    } catch (e) {
      Alert.alert('Search failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setSearching(false);
    }
  };

  const handlePickResult = (result: FoodSearchResult) => {
    setServingFor({ id: result.id, grams: '100' });
  };

  const handleConfirmServing = async (result: FoodSearchResult) => {
    if (!servingFor) return;
    const grams = parseFloat(servingFor.grams);
    if (!Number.isFinite(grams) || grams <= 0) {
      Alert.alert('Invalid serving', 'Enter grams as a positive number.');
      return;
    }
    const factor = grams / 100;
    await addEntry({
      name: result.brand ? `${result.name} (${result.brand})` : result.name,
      calories: Math.round(result.caloriesPer100g * factor),
      carbsG: Math.round(result.carbsPer100g * factor),
      proteinG: Math.round(result.proteinPer100g * factor),
      fatG: Math.round(result.fatPer100g * factor),
      servingG: grams,
      meal,
    });
    setServingFor(null);
    setQuery('');
    setResults([]);
    await refresh();
  };

  const handleSaveGoal = async () => {
    const g = parseInt(goalInput, 10);
    if (!Number.isFinite(g) || g <= 0) {
      Alert.alert('Invalid goal', 'Enter a positive calorie goal.');
      return;
    }
    const next = { ...settings, dailyGoal: g };
    await saveSettings(next);
    setSettings(next);
  };

  const macroData = useMemo(() => {
    const data = [
      { name: 'Carbs', value: totals.carbsG, color: '#3B82F6' },
      { name: 'Protein', value: totals.proteinG, color: '#10B981' },
      { name: 'Fat', value: totals.fatG, color: '#F59E0B' },
    ].filter((d) => d.value > 0);
    return data.map((d) => ({
      name: `${d.name} (g)`,
      population: d.value,
      color: d.color,
      legendFontColor: colors.textMuted,
      legendFontSize: 12,
    }));
  }, [totals, colors.textMuted]);

  return (
    <ScreenContainer title="Calories" subtitle="Track meals & macros" onRefresh={refresh}>
      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>Today</Text>
        <Text style={{ color: colors.textMuted, fontSize: 13, marginTop: 4 }}>
          {totals.calories} / {settings.dailyGoal} kcal · {remaining} kcal left
        </Text>
        <View
          style={{
            height: 12,
            backgroundColor: colors.surfaceAlt,
            borderRadius: 6,
            overflow: 'hidden',
            marginTop: 10,
          }}
        >
          <View
            style={{
              width: `${Math.min(100, (totals.calories / Math.max(1, settings.dailyGoal)) * 100)}%`,
              backgroundColor: colors.accent,
              height: '100%',
            }}
          />
        </View>
        {macroData.length > 0 ? (
          <PieChart
            data={macroData}
            width={screenWidth - 32}
            height={180}
            chartConfig={{
              color: () => colors.text,
              labelColor: () => colors.textMuted,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="8"
            absolute
          />
        ) : (
          <Text style={{ color: colors.textMuted, marginTop: 12 }}>
            Log a meal to see your macro breakdown.
          </Text>
        )}
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          Add food
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          {MEALS.map((m) => (
            <Pressable
              key={m.key}
              onPress={() => setMeal(m.key)}
              style={{
                paddingVertical: 6,
                paddingHorizontal: 10,
                borderRadius: 999,
                backgroundColor: meal === m.key ? colors.primary : colors.surfaceAlt,
                borderWidth: 1,
                borderColor: meal === m.key ? colors.primary : colors.border,
              }}
            >
              <Text
                style={{
                  color: meal === m.key ? colors.primaryText : colors.text,
                  fontSize: 13,
                  fontWeight: '600',
                }}
              >
                {m.emoji} {m.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <Input
          label="Search food"
          value={query}
          onChangeText={setQuery}
          placeholder="e.g. banana, oatmeal"
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <Button title={searching ? 'Searching…' : 'Search'} onPress={handleSearch} loading={searching} />
        {searching && <ActivityIndicator style={{ marginTop: 12 }} color={colors.primary} />}
        {results.map((r) => {
          const isOpen = servingFor?.id === r.id;
          return (
            <View
              key={r.id}
              style={{
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Pressable onPress={() => handlePickResult(r)}>
                <Text style={{ color: colors.text, fontWeight: '600' }} numberOfLines={2}>
                  {r.name}
                  {r.brand ? ` · ${r.brand}` : ''}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
                  {r.caloriesPer100g} kcal / 100 g · C{r.carbsPer100g} P{r.proteinPer100g} F
                  {r.fatPer100g}
                </Text>
              </Pressable>
              {isOpen ? (
                <View style={{ marginTop: 8 }}>
                  <Input
                    label="Serving (grams)"
                    value={servingFor!.grams}
                    onChangeText={(t) => setServingFor({ id: r.id, grams: t })}
                    keyboardType="numeric"
                  />
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Button
                      title="Add"
                      onPress={() => handleConfirmServing(r)}
                      style={{ flex: 1 }}
                    />
                    <Button
                      title="Cancel"
                      variant="secondary"
                      onPress={() => setServingFor(null)}
                    />
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}
      </Card>

      <Card>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
          Goal
        </Text>
        <Input
          label="Daily calories (kcal)"
          value={goalInput}
          onChangeText={setGoalInput}
          keyboardType="numeric"
        />
        <Button title="Save goal" onPress={handleSaveGoal} />
      </Card>

      {MEALS.map((m) => {
        const items = entries.filter((e) => e.meal === m.key);
        if (items.length === 0) return null;
        const mealCals = items.reduce((s, e) => s + e.calories, 0);
        return (
          <Card key={m.key}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 8,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>
                {m.emoji} {m.label}
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: 13 }}>{mealCals} kcal</Text>
            </View>
            {items.map((e) => (
              <View
                key={e.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 6,
                  borderTopWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.text, fontWeight: '500' }} numberOfLines={1}>
                    {e.name}
                  </Text>
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                    {e.servingG} g · {e.calories} kcal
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
            ))}
          </Card>
        );
      })}
    </ScreenContainer>
  );
};
