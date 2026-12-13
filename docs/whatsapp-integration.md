# Integración de WhatsApp para GetBela

Envía mensajes de WhatsApp automáticamente cuando cambia el estado de una cita.

## Objetivo

Cuando un negocio confirma o cancela una cita, el cliente recibe un WhatsApp
automático. El envío sale del backend, después de guardar el cambio de estado,
para que el mensaje exista siempre que la reserva se haya procesado bien.

## Cómo funciona

Hay dos piezas:

1. **El daemon** (`/opt/wa/daemon.js`, `whatsapp-web.js`) mantiene la sesión de
   WhatsApp Web vinculada y expone una API HTTP mínima.
2. **El gateway** (`app/Services/WhatsAppGateway.php`) habla con ese daemon.

El daemon usa el mismo protocolo que la web de WhatsApp (WebSocket), así que
**no necesita una cuenta de Meta Business, ni un número dedicado, ni una
plantilla aprobada**. Es lo que permite usar un número personal ya vinculado.

### Flujo real

1. El owner cambia el estado de la cita en la app.
2. `AppointmentObserver::updated()` detecta el cambio de `status`.
3. El observer llama a `WhatsAppGateway::send()`.
4. El gateway hace `POST` al daemon, que ya tiene la sesión vinculada.
5. El daemon envía el mensaje por WebSocket y devuelve el id del mensaje.
6. Laravel registra el envío (o el error) en el log.

Un fallo en el envío **nunca** rompe el cambio de estado de la cita: se registra
y la agenda sigue su curso.

## El daemon

| | |
|---|---|
| Ubicación | `/opt/wa/daemon.js` |
| Servicio | `getbela-wa.service` (systemd, `Restart=always`) |
| Sesión | `/opt/wa/sessions/getbela` (persistente: el QR se escanea una sola vez) |
| QR | `/opt/wa/shots/getbela-qr.png` |
| Log | `/opt/wa/logs/daemon.log` |
| API | `127.0.0.1:8790` → `172.20.0.1:8790` (solo el bridge de Docker) |

### API del daemon

```
GET  /health   -> "ok"
GET  /state    -> { status, account, qrReady, qrPath, lastError }
GET  /qr       -> el QR en PNG
POST /send     -> { "to": "<digitos>", "text": "..." }
```

`status` puede ser `ready`, `awaiting_qr`, `authenticated` o `disconnected`.

### Por qué el contenedor del backend lo alcanza

El daemon escucha en `172.20.0.1:8790`, que es la IP del bridge de Docker
(`172.20.0.0/16`). El contenedor `getbela-backend` está en `172.20.0.4` y lo
alcanza por esa IP.

**No queda expuesta a internet**: `ufw` tiene `deny (incoming)` por defecto y
sólo se agregó esta regla:

```bash
ufw allow from 172.20.0.0/16 to 172.20.0.1 port 8790 proto tcp
```

La regla está acotada a la red del bridge, no a `Anywhere`, así que la IP
pública del VPS no puede llegar al puerto 8790.

### Operar el daemon

```bash
systemctl status getbela-wa.service
systemctl restart getbela-wa.service
tail -f /opt/wa/logs/daemon.log
```

Si algún día hay que volver a vincular el número, se reinicia el servicio y se
escanea el QR que deja en `/opt/wa/shots/getbela-qr.png`.

## Configuración

En el `.env` del grupo (`/opt/getbela/.env`), que el compose le pasa al
contenedor del backend:

```env
WHATSAPP_GATEWAY_URL=http://172.20.0.1:8790
WHATSAPP_TIMEOUT=15
WHATSAPP_NOTIFY_CONFIRMED=true
WHATSAPP_NOTIFY_CANCELLED=true
```

Los valores por defecto viven en `config/whatsapp.php`.

| Variable | Default | Para qué |
|---|---|---|
| `WHATSAPP_GATEWAY_URL` | `http://172.20.0.1:8790` | Dirección del daemon |
| `WHATSAPP_TIMEOUT` | `15` | Segundos de espera máxima del envío |
| `WHATSAPP_NOTIFY_CONFIRMED` | `true` | Avisar cuando se confirma la cita |
| `WHATSAPP_NOTIFY_CANCELLED` | `true` | Avisar cuando se cancela la cita |

## El gateway

`app/Services/WhatsAppGateway.php`:

```php
$gateway = app(App\Services\WhatsAppGateway::class);

$resultado = $gateway->send('584248144472', 'Hola');
// ['ok' => true, 'id' => 'true_...@lid_...', 'error' => null]

$gateway->status();
// ['status' => 'ready', 'error' => null]
```

Los teléfonos se normalizan con `App\Support\Phone::normalize()`, que ya
existía en el proyecto y produce el formato venezolano `+58XXXXXXXXXX`. El
gateway lo convierte a los dígitos que espera el daemon:

| Entrada | Al gateway |
|---|---|
| `+584123334567` | `584123334567` |
| `584123334567` | `584123334567` |
| `4123334567` | `584123334567` |
| `04123334567` | `584123334567` |

## Los mensajes

Hoy se envían en dos cambios de estado de `AppointmentObserver`. El texto se
construye en `App\Services\AppointmentWhatsAppMessage` con la fecha y hora
formateadas para el cliente.

### Cita confirmada

```text
¡Hola, {nombre_cliente}! 👋

Tu cita de {servicio} con {empleado} en {negocio} está confirmada.

📅 {fecha}
🕐 {hora}
📍 {dirección}

¡Te esperamos!
```

La línea de la dirección se omite si el negocio no tiene dirección registrada.

### Cita cancelada

```text
Hola, {nombre_cliente}.

Tu cita de {servicio} con {empleado} para el {fecha} a las {hora} fue cancelada.

Motivo: {motivo}
```

El motivo se guarda en `appointments.cancellation_reason`. Cuando la cancelación
es manual, el frontend lo exige en el modal de cancelación. Cuando la cancela
automáticamente el sistema por vencimiento, se guarda este motivo:

```text
La cita no fue confirmada antes de su hora de finalización.
```

El resto de los estados (`completed`, `no_show`) sólo escriben en el log
histórico, como antes.

## Agregar un aviso nuevo

En `AppointmentObserver::updated()`, dentro del `switch` del estado:

```php
case 'completed':
    if (config('whatsapp.notify_on_completed')) {
        $this->enviarNotificacionWhatsApp(
            $appointment,
            "¡Gracias por tu visita! Tu cita del día {$appointment->date} quedó completada."
        );
    }
    break;
```

Y agregá el flag en `config/whatsapp.php` y en el `.env` del grupo.

## Verificar que está funcionando

Desde el contenedor del backend:

```bash
# el daemon responde
curl -s http://172.20.0.1:8790/state

# el gateway ve el daemon
php artisan tinker --execute="echo json_encode(app(App\Services\WhatsAppGateway::class)->status());"

# el log de Laravel registra cada envío
grep WHATSAPP /var/www/html/storage/logs/laravel.log
```

## Notas de operación

- **El número es personal.** Los clientes van a ver el número del celular de
  quien.linked. Cuando el negocio tenga su propio número, hay que revincular
  el daemon con ese número (reiniciar el servicio y escanear el QR nuevo).
- **El mensaje no sale desde el navegador**, así que no depende de que alguien
  tenga abierta la web de WhatsApp.
- **La sesión persiste** en disco. Un reinicio del VPS no obliga a volver a
  escanear el QR.
- **Si WhatsApp cierra la sesión**, el daemon reconecta solo a los 5 segundos.
  Si la sesión fue invalidada desde el teléfono, hay que escanear de nuevo.
- **Sin plantillas aprobadas.** Los mensajes libres se pueden enviar, pero
  WhatsApp puede limiter un número que manda mucho texto libre. Para
  campañas masivas conviene la API oficial de Meta.
