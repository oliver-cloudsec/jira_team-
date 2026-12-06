// Historia KAN-19: Botones de operadores sin color de fondo
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import Calculadora from '../src/Calculadora';

const fondo = (tecla) =>
  StyleSheet.flatten(screen.getByTestId(`tecla-${tecla}`).props.style).backgroundColor;

test('los operadores tienen el mismo fondo que los números', () => {
  render(<Calculadora />);
  expect(fondo('7')).toBeTruthy();
  ['+', '-', '*', '/', '^'].forEach((op) => expect(fondo(op)).toBe(fondo('7')));
});

test('los operadores siguen funcionando', () => {
  render(<Calculadora />);
  ['8', '*', '2'].forEach((t) => fireEvent.press(screen.getByTestId(`tecla-${t}`)));
  expect(screen.getByTestId('entrada')).toHaveTextContent(/^8×2$/);
});
