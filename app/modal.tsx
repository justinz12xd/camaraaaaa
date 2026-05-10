import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

const palette = {
  base: '#FFFFFF',
  soft: '#EFE7DA',
  medium: '#E1DACA',
  muted: '#C1B6A3',
  accent: '#B3907A',
};

export default function ModalScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Modal</Text>
        <Text style={styles.description}>Vista auxiliar con la misma paleta de la app.</Text>
      </View>
      <Link href="/" dismissTo style={styles.link}>
        <Text style={styles.linkText}>Ir al inicio</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: palette.base,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    alignItems: 'center',
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    width: '100%',
  },
  title: {
    color: palette.accent,
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 8,
  },
  description: {
    color: palette.muted,
    fontSize: 15,
    textAlign: 'center',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    color: palette.accent,
    fontSize: 16,
    fontWeight: '700',
  },
});
