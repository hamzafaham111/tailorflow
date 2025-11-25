import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { measurementsAPI } from '../services/api';
import { GarmentType } from '@tailorflow/shared-types';

const GARMENT_TYPES = [
    { label: 'Shalwar Kameez', value: GarmentType.SHALWAR_KAMEEZ },
    { label: 'Shirt', value: GarmentType.SHIRT },
    { label: 'Trousers', value: GarmentType.TROUSERS },
];

const MEASUREMENT_FIELDS: Record<GarmentType, string[]> = {
    [GarmentType.SHALWAR_KAMEEZ]: ['chest', 'waist', 'hip', 'length', 'sleeve', 'shoulder'],
    [GarmentType.SHIRT]: ['chest', 'waist', 'length', 'sleeve', 'shoulder', 'collar'],
    [GarmentType.TROUSERS]: ['waist', 'hip', 'length', 'thigh', 'bottom'],
};

export default function MeasurementFormScreen({ route, navigation }: any) {
    const { customerId, measurement } = route.params;
    const [garmentType, setGarmentType] = useState<GarmentType>(measurement?.garmentType || GarmentType.SHALWAR_KAMEEZ);
    const [values, setValues] = useState<Record<string, string>>(
        measurement?.measurements || {}
    );
    const [loading, setLoading] = useState(false);

    async function handleSubmit() {
        const fields = MEASUREMENT_FIELDS[garmentType];
        const missingFields = fields.filter(field => !values[field]);

        if (missingFields.length > 0) {
            Alert.alert('Error', `Please fill in all fields: ${missingFields.join(', ')}`);
            return;
        }

        // Convert string values to numbers
        const numericValues: Record<string, number> = {};
        for (const [key, value] of Object.entries(values)) {
            const num = parseFloat(value);
            if (isNaN(num)) {
                Alert.alert('Error', `${key} must be a valid number`);
                return;
            }
            numericValues[key] = num;
        }

        setLoading(true);
        try {
            await measurementsAPI.save({
                customerId,
                garmentType,
                measurements: numericValues
            });
            Alert.alert('Success', 'Measurement saved successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to save measurement');
        } finally {
            setLoading(false);
        }
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.form}>
                <Text style={styles.sectionTitle}>Garment Type</Text>
                <View style={styles.typeContainer}>
                    {GARMENT_TYPES.map((type) => (
                        <TouchableOpacity
                            key={type.value}
                            style={[
                                styles.typeButton,
                                garmentType === type.value && styles.selectedTypeButton
                            ]}
                            onPress={() => setGarmentType(type.value)}
                            disabled={!!measurement} // Disable changing type if editing
                        >
                            <Text
                                style={[
                                    styles.typeButtonText,
                                    garmentType === type.value && styles.selectedTypeButtonText
                                ]}
                            >
                                {type.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.sectionTitle}>Measurements (Inches)</Text>
                <View style={styles.fieldsContainer}>
                    {MEASUREMENT_FIELDS[garmentType].map((field) => (
                        <View key={field} style={styles.inputGroup}>
                            <Text style={styles.label}>{field.charAt(0).toUpperCase() + field.slice(1)}</Text>
                            <TextInput
                                style={styles.input}
                                value={values[field]?.toString() || ''}
                                onChangeText={(text) => setValues({ ...values, [field]: text })}
                                keyboardType="numeric"
                                placeholder="0.0"
                            />
                        </View>
                    ))}
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, loading && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={styles.submitButtonText}>Save Measurement</Text>
                    )}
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
    form: {
        padding: 20,
        backgroundColor: 'white',
        margin: 15,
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
        marginTop: 10,
    },
    typeContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 20,
    },
    typeButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: '#f3f4f6',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    selectedTypeButton: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
    },
    typeButtonText: {
        color: '#4b5563',
        fontWeight: '500',
    },
    selectedTypeButtonText: {
        color: 'white',
    },
    fieldsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    inputGroup: {
        width: '48%',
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
    submitButton: {
        backgroundColor: '#6366f1',
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 20,
    },
    disabledButton: {
        opacity: 0.7,
    },
    submitButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
