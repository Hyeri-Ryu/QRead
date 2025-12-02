import React, { useRef, useMemo } from "react";
import { View, Text, Button, Alert, SafeAreaView } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import QRCode from "react-native-qrcode-svg";
import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import crc from "crc";

function emv(id: string, value: string) {
  const length = value.length.toString().padStart(2, "0");
  return `${id}${length}${value}`;
}

function generatePayNowMobileQR(
  mobile: string,
  amount: string,
  reference?: string
) {
  const emv = (id: string, value: string) => {
    const len = value.length.toString().padStart(2, "0");
    return `${id}${len}${value}`;
  };

  const payloadFormatIndicator = emv("00", "01");
  const pointOfInitiation = emv("01", "11"); 

  // Merchant Account Info
  const merchantAcctInfo = emv(
    "26",
    emv("00", "SG.PAYNOW") + emv("01", "0") + emv("02", mobile)
  );

  const merchantCategoryCode = emv("52", "0000");
  const transactionCurrency = emv("53", "702");
  const transactionAmount = emv("54", parseFloat(amount).toFixed(2));
  const countryCode = emv("58", "SG");
  const merchantName = emv("59", "QRead Fine Payment");
  const merchantCity = emv("60", "Singapore");

  const additionalData = reference ? emv("62", emv("01", reference)) : "";

  let payload =
    payloadFormatIndicator +
    pointOfInitiation +
    merchantAcctInfo +
    merchantCategoryCode +
    transactionCurrency +
    transactionAmount +
    countryCode +
    merchantName +
    merchantCity +
    additionalData +
    "6304"; // CRC placeholder

  // CRC16-CCITT (0xFFFF) with string input for React Native
  const crcValue = crc.crc16ccitt(payload, 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, "0");

  payload += crcValue;

  return payload;
}

export default function PayFine() {
  const router = useRouter();
  const { fineId, amount } = useLocalSearchParams();
  const qrRef = useRef<any>(null);

  const qrString = useMemo(() => {
    return generatePayNowMobileQR(
      "+6592480137", // replace with your Mobile Phone (PayNow +65)
      amount as string,
      `Fine-${fineId}`
    );
  }, [fineId, amount]);

  const saveQR = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission needed", "Please allow access to save images.");
        return;
      }

      qrRef.current?.toDataURL(async (data: string) => {
        const filename = FileSystem.cacheDirectory + `fine-${fineId}-qr.png`;
        await FileSystem.writeAsStringAsync(filename, data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        await MediaLibrary.saveToLibraryAsync(filename);
        Alert.alert("Saved!", "QR Code saved to your gallery.");
      });
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Could not save QR Code.");
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white", padding: 20 }}>
      <View style={{ flexDirection: "row", justifyContent: "flex-start", marginBottom: 20, marginLeft: 10 }}>
        <Button title="← Back" onPress={() => router.back()} />
      </View>

      <View style={{ flex: 0.85, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ fontSize: 32, marginBottom: 10, fontWeight: "bold" }}>
          Fine ID: <Text style={{ fontWeight: "normal" }}>{fineId}</Text>
        </Text>
        <Text style={{ fontSize: 24, marginBottom: 50, fontWeight: "bold" }}>
          Amount: <Text style={{ fontWeight: "normal" }}>${amount}</Text>
        </Text>

        <QRCode value={qrString} size={250} getRef={(c) => (qrRef.current = c)} />

        <View style={{ marginTop: 50 }}>
          <Button title="Save QR to Gallery" onPress={saveQR} />
        </View>
      </View>
    </SafeAreaView>
  );
}
