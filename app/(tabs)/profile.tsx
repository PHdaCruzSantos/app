import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator, FlatList, ScrollView } from 'react-native';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { auth, db } from '@/services/firebaseConfig';
import { doc, getDoc, updateDoc, collection, query, where, onSnapshot, runTransaction } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

interface ReservationRequest {
  id: string;
  passengerName: string;
  rideInfo: string;
  rideId: string;
}

export default function ProfileScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [requests, setRequests] = useState<ReservationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const user = auth.currentUser;

  const fetchUserData = useCallback(async () => {
    if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        const userData = userDoc.data();
        setName(userData.name);
        setEmail(userData.email);
      }
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchUserData();

    if (!user) return;

    const reservationsQuery = query(
      collection(db, "reservations"),
      where("driverId", "==", user.uid),
      where("status", "==", "pending")
    );

    const unsubscribe = onSnapshot(reservationsQuery, async (snapshot) => {
      const newRequests: ReservationRequest[] = [];
      for (const reservationDoc of snapshot.docs) {
        const reservationData = reservationDoc.data();
        const passengerDoc = await getDoc(doc(db, 'users', reservationData.passengerId));
        const rideDoc = await getDoc(doc(db, 'rides', reservationData.rideId));

        if (passengerDoc.exists() && rideDoc.exists()) {
          newRequests.push({
            id: reservationDoc.id,
            passengerName: passengerDoc.data().name,
            rideInfo: `${rideDoc.data().origin} -> ${rideDoc.data().destination}`,
            rideId: rideDoc.id,
          });
        }
      }
      setRequests(newRequests);
    });

    return () => unsubscribe();
  }, [user, fetchUserData]);

  const handleUpdateProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), { name });
      Alert.alert('Sucesso', 'Seu nome foi atualizado.');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar seu nome.');
    } finally {
      setSaving(false);
    }
  };

  const handleReservationStatus = async (reservationId: string, rideId: string, newStatus: 'confirmed' | 'declined') => {
    try {
      await runTransaction(db, async (transaction) => {
        const reservationRef = doc(db, "reservations", reservationId);
        const rideRef = doc(db, "rides", rideId);

        const rideDoc = await transaction.get(rideRef);
        if (!rideDoc.exists()) {
          throw "Ride does not exist!";
        }

        if (newStatus === 'confirmed') {
          const newSeats = rideDoc.data().seats - 1;
          if (newSeats < 0) {
            throw "No seats available!";
          }
          transaction.update(rideRef, { seats: newSeats });
        }

        transaction.update(reservationRef, { status: newStatus });
      });
      Alert.alert('Sucesso', `Reserva ${newStatus === 'confirmed' ? 'confirmada' : 'recusada'}.`);
    } catch (e) {
      console.error(e);
      Alert.alert("Erro", "Não foi possível processar a solicitação.");
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return <ActivityIndicator size="large" color={Colors.light.primary} style={{ flex: 1 }} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <Text style={styles.title}>Meu Perfil</Text>
        <TextInput style={styles.input} placeholder="Seu Nome" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Seu E-mail" value={email} editable={false} />
        <TouchableOpacity style={styles.button} onPress={handleUpdateProfile} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff"/> : <Text style={styles.buttonText}>Salvar Nome</Text>}
        </TouchableOpacity>

        <View style={styles.separator} />

        <Text style={styles.title}>Solicitações de Reserva</Text>
        {requests.length === 0 ? (
          <Text style={styles.emptyText}>Nenhuma solicitação pendente.</Text>
        ) : (
          <FlatList
            data={requests}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={styles.requestCard}>
                <Text style={styles.requestText}><Text style={styles.bold}>{item.passengerName}</Text> solicitou uma vaga.</Text>
                <Text style={styles.requestSubText}>Na carona: {item.rideInfo}</Text>
                <View style={styles.buttonGroup}>
                  <TouchableOpacity style={[styles.actionButton, styles.acceptButton]} onPress={() => handleReservationStatus(item.id, item.rideId, 'confirmed')}>
                    <Text style={styles.actionButtonText}>Aceitar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionButton, styles.declineButton]} onPress={() => handleReservationStatus(item.id, item.rideId, 'declined')}>
                    <Text style={styles.actionButtonText}>Recusar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        )}

        <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleLogout}>
          <Text style={styles.buttonText}>Sair (Logout)</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  content: { flex: 1, padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: Colors.light.primary, marginBottom: 24, textAlign: 'center' },
  input: { backgroundColor: Colors.light.cardBackground, height: 50, borderColor: Colors.light.gray, borderWidth: 1, borderRadius: 8, paddingHorizontal: 16, marginBottom: 16, fontSize: 16, color: Colors.light.text },
  button: { backgroundColor: Colors.light.primary, paddingVertical: 16, borderRadius: 8, alignItems: 'center', height: 55, justifyContent: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  logoutButton: { backgroundColor: Colors.light.secondary, marginTop: 40, marginBottom: 40 },
  separator: { marginVertical: 30, height: 1, width: '80%', backgroundColor: '#eee', alignSelf: 'center' },
  emptyText: { textAlign: 'center', color: '#888' },
  requestCard: { backgroundColor: '#fff', padding: 16, borderRadius: 8, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
  requestText: { fontSize: 16 },
  bold: { fontWeight: 'bold' },
  requestSubText: { fontSize: 14, color: '#555', marginTop: 4 },
  buttonGroup: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
  actionButton: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 5, marginLeft: 10 },
  actionButtonText: { color: '#fff', fontWeight: 'bold' },
  acceptButton: { backgroundColor: Colors.light.primary },
  declineButton: { backgroundColor: Colors.light.secondary },
});
