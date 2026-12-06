// Historia KAN-20: La pantalla inicia mostrando 0
import { fireEvent, render, screen } from '@testing-library/react-native';
import Calculadora from '../src/Calculadora';

const pulsar = (...teclas) =>
  teclas.forEach((t) => fireEvent.press(screen.getByTestId(`tecla-${t}`)));
// Compara el texto completo de la captura (no solo una parte)
const captura = () => expect(screen.getByTestId('entrada'));

test('la app inicia mostrando 0', () => {
  render(<Calculadora />);
  captura().toHaveTextContent(/^0$/);
});

test('el primer dígito reemplaza al 0', () => {
  render(<Calculadora />);
  pulsar('5');
  captura().toHaveTextContent(/^5$/);
});

test('el punto sin número antes se escribe como 0.', () => {
  render(<Calculadora />);
  pulsar('.', '5');
  captura().toHaveTextContent(/^0\.5$/);
});

test('C y ⌫ regresan al 0', () => {
  render(<Calculadora />);
  pulsar('2', '5', '+', '3', 'AC');
  captura().toHaveTextContent(/^0$/);
  pulsar('7', 'borrar');
  captura().toHaveTextContent(/^0$/);
});

test('después de «=» la captura vuelve a 0', async () => {
  const calcular = jest.fn().mockResolvedValue('10');
  render(<Calculadora calcular={calcular} />);
  pulsar('7', '+', '3', '=');
  await screen.findByText('7+3 = 10');
  captura().toHaveTextContent(/^0$/);
});

test('con el 0 en pantalla «=» no calcula y los operadores no hacen nada, salvo el signo', () => {
  const calcular = jest.fn();
  render(<Calculadora calcular={calcular} />);
  pulsar('=', '+', '*');
  expect(calcular).not.toHaveBeenCalled();
  captura().toHaveTextContent(/^0$/);
  pulsar('-', '4');
  captura().toHaveTextContent(/^−4$/);
});
