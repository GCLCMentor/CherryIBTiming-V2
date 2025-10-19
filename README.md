# Cherry IB Timing V2

**Cherry IB Timing** es una herramienta web de código abierto diseñada para supervisores y coordinadores del Programa del Diploma del Bachillerato Internacional (IB). Su objetivo es simplificar y controlar la gestión del tiempo durante las sesiones de examinación, eliminando la necesidad de cronómetros manuales y proporcionando alertas visuales y sonoras claras.

El proyecto está construido con un backend en PHP para la autenticación y el guardado de datos, y JavaScript puro en el frontend para una interfaz dinámica y reactiva.

## Características Principales

* **Acceso Seguro por Dominio**: La aplicación está protegida por el sistema de autenticación de Google, permitiendo el acceso únicamente a usuarios con una cuenta de correo del dominio específico del colegio.
* **Soporte para Múltiples Exámenes**: Permite gestionar el tiempo de uno o dos exámenes simultáneamente en la misma pantalla, cada uno con su propio formulario y temporizador.
* **Temporizadores Dinámicos y Codificados por Color**: Los contadores de tiempo cambian de color (azul → verde → naranja → rojo) para ofrecer una referencia visual inmediata del tiempo restante.
* **Gestión de Tiempo de Lectura**: Incluye un modal dedicado para los 5 minutos de tiempo de lectura, con su propio contador y controles para el instructor. Cuenta con botones de **Pause/Resume** y **Stop**, dando al invigilador control total sobre esta fase.
* **Alertas Sonoras**: Emite sonidos tenues y claros en momentos clave: al finalizar el tiempo de lectura, a los 30 minutos, a los 5 minutos y al finalizar el examen (5 bips).
* **Generación Automática de Registros**: Al finalizar la sesión, la aplicación genera automáticamente un archivo de texto (`.txt`) con el registro detallado de cada examen: materia, hora de inicio, hora de finalización, iniciales del invigilador, etc.
* **Doble Sistema de Guardado**: El registro de la sesión se descarga automáticamente en el computador del supervisor y, al mismo tiempo, se guarda una copia en el servidor para mayor seguridad y respaldo.

## ¿Cómo Funciona?

La aplicación utiliza una arquitectura cliente-servidor eficiente y segura:

* **Frontend**:
    * `index.php`: Es la página de inicio donde el usuario elige si va a gestionar uno o dos exámenes.
    * `timer.html`: Es la interfaz principal del temporizador, donde se crean dinámicamente los formularios y contadores.
    * **app.js**: Es el cerebro de la aplicación. Gestiona todos los estados (activado, en curso, en pausa), controla los temporizadores, actualiza la interfaz, maneja los eventos de los botones y genera el archivo de registro.
    * **FileSaver.js**: Librería que permite la descarga del archivo de registro directamente en el navegador del cliente.

* **Backend (PHP)**:
    * `auth_check.php`: Gestiona todo el flujo de autenticación con Google OAuth 2.0. Verifica que el dominio del usuario sea el correcto y mantiene la sesión activa.
    * `php/save_data.php`: Recibe los datos de la sesión enviados desde `app.js` (vía Fetch API) y guarda el archivo de registro en una carpeta designada en el servidor.

## Estructura de Archivos

La estructura de carpetas y archivos clave es la siguiente:

```text
/CherryIBTiming-V2/
├── index.php             # Página de inicio y selección de exámenes
├── timer.html            # Interfaz principal del temporizador
├── auth_check.php        # Script de autenticación de Google
│
├── css/
│   └── styles.css        # Hoja de estilos principal
│
├── js/
│   └── app.js            # Lógica principal de la aplicación
│
├── php/
│   └── save_data.php     # Script para guardar el registro en el servidor
│
├── images/
│   └── Logo.png          # Logo del colegio
│
└── sessions/             # Carpeta donde se guardan los registros en el servidor
```

## Cómo Usar
El flujo de uso está diseñado para ser intuitivo para el invigilador:

1. **Autenticación:** Al acceder a la URL principal (index.php), el sistema redirige al usuario a la página de inicio de sesión de Google. Solo las cuentas del dominio autorizado podrán acceder.

2. **Seleccionar Número de Exámenes:** En la página de inicio, el invigilador elige entre "One Exam" o "Two Exams".

3. **Configurar Examen(es):** Rellena los campos para cada examen: Subject, Level, Paper, Duration e Invigilator's Initials.

4. **Activar Sesión:** Presiona el botón "Activate". Esto bloquea los formularios y muestra los controles de tiempo.

5. **Iniciar Tiempo de Lectura:** Presiona "Start Reading Time". Aparecerá una ventana modal con una cuenta regresiva de 5 minutos.

* Usa los botones "Pause/Resume" o "Stop" si es necesario.

6. **Iniciar Examen:** Una vez finalizado el tiempo de lectura, presiona "Start Exam 1" (y "Start Exam 2" si aplica). Los temporizadores principales comenzarán la cuenta regresiva.

7. **Finalizar y Guardar:** Cuando todos los exámenes hayan concluido, presiona el botón "Finish & Save". Se generará el archivo de registro, se descargará localmente y se guardará una copia en el servidor. La aplicación te redirigirá a la página de inicio.
