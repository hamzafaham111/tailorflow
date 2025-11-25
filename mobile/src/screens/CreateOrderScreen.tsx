import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { ordersAPI, customersAPI, measurementsAPI } from '../services/api';
import { GarmentType, Customer, Measurement } from '@tailorflow/shared-types';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';

const GARMENT_TYPES = [
    { label: 'Shalwar Kameez', value: GarmentType.SHALWAR_KAMEEZ },
    { label: 'Shirt', value: GarmentType.SHIRT },
    { label: 'Trousers', value: GarmentType.TROUSERS },
];

export default function CreateOrderScreen({ route, navigation }: any) {
    const { customerId: initialCustomerId } = route.params || {};

    const [loading, setLoading] = useState(false);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [measurements, setMeasurements] = useState<Measurement[]>([]);

    // Form State
    const [customerId, setCustomerId] = useState(initialCustomerId || '');
    const [garmentType, setGarmentType] = useState<GarmentType>(GarmentType.SHALWAR_KAMEEZ);
    const [quantity, setQuantity] = useState('1');
    const [totalAmount, setTotalAmount] = useState('');
    const [amountPaid, setAmountPaid] = useState('0');
    const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)); // 7 days from now
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [notes, setNotes] = useState('');
    const [measurementValues, setMeasurementValues] = useState<Record<string, string>>({});

    useEffect(() => {
        loadCustomers();
        if (initialCustomerId) {
            loadCustomerDetails(initialCustomerId);
        }
    }, [initialCustomerId]);

    useEffect(() => {
        if (selectedCustomer) {
            // Try to find existing measurement for selected garment type
            const existing = measurements.find(m => m.garmentType === garmentType);
            if (existing) {
                // Convert numbers to strings for input fields
                const stringValues: Record<string, string> = {};
                Object.entries(existing.measurements).forEach(([key, value]) => {
                    stringValues[key] = String(value);
                });
                setMeasurementValues(stringValues);
            } else {
                setMeasurementValues({});
            }
        }
    }, [garmentType, selectedCustomer, measurements]);

    async function loadCustomers() {
        try {
            const response = await customersAPI.getAll();
            setCustomers(response.data.data);
        } catch (error) {
            console.error('Error loading customers:', error);
        }
    }

    async function loadCustomerDetails(id: string) {
        try {
            const [customerRes, measurementsRes] = await Promise.all([
                customersAPI.getById(id),
                measurementsAPI.getByCustomer(id)
            ]);
            setSelectedCustomer(customerRes.data.data);
            setMeasurements(measurementsRes.data.data);
            setCustomerId(id);
        } catch (error) {
            console.error('Error loading customer details:', error);
        }
    }

    async function handleCustomerSelect(id: string) {
        setCustomerId(id);
        if (id) {
            loadCustomerDetails(id);
        } else {
            setSelectedCustomer(null);
            setMeasurements([]);
        }
    }

    async function handleSubmit() {
        if (!customerId || !totalAmount) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setLoading(true);
        try {
            // Convert measurement values to numbers
            const numericMeasurements: Record<string, number> = {};
            Object.entries(measurementValues).forEach(([key, value]) => {
                numericMeasurements[key] = parseFloat(value) || 0;
            });

            const orderData = {
                customerId,
                garmentType,
                quantity: parseInt(quantity) || 1,
                measurements: numericMeasurements,
                totalAmount: parseFloat(totalAmount) || 0,
                amountPaid: parseFloat(amountPaid) || 0,
                dueDate: dueDate.toISOString(),
                notes
            };

            await ordersAPI.create(orderData);
            Alert.alert('Success', 'Order created successfully', [
                { text: 'OK', onPress: () => navigation.navigate('Orders') }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to create order');
        } finally {
            setLoading(false);
        }
    }

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDueDate(selectedDate);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.form}>
                {/* Customer Selection */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Customer *</Text>
                    {initialCustomerId ? (
                        <Text style={styles.readOnlyText}>{selectedCustomer?.name}</Text>
                    ) : (
                        <View style={styles.pickerContainer}>
                            {/* Simple dropdown simulation for now */}
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.customerScroll}>
                                {customers.map(c => (
                                    <TouchableOpacity
                                        key={c.id}
                                        style={[
                                            styles.customerChip,
                                            customerId === c.id && styles.selectedCustomerChip
                                        ]}
                                        onPress={() => handleCustomerSelect(c.id)}
                                    >
                                        <Text style={[
                                            styles.customerChipText,
                                            customerId === c.id && styles.selectedCustomerChipText
                                        ]}>{c.name}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    )}
                </View>

                {/* Garment Type */}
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

                {/* Order Details */}
                <Text style={styles.sectionTitle}>Order Details</Text>
                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                        <Text style={styles.label}>Quantity</Text>
                        <TextInput
                            style={styles.input}
                            value={quantity}
                            onChangeText={setQuantity}
                            keyboardType="numeric"
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Due Date</Text>
                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Text>{format(dueDate, 'MMM dd, yyyy')}</Text>
                        </TouchableOpacity>
                        {showDatePicker && (
                            <DateTimePicker
                                value={dueDate}
                                mode="date"
                                display="default"
                                onChange={onDateChange}
                                minimumDate={new Date()}
                            />
                        )}
                    </View>
                </View>

                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                        <Text style={styles.label}>Total Amount *</Text>
                        <TextInput
                            style={styles.input}
                            value={totalAmount}
                            onChangeText={setTotalAmount}
                            keyboardType="numeric"
                            placeholder="0.00"
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.label}>Advance Paid</Text>
                        <TextInput
                            style={styles.input}
                            value={amountPaid}
                            onChangeText={setAmountPaid}
                            keyboardType="numeric"
                            placeholder="0.00"
                        />
                    </View>
                </View>

                {/* Measurements */}
                <Text style={styles.sectionTitle}>Measurements</Text>
                <View style={styles.measurementsContainer}>
                    {/* We'll just show a text input for now for simplicity, or we could render fields */}
                    <Text style={styles.helperText}>
                        Measurements will be auto-filled from customer profile if available.
                        You can modify them below for this specific order.
                    </Text>

                    {/* Render dynamic fields based on garment type - simplified version */}
                    {/* In a real app, we'd import the field definitions */}
                    <View style={styles.fieldsContainer}>
                        {/* Placeholder for dynamic fields - for now just a note */}
                        <TouchableOpacity
                            style={styles.measurementButton}
                            onPress={() => navigation.navigate('MeasurementForm', {
                                customerId,
                                measurement: { garmentType, measurements: measurementValues } // Pass current values
                            })}
                        >
                            <Text style={styles.measurementButtonText}>Edit Measurements</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Notes</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={notes}
                        onChangeText={setNotes}
                        multiline
                        numberOfLines={3}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, loading && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={styles.submitButtonText}>Create Order</Text>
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
    readOnlyText: {
        fontSize: 16,
        color: '#1f2937',
        padding: 10,
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
    },
    pickerContainer: {
        height: 50,
    },
    customerScroll: {
        flexDirection: 'row',
    },
    customerChip: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f3f4f6',
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#e5e7eb',
        justifyContent: 'center',
    },
    selectedCustomerChip: {
        backgroundColor: '#6366f1',
        borderColor: '#6366f1',
    },
    customerChipText: {
        color: '#4b5563',
    },
    selectedCustomerChipText: {
        color: 'white',
        fontWeight: 'bold',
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
    row: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    dateButton: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 8,
        padding: 10,
        backgroundColor: '#f9fafb',
        alignItems: 'center',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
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
    measurementsContainer: {
        backgroundColor: '#f9fafb',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
    },
    helperText: {
        fontSize: 12,
        color: '#6b7280',
        marginBottom: 10,
        fontStyle: 'italic',
    },
    fieldsContainer: {
        marginTop: 10,
    },
    measurementButton: {
        backgroundColor: 'white',
        borderWidth: 1,
        borderColor: '#6366f1',
        padding: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    measurementButtonText: {
        color: '#6366f1',
        fontWeight: '500',
    },
});
