import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Text, View } from "@/components/Themed";
import Colors from "@/constants/Colors";
import { db, auth } from "@/services/firebaseConfig";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  Timestamp,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

interface UserProfile {
  name: string;
  email: string;
}

export interface Ride {
  id: string;
  driverId: string;
  driverEmail: string;
  origin: string;
  destination: string;
  departureTime: string;
  price: string;
  seats: number;
  createdAt: Timestamp;
}

const RideCard = ({
  item,
  driverName,
  onReserve,
}: {
  item: Ride;
  driverName: string;
  onReserve: (ride: Ride) => void;
}) => {
  const currentUser = auth.currentUser;
  const isMyRide = currentUser?.uid === item.driverId;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Image
          source={{
            uri: `https://ui-avatars.com/api/?name=${driverName.charAt(
              0
            )}&background=random`,
          }}
          style={styles.avatar}
        />
        <Text style={styles.driverName}>{driverName}</Text>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.rideInfo}>
          <Text style={styles.bold}>De:</Text> {item.origin}
        </Text>
        <Text style={styles.rideInfo}>
          <Text style={styles.bold}>Para:</Text> {item.destination}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.time}>{item.departureTime}</Text>
          <Text style={styles.price}>{item.price}</Text>
        </View>
        {!isMyRide && (
          <TouchableOpacity
            style={styles.reserveButton}
            onPress={() => onReserve(item)}
          >
            <Text style={styles.reserveButtonText}>Reservar Vaga</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default function FindRideScreen() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [users, setUsers] = useState<{ [uid: string]: UserProfile }>({});
  const [loading, setLoading] = useState(true);

  const handleReserve = async (ride: Ride) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      Alert.alert("Erro", "Você precisa estar logado para reservar uma vaga.");
      return;
    }

    if (currentUser.uid === ride.driverId) {
      Alert.alert(
        "Aviso",
        "Você não pode reservar uma vaga na sua própria carona."
      );
      return;
    }

    try {
      await addDoc(collection(db, "reservations"), {
        rideId: ride.id,
        passengerId: currentUser.uid,
        driverId: ride.driverId,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      Alert.alert(
        "Sucesso!",
        "Sua solicitação de reserva foi enviada ao motorista."
      );
    } catch (error) {
      console.error("Error creating reservation: ", error);
      Alert.alert("Erro", "Não foi possível processar sua solicitação.");
    }
  };

  useEffect(() => {
    const usersCollection = collection(db, "users");
    const unsubscribeUsers = onSnapshot(usersCollection, (querySnapshot) => {
      const usersData: { [uid: string]: UserProfile } = {};
      querySnapshot.forEach((doc) => {
        usersData[doc.id] = doc.data() as UserProfile;
      });
      setUsers(usersData);
    });

    const ridesCollection = collection(db, "rides");
    const q = query(ridesCollection, orderBy("createdAt", "desc"));
    const unsubscribeRides = onSnapshot(q, (querySnapshot) => {
      const ridesData: Ride[] = [];
      querySnapshot.forEach((doc) => {
        ridesData.push({ id: doc.id, ...doc.data() } as Ride);
      });
      setRides(ridesData);
      setLoading(false);
    });

    return () => {
      unsubscribeUsers();
      unsubscribeRides();
    };
  }, []);

  if (loading) {
    return (
      <ActivityIndicator
        size="large"
        color={Colors.light.primary}
        style={{ flex: 1 }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={rides}
        renderItem={({ item }) => (
          <RideCard
            item={item}
            driverName={users[item.driverId]?.name || item.driverEmail}
            onReserve={handleReserve}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Nenhuma carona disponível no momento.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  listContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: Colors.light.cardBackground,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    justifyContent: "space-between",
    alignSelf: "center",
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 5,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 30,
    marginRight: 16,
    alignSelf: "flex-start",
  },
  cardContent: {
    flex: 1,
    borderRadius: 8,
    backgroundColor: Colors.dark.background,
    padding: 16,
  },
  driverName: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.light.primary,
  },
  rideInfo: {
    fontSize: 14,
    color: Colors.light.text,
    marginTop: 4,
  },
  bold: {
    fontWeight: "bold",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    alignItems: "center",
    backgroundColor: Colors.light.background,
    padding: 8,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  time: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.light.text,
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    color: Colors.light.secondary,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    fontSize: 16,
    color: Colors.light.gray,
  },
  reserveButton: {
    backgroundColor: Colors.light.secondary,
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 10,
  },
  reserveButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
