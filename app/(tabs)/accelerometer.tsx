import React, { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import { router } from 'expo-router';

type SensorData = {
  x: number;
  y: number;
  z: number;
};

export default function SensorMovimientoScreen() {
  const [datos, setDatos] = useState<SensorData>({
    x: 0,
    y: 0,
    z: 0,
  });
  const [suscripcion, setSuscripcion] = useState<ReturnType<
    typeof Accelerometer.addListener
  > | null>(null);
  const [estadoMovimiento, setEstadoMovimiento] = useState('Sin iniciar');

  const redondear = (valor: number) => {
    return Number(valor).toFixed(2);
  };

  const calcularMovimiento = (x: number, y: number, z: number) => {
    const intensidad = Math.abs(x) + Math.abs(y) + Math.abs(z);

    if (intensidad < 1.2) {
      return 'Celular quieto';
    } else if (intensidad >= 1.2 && intensidad < 2.0) {
      return 'Movimiento leve';
    } else {
      return 'Movimiento fuerte';
    }
  };

  const iniciarSensor = () => {
    Accelerometer.setUpdateInterval(300);

    const nuevaSuscripcion = Accelerometer.addListener((accelerometerData) => {
      const { x, y, z } = accelerometerData;

      setDatos({
        x,
        y,
        z,
      });

      const estado = calcularMovimiento(x, y, z);
      setEstadoMovimiento(estado);
    });

    setSuscripcion(nuevaSuscripcion);
  };

  const detenerSensor = () => {
    if (suscripcion) {
      suscripcion.remove();
      setSuscripcion(null);
      setEstadoMovimiento('Sensor detenido');
      setDatos({
        x: 0,
        y: 0,
        z: 0,
      });
    }
  };

  const cambiarEstadoSensor = () => {
    if (suscripcion) {
      detenerSensor();
    } else {
      iniciarSensor();
    }
  };

  useEffect(() => {
    return () => {
      if (suscripcion) {
        suscripcion.remove();
      }
    };
  }, [suscripcion]);

  const obtenerColorEstado = () => {
    if (estadoMovimiento === 'Celular quieto') {
      return '#2e7d32';
    }

    if (estadoMovimiento === 'Movimiento leve') {
      return '#f9a825';
    }

    if (estadoMovimiento === 'Movimiento fuerte') {
      return '#c62828';
    }

    return '#455a64';
  };

  return (
    <SafeAreaView style={styles.contenedor}>
      <TouchableOpacity style={styles.botonVolver} onPress={() => router.back()}>
        <Text style={styles.textoVolver}>← Volver</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.titulo}>Sensor Acelerómetro</Text>

        <Text style={styles.descripcion}>
          Esta pantalla lee el movimiento del dispositivo en tiempo real usando los ejes X, Y y Z.
        </Text>

        <View style={styles.estadoContainer}>
          <Text style={styles.estadoLabel}>Estado del movimiento:</Text>

          <Text
            style={[
              styles.estadoTexto,
              {
                color: obtenerColorEstado(),
              },
            ]}>
            {estadoMovimiento}
          </Text>
        </View>

        <View style={styles.valoresContainer}>
          <View style={styles.valorCard}>
            <Text style={styles.eje}>X</Text>
            <Text style={styles.valor}>{redondear(datos.x)}</Text>
          </View>

          <View style={styles.valorCard}>
            <Text style={styles.eje}>Y</Text>
            <Text style={styles.valor}>{redondear(datos.y)}</Text>
          </View>

          <View style={styles.valorCard}>
            <Text style={styles.eje}>Z</Text>
            <Text style={styles.valor}>{redondear(datos.z)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.boton, suscripcion ? styles.botonDetener : styles.botonIniciar]}
          onPress={cambiarEstadoSensor}>
          <Text style={styles.textoBoton}>{suscripcion ? 'Detener sensor' : 'Iniciar sensor'}</Text>
        </TouchableOpacity>


      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    padding: 20,
  },
  botonVolver: {
    alignSelf: 'flex-start',
    backgroundColor: '#F7FBFF',
    borderColor: '#DFF0FF',
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  textoVolver: {
    color: '#1565C0',
    fontSize: 15,
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#F7FBFF',
    borderRadius: 20,
    borderColor: '#DFF0FF',
    borderWidth: 1,
    padding: 22,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowRadius: 6,
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1565C0',
    marginBottom: 10,
  },
  descripcion: {
    fontSize: 15,
    textAlign: 'center',
    color: '#5B6B7F',
    marginBottom: 25,
    lineHeight: 22,
  },
  estadoContainer: {
    backgroundColor: '#FFFFFF',
    borderColor: '#DFF0FF',
    borderWidth: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    alignItems: 'center',
  },
  estadoLabel: {
    fontSize: 15,
    color: '#37474f',
    marginBottom: 6,
  },
  estadoTexto: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  valoresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  valorCard: {
    width: '31%',
    backgroundColor: '#e3f2fd',
    paddingVertical: 18,
    borderRadius: 15,
    alignItems: 'center',
  },
  eje: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1565c0',
    marginBottom: 8,
  },
  valor: {
    fontSize: 18,
    color: '#263238',
    fontWeight: 'bold',
  },
  boton: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  botonIniciar: {
    backgroundColor: '#1565c0',
  },
  botonDetener: {
    backgroundColor: '#c62828',
  },
  textoBoton: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  infoBox: {
    backgroundColor: '#fffde7',
    padding: 15,
    borderRadius: 15,
    borderLeftWidth: 5,
    borderLeftColor: '#fbc02d',
  },
  infoTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#5d4037',
    marginBottom: 5,
  },
  infoTexto: {
    fontSize: 14,
    color: '#5d4037',
    lineHeight: 20,
  },
});
