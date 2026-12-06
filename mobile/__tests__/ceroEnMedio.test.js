// Historia KAN-15: Colocar el 0 en medio de los números
import { fireEvent, render, screen } from '@testing-library/react-native';
import Calculadora from '../src/Calculadora';

// Los botones en el orden en que se dibujan: fila por fila, de izquierda a derecha (4 por fila).
const ordenDeTeclas = () =>
  screen.getAllByTestId(/^tecla-/).map((b) => b.props.testID.replace('tecla-', ''));

test('el 0 está debajo del 2 y el punto en la esquina izquierda', () => {
  render(<Calculadora />);
  const teclas = ordenDeTeclas();
  expect(teclas.indexOf('0')).toBe(teclas.indexOf('2') + 4); // misma columna, una fila abajo
  expect(teclas.indexOf('.')).toBe(teclas.indexOf('1') + 4);
});

test('el 0 sigue funcionando', () => {
  render(<Calculadora />);
  ['1', '0', '0'].forEach((t) => fireEvent.press(screen.getByTestId(`tecla-${t}`)));
  expect(screen.getByTestId('entrada')).toHaveTextContent(/^100$/);
});
