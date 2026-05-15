import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Location from 'expo-location';

type DocumentType = 'receta' | 'acta';

type UbicacionApp = {
  latitude: number;
  longitude: number;
};

const palette = {
  base: '#FFFFFF',
  soft: '#F7FBFF',
  medium: '#DFF0FF',
  muted: '#5B6B7F',
  accent: '#1565C0',
  success: '#2E7D32',
  danger: '#C62828',
};

export default function HomeScreen() {
  const [cargandoUbicacion, setCargandoUbicacion] = useState(false);
  const [mensajeUbicacion, setMensajeUbicacion] = useState(
    'Antes de usar la app, selecciona y confirma tu ubicación.'
  );
  const [ubicacion, setUbicacion] = useState<UbicacionApp | null>(null);
  const [callePrincipal, setCallePrincipal] = useState('');
  const [calleSecundaria, setCalleSecundaria] = useState('');
  const [ubicacionConfirmada, setUbicacionConfirmada] = useState(false);

  const region = useMemo<UbicacionApp | undefined>(() => {
    if (!ubicacion) return undefined;
    return ubicacion;
  }, [ubicacion]);

  const goToRegister = (type: DocumentType) => {
    router.push({
      pathname: '/register',
      params: { type },
    });
  };

  const goToAccelerometer = () => {
    router.push('/accelerometer');
  };

  const pedirUbicacion = async () => {
    try {
      setCargandoUbicacion(true);
      setMensajeUbicacion('Solicitando permiso de ubicación...');

      const serviciosActivos = await Location.hasServicesEnabledAsync();
      if (!serviciosActivos) {
        setMensajeUbicacion('Activa el GPS para continuar.');
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setMensajeUbicacion('Permiso denegado. Debes habilitarlo para continuar.');
        return;
      }

      setMensajeUbicacion('Obteniendo ubicación actual...');
      const posicion = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setUbicacion({
        latitude: posicion.coords.latitude,
        longitude: posicion.coords.longitude,
      });

      setMensajeUbicacion('Ubicación lista. Verifica en el mapa y confirma.');
    } catch (error) {
      console.log('Error ubicación:', error);
      setMensajeUbicacion('Ocurrió un error al obtener tu ubicación.');
    } finally {
      setCargandoUbicacion(false);
    }
  };

  const confirmarUbicacion = () => {
    if (!ubicacion) {
      setMensajeUbicacion('Primero obtén tu ubicación.');
      return;
    }

    if (!callePrincipal.trim()) {
      setMensajeUbicacion('Ingresa al menos una calle principal para confirmar.');
      return;
    }

    setUbicacionConfirmada(true);
  };

  const abrirMapa = () => {
    if (!region) return;
    const url = `https://www.google.com/maps?q=${region.latitude},${region.longitude}`;
    Linking.openURL(url);
  };

  if (!ubicacionConfirmada) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.actionsCard}>
            <Text style={styles.title}>Confirma tu ubicación</Text>
            <Text style={styles.description}>{mensajeUbicacion}</Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.button, styles.primaryButton]}
              onPress={pedirUbicacion}
              disabled={cargandoUbicacion}>
              {cargandoUbicacion ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Obtener ubicación</Text>
              )}
            </TouchableOpacity>

            {region && (
              <View style={styles.webMapFallback}>
                <Text style={styles.webMapText}>
                  Ubicación detectada: Lat {region.latitude.toFixed(6)} | Lng{' '}
                  {region.longitude.toFixed(6)}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  style={[styles.button, styles.primaryButton, styles.mapButton]}
                  onPress={abrirMapa}>
                  <Text style={styles.primaryButtonText}>Ver mapa y validar punto</Text>
                </TouchableOpacity>
              </View>
            )}

            <TextInput
              placeholder="Calle principal"
              value={callePrincipal}
              onChangeText={setCallePrincipal}
              style={styles.input}
            />
            <TextInput
              placeholder="Calle secundaria / referencia"
              value={calleSecundaria}
              onChangeText={setCalleSecundaria}
              style={styles.input}
            />

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.button, styles.successButton]}
              onPress={confirmarUbicacion}>
              <Text style={styles.primaryButtonText}>Confirmar ubicación</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>🩺</Text>
          </View>

          <Text style={styles.title}>Registro Médico</Text>
          <Text style={styles.description}>
            Ubicación confirmada: {callePrincipal}
            {calleSecundaria ? ` / ${calleSecundaria}` : ''}
          </Text>
        </View>

        <View style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Selecciona el documento</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, styles.primaryButton]}
            onPress={() => goToRegister('receta')}>
            <Text style={styles.primaryButtonText}>Subir receta médica</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, styles.secondaryButton]}
            onPress={() => goToRegister('acta')}>
            <Text style={styles.secondaryButtonText}>Subir acta médica</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, styles.sensorButton]}
            onPress={goToAccelerometer}>
            <Text style={styles.sensorButtonText}>Abrir acelerómetro</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, styles.dangerButton]}
            onPress={() => setUbicacionConfirmada(false)}>
            <Text style={styles.primaryButtonText}>Cambiar ubicación</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.base,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 22,
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 24,
    shadowColor: palette.accent,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 5,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: palette.base,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 42,
    height: 84,
    justifyContent: 'center',
    marginBottom: 18,
    width: 84,
  },
  icon: {
    fontSize: 42,
  },
  title: {
    color: palette.accent,
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  actionsCard: {
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 24,
    gap: 12,
    padding: 18,
  },
  sectionTitle: {
    color: palette.accent,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  button: {
    alignItems: 'center',
    borderRadius: 18,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 18,
  },
  primaryButton: {
    backgroundColor: palette.accent,
  },
  successButton: {
    backgroundColor: palette.success,
  },
  secondaryButton: {
    backgroundColor: palette.base,
    borderColor: palette.muted,
    borderWidth: 1,
  },
  sensorButton: {
    backgroundColor: palette.medium,
  },
  dangerButton: {
    backgroundColor: palette.danger,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: palette.muted,
    fontSize: 16,
    fontWeight: '800',
  },
  sensorButtonText: {
    color: palette.accent,
    fontSize: 16,
    fontWeight: '800',
  },
  webMapFallback: {
    backgroundColor: '#EEF3F8',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  webMapText: {
    color: palette.muted,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#FFF',
    borderColor: '#D3E1EF',
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  mapButton: {
    minHeight: 46,
  },
});
