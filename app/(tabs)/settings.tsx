import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';
import { clearAll } from '../../storage';

export default function Settings() {
  const router = useRouter();
  const systemColorScheme = useColorScheme();
  const isDark = systemColorScheme === 'dark';
  const [darkMode, setDarkMode] = useState(isDark);
  const [currency, setCurrency] = useState('USD');

  const handleDeleteAll = () => {
    Alert.alert(
      'Delete All Data',
      'This action cannot be undone. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAll();
            Alert.alert('Done', 'All data has been deleted');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={[styles.container, isDark && styles.containerDark]}>
      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
          Appearance
        </Text>
        <View style={styles.settingRow}>
          <View>
            <Text style={[styles.settingLabel, isDark && styles.textLight]}>
              Dark Mode
            </Text>
            <Text style={[styles.settingDesc, isDark && styles.textMuted]}>
              Follow system theme
            </Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: '#e5e5e5', true: '#007AFF' }}
          />
        </View>
      </View>

      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
          Currency
        </Text>
        <TouchableOpacity
          style={styles.currencyOption}
          onPress={() => setCurrency('USD')}
        >
          <Text style={[styles.currencyText, isDark && styles.textLight]}>
            $ USD
          </Text>
          {currency === 'USD' && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.currencyOption}
          onPress={() => setCurrency('PKR')}
        >
          <Text style={[styles.currencyText, isDark && styles.textLight]}>
            ₨ PKR
          </Text>
          {currency === 'PKR' && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.currencyOption}
          onPress={() => setCurrency('EUR')}
        >
          <Text style={[styles.currencyText, isDark && styles.textLight]}>
            € EUR
          </Text>
          {currency === 'EUR' && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={[styles.section, isDark && styles.sectionDark]}>
        <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
          Data
        </Text>
        <TouchableOpacity
          style={[styles.dangerButton]}
          onPress={handleDeleteAll}
        >
          <Text style={styles.dangerButtonText}>Delete All Data</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#0d0d1a',
  },
  section: {
    margin: 16,
    marginBottom: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  sectionDark: {
    backgroundColor: '#1a1a2e',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  settingDesc: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  currencyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  currencyText: {
    fontSize: 16,
    color: '#000',
  },
  checkmark: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: '700',
  },
  dangerButton: {
    backgroundColor: '#FF6B6B',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  textLight: {
    color: '#fff',
  },
  textMuted: {
    color: '#888',
  },
});
