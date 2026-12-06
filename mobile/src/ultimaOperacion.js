// Historia KAN-22: Guardar solo la última operación, sin historial
// Se guarda una sola operación en el dispositivo; cada operación nueva reemplaza a la anterior.
import AsyncStorage from '@react-native-async-storage/async-storage';

const CLAVE = 'ultimaOperacion';

// Guarda lo que se ve en pantalla ("7+3 = 10") y el valor para poder encadenar ("10").
export async function guardar(texto, valor) {
  try {
    await AsyncStorage.setItem(CLAVE, JSON.stringify({ texto, valor }));
  } catch {
    // Si no se pudo guardar, la calculadora sigue funcionando igual.
  }
}

// Regresa { texto, valor } o null si no hay nada guardado o no se pudo leer.
export async function leer() {
  try {
    const guardado = JSON.parse(await AsyncStorage.getItem(CLAVE));
    return guardado?.texto && guardado?.valor ? guardado : null;
  } catch {
    return null;
  }
}

export async function borrar() {
  try {
    await AsyncStorage.removeItem(CLAVE);
  } catch {
    // Nada que hacer: lo peor es que al reabrir se vea la última operación.
  }
}
