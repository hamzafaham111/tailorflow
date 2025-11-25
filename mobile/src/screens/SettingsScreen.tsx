import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Switch } from 'react-native';
import { settingsAPI, authAPI } from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function SettingsScreen({ navigation }: any) {
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        shopName: '',
        shopPhone: '',
        shopAddress: '',
        includeMeasurementsOnSlip: false
    });

    useEffect(() => {
        loadSettings();
    }, []);

    async function loadSettings() {
        try {
            const response = await settingsAPI.get();
            const settings = response.data.data;
            if (settings) {
                setFormData({
                    shopName: settings.shopName || '',
                    shopPhone: settings.shopPhone || '',
                    shopAddress: settings.shopAddress || '',
                    includeMeasurementsOnSlip: settings.includeMeasurementsOnSlip || false
                });
            }
        } catch (error) {
            console.error('Error loading settings:', error);
            // Don't show alert on load failure, just log it. 
            // It might be first time setup.
        } finally {
            setLoading(false);
        }
    }

    async function handleUpdate() {
        setSubmitting(true);
        try {
            await settingsAPI.update(formData);
            Alert.alert('Success', 'Settings updated successfully');
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to update settings');
        } finally {
            setSubmitting(false);
        }
    }

    async function handleLogout() {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await AsyncStorage.removeItem('token');
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    }
                }
            ]
        );
    }

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Shop Information</Text>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Shop Name</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.shopName}
                        onChangeText={(text) => setFormData({ ...formData, shopName: text })}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Phone</Text>
                    <TextInput
                        style={styles.input}
                        value={formData.shopPhone}
                        onChangeText={(text) => setFormData({ ...formData, shopPhone: text })}
                        keyboardType="phone-pad"
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Address</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={formData.shopAddress}
                        onChangeText={(text) => setFormData({ ...formData, shopAddress: text })}
                        multiline
                        numberOfLines={3}
                    />
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Preferences</Text>
                <View style={styles.switchRow}>
                    <Text style={styles.switchLabel}>Include Measurements on Order Slip</Text>
                    <Switch
                        value={formData.includeMeasurementsOnSlip}
                        onValueChange={(value) => setFormData({ ...formData, includeMeasurementsOnSlip: value })}
                        trackColor={{ false: '#d1d5db', true: '#818cf8' }}
                        thumbColor={formData.includeMeasurementsOnSlip ? '#6366f1' : '#f4f3f4'}
                    />
                </View>
            </View>

            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[styles.saveButton, submitting && styles.disabledButton]}
                    onPress={handleUpdate}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={styles.saveButtonText}>Save Settings</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={handleLogout}
                >
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    section: {
        backgroundColor: 'white',
        padding: 20,
        marginTop: 15,
        marginHorizontal: 15,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 15,
    },
    inputGroup: {
        marginBottom: 15,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#374151',
        marginBottom: 5,
    },
    input: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        padding: 10,
        fontSize: 16,
        backgroundColor: '#f9fafb',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    switchRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    switchLabel: {
        fontSize: 16,
        color: '#374151',
        flex: 1,
        marginRight: 10,
    },
    buttonContainer: {
        padding: 15,
        gap: 15,
        marginBottom: 30,
    },
    saveButton: {
        backgroundColor: '#6366f1',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    logoutButton: {
        backgroundColor: '#fee2e2',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#fecaca',
    },
    logoutButtonText: {
        color: '#dc2626',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
