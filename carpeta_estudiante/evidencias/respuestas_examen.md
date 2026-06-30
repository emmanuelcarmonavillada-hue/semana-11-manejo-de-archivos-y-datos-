# Evidencias del examen - Semana 11

## Nombre del estudiante

No proporcionado.

---

## 1. Diagnostico inicial

Al abrir el proyecto se observaba la interfaz principal, pero la logica de validacion y los calculos de resumen no estaban funcionando bien. El formulario permitia datos incompletos o invalidos, el CSV se procesaba de forma incorrecta y el inventario no marcaba estados de alerta.

- La pagina abre correctamente?: Si, la estructura HTML carga.
- La consola muestra errores?: No despues de corregir la logica; antes habia riesgo de fallo al leer datos y al procesar informacion incompleta.
- Que botones funcionan?: Registrar dato, cargar CSV, cargar JSON, exportar reporte y limpiar datos.
- Que botones fallan?: Ninguno despues de la correccion; antes el comportamiento era inconsistente por las validaciones incompletas.

---

## 2. Errores encontrados

| Numero | Archivo | Error encontrado | Tipo de error | Como lo corregiste |
|---|---|---|---|---|
| 1 | js/app.js | La validacion solo revisaba el producto y dejaba pasar campos vacios, cantidades negativas, texto en cantidad y duplicados. | Logica / integridad de datos | Reescribi la validacion para exigir todos los campos, verificar cantidad numerica, evitar negativos y detectar duplicados por fecha y producto. |
| 2 | js/app.js | El calculo de totales concatenaba textos y no separaba registros validos de alertas. | Calculo / resumen | Converti la cantidad a numero, clasifique cada registro y calcule total, promedio, validos, alertas y productos diferentes con datos limpios. |
| 3 | index.html | Faltaban indicadores para registros validos y productos diferentes. | Interfaz / reporte | Agregue tarjetas KPI para mostrar registros validos y productos diferentes registrados. |

---

## 3. Pruebas de integridad de datos

| Caso | Datos usados | Resultado esperado | Resultado obtenido | Cumple? |
|---|---|---|---|---|
| Campo vacio | Fecha o responsable sin completar | Error | Se bloquea el registro con mensaje de campos obligatorios | Si |
| Cantidad negativa | `-5` | Error | Se bloquea el registro por cantidad negativa | Si |
| Cantidad no numerica | `abc` | Error | Se bloquea el registro por cantidad no numerica | Si |
| Duplicado | Misma fecha y producto | Advertencia/Error | Se detecta como error por duplicidad | Si |
| Registro valido | `2026-05-10, Leche, 18, litros, Ana` | Registro guardado | Se guarda correctamente | Si |

---

## 4. Pruebas con CSV

Al cargar `produccion_base.csv` se importaron 7 registros. El sistema reconocio correctamente el encabezado, separo columnas y limpio los espacios. El resumen mostro 5 registros aceptables y 2 alertas/error: una cantidad en cero y otra negativa/no numerica. El total de produccion calculado fue 127.00, el promedio 25.40 y se detectaron 3 productos diferentes en los registros validos.

---

## 5. Pruebas con JSON

Al revisar `inventario_base.json` se cargaron 4 elementos. Dos quedaron como correctos, uno como advertencia por stock igual a cero y uno como error por stock negativo. La vista de inventario mostro el estado de cada tarjeta con la clasificacion correspondiente.

---

## 6. Mejora aplicada

Ademas de corregir las validaciones principales, agregue proteccion al leer `localStorage` para evitar que un JSON danado rompa la aplicacion. Tambien complete el reporte exportado con fecha de generacion, resumen y lista de alertas.

---

## 7. Reflexion final

Manejar archivos y datos simples exige mas que solo guardar informacion. Tambien implica validar, organizar y revisar la integridad antes de mostrar resultados o generar reportes. En este examen se ve claramente que un dato mal escrito, una cantidad negativa o un duplicado pueden alterar totales, promedios y decisiones basadas en la informacion. Por eso es importante separar los registros correctos de los que tienen alerta o error, y tambien dejar evidencia clara de lo que ocurrio.

Trabajar con CSV y JSON ayuda a practicar la lectura de datos externos y la estructura de la informacion. Sin embargo, esos archivos no garantizan calidad por si solos. La aplicacion debe protegerse contra valores vacios, textos donde deberia haber numeros y datos almacenados de forma incorrecta. Cuando una aplicacion valida bien y documenta sus pruebas, el usuario confia mas en los resultados y el mantenimiento del sistema se vuelve mas sencillo. En resumen, la organizacion y la integridad de los datos son la base de un buen sistema de informacion.
