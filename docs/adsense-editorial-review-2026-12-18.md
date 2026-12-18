# Auditoría editorial de Replaid Lab · 18 de diciembre de 2026

**Prioridad editorial**. Conservar las URL y mejorar las decisiones que el lector puede practicar. En la muestra hay 24 rutas que comparten algún párrafo y ninguna pareja con todo el cuerpo idéntico. Estos resultados no identifican la causa del rechazo de AdSense.

## Alcance y reproducción

Se usaron copias locales en `reports/editorial-work/`, sin consultas a producción. Para reproducir la muestra, cruzar por ruta y SHA-256 de `editorialVersion` (`src/lib/editorial-record.ts`) los artículos JSON, incluidos los objetos `payload`, del 25 de noviembre al 17 de diciembre con `2026-12-01/versions-before.json`. Coincidieron 175 de 176 versiones. Faltó `/deadlock/patch-notes/ajustes-14-octubre-2026`. Incorporar los diez artículos con respuesta 200 y versión verificada en `2026-12-17/daily/public-verify.json` del 18 de diciembre, sustituyendo cuatro rutas ya presentes.

El resultado son **181 rutas distintas**, 160 de Deadlock y 21 de Overwatch. Solo diez tienen esa comprobación pública del día 18. El inventario de diciembre contiene versiones, sin informes. Se localizaron 164 registros de revisión automatizada de la misma versión con los seis controles positivos, incluidos los de `2026-11-25/published-before.json` y los ficheros `*-check.json`. Las otras 17 quedan sin acreditar en esta comprobación local. No se repitieron las pruebas ni se validaron mecánicas actuales. Quedan fuera las demás páginas estáticas y guías de otras tablas.

Se compararon los párrafos de `sections[].body` en minúsculas, reduciendo separadores y puntuación a espacios. De 1.968 párrafos, siete textos aparecen en varias URL, con 34 apariciones totales. Ninguna coincidencia completa entre cuerpos concatenados, títulos, descripciones ni las 366 respuestas de FAQ. La comparación literal no mide paráfrasis ni originalidad frente a terceros. Las listas finales se compararon completas y en orden, aparte del cuerpo.

## Qué corregir primero

1. **Deadlock, consejos de cierre.** En `/deadlock/builds/`, los seis destinos `abrams`, `dynamo`, `infernus`, `lash`, `seven` y `haze` comparten dos párrafos y la lista final completa entre 44 builds. Los mismos seis de 44 en `/deadlock/counters/` comparten un párrafo sobre compras. Conservar las tablas específicas. En Abrams, aprovechar la alternativa entre Robo de Vida Cuerpo a Cuerpo y Aguante Adicional para revisar si faltó conectar el golpe o salir del duelo. En cada counter, identificar el ataque que exige una respuesta y cuándo fallaría.
2. **Deadlock, guías.** Bajo `/deadlock/guides/`, cuatro de 14 repiten la lista completa de tres consejos. Son `fase-de-lineas`, `movimiento-aguante`, `economia-almas` y `rotaciones-objetivos`. Estas cuatro y otras seis comparten «Busca en la tabla lo que te está pasando…». Las otras seis son `elegir-heroe`, `composiciones-sinergias`, `revisar-partidas`, `dano-resistencias`, `compras-objetos-activos` y `mapa-accesos-objetivos`. Quitar la instrucción redundante cuando los encabezados basten. En economía, cerrar con las almas sin gastar antes de morir, la compra posible y la oleada que se perdería al ir a la tienda.
3. **Overwatch, ejemplos prácticos.** `/heroes/doctrine` y `/heroes/dmon` comparten tres párrafos genéricos sobre habilidades, muertes y apoyo. Sustituirlos por una secuencia y una señal de cancelación propias del héroe. Las tres guías analizadas ya ofrecen modelos distintos en `/guides/`. La de `dive-composicion-overwatch-entrar-sin-regalar` coordina el salto de Winston con el lateral aliado, `anti-dive-overwatch-sobrevivir-primer-golpe` muestra cómo Ana corta un ángulo y `rush-brawl-composicion-overwatch-tempo` comprueba si el último compañero alcanza la aceleración de Lúcio. Mantener separados esos objetivos. Presentar los ejercicios como ejemplos, sin inventar partidas.
4. **Overwatch, promesa de búsqueda.** `/news/overwatch-borrado-repeticiones-17-diciembre-2026` promete explicar cómo compartir una repetición nueva. Explica la conservación en vídeo, pero apenas indica que hay que generar el código. Verificar los pasos en el cliente vigente o ajustar la descripción. Conservar el enlace a `/patch-notes/overwatch-17-diciembre-2026` para el resto del parche.

## Autoría y control de salida

Al comenzar la revisión, `GameEditorialArticle.tsx` declaraba la organización en JSON-LD y mostraba fecha y parche. `RankedHeroGuideArticle.tsx` también mostraba firma y acceso a correcciones, por ejemplo en `/guides/como-jugar-ana-ranked-overwatch`. Unificar la firma visible con la organización y enlazar `/contact`. Conservar las instrucciones prácticas de `/editorial-methodology` y explicar allí quién responde por el contenido, qué comprobaciones se automatizan y cómo se corrige un dato. Evitar atribuciones humanas no acreditadas. Mantener privadas las fuentes de Deadlock.

Antes de editar, contrastar cada versión vigente. Priorizar una build y una guía con repetición confirmada. Revisar la respuesta concreta, conservar la fecha original y comprobar en móvil y escritorio los enlaces, la URL canónica y la presencia en el sitemap. La auditoría no cambia publicaciones, redirecciones ni indexación.

## Cambios de producto y pruebas

Las herramientas funcionan sobre la página publicada y no cambian la versión de su registro editorial. La vista de lectura identifica a Replaid Lab y enlaza el método y las correcciones. El calculador interpreta los dos formatos de precios de 44 builds y 44 counters de la copia de noviembre. Compara una compra con el saldo, sin prometer descuentos por componentes ni sumar alternativas. Se oculta si hay precios ambiguos. El modo de revisión publicitaria sigue activo.

Los siete ejercicios son ejemplos simulados. Las decisiones de posición de D.Mon y Doctrine se comprueban desde el punto de vista de un apoyo. Para economía se usa la resta 1450 − 800 = 650 y 1600 − 650 = 950. Los demás ejercicios comparan rutas, oleadas y coberturas en situaciones concretas. El dibujo del primer avance es un esquema original, no una captura de partida.

Referencias internas consultadas el 18 de diciembre para las herramientas de Deadlock

- [Líneas](https://www.deadlock.io/en/mechanics/lanes-and-troopers), [guardianes](https://www.deadlock.io/en/mechanics/guardians) y [primera partida](https://deadlockbible.com/guides/beginner/).
- [Movimiento y aguante](https://www.deadlock.io/en/mechanics/movement-and-stamina).
- [Comprobar el mod afectado](https://docs.deadlockmods.app/using-mod-manager/finding-a-broken-mod) y [compatibilidad tras una actualización](https://docs.deadlockmods.app/using-mod-manager/fixing-mods-after-updates).

La réplica para pruebas de navegador usa registros con evidencia y contiene versiones de distintas fechas. El rastreo local alcanzó 497 rutas. Las 349 del sitemap respondieron correctamente y ninguna tenía noindex. Se comprobaron en producción dos noticias ausentes de la réplica y la descripción de un parche antiguo. Las tres devolvieron 200 con contenido actualizado. Los avisos de extensión del rastreador son heurísticos y no representan una cuota de palabras exigida por Google.
