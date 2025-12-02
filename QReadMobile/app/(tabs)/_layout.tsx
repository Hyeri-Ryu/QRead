import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#007AFF',
        tabBarStyle: {
          backgroundColor: 'white',
          borderTopWidth: Platform.OS === 'android' ? 0 : 0.5,
          borderTopColor: '#ccc',
          height: 100,
          paddingBottom: 5,
          paddingTop: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          marginTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="homepage"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <FontAwesome5 name="home" size={size ?? 20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="borrowed-books"
        options={{
          title: 'MyLib',
          tabBarIcon: ({ color, size }) => <FontAwesome5 name="book" size={size ?? 20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="qrscanner"
        options={{
          title: 'QR Scan',
          tabBarIcon: ({ color, size }) => <FontAwesome5 name="qrcode" size={size ?? 20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: 'Cart',
          tabBarIcon: ({ color, size }) => <FontAwesome5 name="shopping-cart" size={size ?? 20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="user-profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <FontAwesome5 name="user" size={size ?? 20} color={color} />,
        }}
      />
    </Tabs>
  );
}
