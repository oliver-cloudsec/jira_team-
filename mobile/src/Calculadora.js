// Historia KAN-4: Interfaz de la calculadora (también KAN-1, KAN-12, KAN-13, KAN-14, KAN-2, KAN-3, KAN-7, KAN-6, KAN-11, KAN-16, KAN-20, KAN-15, KAN-19, KAN-18 y KAN-22)
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { conIndicador } from './conIndicador';
import { borrar, guardar, leer } from './ultimaOperacion';

// Los botones van en una cuadrícula: dígitos 0-9, punto decimal, operadores, AC, borrar y "=".
const FILAS = [
  ['7', '8', '9', '/'],
  ['4', '5', '6', '*'],
  ['1', '2', '3', '-'],
  ['.', '0', '^', '+'], // KAN-15: el 0 va en medio, debajo del 2
  ['AC', 'borrar', '='],
];

const OPERADORES = ['+', '-', '*', '/', '^'];

// KAN-13: en pantalla se ven × ÷ −, pero al backend se le manda * / - (lo que entiende el motor).
const SIMBOLO = { '*': '×', '/': '÷', '-': '−' };
const mostrar = (texto) => texto.replace(/[*/-]/g, (c) => SIMBOLO[c]);

// KAN-14: el botón de borrar se dibuja con el símbolo ⌫.
// KAN-16: el botón AC se ve como «C» (por dentro la tecla se sigue llamando AC).
const ETIQUETA = { borrar: '⌫', AC: 'C' };
const etiqueta = (tecla) => ETIQUETA[tecla] ?? mostrar(tecla);

// Lo que anuncia el lector de pantalla en los botones que no son un número u operador.
const NOMBRE = { borrar: 'Borrar último carácter', AC: 'Borrar todo' };

// KAN-1: el número que se está escribiendo es lo que queda después del último operador.
const numeroActual = (texto) => texto.split(/[+\-*/^]/).pop();

// KAN-6 (junto con KAN-7): agrega un operador a la captura.
// - sin número todavía solo se acepta "-" (signo negativo); los demás operadores no hacen nada
// - un operador nuevo reemplaza al anterior ("8*" y luego "+" queda "8+")
// - la excepción es "-": después de un operador es el signo del número que sigue ("5*-3"),
//   pero no se aceptan dos signos seguidos
const esOperador = (c) => OPERADORES.includes(c);

function agregarOperador(texto, op) {
  const ultimo = texto.slice(-1);
  if (!esOperador(ultimo)) return texto === '' && op !== '-' ? '' : texto + op;
  const terminaEnSigno = ultimo === '-' && (texto.length === 1 || esOperador(texto.slice(-2, -1)));
  if (op === '-') return terminaEnSigno ? texto : texto + op;
  const base = texto.replace(/[+\-*/^]+$/, ''); // quita el operador (y el signo) del final
  return base === '' ? '' : base + op;
}

// 'calcular' es la función que resuelve la operación (App.js la toma de api.js, que le pregunta
// al backend). La recibimos por props para no mezclar la pantalla con la API.
export default function Calculadora({ calcular }) {
  const [entrada, setEntrada] = useState(''); // lo que el usuario va tecleando
  const [resultado, setResultado] = useState(''); // "operación = resultado" o un mensaje de error
  const [hayError, setHayError] = useState(false); // KAN-12: el mensaje de error se pinta en rojo
  const [ultimo, setUltimo] = useState(null); // KAN-3: último resultado, listo para encadenar
  const [cargando, setCargando] = useState(false); // KAN-11: true si el cálculo tarda más de 200 ms
  // KAN-2: cuenta los cálculos pedidos; si se pulsa AC mientras llega una respuesta, se descarta.
  const turno = useRef(0);
  const yaPulso = useRef(false); // KAN-22: si el usuario empezó a teclear, no se pisa con lo guardado

  // KAN-22: al abrir la app se muestra la última operación guardada y se puede encadenar con ella.
  useEffect(() => {
    leer().then((guardado) => {
      if (!guardado || yaPulso.current) return;
      setResultado(guardado.texto);
      setUltimo(guardado.valor);
    });
  }, []);

  // KAN-12: al pulsar "=" se calcula, se muestra el resultado y se limpia la captura.
  async function igual() {
    if (!calcular || !entrada) return; // sin nada capturado, "=" no hace nada
    const operacion = entrada;
    const miTurno = ++turno.current;
    setEntrada('');
    try {
      // KAN-11: si el servidor tarda más de 200 ms, conIndicador muestra el indicador de progreso.
      const valor = await conIndicador(
        () => calcular(operacion),
        () => setCargando(true),
        () => miTurno === turno.current && setCargando(false) // si hubo AC o un cálculo nuevo, no lo toca
      );
      if (miTurno !== turno.current) return; // KAN-2: se pulsó AC mientras esperábamos
      const texto = mostrar(`${operacion} = ${valor}`); // KAN-7: también muestra − en un resultado negativo
      setResultado(texto);
      setHayError(false);
      setUltimo(valor); // KAN-3: ya viene redondeado a 5 decimales, tal como se ve en pantalla
      guardar(texto, valor); // KAN-22: reemplaza la operación guardada (los errores no se guardan)
    } catch (error) {
      if (miTurno !== turno.current) return;
      // Cualquier fallo (operación inválida, sin conexión...) se muestra sin cerrar la app.
      setResultado(error.message);
      setHayError(true);
      setUltimo(null); // KAN-3: un error no deja nada para encadenar
    }
  }

  function pulsar(tecla) {
    yaPulso.current = true;
    if (tecla === '=') return igual();
    // KAN-2: AC limpia todo de una vez. Si ya estaba vacío, no cambia nada.
    if (tecla === 'AC') {
      turno.current++;
      setCargando(false);
      setEntrada('');
      setResultado('');
      setHayError(false);
      setUltimo(null);
      borrar(); // KAN-22: C también borra la operación guardada
      return;
    }
    // KAN-14: borra solo el último carácter; si la captura está vacía, no pasa nada.
    if (tecla === 'borrar') return setEntrada((actual) => actual.slice(0, -1));
    // KAN-3: justo después de un resultado, un operador sigue con ese valor (12 y luego +3 = 12+3);
    // un dígito o el punto empieza una operación nueva desde cero.
    if (ultimo !== null) {
      setUltimo(null);
      setEntrada(OPERADORES.includes(tecla) ? ultimo + tecla : tecla === '.' ? '0.' : tecla);
      return;
    }
    // KAN-6: reglas para los operadores (ver agregarOperador)
    if (esOperador(tecla)) {
      setEntrada((actual) => agregarOperador(actual, tecla));
      return;
    }
    // KAN-1: solo se permite un punto decimal por número; si ya hay uno, se ignora el nuevo.
    // KAN-20: un punto sin número antes se escribe como «0.».
    setEntrada((actual) => {
      if (tecla !== '.') return actual + tecla;
      if (numeroActual(actual).includes('.')) return actual;
      return numeroActual(actual) === '' ? actual + '0.' : actual + '.';
    });
  }

  return (
    <View style={estilos.pantalla}>
      {/* Zona de arriba: primero lo que se escribe, abajo el resultado */}
      <View style={estilos.visor}>
        <Text testID="entrada" style={estilos.entrada} numberOfLines={1} adjustsFontSizeToFit>
          {/* KAN-20: sin nada capturado se ve un 0 (solo en pantalla, no se manda a calcular) */}
          {entrada ? mostrar(entrada) : '0'}
        </Text>
        {cargando && <ActivityIndicator testID="cargando" color="#fff" accessibilityLabel="Calculando" />}
        <Text
          testID="resultado"
          style={[estilos.resultado, hayError && estilos.error]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {resultado}
        </Text>
      </View>

      {FILAS.map((fila) => (
        <View key={fila[0]} style={estilos.fila}>
          {fila.map((tecla) => (
            <Pressable
              key={tecla}
              testID={`tecla-${tecla}`}
              accessibilityRole="button"
              accessibilityLabel={NOMBRE[tecla] ?? mostrar(tecla)}
              onPress={() => pulsar(tecla)}
              style={({ pressed }) => [
                estilos.boton, // KAN-19: los operadores ya no tienen fondo propio
                tecla === '=' && estilos.igual,
                pressed && estilos.presionado,
              ]}
            >
              <Text style={estilos.textoBoton}>{etiqueta(tecla)}</Text>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, padding: 12, backgroundColor: '#111' },
  visor: { flex: 2, justifyContent: 'flex-end', padding: 12 },
  entrada: { color: '#fff', fontSize: 48, textAlign: 'right' },
  resultado: { color: '#9aa', fontSize: 28, textAlign: 'right', minHeight: 36 },
  error: { color: '#ff6b6b' },
  fila: { flex: 1, flexDirection: 'row' },
  boton: {
    flex: 1,
    minHeight: 56, // KAN-13: mínimo cómodo para el dedo (las guías piden 44 pt o más)
    margin: 6,
    borderRadius: 16,
    // KAN-18: todos los botones son negros; el borde gris ayuda a ver su forma en la pantalla oscura
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: '#444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // KAN-18: el «=» es el único botón con color. Además ocupa más lugar que los otros de su fila.
  igual: { backgroundColor: '#2e9e5b', borderColor: '#2e9e5b', flex: 2 },
  presionado: { opacity: 0.6 },
  textoBoton: { color: '#fff', fontSize: 32 },
});
