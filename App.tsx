import { useState } from 'react';
import {
  Button,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

const ROWS = ['Acme Corp', 'Globex', 'Initech', 'Umbrella', 'Hooli'];

export default function App() {
  const [name, setName] = useState('');
  const [secret, setSecret] = useState('');
  const [notes, setNotes] = useState('');
  const [push, setPush] = useState(false);
  const [terms, setTerms] = useState(false);
  const [modal, setModal] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [count, setCount] = useState(0);
  const add = (s: string) => setLog((l) => [...l, s]);

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text accessibilityRole="header" style={styles.h1}>Probe</Text>

      <Text>Name</Text>
      <TextInput
        testID="name-input"
        accessibilityLabel="Name"
        placeholder="Your name"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />
      <Text testID="name-echo">Hello {name || 'nobody'}</Text>

      <TextInput
        accessibilityLabel="Password"
        placeholder="Password"
        secureTextEntry
        value={secret}
        onChangeText={setSecret}
        style={styles.input}
      />
      <Text testID="secret-len">Password length {secret.length}</Text>

      <TextInput
        testID="notes-input"
        accessibilityLabel="Notes"
        placeholder="Notes"
        multiline
        value={notes}
        onChangeText={setNotes}
        style={[styles.input, { height: 70 }]}
      />
      <Text testID="notes-echo">Notes: {notes}</Text>

      <View style={styles.row}>
        <Text>Push notifications</Text>
        <Switch accessibilityLabel="Push notifications" value={push} onValueChange={setPush} />
      </View>
      <Text testID="push-state">Push is {push ? 'on' : 'off'}</Text>

      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: terms }}
        accessibilityLabel="Accept terms"
        onPress={() => setTerms((t) => !t)}
        style={styles.row}
      >
        <Text>{terms ? '☑' : '☐'} Accept terms</Text>
      </Pressable>

      <Button title="Submit" disabled={!terms} onPress={() => add('submitted')} />
      <Button title={`Count ${count}`} onPress={() => setCount((c) => c + 1)} />
      <Button title="Open dialog" onPress={() => setModal(true)} />

      {ROWS.map((r) => (
        <View key={r} style={styles.row}>
          <Text>{r}</Text>
          <Button title="Archive" onPress={() => add(`archived ${r}`)} />
        </View>
      ))}

      <Text testID="log">Log: {log.join(', ') || 'empty'}</Text>

      <Modal visible={modal} transparent animationType="none" onRequestClose={() => setModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text accessibilityRole="header">Delete account?</Text>
            <Button title="Cancel" onPress={() => setModal(false)} />
            <Button
              title="Delete"
              onPress={() => {
                add('deleted');
                setModal(false);
              }}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, paddingTop: 64, gap: 8 },
  h1: { fontSize: 28, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#999', borderRadius: 6, padding: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  backdrop: { flex: 1, backgroundColor: '#0006', justifyContent: 'center', padding: 32 },
  dialog: { backgroundColor: 'white', borderRadius: 12, padding: 20, gap: 8 },
});
