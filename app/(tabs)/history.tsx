import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  deleteEvidenceById,
  formatEvidenceDate,
  getEvidenceByType,
  titulosDocumento,
  type EvidenceRecord,
} from '@/lib/evidence-storage';

const palette = {
  base: '#FFFFFF',
  soft: '#F7FBFF',
  medium: '#DFF0FF',
  muted: '#5B6B7F',
  accent: '#1565C0',
};

export default function HistoryScreen() {
  const [evidencias, setEvidencias] = useState<EvidenceRecord[]>([]);
  const [evidenciaSeleccionada, setEvidenciaSeleccionada] = useState<EvidenceRecord | null>(null);
  const [observacionExpandida, setObservacionExpandida] = useState(false);

  const { type } = useLocalSearchParams<{ type?: string }>();
  const tipoDocumento = type === 'acta' ? 'acta' : 'receta';
  const tituloDocumento = titulosDocumento[tipoDocumento];

  useEffect(() => {
    const cargarHistorial = async () => {
      const registros = await getEvidenceByType(tipoDocumento);
      setEvidencias(registros);
    };

    cargarHistorial();
  }, [tipoDocumento]);

  const confirmarEliminar = (id: string) => {
    Alert.alert('Eliminar evidencia', 'Esta accion no se puede deshacer. Desea continuar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteEvidenceById(id);
            setEvidencias((prev) => prev.filter((item) => item.id !== id));
          } catch {
            Alert.alert('Error', 'No se pudo eliminar la evidencia.');
          }
        },
      },
    ]);
  };

  const abrirDetalle = (evidencia: EvidenceRecord) => {
    setEvidenciaSeleccionada(evidencia);
    setObservacionExpandida(false);
  };

  const cerrarDetalle = () => {
    setEvidenciaSeleccionada(null);
    setObservacionExpandida(false);
  };

  const observacionLarga =
    evidenciaSeleccionada && evidenciaSeleccionada.observation.length > 140;
  const textoObservacion = evidenciaSeleccionada
    ? observacionExpandida || !observacionLarga
      ? evidenciaSeleccionada.observation
      : `${evidenciaSeleccionada.observation.slice(0, 140)}...`
    : '';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.botonVolver} onPress={() => router.back()}>
        <Text style={styles.textoVolver}>← Volver</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Historial de evidencias</Text>
      <Text style={styles.subtitulo}>{tituloDocumento}</Text>

      {evidencias.length === 0 ? (
        <View style={styles.estadoVacio}>
          <Text style={styles.textoVacio}>No hay evidencias registradas para este documento.</Text>
        </View>
      ) : (
        evidencias.map((item) => (
          <View key={item.id} style={styles.card}>
            <TouchableOpacity activeOpacity={0.9} onPress={() => abrirDetalle(item)}>
              <Image source={{ uri: item.imageUri }} style={styles.imagen} />
              <Text style={styles.fecha}>Fecha: {formatEvidenceDate(item.createdAt)}</Text>
              <Text style={styles.observacionTitulo}>Observación</Text>
              <Text style={styles.observacion} numberOfLines={2}>
                {item.observation}
              </Text>
              <Text style={styles.textoDetalle}>Toca para ver detalle</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.botonEliminar}
              onPress={() => confirmarEliminar(item.id)}>
              <Text style={styles.textoEliminar}>Eliminar evidencia</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      <Modal
        animationType="slide"
        transparent
        visible={Boolean(evidenciaSeleccionada)}
        onRequestClose={cerrarDetalle}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {evidenciaSeleccionada && (
              <>
                <Text style={styles.modalTitulo}>Detalle de evidencia</Text>
                <Image source={{ uri: evidenciaSeleccionada.imageUri }} style={styles.modalImagen} />
                <Text style={styles.modalMeta}>Documento: {tituloDocumento}</Text>
                <Text style={styles.modalMeta}>
                  Fecha: {formatEvidenceDate(evidenciaSeleccionada.createdAt)}
                </Text>

                <Text style={styles.observacionTitulo}>Observación</Text>
                <Text style={styles.observacionModal}>{textoObservacion}</Text>

                {observacionLarga ? (
                  <TouchableOpacity onPress={() => setObservacionExpandida((prev) => !prev)}>
                    <Text style={styles.textoVerMas}>
                      {observacionExpandida ? 'Ver menos' : 'Ver más'}
                    </Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity style={styles.botonCerrarModal} onPress={cerrarDetalle}>
                  <Text style={styles.textoCerrarModal}>Cerrar</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: palette.base,
    flexGrow: 1,
    padding: 20,
  },
  botonVolver: {
    alignSelf: 'flex-start',
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 20,
    marginBottom: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  textoVolver: {
    color: palette.accent,
    fontSize: 15,
    fontWeight: 'bold',
  },
  titulo: {
    color: palette.accent,
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitulo: {
    color: palette.muted,
    fontSize: 15,
    marginBottom: 18,
    textAlign: 'center',
  },
  estadoVacio: {
    alignItems: 'center',
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 16,
    padding: 22,
  },
  textoVacio: {
    color: palette.muted,
    fontSize: 15,
    textAlign: 'center',
  },
  card: {
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 16,
    marginBottom: 14,
    padding: 14,
  },
  imagen: {
    borderRadius: 12,
    height: 190,
    marginBottom: 10,
    width: '100%',
  },
  fecha: {
    color: palette.muted,
    fontSize: 13,
    marginBottom: 8,
  },
  observacionTitulo: {
    color: palette.accent,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  observacion: {
    color: palette.accent,
    fontSize: 14,
    lineHeight: 20,
  },
  textoDetalle: {
    color: palette.accent,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
  },
  botonEliminar: {
    alignItems: 'center',
    backgroundColor: palette.accent,
    borderRadius: 10,
    marginTop: 12,
    paddingVertical: 10,
  },
  textoEliminar: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 16,
    maxHeight: '90%',
    padding: 16,
    width: '100%',
  },
  modalTitulo: {
    color: palette.accent,
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalImagen: {
    borderRadius: 12,
    height: 220,
    marginBottom: 10,
    width: '100%',
  },
  modalMeta: {
    color: palette.muted,
    fontSize: 13,
    marginBottom: 6,
  },
  observacionModal: {
    color: palette.accent,
    fontSize: 14,
    lineHeight: 20,
  },
  textoVerMas: {
    color: palette.accent,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
  botonCerrarModal: {
    alignItems: 'center',
    backgroundColor: palette.muted,
    borderRadius: 10,
    marginTop: 14,
    paddingVertical: 10,
  },
  textoCerrarModal: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
