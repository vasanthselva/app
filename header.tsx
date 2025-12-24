// components/header/header.tsx - INCREASED HEIGHT
import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  TextInput, 
  StyleSheet,
  Platform 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { useSafeAreaInsets } from 'react-native-safe-area-context';



type HeaderProps = { 
  title?: string;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  onSearchClear?: () => void;
  paddingAfter?: number;
  fixedHeight?: boolean;
  hideSafeTop?: boolean;
};



type NavigationProp = NativeStackNavigationProp<RootStackParamList>;



const Header: React.FC<HeaderProps> = ({
  title = 'Title',
  showSearch = false,
  searchValue = '',
  onSearchChange,
  onSearchClear,
  paddingAfter = 5,
  fixedHeight = false,
  hideSafeTop = false,
}) => {
  const navigation = useNavigation<NavigationProp>();
  const insets = useSafeAreaInsets();
  const [localSearch, setLocalSearch] = useState(searchValue);



  // ✅ INCREASED: Content height (56px) + conditional safe top
  const contentHeight = 70;
  const safeTop = hideSafeTop ? 0 : Math.max(insets.top, 17);
  const totalHeight = fixedHeight ? 96 : contentHeight + safeTop;



  useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);



  const openMenu = useCallback(() => {
    navigation.navigate('Menu' as any);
  }, [navigation]);



  const handleSearchChange = useCallback((text: string) => {
    setLocalSearch(text);
    onSearchChange?.(text);
  }, [onSearchChange]);



  const handleClearSearch = useCallback(() => {
    setLocalSearch('');
    onSearchClear?.();
  }, [onSearchClear]);



  return (
    <View style={[
      styles.container, 
      {
        paddingTop: safeTop,
        paddingBottom: paddingAfter,
        height: totalHeight,
        justifyContent: 'space-between',
        alignItems: 'center',
      }
    ]}>
      {/* Left: Menu Icon - Fixed 56x56 */}
      <TouchableOpacity
        style={styles.left}
        onPress={openMenu}
        activeOpacity={0.7}
        accessibilityLabel="Open menu"
        accessibilityRole="button"
      >
        <Ionicons name="menu" size={28} color="#0c0c0cff" />
      </TouchableOpacity>



      {/* Center: Title OR Full-width Search */}
      <View style={styles.center}>
        {showSearch ? (
          <View style={styles.searchContainer}>
            <Ionicons
              name="search"
              size={20}
              color="#181717ff"
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search..."
              placeholderTextColor="rgba(20, 20, 20, 0.6)"
              value={searchValue || localSearch}
              onChangeText={handleSearchChange}
              autoCapitalize="none"
              returnKeyType="search"
              maxLength={50}
            />
            {(searchValue || localSearch) ? (
              <TouchableOpacity
                onPress={handleClearSearch}
                style={styles.clearButton}
                accessibilityLabel="Clear search"
                accessibilityRole="button"
              >
                <Ionicons name="close-circle" size={20} color="#141414ff" />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <Text numberOfLines={1} style={styles.title} accessibilityLabel={title}>
            {title}
          </Text>
        )}
      </View>



      {/* Right: Spacer - Matches left */}
      <View style={styles.right} />
    </View>
  );
};



const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#ffffffff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#fcfcfcff',
    paddingHorizontal: 15,
  },
  left: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  right: {
    width: 56,
    height: 56,
  },
  title: {
    color: '#131212ff',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(78, 77, 77, 0.15)',
    borderRadius: 24,
    top:4,
    paddingHorizontal: 15,
    paddingVertical: 8,
    height: 44,
    width: 300,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#0e0d0dff',
    fontSize: 16,
    fontWeight: '500',
    paddingVertical: 0,
    paddingHorizontal: 0,
    marginHorizontal: 0,
    height: 44,
    textAlignVertical: 'center',
    ...(Platform.OS === 'android' && {
      includeFontPadding: false,
    }),
  },
  clearButton: {
    padding: 6,
    marginLeft: 6,
  },
});



export default Header;
