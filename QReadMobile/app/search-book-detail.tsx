import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function BookDetail() {
  const { book } = useLocalSearchParams();
  const router = useRouter();

  // Parse the book JSON
  const bookObj = book ? JSON.parse(book as string) : null;

  if (!bookObj) {
    return (
      <View style={styles.center}>
        <Text style={{ marginBottom: 16 }}>No book data found.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, alignItems: "center" }}
    >
      {/* Logo */}
      <Image source={require("../assets/logo.png")} style={styles.logo} />

      {/* Book Cover */}
      {bookObj.image ? (
        <Image
          source={{ uri: bookObj.image }}
          style={styles.coverImage}
        />
      ) : (
        <View style={[styles.coverImage, styles.coverPlaceholder]}>
          <Text style={{ color: "#555" }}>No Cover Image</Text>
        </View>
      )}

      {/* Book Title & Author */}
      <Text style={styles.title}>{bookObj.title}</Text>
      <Text style={styles.author}>by {bookObj.author}</Text>

      {/* Details */}
      <View style={styles.detailBox}>
        <Text style={styles.label}>Book ID:</Text>
        <Text style={styles.value}>{bookObj.id}</Text>
      </View>

      <View style={styles.detailBox}>
        <Text style={styles.label}>Condition:</Text>
        <Text style={styles.value}>{bookObj.condition || "Unknown"}</Text>
      </View>

      <View style={styles.detailBox}>
        <Text style={styles.label}>Availability:</Text>
        <Text
          style={[
            styles.value,
            { color: bookObj.on_loan ? "red" : "#2D4DFF", fontWeight: "bold" },
          ]}
        >
          {bookObj.on_loan ? "On Loan" : "Available"}
        </Text>
      </View>

      <View style={styles.detailBox}>
        <Text style={styles.label}>Description:</Text>
        <Text style={styles.value}>
          {bookObj.description || "No description available."}
        </Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={() => router.back()}>
        <Text style={styles.buttonText}>Back</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f4ff", paddingTop: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  logo: { width: 80, height: 80, resizeMode: "contain", marginBottom: 20 },
  coverImage: {
    width: 160,
    height: 240,
    borderRadius: 8,
    resizeMode: "cover",
    marginBottom: 20,
  },
  coverPlaceholder: {
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#2D4DFF",
    textAlign: "center",
  },
  author: { fontSize: 18, marginBottom: 16, color: "#555", textAlign: "center" },
  detailBox: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  label: { fontSize: 16, fontWeight: "bold", marginBottom: 4, color: "#333" },
  value: { fontSize: 16, color: "#333" },
  button: {
    width: "100%",
    backgroundColor: "#2D4DFF",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: { color: "#fff", fontWeight: "600", fontSize: 18 },
});
