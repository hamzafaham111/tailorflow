import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import CustomersScreen from './src/screens/CustomersScreen';
import CustomerFormScreen from './src/screens/CustomerFormScreen';
import CustomerDetailScreen from './src/screens/CustomerDetailScreen';
import MeasurementFormScreen from './src/screens/MeasurementFormScreen';
import CreateOrderScreen from './src/screens/CreateOrderScreen';
import EditOrderScreen from './src/screens/EditOrderScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import OrderDetailScreen from './src/screens/OrderDetailScreen';

import { authAPI } from './src/services/api';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: keyof typeof Ionicons.glyphMap = 'home';

                    if (route.name === 'Dashboard') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Customers') {
                        iconName = focused ? 'people' : 'people-outline';
                    } else if (route.name === 'Orders') {
                        iconName = focused ? 'list' : 'list-outline';
                    } else if (route.name === 'Settings') {
                        iconName = focused ? 'settings' : 'settings-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#6366f1',
                tabBarInactiveTintColor: 'gray',
                headerShown: true,
                headerStyle: {
                    backgroundColor: 'white',
                    elevation: 0,
                    shadowOpacity: 0,
                    borderBottomWidth: 1,
                    borderBottomColor: '#f3f4f6',
                },
                headerTitleStyle: {
                    fontWeight: 'bold',
                    color: '#111827',
                },
                tabBarStyle: {
                    borderTopWidth: 1,
                    borderTopColor: '#f3f4f6',
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 8,
                }
            })}
        >
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Customers" component={CustomersScreen} />
            <Tab.Screen name="Orders" component={OrdersScreen} />
            <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
    );
}

export default function App() {
    const [isLoading, setIsLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    async function checkAuth() {
        try {
            const token = await AsyncStorage.getItem('token');
            if (token) {
                // Verify token is valid
                await authAPI.getMe();
                setIsAuthenticated(true);
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            await AsyncStorage.removeItem('token');
        } finally {
            setIsLoading(false);
        }
    }

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#6366f1" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <StatusBar style="auto" />
            <Stack.Navigator
                initialRouteName={isAuthenticated ? "Main" : "Login"}
                screenOptions={{
                    headerStyle: {
                        backgroundColor: 'white',
                        elevation: 0,
                        shadowOpacity: 0,
                        borderBottomWidth: 1,
                        borderBottomColor: '#f3f4f6',
                    },
                    headerTintColor: '#111827',
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                    cardStyle: { backgroundColor: '#f3f4f6' }
                }}
            >
                <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="Main"
                    component={MainTabNavigator}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="CustomerForm"
                    component={CustomerFormScreen}
                    options={{ title: 'New Customer' }}
                />
                <Stack.Screen
                    name="CustomerDetail"
                    component={CustomerDetailScreen}
                    options={{ title: 'Customer Details' }}
                />
                <Stack.Screen
                    name="MeasurementForm"
                    component={MeasurementFormScreen}
                    options={{ title: 'Measurement' }}
                />
                <Stack.Screen
                    name="CreateOrder"
                    component={CreateOrderScreen}
                    options={{ title: 'New Order' }}
                />
                <Stack.Screen
                    name="EditOrder"
                    component={EditOrderScreen}
                    options={{ title: 'Edit Order' }}
                />
                <Stack.Screen
                    name="OrderDetail"
                    component={OrderDetailScreen}
                    options={{ title: 'Order Details' }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}
