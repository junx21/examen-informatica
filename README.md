# Gestion de tierras
## Instrucciones de ejecucion

Primero hay que instalar las dependencias: npm install
Despues se arranca el servidor: npm start
Cuando el servidor este iniciado, la aplicacion se abre desde el navegador en: http://localhost:3000

El frontend esta dentro de la carpeta `public`. Express sirve automaticamente los archivos `index.html`, `style.css` y `app.js`, por lo que no hace falta abrir el HTML manualmente.

Para desarrollo se puede usar: npm run dev  (este comando ejecuta el sevidor)

## Decisiones de diseno CSS y explicacion de eventos DOM JS

La interfaz esta organizada como una SPA en una sola pantalla. Se ha elegido una distribucion en dos columnas para separar claramente la informacion principal de la informacion de detalle.

La columna principal muestra las parcelas en forma de tarjetas. Cada tarjeta incluye nombre, superficie, cultivo y estado actual. La parcela seleccionada se diferencia visualmente con un color de fondo mas calido y un borde destacado.

El panel lateral agrupa el detalle de la parcela seleccionada, las acciones disponibles, el log de eventos y el historial. Esta separacion facilita que el usuario vea primero las parcelas y despues trabaje sobre una parcela concreta.

Los botones de acciones tienen colores distintos:

- `Arar` usa un color tierra.
- `Sembrar` usa un color verde.
- `Cultivar` usa un color azul apagado.

En JavaScript, al cargar la pagina se ejecuta una peticion `fetch('/parcelas')` para obtener los datos iniciales. Despues se renderizan las tarjetas de forma dinamica en el DOM.

Cuando el usuario pulsa una tarjeta, se guarda el id de la parcela seleccionada, se actualiza el panel de detalle y se registra un evento en el log, por ejemplo: `Parcela seleccionada: La Carrehuela`.

Cuando el usuario pulsa una accion, el frontend envia una peticion `fetch('/actividad')` mediante POST. El backend valida si la accion es posible segun el estado actual de la parcela. Si la accion es correcta, se actualiza el estado, se guarda una entrada en el historial, se refrescan las tarjetas y se actualiza el panel lateral. Si la accion no es valida, se muestra un mensaje de error y tambien se registra en el log.

El log muestra los ultimos dos eventos de la parcela seleccionada. El historial muestra las actividades validas realizadas, junto con la fecha y el estado resultante.

## Documentacion de endpoints

### GET /parcelas

Devuelve el listado completo de parcelas guardadas en `parcelas.json`: Este endpoint se usa en la carga inicial de la SPA.

Respuesta esperada:

```json
[
  {
    "id": 1,
    "nombre": "La Carrehuela",
    "superficie": 10000,
    "cultivo": "trigo",
    "estado": "sin cultivar",
    "historial": []
  }
]
```

### POST /actividad

Registra una actividad sobre una parcela concreta.

```json
{
  "id": 1,
  "actividad": "arar"
}
```

Actividades permitidas: arar, sembrar y cultivar
Reglas de cambio de estado:
- `arar`: solo puede ejecutarse si la parcela esta en estado `sin cultivar`; despues pasa a `arada`.
- `sembrar`: solo puede ejecutarse si la parcela esta en estado `arada`; despues pasa a `sembrada`.
- `cultivar`: solo puede ejecutarse si la parcela esta en estado `sembrada`; despues pasa a `cultivada`.

Si la accion es valida, el backend actualiza `parcelas.json`, anade una entrada al historial y devuelve el listado actualizado de parcelas.

Si la accion no es valida, devuelve un error con un mensaje explicativo, por ejemplo:

```json
{
  "error": "No se puede sembrar una parcela que no ha sido arada."
}
```

## Una vez se hace click en arar o sembrar esta cambiara automaticamente, si queremos volver a ponerlo "sin cultivar", podemos hace dos cosas, cera un btn de reseteo o ir a `parcelas.json`y editalo manualmente. 