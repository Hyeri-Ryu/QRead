import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';

const { width, height } = Dimensions.get('window');
const SCAN_AREA = 250; // Size of the scanning square
const CORNER_SIZE = 30; // Length of corner edges

export default function App() {
  const router = useRouter();
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannedRef = useRef(false);

  if (!permission) return <View />;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
          <Text style={styles.text}>Grant permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  function handleBarCodeScanned({ data }: { data: string }) {
    if (!isScanning || scannedRef.current) return;
    scannedRef.current = true;
    setIsScanning(false);
    setScannedData(data);
    router.push(`/scan-book-detail?id=${encodeURIComponent(data)}`);
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        onBarcodeScanned={isScanning ? handleBarCodeScanned : undefined}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <View style={styles.overlayTop} />
        <View style={styles.overlayMiddleRow}>
          <View style={styles.overlaySide} />

          {/* Scan square with only corners */}
          <View style={styles.scanSquare}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>

          <View style={styles.overlaySide} />
        </View>
        <View style={styles.overlayBottom} />
      </View>

      {/* Buttons below the scan square */}
      <View style={styles.buttonContainer}>
        {!isScanning ? (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#2D4DFF' }]}
            onPress={() => {
              scannedRef.current = false;
              setIsScanning(true);
            }}
          >
            <Text style={styles.buttonText}>Scan QR</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#FF4D4D' }]}
            onPress={() => setIsScanning(false)}
          >
            <Text style={styles.buttonText}>Stop Scan</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.button, { backgroundColor: '#888' }]}
          onPress={() => router.push('/homepage')}
        >
          <Text style={styles.buttonText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  message: { textAlign: 'center', paddingBottom: 10 },
  permissionButton: { backgroundColor: '#2D4DFF', padding: 12, borderRadius: 5, alignSelf: 'center' },
  text: { color: 'white', fontWeight: 'bold', fontSize: 16 },

  // Overlay
  overlay: { position: 'absolute', top: 0, left: 0, width, height },
  overlayTop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  overlayBottom: { flex: 1.5, backgroundColor: 'rgba(0,0,0,0.6)' },
  overlayMiddleRow: { flexDirection: 'row', height: SCAN_AREA },
  overlaySide: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },

  scanSquare: {
    width: SCAN_AREA,
    height: SCAN_AREA,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  corner: {
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: '#2D4DFF',
    position: 'absolute',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },

  // Buttons
  buttonContainer: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
  },
  button: {
    width: 180,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
