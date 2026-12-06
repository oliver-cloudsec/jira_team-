// Bug: una potencia con base negativa al inicio daba resultado positivo (-2^2 = 4)
package com.equipo.calculadora.motor;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PotenciaNegativaTest {

    // La potencia se resuelve antes que el signo: -2^2 = -(2^2) = -4
    @ParameterizedTest
    @CsvSource({
        "-2^2,-4",        // el caso del bug
        "0-2^2,-4",       // ya funcionaba: debe dar lo mismo que -2^2
        "-2^3,-8",
        "3*-2^2,-12",     // el signo también va después de la potencia tras un operador
        "-2^3^2,-512",    // varias potencias: -(2^(3^2))
        "2^-3^2,0.00195", // exponente negativo: 2^(-(3^2))
        "-8^0.5,-2.82843" // antes daba error; ahora es -(raíz de 8)
    })
    void elSignoVaDespuesDeLaPotencia(String operacion, String esperado) {
        assertEquals(esperado, MotorCalculo.calcular(operacion));
    }

    // Lo que ya funcionaba sigue igual
    @ParameterizedTest
    @CsvSource({"2^-1,0.5", "-5+3,-2", "5*-3,-15", "2^3,8"})
    void noCambiaLoDemas(String operacion, String esperado) {
        assertEquals(esperado, MotorCalculo.calcular(operacion));
    }
}
