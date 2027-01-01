import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { RootTabParamList } from './types';
import { TodayScreen } from '../screens/TodayScreen';
import { WeeklyScreen } from '../screens/WeeklyScreen';
import { theme } from '../theme/theme';

const Tab = createBottomTabNavigator<RootTabParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        initialRouteName="Today"
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.textMuted,
          tabBarStyle: {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.border,
            borderTopWidth: 1,
            height: 68,
            paddingTop: 6,
            paddingBottom: 10,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
            lineHeight: 16,
          },
          tabBarIcon: ({ focused, color, size }) => {
            if (route.name === 'Today') {
              return (
                <Ionicons
                  name={focused ? 'checkmark-circle' : 'checkmark-circle-outline'}
                  size={size}
                  color={color}
                />
              );
            }
            return (
              <Ionicons
                name={focused ? 'calendar' : 'calendar-outline'}
                size={size}
                color={color}
              />
            );
          },
        })}
      >
        <Tab.Screen
          name="Today"
          component={TodayScreen}
          options={{
            tabBarLabel: 'Today',
            tabBarAccessibilityLabel: 'Today tab',
          }}
        />
        <Tab.Screen
          name="Weekly"
          component={WeeklyScreen}
          options={{
            tabBarLabel: 'Weekly',
            tabBarAccessibilityLabel: 'Weekly tab',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
