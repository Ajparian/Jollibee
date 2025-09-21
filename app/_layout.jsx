import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="access/SignIn" />
      <Stack.Screen name="access/SignUp" />
      <Stack.Screen name="main/Profile" />
 
    </Stack>
  );
}
