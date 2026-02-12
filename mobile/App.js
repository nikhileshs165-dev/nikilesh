import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

const categories = ['Plumber', 'Electrician', 'AC Repair', 'Cleaning'];

export default function App() {
  const [role, setRole] = useState('customer');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [price, setPrice] = useState('699');

  const payoutPreview = useMemo(() => {
    const amount = Number(price || 0);
    const commission = Number((amount * 0.15).toFixed(2));
    return {
      amount,
      commission,
      net: Number((amount - commission).toFixed(2))
    };
  }, [price]);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Local Service Connector MVP</Text>
        <Text style={styles.subtitle}>Online payment + instant commission deduction</Text>

        <View style={styles.roleRow}>
          {['customer', 'provider', 'admin'].map((r) => (
            <Pressable key={r} style={[styles.chip, role === r && styles.chipActive]} onPress={() => setRole(r)}>
              <Text style={[styles.chipText, role === r && styles.chipTextActive]}>{r.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.section}>Phone OTP Login</Text>
          <TextInput placeholder="Phone number" style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          <TextInput placeholder="OTP" style={styles.input} value={otp} onChangeText={setOtp} keyboardType="number-pad" />
        </View>

        {role === 'customer' && (
          <View style={styles.card}>
            <Text style={styles.section}>Customer flow</Text>
            <Text style={styles.label}>Service category</Text>
            <View style={styles.roleRow}>
              {categories.map((c) => (
                <Pressable key={c} style={[styles.pill, category === c && styles.pillActive]} onPress={() => setCategory(c)}>
                  <Text>{c}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.bullet}>• Location via map pin / current GPS</Text>
            <Text style={styles.bullet}>• Confirm booking and pay online (UPI/Card/Netbanking)</Text>
            <Text style={styles.bullet}>• Live technician tracking after acceptance</Text>
            <Text style={styles.bullet}>• Mark job complete</Text>
          </View>
        )}

        {role === 'provider' && (
          <View style={styles.card}>
            <Text style={styles.section}>Technician flow</Text>
            <Text style={styles.bullet}>• Set service type and radius (km)</Text>
            <Text style={styles.bullet}>• Accept/reject nearby jobs</Text>
            <Text style={styles.bullet}>• Share live location during active jobs</Text>
            <Text style={styles.bullet}>• Navigate using Google Maps intent</Text>
            <Text style={styles.bullet}>• View gross, commission, and net payout per job</Text>
          </View>
        )}

        {role === 'admin' && (
          <View style={styles.card}>
            <Text style={styles.section}>Admin flow</Text>
            <Text style={styles.bullet}>• Set fixed or percentage commission rule</Text>
            <Text style={styles.bullet}>• View revenue, commission, active jobs</Text>
            <Text style={styles.bullet}>• Approve/suspend technicians</Text>
            <Text style={styles.bullet}>• Monitor payouts and transaction logs</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.section}>Commission preview (15%)</Text>
          <TextInput value={price} onChangeText={setPrice} keyboardType="numeric" style={styles.input} />
          <Text>Customer pays: ₹{payoutPreview.amount.toFixed(2)}</Text>
          <Text>Platform commission: ₹{payoutPreview.commission.toFixed(2)}</Text>
          <Text>Technician wallet credit: ₹{payoutPreview.net.toFixed(2)}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f4f7ff' },
  container: { padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  subtitle: { color: '#5b6170' },
  roleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#bcc6e0', borderRadius: 24, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { backgroundColor: '#2f6bff', borderColor: '#2f6bff' },
  chipText: { fontWeight: '600', color: '#2e3445' },
  chipTextActive: { color: 'white' },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 14, gap: 8, elevation: 2 },
  section: { fontSize: 16, fontWeight: '700' },
  label: { fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#d5dbef', borderRadius: 8, padding: 10, backgroundColor: '#fcfdff' },
  pill: { backgroundColor: '#edf1ff', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  pillActive: { backgroundColor: '#c8d8ff' },
  bullet: { color: '#2f3548' }
});
