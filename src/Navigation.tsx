import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from './theme/ThemeContext';
import { WorkoutScreen } from './screens/WorkoutScreen';
import { WaterScreen } from './screens/WaterScreen';
import { CaloriesScreen } from './screens/CaloriesScreen';
import { SleepScreen } from './screens/SleepScreen';
import { ThemeToggle } from './components/ThemeToggle';

const Tab = createBottomTabNavigator();

const TabIcon: React.FC<{ emoji: string; focused: boolean }> = ({ emoji, focused }) => (
  <Text style={{ fontSize: focused ? 22 : 18, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>
);

export const AppNavigator: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      card: colors.surface,
      border: colors.border,
      text: colors.text,
      primary: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
        }}
      >
        <Tab.Screen
          name="Workout"
          component={WorkoutScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="🏋️" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Water"
          component={WaterScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="💧" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Calories"
          component={CaloriesScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="🥗" focused={focused} />,
          }}
        />
        <Tab.Screen
          name="Sleep"
          component={SleepScreen}
          options={{
            tabBarIcon: ({ focused }) => <TabIcon emoji="😴" focused={focused} />,
          }}
        />
      </Tab.Navigator>
      <ThemeToggle />
    </NavigationContainer>
  );
};
