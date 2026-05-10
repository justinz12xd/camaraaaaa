import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import {
  formatEvidenceDate,
  getLatestEvidenceByType,
  saveEvidence,
  titulosDocumento,
  type EvidenceRecord,
} from '@/lib/evidence-storage';

const palette = {
  base: '#FFFFFF',
  soft: '#EFE7DA',
  medium: '#E1DACA',
  muted: '#C1B6A3',
  accent: '#B3907A',
};

export default function RegistroDocumento() {
  const [imagen, setImagen] = useState<string | null>(null);
  const [observacion, setObservacion] = useState('');
  const [ultimaEvidencia, setUltimaEvidencia] = useState<EvidenceRecord | null>(null);
  const [guardando, setGuardando] = useState(false);

  const { type } = useLocalSearchParams<{ type?: string }>();
  const tipoDocumento = type === 'acta' ? 'acta' : 'receta';
  const tituloDocumento = titulosDocumento[tipoDocumento];

  useEffect(() => {
    const cargarUltimaEvidencia = async () => {
      const ultima = await getLatestEvidenceByType(tipoDocumento);
      setUltimaEvidencia(ultima);
    };

    cargarUltimaEvidencia();
  }, [tipoDocumento]);

  // FUNCIÓN PARA SELECCIONAR IMAGEN DESDE GALERÍA
  const seleccionarImagen = async () => {
    // Pedir permiso para acceder a la galería
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permiso.granted) {
      Alert.alert(
        'Permiso requerido',
        'Debe permitir el acceso a la galería para seleccionar una imagen.'
      );
      return;
    }

    // Abrir galería
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    // Verificar si el usuario seleccionó una imagen
    if (!resultado.canceled) {
      setImagen(resultado.assets[0].uri);
    }
  };

  // FUNCIÓN PARA TOMAR FOTO CON LA CÁMARA
  const tomarFoto = async () => {
    // Pedir permiso para usar la cámara
    const permiso = await ImagePicker.requestCameraPermissionsAsync();

    if (!permiso.granted) {
      Alert.alert(
        'Permiso requerido',
        'Debe permitir el acceso a la cámara para tomar una foto.'
      );
      return;
    }

    // Abrir cámara
    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    // Verificar si el usuario tomó una foto
    if (!resultado.canceled) {
      setImagen(resultado.assets[0].uri);
    }
  };

  // FUNCIÓN PARA SIMULAR GUARDADO
  const guardarEvidencia = async () => {
    if (!imagen) {
      Alert.alert('Advertencia', 'Debe seleccionar o tomar una imagen.');
      return;
    }

    if (observacion.trim() === '') {
      Alert.alert('Advertencia', 'Debe escribir una observación.');
      return;
    }

    try {
      setGuardando(true);
      const nuevaEvidencia = await saveEvidence({
        type: tipoDocumento,
        imageUri: imagen,
        observation: observacion,
      });

      setUltimaEvidencia(nuevaEvidencia);

      Alert.alert(
        'Evidencia guardada',
        `La imagen y la observación de ${tituloDocumento.toLowerCase()} fueron registradas correctamente.`
      );
    } catch {
      Alert.alert('Error', 'No se pudo guardar la evidencia. Intente nuevamente.');
    } finally {
      setGuardando(false);
    }
  };

  // FUNCIÓN PARA LIMPIAR EL FORMULARIO
  const limpiarFormulario = () => {
    setImagen(null);
    setObservacion('');
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TouchableOpacity style={styles.botonVolver} onPress={() => router.back()}>
        <Text style={styles.textoVolver}>← Volver</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botonHistorial}
        onPress={() =>
          router.push({
            pathname: '/history',
            params: { type: tipoDocumento },
          })
        }>
        <Text style={styles.textoHistorial}>Ver historial de evidencias</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>{tituloDocumento}</Text>

      <Text style={styles.subtitulo}>Uso de cámara y galería en React Native con Expo</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Imagen seleccionada:</Text>

        {imagen ? (
          <Image source={{ uri: imagen }} style={styles.imagen} />
        ) : (
          <View style={styles.contenedorVacio}>
            <Text style={styles.textoVacio}>No hay imagen seleccionada</Text>
          </View>
        )}

        <TouchableOpacity style={styles.botonCamara} onPress={tomarFoto}>
          <Text style={styles.textoBoton}>Tomar Foto</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonGaleria} onPress={seleccionarImagen}>
          <Text style={styles.textoBoton}>Seleccionar de Galería</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Observación:</Text>

        <TextInput
          style={styles.input}
          placeholder="Escriba una observación sobre la evidencia..."
          value={observacion}
          onChangeText={setObservacion}
          multiline
        />

        <TouchableOpacity style={styles.botonGuardar} onPress={guardarEvidencia}>
          <Text style={styles.textoBoton}>{guardando ? 'Guardando...' : 'Guardar Evidencia'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonLimpiar} onPress={limpiarFormulario}>
          <Text style={styles.textoBoton}>Limpiar</Text>
        </TouchableOpacity>

        <View style={styles.seccionUltimaEvidencia}>
          <Text style={styles.labelUltima}>Última evidencia registrada</Text>

          {ultimaEvidencia ? (
            <View style={styles.cardUltima}>
              <Image source={{ uri: ultimaEvidencia.imageUri }} style={styles.imagenMiniatura} />
              <Text style={styles.textoFecha}>
                Fecha: {formatEvidenceDate(ultimaEvidencia.createdAt)}
              </Text>
              <Text style={styles.textoObservacionUltima}>{ultimaEvidencia.observation}</Text>
            </View>
          ) : (
            <Text style={styles.textoSinEvidencia}>
              Aun no hay evidencias guardadas para este documento.
            </Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: palette.base,
    padding: 20,
    justifyContent: 'center',
  },
  botonVolver: {
    alignSelf: 'flex-start',
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 10,
    marginBottom: 15,
  },
  textoVolver: {
    color: palette.accent,
    fontSize: 15,
    fontWeight: 'bold',
  },
  botonHistorial: {
    alignSelf: 'flex-end',
    backgroundColor: palette.soft,
    borderColor: palette.accent,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  textoHistorial: {
    color: palette.accent,
    fontSize: 14,
    fontWeight: '700',
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: palette.accent,
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 15,
    textAlign: 'center',
    color: palette.muted,
    marginBottom: 20,
  },
  card: {
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    padding: 20,
    borderRadius: 18,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: palette.accent,
    marginBottom: 8,
    marginTop: 10,
  },
  imagen: {
    width: '100%',
    height: 250,
    borderRadius: 15,
    marginBottom: 15,
    resizeMode: 'cover',
  },
  contenedorVacio: {
    width: '100%',
    height: 220,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: palette.muted,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: palette.base,
  },
  textoVacio: {
    color: palette.muted,
    fontSize: 15,
  },
  botonCamara: {
    backgroundColor: palette.muted,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  botonGaleria: {
    backgroundColor: palette.accent,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  botonGuardar: {
    backgroundColor: palette.accent,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },
  botonLimpiar: {
    backgroundColor: palette.muted,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  textoBoton: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    backgroundColor: palette.base,
    borderWidth: 1,
    borderColor: palette.muted,
    borderRadius: 12,
    padding: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: 15,
  },
  seccionUltimaEvidencia: {
    borderTopColor: palette.medium,
    borderTopWidth: 1,
    marginTop: 22,
    paddingTop: 18,
  },
  labelUltima: {
    color: palette.accent,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  cardUltima: {
    backgroundColor: palette.base,
    borderColor: palette.medium,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  imagenMiniatura: {
    borderRadius: 10,
    height: 140,
    marginBottom: 10,
    width: '100%',
  },
  textoFecha: {
    color: palette.muted,
    fontSize: 13,
    marginBottom: 8,
  },
  textoObservacionUltima: {
    color: palette.accent,
    fontSize: 14,
    lineHeight: 20,
  },
  textoSinEvidencia: {
    color: palette.muted,
    fontSize: 14,
    fontStyle: 'italic',
  },
});
