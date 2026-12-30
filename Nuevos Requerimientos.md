Ese proyecto envia_email tiene como función recibir por el puerto 3000 los mensajes desde el formulario de contactanos.html donde hacemos la llamada a https://contact.tecnubit.com/api/contact en contact.js
El recibe los parámetros de 
- nombre
- email
- mensaje

comprueba de que no sea spam, y envía por email a los email seleccionados el mensaje recibido por el usuario, y al usuario se le envía una respuesta automática de que se ha recibido correctamente el mensaje.

Sin embargo ahora que hemos implementado una suscripcion con una base de datos en supabase necesitamos hacer los siguientes cambios:
1. El servicio debe recibir mensajes tanto por el formulario de contactanos como desde la aplicacion de suscripciones. Tomando en cuenta de que desde el mensaje de contactanos recibe (nombre, email y mensaje) y desde suscriptores recibe: (nombre, email, telefono, acepta_terminos, acepta_comunidad)
2. Desde el formulario de contactanos aparte de enviar el mensaje al email, también debe subir los datos a la base de datos del supabase, se debe comprobar de que el email no exista, para evitar duplicados.

