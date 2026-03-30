import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import MissionScreen from '../screens/MissionScreen';
import GalaxyScreen from '../screens/GalaxyScreen';
import ShopScreen from '../screens/ShopScreen';
import OptionsScreen from '../screens/OptionsScreen';

export type RootStackParamList = {
    Home: undefined;
    Mission: undefined;
    Galaxy: undefined;
    Shop: undefined;
    Options: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
                <Stack.Screen name="Home" component={HomeScreen} />
                <Stack.Screen name="Mission" component={MissionScreen} />
                <Stack.Screen name="Galaxy" component={GalaxyScreen} />
                <Stack.Screen name="Shop" component={ShopScreen} />
                <Stack.Screen name="Options" component={OptionsScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
