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

export default function EditOrderScreen({ route, navigation }: any) {
    const { orderId } = route.params;

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [customer, setCustomer] = useState<Customer | null>(null);

    // Form State
    const [garmentType, setGarmentType] = useState<GarmentType>(GarmentType.SHALWAR_KAMEEZ);
    const [quantity, setQuantity] = useState('1');
    const [totalAmount, setTotalAmount] = useState('');
    const [amountPaid, setAmountPaid] = useState('0');
    const [dueDate, setDueDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [notes, setNotes] = useState('');
    const [measurementValues, setMeasurementValues] = useState<Record<string, string>>({});

    useEffect(() => {
        loadOrder();
    }, [orderId]);

    async function loadOrder() {
        try {
            const response = await ordersAPI.getById(orderId);
            const order = response.data.data;

            setCustomer(order.customer);
            setGarmentType(order.garmentType);
            setQuantity(String(order.quantity));
            setTotalAmount(String(order.totalAmount));
            setAmountPaid(String(order.amountPaid));
            setDueDate(new Date(order.dueDate));
            setNotes(order.notes || '');

            // Convert measurement values to strings
            const stringValues: Record<string, string> = {};
            Object.entries(order.measurements).forEach(([key, value]) => {
                stringValues[key] = String(value);
            });
            setMeasurementValues(stringValues);

        } catch (error) {
            console.error('Error loading order:', error);
            Alert.alert('Error', 'Failed to load order details');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    }

    async function handleSubmit() {
        if (!totalAmount) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setSubmitting(true);
        try {
            // Convert measurement values to numbers
            const numericMeasurements: Record<string, number> = {};
            Object.entries(measurementValues).forEach(([key, value]) => {
                numericMeasurements[key] = parseFloat(value) || 0;
            });

            const orderData = {
                garmentType,
                quantity: parseInt(quantity) || 1,
                measurements: numericMeasurements,
                totalAmount: parseFloat(totalAmount) || 0,
                dueDate: dueDate.toISOString(),
                notes
            };

            await ordersAPI.update(orderId, orderData);
            Alert.alert('Success', 'Order updated successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to update order');
        } finally {
            setSubmitting(false);
        }
    }

    const onDateChange = (event: any, selectedDate?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDueDate(selectedDate);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6366f1" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.form}>
                {/* Customer Info (Read Only) */}
                <View style={styles.inputGroup}>
                    <Text style={styles.label}>Customer</Text>
                    <Text style={styles.readOnlyText}>{customer?.name}</Text>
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
                        <Text style={styles.label}>Advance Paid (Read Only)</Text>
                        <TextInput
                            style={[styles.input, styles.readOnlyInput]}
                            value={amountPaid}
                            editable={false}
                        />
                    </View>
                </View>

                {/* Measurements */}
                <Text style={styles.sectionTitle}>Measurements</Text>
                <View style={styles.measurementsContainer}>
                    <TouchableOpacity
                        style={styles.measurementButton}
                        onPress={() => navigation.navigate('MeasurementForm', {
                            customerId: customer?.id,
                            measurement: { garmentType, measurements: measurementValues } // Pass current values
                        })}
                    >
                        <Text style={styles.measurementButtonText}>Edit Measurements</Text>
                    </TouchableOpacity>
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
                    style={[styles.submitButton, submitting && styles.disabledButton]}
                    onPress={handleSubmit}
                    disabled={submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="white" />
                    ) : (
                        <Text style={styles.submitButtonText}>Update Order</Text>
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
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
    readOnlyInput: {
        backgroundColor: '#f3f4f6',
        color: '#6b7280',
    },
    readOnlyText: {
        fontSize: 16,
        color: '#1f2937',
        padding: 10,
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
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
