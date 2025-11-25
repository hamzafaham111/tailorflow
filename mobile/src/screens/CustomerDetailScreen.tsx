import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Alert, ActivityIndicator } from 'react-native';
import { customersAPI } from '../services/api';
import { Customer, Measurement, getStatusLabel, getStatusColor } from '@tailorflow/shared-types';
import { format } from 'date-fns';

export default function CustomerDetailScreen({ route, navigation }: any) {
    const { customerId } = route.params;
    const [customer, setCustomer] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({ name: '', phone: '', city: '', address: '', notes: '' });

    useEffect(() => {
        loadCustomer();
    }, [customerId]);

    async function loadCustomer() {
        try {
            const response = await customersAPI.getById(customerId);
            setCustomer(response.data.data);
            setFormData({
                name: response.data.data.name,
                phone: response.data.data.phone,
                city: response.data.data.city,
                address: response.data.data.address || '',
                notes: response.data.data.notes || ''
            });
        } catch (error) {
            console.error('Error loading customer:', error);
            Alert.alert('Error', 'Failed to load customer details');
        } finally {
            setLoading(false);
        }
    }

    async function handleUpdate() {
        try {
            await customersAPI.update(customerId, formData);
            setEditMode(false);
            loadCustomer();
            Alert.alert('Success', 'Customer updated successfully');
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to update customer');
        }
    }

    async function handleDelete() {
        Alert.alert(
            'Delete Customer',
            `Are you sure you want to delete ${customer.name}? This action cannot be undone.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await customersAPI.delete(customerId);
                            navigation.goBack();
                        } catch (error: any) {
                            Alert.alert('Error', error.response?.data?.error || 'Failed to delete customer');
                        }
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

    if (!customer) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Customer not found</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Customer Information</Text>
                    <TouchableOpacity
                        onPress={() => setEditMode(!editMode)}
                        style={styles.editButton}
                    >
                        <Text style={styles.editButtonText}>{editMode ? 'Cancel' : 'Edit'}</Text>
                    </TouchableOpacity>
                </View>

                {editMode ? (
                    <View style={styles.form}>
                        <Text style={styles.label}>Name</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.name}
                            onChangeText={(text) => setFormData({ ...formData, name: text })}
                        />
                        <Text style={styles.label}>Phone</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.phone}
                            onChangeText={(text) => setFormData({ ...formData, phone: text })}
                            keyboardType="phone-pad"
                        />
                        <Text style={styles.label}>City</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.city}
                            onChangeText={(text) => setFormData({ ...formData, city: text })}
                        />
                        <Text style={styles.label}>Address</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.address}
                            onChangeText={(text) => setFormData({ ...formData, address: text })}
                            multiline
                        />
                        <Text style={styles.label}>Notes</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={formData.notes}
                            onChangeText={(text) => setFormData({ ...formData, notes: text })}
                            multiline
                            numberOfLines={4}
                        />
                        <TouchableOpacity style={styles.saveButton} onPress={handleUpdate}>
                            <Text style={styles.saveButtonText}>Save Changes</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.infoContainer}>
                        <Text style={styles.name}>{customer.name}</Text>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Phone:</Text>
                            <Text style={styles.infoValue}>{customer.phone}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>City:</Text>
                            <Text style={styles.infoValue}>{customer.city}</Text>
                        </View>
                        {customer.address && (
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>Address:</Text>
                                <Text style={styles.infoValue}>{customer.address}</Text>
                            </View>
                        )}
                        {customer.notes && (
                            <View style={styles.infoRow}>
                                <Text style={styles.infoLabel}>Notes:</Text>
                                <Text style={styles.infoValue}>{customer.notes}</Text>
                            </View>
                        )}
                    </View>
                )}
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Measurements</Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('MeasurementForm', { customerId: customer.id })}
                        style={styles.addButton}
                    >
                        <Text style={styles.addButtonText}>+ Add</Text>
                    </TouchableOpacity>
                </View>
                {customer.measurements?.length === 0 ? (
                    <Text style={styles.emptyText}>No measurements saved yet</Text>
                ) : (
                    <View style={styles.measurementsList}>
                        {customer.measurements?.map((m: Measurement) => (
                            <TouchableOpacity
                                key={m.id}
                                style={styles.measurementCard}
                                onPress={() => navigation.navigate('MeasurementForm', { customerId: customer.id, measurement: m })}
                            >
                                <Text style={styles.measurementName}>{m.garmentType.replace(/_/g, ' ')}</Text>
                                <View style={styles.measurementValues}>
                                    {Object.entries(m.measurements).map(([key, value]) => (
                                        <Text key={key} style={styles.measurementValue}>
                                            {key}: {String(value)}
                                        </Text>
                                    ))}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Order History</Text>
                    <TouchableOpacity
                        style={styles.newOrderButton}
                        onPress={() => navigation.navigate('CreateOrder', { customerId: customer.id })}
                    >
                        <Text style={styles.newOrderButtonText}>+ New Order</Text>
                    </TouchableOpacity>
                </View>

                {customer.orders?.length === 0 ? (
                    <Text style={styles.emptyText}>No orders yet</Text>
                ) : (
                    <View style={styles.ordersList}>
                        {customer.orders?.map((order: any) => (
                            <TouchableOpacity
                                key={order.id}
                                style={styles.orderCard}
                                onPress={() => navigation.navigate('OrderDetail', { orderId: order.id })}
                            >
                                <View style={styles.orderHeader}>
                                    <Text style={styles.orderId}>{order.orderId}</Text>
                                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(order.status) }]}>
                                        <Text style={styles.statusText}>{getStatusLabel(order.status)}</Text>
                                    </View>
                                </View>
                                <View style={styles.orderDetails}>
                                    <Text style={styles.detailText}>{order.garmentType.replace(/_/g, ' ')}</Text>
                                    <Text style={styles.detailText}>•</Text>
                                    <Text style={styles.detailText}>Rs {order.totalAmount}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            {!editMode && (
                <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                    <Text style={styles.deleteButtonText}>Delete Customer</Text>
                </TouchableOpacity>
            )}
            <View style={styles.bottomSpacer} />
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
    errorText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#dc2626',
    },
    section: {
        backgroundColor: 'white',
        padding: 20,
        marginBottom: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    editButton: {
        padding: 5,
    },
    editButtonText: {
        color: '#6366f1',
        fontWeight: '500',
    },
    infoContainer: {
        gap: 10,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 10,
    },
    infoRow: {
        flexDirection: 'row',
        marginBottom: 5,
    },
    infoLabel: {
        width: 80,
        fontWeight: '600',
        color: '#4b5563',
    },
    infoValue: {
        flex: 1,
        color: '#1f2937',
    },
    form: {
        gap: 15,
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
        borderRadius: 6,
        padding: 10,
        fontSize: 16,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    saveButton: {
        backgroundColor: '#6366f1',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    saveButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    addButton: {
        backgroundColor: '#e0e7ff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    addButtonText: {
        color: '#6366f1',
        fontSize: 12,
        fontWeight: '600',
    },
    emptyText: {
        color: '#6b7280',
        fontStyle: 'italic',
    },
    measurementsList: {
        gap: 10,
    },
    measurementCard: {
        backgroundColor: '#f9fafb',
        padding: 15,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    measurementName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
        marginBottom: 10,
    },
    measurementValues: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15,
    },
    measurementValue: {
        fontSize: 14,
        color: '#4b5563',
    },
    newOrderButton: {
        backgroundColor: '#6366f1',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    newOrderButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '500',
    },
    ordersList: {
        gap: 10,
    },
    orderCard: {
        backgroundColor: '#f9fafb',
        padding: 15,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 5,
    },
    orderId: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#6366f1',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#1f2937',
    },
    orderDetails: {
        flexDirection: 'row',
        gap: 5,
    },
    detailText: {
        color: '#6b7280',
        fontSize: 14,
    },
    deleteButton: {
        margin: 20,
        padding: 15,
        backgroundColor: '#fee2e2',
        borderRadius: 8,
        alignItems: 'center',
    },
    deleteButtonText: {
        color: '#dc2626',
        fontWeight: 'bold',
        fontSize: 16,
    },
    bottomSpacer: {
        height: 40,
    },
});
