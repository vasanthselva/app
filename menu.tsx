import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { AuthContext } from '../../contexts/AuthContext';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const MenuScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error('AuthContext is null. Wrap app with AuthProvider.');
  }

  const { logout } = auth;

  const closeMenu = () => {
    navigation.goBack();
  };

  const openVillage = () => {
    navigation.navigate('Tabs');
    setTimeout(() => {
      navigation.navigate('Tabs', {
        screen: 'HomeTab',
        params: { screen: 'Village' },
      } as never);
    }, 0);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            navigation.popToTop();
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Menu</Text>
        <TouchableOpacity
          onPress={closeMenu}
          activeOpacity={0.7}
          style={styles.closeButton}
        >
          <Ionicons name="close" size={24} color="#312c51" />
        </TouchableOpacity>
      </View>

      {/* Menu Items */}
      <View style={styles.content}>
        {/* Village */}
        <TouchableOpacity
          style={styles.row}
          onPress={openVillage}
          activeOpacity={0.8}
        >
          <View style={styles.iconCircle}>
            <Ionicons name="home-outline" size={22} color="#312c51" />
          </View>
          <View style={styles.rowTextWrap}>
            <Text style={styles.rowText}>
              Add Village
            </Text>
          </View>
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          style={[styles.row, styles.logoutRow]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <View style={[styles.iconCircle, styles.logoutIcon]}>
            <Ionicons name="log-out-outline" size={22} color="#ff4444" />
          </View>
          <View style={styles.rowTextWrap}>
            <Text style={styles.rowText}>
              Logout
            </Text>
            <Text style={styles.rowSubText}>
              Sign out of your account
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MenuScreen;

// ====================================================================
// STYLES
// ====================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3183cfff',
    paddingTop: 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#312c51',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#363042ff',
  },
  closeButton: {
    padding: 4,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#d6d4d1ff',
    marginBottom: 14,
  },
  logoutRow: {
    backgroundColor: '#ffe6e6',
    borderWidth: 1,
    borderColor: '#d8ccccff',
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0c38e',
    borderWidth: 1,
    borderColor: '#312c51',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoutIcon: {
    backgroundColor: '#faf9f9ff',
  },
  rowTextWrap: {
    flex: 1,
  },
  rowText: {
    color: '#312c51',
    fontSize: 16,
    fontWeight: '500',
  },
  rowSubText: {
    color: '#312c51',
    fontSize: 12,
    marginTop: 2,
    opacity: 0.8,
  },
});
