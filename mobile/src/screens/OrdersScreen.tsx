import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ordersAPI } from '../services/api';
import { Order, getStatusLabel } from '@tailorflow/shared-types';

export default function OrdersScreen({ navigation }: any) {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        loadOrders();
    }, [filter]);

    async function loadOrders() {
        try {
            const params = filter ? { status: filter } : {};
            const response = await ordersAPI.getAll(params);
            setOrders(response.data.data);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleLogout() {
        await AsyncStorage.removeItem('token');
        navigation.replace('Login');
    }

    function getStatusColor(status: string) {
        const colors: any = {
            NEW: '#3b82f6',
            IN_PROGRESS: '#f59e0b',
            COMPLETED: '#10b981',
            DELIVERED: '#6366f1'
        };
        return colors[status] || '#6b7280';
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.filters}>
                <TouchableOpacity
                    style={[styles.filterBtn, filter === '' && styles.filterBtnActive]}
                    onPress={() => setFilter('')}
                >
                    <Text style={[styles.filterText, filter === '' && styles.filterTextActive]}>All</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterBtn, filter === 'NEW' && styles.filterBtnActive]}
                    onPress={() => setFilter('NEW')}
                >
                    <Text style={[styles.filterText, filter === 'NEW' && styles.filterTextActive]}>New</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterBtn, filter === 'IN_PROGRESS' && styles.filterBtnActive]}
                    onPress={() => setFilter('IN_PROGRESS')}
                >
                    <Text style={[styles.filterText, filter === 'IN_PROGRESS' && styles.filterTextActive]}>In Progress</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.filterBtn, filter === 'COMPLETED' && styles.filterBtnActive]}
                    onPress={() => setFilter('COMPLETED')}
                >
                    <Text style={[styles.filterText, filter === 'COMPLETED' && styles.filterTextActive]}>Completed</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={orders}
                keyExtractor={(item) => item.id}
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={loadOrders} />
                }
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.orderCard}
                        onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
                    >
                        <View style={styles.orderHeader}>
                            <Text style={styles.orderId}>{item.orderId}</Text>
                            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                                <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
                            </View>
                        </View>
                        <Text style={styles.customerName}>{item.customer?.name}</Text>
                        <Text style={styles.orderInfo}>{item.garmentType.replace(/_/g, ' ')} • Qty: {item.quantity}</Text>
                        <Text style={styles.orderPrice}>Rs {item.totalAmount}</Text>
                    </TouchableOpacity>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No orders found</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    header: {
        padding: 16,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    logoutBtn: {
        alignSelf: 'flex-end',
        padding: 8,
    },
    logoutText: {
        color: '#ef4444',
        fontWeight: '600',
    },
    filters: {
        flexDirection: 'row',
        padding: 12,
        gap: 8,
        backgroundColor: 'white',
    },
    filterBtn: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f3f4f6',
    },
    filterBtnActive: {
        backgroundColor: '#6366f1',
    },
    filterText: {
        color: '#374151',
        fontSize: 14,
        fontWeight: '600',
    },
    filterTextActive: {
        color: 'white',
    },
    orderCard: {
        backgroundColor: 'white',
        padding: 16,
        marginHorizontal: 16,
        marginVertical: 8,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    orderId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#6366f1',
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    customerName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 4,
    },
    orderInfo: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 4,
    },
    orderPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
    },
    emptyState: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#9ca3af',
        fontSize: 16,
    },
});
