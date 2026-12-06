// Historia KAN-16: Cambiar la etiqueta del botón AC por C
import { fireEvent, render, screen } from '@testing-library/react-native';
import Calculadora from '../src/Calculadora';

const pulsar = (...teclas) =>
  teclas.forEach((t) => fireEvent.press(screen.getByTestId(`tecla-${t}`)));

test('el botón de limpiar muestra C y ya no aparece AC', () => {
  render(<Calculadora />);
  expect(screen.getByText('C')).toBeTruthy();
  expect(screen.queryByText('AC')).toBeNull();
});

test('el lector de pantalla lo anuncia como «Borrar todo»', () => {
  render(<Calculadora />);
  expect(screen.getByLabelText('Borrar todo')).toBeTruthy();
});

test('C limpia la operación y el resultado', async () => {
  const calcular = jest.fn().mockResolvedValue('10');
  render(<Calculadora calcular={calcular} />);
  pulsar('7', '+', '3', '=');
  await screen.findByText('7+3 = 10');
  pulsar('2', '5');
  fireEvent.press(screen.getByText('C'));
  expect(screen.getByTestId('entrada')).toHaveTextContent('0');
  expect(screen.getByTestId('resultado')).toHaveTextContent('');
});

test('C quita un mensaje de error', async () => {
  const calcular = jest.fn().mockRejectedValue(new Error('Error: división entre cero'));
  render(<Calculadora calcular={calcular} />);
  pulsar('8', '/', '0', '=');
  await screen.findByText('Error: división entre cero');
  fireEvent.press(screen.getByText('C'));
  expect(screen.queryByText('Error: división entre cero')).toBeNull();
});
