// KAN-22: en las pruebas no hay un dispositivo real, así que el almacenamiento se simula en memoria.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Cada prueba empieza sin operación guardada, para que una prueba no afecte a la siguiente.
beforeEach(() => require('@react-native-async-storage/async-storage').clear());
