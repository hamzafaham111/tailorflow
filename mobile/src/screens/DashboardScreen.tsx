import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { ordersAPI } from '../services/api';
import { Order, getStatusLabel, getStatusColor } from '@tailorflow/shared-types';
import { format } from 'date-fns';

interface Stats {
    active: number;
    overdue: number;
    dueToday: number;
}

export default function DashboardScreen({ navigation }: any) {
    const [stats, setStats] = useState<Stats>({ active: 0, overdue: 0, dueToday: 0 });
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadDashboard();
    }, []);

    async function loadDashboard() {
        try {
            const [statsRes, ordersRes] = await Promise.all([
                ordersAPI.getStats(),
                ordersAPI.getAll({ limit: 5 })
            ]);

            setStats(statsRes.data.data);
            setRecentOrders(ordersRes.data.data);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        loadDashboard();
    }, []);

    if (loading && !refreshing) {
        return (
            <View style={styles.loadingContainer}>
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        >
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Dashboard</Text>
            </View>

            <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Active Orders</Text>
                    <Text style={[styles.statValue, { color: '#6366f1' }]}>{stats.active}</Text>
                </View>
                <View style={styles.statCard}>
                    <Text style={styles.statLabel}>Due Today</Text>
                    <Text style={[styles.statValue, { color: '#d97706' }]}>{stats.dueToday}</Text>
                </View>
                <View style={[styles.statCard, styles.fullWidthCard]}>
                    <Text style={styles.statLabel}>Overdue</Text>
                    <Text style={[styles.statValue, { color: '#dc2626' }]}>{stats.overdue}</Text>
                </View>
            </View>

            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Orders</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Orders')}>
                        <Text style={styles.viewAllText}>View all →</Text>
                    </TouchableOpacity>
                </View>

                {recentOrders.length === 0 ? (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateText}>No orders yet</Text>
                    </View>
                ) : (
                    <View style={styles.ordersList}>
                        {recentOrders.map((order) => (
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
                                <Text style={styles.customerName}>{order.customer?.name}</Text>
                                <View style={styles.orderDetails}>
                                    <Text style={styles.detailText}>{order.garmentType.replace(/_/g, ' ')}</Text>
                                    <Text style={styles.detailText}>•</Text>
                                    <Text style={styles.detailText}>Due: {format(new Date(order.dueDate), 'MMM dd')}</Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                )}
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                <View style={styles.actionsGrid}>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#6366f1' }]}
                        onPress={() => navigation.navigate('CreateOrder')}
                    >
                        <Text style={styles.actionButtonText}>+ New Order</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#4b5563' }]}
                        onPress={() => navigation.navigate('Customers')}
                    >
                        <Text style={styles.actionButtonText}>👥 Customers</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#6b7280' }]}
                        onPress={() => navigation.navigate('Settings')}
                    >
                        <Text style={styles.actionButtonText}>⚙️ Settings</Text>
                    </TouchableOpacity>
                </View>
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
    header: {
        padding: 20,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: 10,
        gap: 10,
    },
    statCard: {
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 10,
        width: '48%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    fullWidthCard: {
        width: '100%',
    },
    statLabel: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 5,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    section: {
        padding: 15,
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
        color: '#374151',
    },
    viewAllText: {
        color: '#6366f1',
        fontWeight: '500',
    },
    ordersList: {
        gap: 10,
    },
    orderCard: {
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 10,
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
    customerName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#1f2937',
        marginBottom: 5,
    },
    orderDetails: {
        flexDirection: 'row',
        gap: 5,
    },
    detailText: {
        color: '#6b7280',
        fontSize: 14,
    },
    emptyState: {
        padding: 20,
        alignItems: 'center',
    },
    emptyStateText: {
        color: '#6b7280',
    },
    actionsGrid: {
        flexDirection: 'row',
        gap: 10,
        marginTop: 10,
    },
    actionButton: {
        flex: 1,
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    actionButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
