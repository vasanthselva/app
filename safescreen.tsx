import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../header/header';

type SafeScreenProps = {
  title?: string;
  children: React.ReactNode;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  onSearchClear?: () => void;
  fixedHeight?: boolean;
  hideSafeTop?: boolean;
  paddingAfter?: number;
};

const SafeScreen: React.FC<SafeScreenProps> = ({
  title = 'Title',
  children,
  showSearch = false,
  searchValue = '',
  onSearchChange,
  onSearchClear,
  fixedHeight = false,
  hideSafeTop = false,
  paddingAfter = 0,
}) => {
  return (
    <SafeAreaView 
      style={styles.safeContainer} 
      edges={['bottom', 'left', 'right']}
    >
      <Header
        title={title}
        showSearch={showSearch}
        searchValue={searchValue}
        onSearchChange={onSearchChange}
        onSearchClear={onSearchClear}
        fixedHeight={fixedHeight}
        hideSafeTop={hideSafeTop}
        paddingAfter={paddingAfter || (fixedHeight ? 12 : 8)}
      />
      <View style={styles.content}>{children}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeContainer: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  content: { 
    flex: 1,
    backgroundColor: '#000',
  },
});

export default SafeScreen;
