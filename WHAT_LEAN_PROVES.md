# Alcance formal

Lean 4.36.0 comprueba proposiciones sobre funciones de números naturales. Los importes de entrada se expresan en soles enteros en las tres simulaciones nuevas; los resultados monetarios están en céntimos. Las cotas de multas se formulan en céntimos. Usamos `omega`, `decide` y lemas de Lean sin Mathlib. Las pruebas no usan `sorry` ni `native_decide`.

| Archivo                            | Qué demuestra                                                                                                                                                                                                                               | Qué queda fuera                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| [Multas](public/Multas.lean)       | Existe una multa que cumple el piso y el 8 % pero no existe ninguna que cumpla también la fila de 1 % a 4 % exactamente entre S/ 68,750 inclusive y S/ 137,500 exclusive, en el dominio definido. `topes_en_centimos` conecta las unidades. | La prioridad jurídica. El tribunal aplicó el mínimo en un expediente, no una fórmula universal.              |
| [Renta](public/Renta.lean)         | La escala de 2026 cobra a lo sumo 30 céntimos por un sol adicional de base; después de este impuesto quedan al menos 70 céntimos adicionales. Lean representa cada cambio de pendiente con restas truncadas. El programa suma por tramos.   | Deducciones previas, créditos, sueldo bruto, retenciones de planilla u otros beneficios.                     |
| [Pensiones](public/Pensiones.lean) | Con salario en el dominio del modelo, la suma de prima y comisión por flujo igual a 300 puntos básicos hace que ambos descuentos coincidan. Se prueban los dos sentidos de la comparación.                                                  | Pensión futura, elegibilidad, comisiones por saldo, seguros que no recaen sobre toda la base y rentabilidad. |
| [Canon](public/Canon.lean)         | Las cuatro bolsas iniciales suman 100 céntimos por cada sol de canon.                                                                                                                                                                       | Pesos de reparto al interior de una bolsa, padrones, pagos realizados y transferencias posteriores.          |

## Hallazgo 01: el umbral de una multa

`montos_compatibles` demuestra que, para una oferta en soles enteros, la lista `montosLey` contiene exactamente las multas en céntimos que alcanzan una UIT de S/ 5,500 sin superar el 8 % de la oferta. `tres_ofertas` verifica las longitudes 0, 1 y 9 para S/ 68,749, S/ 68,750 y S/ 68,751. El último intervalo incluye los dos extremos: S/ 5,500.00 y S/ 5,500.08. Se cuentan importes distintos, no sanciones impuestas.

La nota usa `offers` de [verificacion.json](public/verificacion.json), generado al ejecutar Lean. Estas tres ofertas hipotéticas son independientes de las 521 posiciones del simulador. No se incluye la tabla del 1 % al 4 % ni se determina qué requisito prevalece en derecho.

## Cómo reproducir

Con `elan` y Bun instalados, ejecuta `bun run proof` en la raíz. El registro [pruebas.json](public/pruebas.json) lista los nombres, la versión, los controles y las huellas de los archivos. Los comandos individuales `lean public/Multas.lean`, `lean public/Renta.lean`, `lean public/Pensiones.lean` y `lean public/Canon.lean` comprueban los archivos sin instalar las dependencias web.

`checks` no cuenta teoremas: para multas cuenta los dos topes en las 521 posiciones; en los demás modelos cuenta entradas de control. Un cotejo finito detecta divergencias de implementación, pero no demuestra formalmente la equivalencia de TypeScript y Lean. Las huellas permiten detectar cambios desde la ejecución. La aplicación no ejecuta el núcleo de Lean en el navegador. El cuaderno Python es una explicación independiente con ejemplos adicionales, no parte de las pruebas.

## Referencias

- [Tribunal de Contrataciones Públicas: Resolución 09595-2026-TCP-S5](https://cdn.www.gob.pe/uploads/document/file/10918682/8796581-resolucion-n-9595-2026-tcp-s5.pdf#page=21), fundamentos 30 a 36 y resolutivo 1.
- [SUNAT: artículo 53](https://www.sunat.gob.pe/legislacion/renta/ley/capvii.pdf) y [valor de la UIT](https://www.sunat.gob.pe/indicestasas/uit.html).
- [SUNAT: tasa ONP](https://orientacion.sunat.gob.pe/08-tasa-y-calculo-del-aporte-al-snp-onp), [SPP, concepto 0608](https://orientacion.sunat.gob.pe/sites/default/files/inline-files/Tabla%20N22%20Definici%C3%B3n%20Conceptos%20Plame_181124.pdf#page=28) y [SBS: cobro de comisiones](https://www.sbs.gob.pe/usuarios/migracion-hacia-la-comision-sobre-el-saldo/compara-tus-opciones).
- [MINEM: canon minero](https://mapainversiones.minem.gob.pe/ComoFunciona/FAQ) y [MEF: criterios de distribución](https://www.mef.gob.pe/contenidos/presu_publ/capacita/2022/20092022_ALCANCE_DISTRIBUCION_USO_CANON_REGALIA_MINERA.pdf).
