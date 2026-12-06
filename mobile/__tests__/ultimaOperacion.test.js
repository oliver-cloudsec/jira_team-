// Historia KAN-22: Guardar solo la última operación, sin historial
import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import Calculadora from '../src/Calculadora';

const pulsar = (...teclas) =>
  teclas.forEach((t) => fireEvent.press(screen.getByTestId(`tecla-${t}`)));
const guardado = async () => JSON.parse(await AsyncStorage.getItem('ultimaOperacion'));

beforeEach(() => AsyncStorage.clear());

test('la última operación sigue al reabrir la app y la captura muestra 0', async () => {
  const calcular = jest.fn().mockResolvedValue('10');
  const { unmount } = render(<Calculadora calcular={calcular} />);
  pulsar('7', '+', '3', '=');
  await screen.findByText('7+3 = 10');
  await waitFor(async () => expect(await guardado()).toEqual({ texto: '7+3 = 10', valor: '10' }));
  unmount(); // se "cierra" la app

  render(<Calculadora calcular={calcular} />);
  expect(await screen.findByText('7+3 = 10')).toBeTruthy();
  expect(screen.getByTestId('entrada')).toHaveTextContent(/^0$/);
});

test('una operación nueva reemplaza a la anterior (no hay historial)', async () => {
  const calcular = jest.fn().mockResolvedValueOnce('10').mockResolvedValueOnce('8');
  render(<Calculadora calcular={calcular} />);
  pulsar('7', '+', '3', '=');
  await screen.findByText('7+3 = 10');
  pulsar('2', '*', '4', '=');
  await screen.findByText('2×4 = 8');
  expect(screen.queryByText('7+3 = 10')).toBeNull();
  await waitFor(async () => expect((await guardado()).texto).toBe('2×4 = 8'));
});

test('al reabrir se puede encadenar con el resultado guardado', async () => {
  await AsyncStorage.setItem('ultimaOperacion', JSON.stringify({ texto: '7+3 = 10', valor: '10' }));
  const calcular = jest.fn().mockResolvedValue('15');
  render(<Calculadora calcular={calcular} />);
  await screen.findByText('7+3 = 10');
  pulsar('+', '5', '=');
  await screen.findByText('10+5 = 15');
  expect(calcular).toHaveBeenCalledWith('10+5');
});

test('los errores no se guardan: se conserva la última operación correcta', async () => {
  const calcular = jest
    .fn()
    .mockResolvedValueOnce('10')
    .mockRejectedValueOnce(new Error('Error: división entre cero'));
  render(<Calculadora calcular={calcular} />);
  pulsar('7', '+', '3', '=');
  await screen.findByText('7+3 = 10');
  pulsar('8', '/', '0', '=');
  await screen.findByText('Error: división entre cero');
  expect((await guardado()).texto).toBe('7+3 = 10');
});

test('C borra la operación guardada', async () => {
  await AsyncStorage.setItem('ultimaOperacion', JSON.stringify({ texto: '7+3 = 10', valor: '10' }));
  const { unmount } = render(<Calculadora calcular={jest.fn()} />);
  await screen.findByText('7+3 = 10');
  fireEvent.press(screen.getByText('C'));
  await waitFor(async () => expect(await guardado()).toBeNull());
  unmount();

  render(<Calculadora calcular={jest.fn()} />);
  expect(screen.getByTestId('resultado')).toHaveTextContent(/^$/);
  expect(screen.getByTestId('entrada')).toHaveTextContent(/^0$/);
});

test('si no se puede leer lo guardado, la app inicia en 0 sin error', async () => {
  await AsyncStorage.setItem('ultimaOperacion', 'esto no es JSON');
  render(<Calculadora calcular={jest.fn()} />);
  await waitFor(() => expect(AsyncStorage.getItem).toHaveBeenCalled());
  expect(screen.getByTestId('entrada')).toHaveTextContent(/^0$/);
  expect(screen.getByTestId('resultado')).toHaveTextContent(/^$/);
});
