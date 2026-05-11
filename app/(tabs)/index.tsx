import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type DocumentType = 'receta' | 'acta';

const palette = {
  base: '#FFFFFF',
  soft: '#F7FBFF',
  medium: '#DFF0FF',
  muted: '#5B6B7F',
  accent: '#1565C0',
};

export default function HomeScreen() {
  const goToRegister = (type: DocumentType) => {
    router.push({
      pathname: '/register',
      params: { type },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>🩺</Text>
          </View>

          <Text style={styles.title}>Registro Médico</Text>
          <Text style={styles.description}>
            Sube tus recetas médicas o actas médicas como evidencia fotográfica.
          </Text>
        </View>

        <View style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Selecciona el documento</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, styles.primaryButton]}
            onPress={() => goToRegister('receta')}>
            <Text style={styles.buttonIcon}></Text>
            <Text style={styles.primaryButtonText}>Subir receta médica</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.button, styles.secondaryButton]}
            onPress={() => goToRegister('acta')}>
            <Text style={styles.buttonIcon}></Text>
            <Text style={styles.secondaryButtonText}>Subir acta médica</Text>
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
    paddingVertical: 36,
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
    fontSize: 34,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    color: palette.muted,
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 330,
    textAlign: 'center',
  },
  actionsCard: {
    backgroundColor: palette.soft,
    borderColor: palette.medium,
    borderWidth: 1,
    borderRadius: 24,
    gap: 14,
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
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    minHeight: 58,
    paddingHorizontal: 18,
  },
  primaryButton: {
    backgroundColor: palette.accent,
  },
  secondaryButton: {
    backgroundColor: palette.base,
    borderColor: palette.muted,
    borderWidth: 1,
  },
  buttonIcon: {
    fontSize: 22,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  secondaryButtonText: {
    color: palette.muted,
    fontSize: 17,
    fontWeight: '800',
  },
});
