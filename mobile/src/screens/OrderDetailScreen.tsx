import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { ordersAPI } from '../services/api';
import { Order, OrderStatus, getStatusLabel } from '@tailorflow/shared-types';

export default function OrderDetailScreen({ route, navigation }: any) {
    const { orderId } = route.params;
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrder();
    }, []);

    async function loadOrder() {
        try {
            const response = await ordersAPI.getById(orderId);
            setOrder(response.data.data);
        } catch (error) {
            console.error('Error loading order:', error);
        } finally {
            setLoading(false);
        }
    }

    async function updateStatus(newStatus: OrderStatus) {
        try {
            await ordersAPI.updateStatus(orderId, newStatus);
            Alert.alert('Success', 'Order status updated');
            loadOrder();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.error || 'Failed to update status');
        }
    }

    if (loading || !order) {
        return (
            <View style={styles.container}>
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Order Information</Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('EditOrder', { orderId })}
                        style={styles.editButton}
                    >
                        <Text style={styles.editButtonText}>Edit</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Order ID:</Text>
                    <Text style={styles.value}>{order.orderId}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Customer:</Text>
                    <Text style={styles.value}>{order.customer?.name}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Phone:</Text>
                    <Text style={styles.value}>{order.customer?.phone}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Garment:</Text>
                    <Text style={styles.value}>{getStatusLabel(order.status)}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Quantity:</Text>
                    <Text style={styles.value}>{order.quantity}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Payment</Text>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Total:</Text>
                    <Text style={styles.value}>Rs {order.totalAmount}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Paid:</Text>
                    <Text style={[styles.value, { color: '#10b981' }]}>Rs {order.amountPaid}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.label}>Remaining:</Text>
                    <Text style={[styles.value, { color: '#f59e0b' }]}>Rs {order.remainingBalance}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Update Status</Text>
                <TouchableOpacity
                    style={[styles.statusButton, { backgroundColor: '#3b82f6' }]}
                    onPress={() => updateStatus(OrderStatus.NEW)}
                >
                    <Text style={styles.statusButtonText}>Mark as New</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.statusButton, { backgroundColor: '#f59e0b' }]}
                    onPress={() => updateStatus(OrderStatus.IN_PROGRESS)}
                >
                    <Text style={styles.statusButtonText}>Mark as In Progress</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.statusButton, { backgroundColor: '#10b981' }]}
                    onPress={() => updateStatus(OrderStatus.COMPLETED)}
                >
                    <Text style={styles.statusButtonText}>Mark as Completed</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.statusButton, { backgroundColor: '#6366f1' }]}
                    onPress={() => updateStatus(OrderStatus.DELIVERED)}
                >
                    <Text style={styles.statusButtonText}>Mark as Delivered</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    section: {
        backgroundColor: 'white',
        padding: 16,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    editButton: {
        padding: 5,
    },
    editButtonText: {
        color: '#6366f1',
        fontWeight: '500',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    label: {
        fontSize: 14,
        color: '#6b7280',
    },
    value: {
        fontSize: 14,
        fontWeight: '600',
        color: '#111827',
    },
    statusButton: {
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    statusButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});
