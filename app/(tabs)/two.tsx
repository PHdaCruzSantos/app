import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator } from 'react-native';
import { Text, View } from '@/components/Themed';
import Colors from '@/constants/Colors';
import { db, auth } from '@/services/firebaseConfig';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function OfferRideScreen() {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [time, setTime] = useState('');
  const [seats, setSeats] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePublish = async () => {
    if (!origin || !destination || !time || !seats || !price) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      Alert.alert('Erro', 'Você precisa estar logado para publicar uma carona.');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'rides'), {
        driverId: user.uid,
        driverEmail: user.email,
        origin,
        destination,
        departureTime: time,
        seats: parseInt(seats, 10),
        price,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Sucesso!', 'Sua carona foi publicada.');
      // Clear form
      setOrigin('');
      setDestination('');
      setTime('');
      setSeats('');
      setPrice('');
    } catch (error) {
      console.error("Error adding document: ", error);
      Alert.alert('Erro', 'Não foi possível publicar sua carona.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.title}>Oferecer uma Carona</Text>
        
        <TextInput style={styles.input} placeholder="Origem (Ex: Ufop/Icea)" value={origin} onChangeText={setOrigin} />
        <TextInput style={styles.input} placeholder="Destino (Ex: Centro)" value={destination} onChangeText={setDestination} />
        <TextInput style={styles.input} placeholder="Horário de Saída (Ex: 17:30)" value={time} onChangeText={setTime} />
        <TextInput style={styles.input} placeholder="Vagas disponíveis" value={seats} onChangeText={setSeats} keyboardType="numeric" />
        <TextInput style={styles.input} placeholder="Preço (Ex: R$ 5,00)" value={price} onChangeText={setPrice} keyboardType="numeric" />

        <TouchableOpacity style={styles.button} onPress={handlePublish} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Publicar Carona</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  form: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.light.primary,
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    backgroundColor: Colors.light.cardBackground,
    height: 50,
    borderColor: Colors.light.gray,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 16,
    color: Colors.light.text,
  },
  button: {
    backgroundColor: Colors.light.primary,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
    height: 55,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
