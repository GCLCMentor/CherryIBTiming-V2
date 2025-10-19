<!--
* @proyecto        Cherry Ib Timing V2
* Una herramienta web para la gestión del tiempo durante las examinaciones
* del Programa del Diploma del Bachillerato Internacional (IB).
* @archivo         timer.php
* @creación        18-Oct-2025 · Última actualización: 18-Oct-2025.
* @licencias       FileSaver.js (MIT License) — https://github.com/eligrey/FileSaver.js/blob/master/LICENSE.md
* @version         2.0
* @tecnologías     HTML, CSS, JavaScript, FileSaver.js.
* @descripción     Este archivo construye la interfaz principal del temporizador.
* Contiene los elementos HTML donde se mostrarán los contadores de tiempo, los formularios para ingresar los detalles del examen y los botones de control.
* Es una página dinámica cuya funcionalidad es controlada enteramente por 'js/app.js'.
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
    <script src="https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js"></script>
</head>
<body>
<div class="container">
    <header>
        <header class="timer-header">
            <div class="header-logos2">
                <img src="images/Logo.png" alt="School Logo">
            </div>
            <div class="header-title2">
                <h1>IB Diploma Programme<br>Exam Timer</h1>
            </div>
            <div class="header-time2">
                <h3>Current Time</h3>
                <p id="current-time">00:00:00</p>
            </div>
        </header>

        <main id="timer-container"></main>

        <div class="controls">
            <button id="activate-btn" class="btn">Activate</button>
            <button id="reading-time-btn" class="btn" style="display: none;">Start Reading Time</button>
            <button id="start-exam-1-btn" class="btn" style="display: none;">Start Exam 1</button>
            <button id="start-exam-2-btn" class="btn" style="display: none;">Start Exam 2</button>
            <button id="finish-btn" class="btn" style="display: none;">Finish & Save</button>
            <a href="index.php" id="back-btn" class="btn_back">Back</a>
        </div>
    </header>
</div>

<div id="reading-time-modal" class="modal-background" style="display: none;">
    <div class="modal-content">
        <h2>Reading Time</h2>
        <p id="reading-time-countdown">5:00</p>
        <h2>You may now begin your reading time.<br>You may <strong>not write or use a calculator</strong> during this time.</h2>
        <div class="modal-controls">
            <button id="pause-resume-reading-btn" class="btn btn-pause">Pause</button>
            <button id="stop-reading-btn" class="btn btn-stop">Stop</button>
        </div>
    </div>
</div>

<script src="js/app.js"></script>
</body>
</html>