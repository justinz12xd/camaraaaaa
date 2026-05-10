import AsyncStorage from '@react-native-async-storage/async-storage';

export type DocumentType = 'receta' | 'acta';

export type EvidenceRecord = {
  id: string;
  type: DocumentType;
  imageUri: string;
  observation: string;
  createdAt: string;
};

type SaveEvidenceInput = {
  type: DocumentType;
  imageUri: string;
  observation: string;
};

const EVIDENCE_STORAGE_KEY = 'medical_evidence_records_v1';

export const titulosDocumento: Record<DocumentType, string> = {
  receta: 'Receta médica',
  acta: 'Acta médica',
};

function createEvidenceId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function readEvidenceRecords(): Promise<EvidenceRecord[]> {
  try {
    const rawData = await AsyncStorage.getItem(EVIDENCE_STORAGE_KEY);

    if (!rawData) {
      return [];
    }

    const parsedData = JSON.parse(rawData);

    if (!Array.isArray(parsedData)) {
      return [];
    }

    return parsedData as EvidenceRecord[];
  } catch {
    return [];
  }
}

async function writeEvidenceRecords(records: EvidenceRecord[]) {
  await AsyncStorage.setItem(EVIDENCE_STORAGE_KEY, JSON.stringify(records));
}

export async function saveEvidence(input: SaveEvidenceInput): Promise<EvidenceRecord> {
  const record: EvidenceRecord = {
    id: createEvidenceId(),
    type: input.type,
    imageUri: input.imageUri,
    observation: input.observation.trim(),
    createdAt: new Date().toISOString(),
  };

  const records = await readEvidenceRecords();
  const nextRecords = [record, ...records];
  await writeEvidenceRecords(nextRecords);

  return record;
}

export async function getEvidenceByType(type: DocumentType): Promise<EvidenceRecord[]> {
  const records = await readEvidenceRecords();
  return records.filter((record) => record.type === type);
}

export async function getLatestEvidenceByType(type: DocumentType): Promise<EvidenceRecord | null> {
  const records = await getEvidenceByType(type);
  return records.length > 0 ? records[0] : null;
}

export async function deleteEvidenceById(id: string): Promise<void> {
  const records = await readEvidenceRecords();
  const nextRecords = records.filter((record) => record.id !== id);
  await writeEvidenceRecords(nextRecords);
}

export function formatEvidenceDate(dateIso: string): string {
  return new Date(dateIso).toLocaleString('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}
