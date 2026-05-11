import { StyleSheet, Text, View } from 'react-native';

const palette = {
  base: '#FFFFFF',
  soft: '#F7FBFF',
  medium: '#DFF0FF',
  muted: '#5B6B7F',
  accent: '#1565C0',
};

export default function TabTwoScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Explorar</Text>
        <Text style={styles.description}>
          Vista de apoyo configurada con la misma paleta usada en el resto de la app.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: palette.base,
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    width: '100%',
  },
  title: {
    color: palette.accent,
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    color: palette.muted,
    fontSize: 15,
    textAlign: 'center',
  },
});
