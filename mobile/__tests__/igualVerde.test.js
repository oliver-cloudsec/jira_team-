// Historia KAN-18: Solo el botón «=» tiene color de fondo (verde)
import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import Calculadora from '../src/Calculadora';

const estilo = (tecla) => StyleSheet.flatten(screen.getByTestId(`tecla-${tecla}`).props.style);

test('el «=» es verde', () => {
  render(<Calculadora />);
  expect(estilo('=').backgroundColor).toBe('#2e9e5b');
});

test('todos los demás botones son negros, incluidos C y ⌫', () => {
  render(<Calculadora />);
  const teclas = screen.getAllByTestId(/^tecla-/).map((b) => b.props.testID.replace('tecla-', ''));
  teclas
    .filter((t) => t !== '=')
    .forEach((t) => expect(estilo(t).backgroundColor).toBe('#000'));
});

test('los botones negros tienen borde para que se note su forma', () => {
  render(<Calculadora />);
  expect(estilo('7').borderWidth).toBeGreaterThan(0);
});
