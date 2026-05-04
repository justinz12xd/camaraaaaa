import React, { useState } from 'react';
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

const titulosDocumento = {
  receta: 'Receta médica',
  acta: 'Acta médica',
} as const;

export default function RegistroDocumento() {
  const [imagen, setImagen] = useState<string | null>(null);
  const [observacion, setObservacion] = useState('');

  const { type } = useLocalSearchParams<{ type?: string }>();
  const tipoDocumento = type === 'acta' ? 'acta' : 'receta';
  const tituloDocumento = titulosDocumento[tipoDocumento];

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
  const guardarEvidencia = () => {
    if (!imagen) {
      Alert.alert('Advertencia', 'Debe seleccionar o tomar una imagen.');
      return;
    }

    if (observacion.trim() === '') {
      Alert.alert('Advertencia', 'Debe escribir una observación.');
      return;
    }

    Alert.alert(
      'Evidencia guardada',
      `La imagen y la observación de ${tituloDocumento.toLowerCase()} fueron registradas correctamente.`
    );

    console.log('Tipo de documento:', tituloDocumento);
    console.log('Imagen:', imagen);
    console.log('Observación:', observacion);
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
          <Text style={styles.textoBoton}>Guardar Evidencia</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonLimpiar} onPress={limpiarFormulario}>
          <Text style={styles.textoBoton}>Limpiar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#eef3f8',
    padding: 20,
    justifyContent: 'center',
  },
  botonVolver: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginBottom: 15,
  },
  textoVolver: {
    color: '#1565c0',
    fontSize: 15,
    fontWeight: 'bold',
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#123456',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 15,
    textAlign: 'center',
    color: '#555',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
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
    color: '#333',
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
    borderColor: '#ccc',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  textoVacio: {
    color: '#777',
    fontSize: 15,
  },
  botonCamara: {
    backgroundColor: '#1565c0',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  botonGaleria: {
    backgroundColor: '#00897b',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  botonGuardar: {
    backgroundColor: '#2e7d32',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },
  botonLimpiar: {
    backgroundColor: '#757575',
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
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    padding: 12,
    minHeight: 90,
    textAlignVertical: 'top',
    fontSize: 15,
  },
});
