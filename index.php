<!--
* @proyecto        Cherry Ib Timing V2
* Una herramienta web para la gestión del tiempo durante las examinaciones
* del Programa del Diploma del Bachillerato Internacional (IB).
* @archivo         index.php
* @creación        18-Oct-2025 · Última actualización: 18-Oct-2025.
* @licencias       FileSaver.js (MIT License) — https://github.com/eligrey/FileSaver.js/blob/master/LICENSE.md
* @version         2.0
* @tecnologías     HTML, CSS.
* @descripción     Este es el archivo principal y punto de entrada de la aplicación.
* Su función es presentar al usuario una interfaz limpia y sencilla para que seleccione si desea iniciar una sesión de examinación para
* uno o dos exámenes simultáneamente, redirigiéndolo a la página del temporizador.
-->

<?php include '../auth_check.php';

$userName = $_SESSION['name'] ?? 'Guest';

?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta http-equiv="Content-Security-Policy" content="script-src 'self' 'unsafe-eval' https://cdnjs.cloudflare.com;">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="icon" type="image/x-icon" href="images/favicon.ico">
    <title>IB Diploma Programme Exam Timer - GCLC</title>
    <link rel="stylesheet" href="css/styles.css">
</head>
<body>
<div class="container">
    <header>
        <div class="header-logos">
            <img src="images/Logo.png" alt="School Logo">
        </div>
        <h1>Examination Session<br>IB Diploma Programme</h1>
        <h2>Gimnasio Campestre Los Cerezos</h2>
    </header>
    <main>
        <div class="selection-menu">
            <h3>Select the number of exams:</h3>
            <a href="timer.php?exams=1" class="btn">One Exam</a>
            <a href="timer.php?exams=2" class="btn">Two Exams</a>
        </div>
    </main>
    <footer>
        <p>Powered by Mr. Santos M. - Coding Area Teacher</p>
    </footer>
</div>
</body>
</html>
