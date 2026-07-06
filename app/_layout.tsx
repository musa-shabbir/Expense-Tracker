import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';
import Toast from 'react-native-toast-message';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="add-expense"
          options={{
            presentation: 'modal',
            headerShown: true,
            headerTitle: 'Add Expense',
          }}
        />
        <Stack.Screen
          name="edit-expense"
          options={{
            presentation: 'modal',
            headerShown: true,
            headerTitle: 'Edit Expense',
          }}
        />
      </Stack>
      <Toast />
    </>
  );
}
