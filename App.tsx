// App.tsx
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

/* ===================== SCREENS ===================== */
import LoginScreen from './screens/auth/loginscreen';
import HomeScreen from './screens/home/homescreen';
import AddCustomerScreen from './screens/home/add_customer';
import EditCustomerScreen from './screens/home/edit_customer';
import DeleteCustomerScreen from './screens/home/delete_customer';
import OrderScreen from './screens/order/ordersceen';
import AddOrderScreen from './screens/order/add_order';
import HistoryScreen from './screens/History/history';
import VillageScreen from './components/header/menu/village';
import MenuScreen from './components/header/menu';

/* ===================== AUTH ===================== */
import { AuthProvider, AuthContext } from './contexts/AuthContext';

/* ===================== DB ===================== */
import { initDB } from './services/db';

/* ===================== TYPES ===================== */
export type HomeStackParamList = {
  Home: undefined;
  Village: undefined;
  AddCustomer: undefined;
  EditCustomer: { id: number };
  DeleteCustomer: undefined;
};

export type OrderStackParamList = {
  Order: { customerId?: number } | undefined;
  AddOrder: { customerId: number };
};

export type RootStackParamList = {
  Login: undefined;
  Tabs: undefined;
  Menu: undefined;
};

/* ===================== NAVIGATORS ===================== */
const RootStack = createNativeStackNavigator<RootStackParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const OrderStack = createNativeStackNavigator<OrderStackParamList>();
const Tab = createBottomTabNavigator();

/* ===================== HOME STACK ===================== */
function HomeNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="Village" component={VillageScreen} />
      <HomeStack.Screen name="AddCustomer" component={AddCustomerScreen} />
      <HomeStack.Screen name="EditCustomer" component={EditCustomerScreen} />
      <HomeStack.Screen name="DeleteCustomer" component={DeleteCustomerScreen} />
    </HomeStack.Navigator>
  );
}

/* ===================== ORDER STACK ===================== */
function OrderNavigator() {
  return (
    <OrderStack.Navigator screenOptions={{ headerShown: false }}>
      <OrderStack.Screen name="Order" component={OrderScreen} />
      <OrderStack.Screen name="AddOrder" component={AddOrderScreen} />
    </OrderStack.Navigator>
  );
}

/* ===================== TABS ===================== */
function TabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: '#000', borderTopColor: '#222' },
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: '#777',
        tabBarIcon: ({ color, size }) => {
          let icon: keyof typeof Ionicons.glyphMap = 'home';
          if (route.name === 'OrderTab') icon = 'cube-outline';
          if (route.name === 'HistoryTab') icon = 'time-outline';
          return <Ionicons name={icon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="OrderTab"
        component={OrderNavigator}
        options={{ title: 'Orders' }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={HistoryScreen}
        options={{ title: 'History' }}
      />
    </Tab.Navigator>
  );
}

/* ===================== APP CONTENT ===================== */
function AppContent() {
  const { user } = useContext(AuthContext);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await initDB();
      setReady(true);
    })();
  }, []);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <RootStack.Screen name="Tabs" component={TabsNavigator} />
        ) : (
          <RootStack.Screen name="Login" component={LoginScreen} />
        )}
        <RootStack.Screen name="Menu" component={MenuScreen} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

/* ===================== APP ENTRY ===================== */
export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
  },
});
