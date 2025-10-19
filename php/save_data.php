<?php
/*
 * @proyecto        Cherry Ib Timing V2
 * Una herramienta web para la gestión del tiempo durante las examinaciones del Programa del Diploma del Bachillerato Internacional (IB).
 * @archivo         php/save_data.php
 * @creación        18-Oct-2025 · Última actualización: 18-Oct-2025.
 * @version         2.0
 * @tecnologías     PHP.
 * @descripción     Este script de backend es el responsable de la persistencia de los datos.
 * Recibe la información de la sesión de examen enviada desde 'app.js' en formato JSON.
 * Procede a crear un directorio de logs si no existe, y guarda los datos en un archivo de texto en el servidor como respaldo.
 * Devuelve una respuesta JSON para notificar al cliente del resultado.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$logDir = __DIR__ . '/../exam_logs/';
if (!is_dir($logDir)) {
    if (!mkdir($logDir, 0777, true)) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to create log directory.']);
        exit;
    }
}

$data = json_decode(file_get_contents('php://input'), true);

if (isset($data['fileName']) && isset($data['content'])) {
    $fileName = basename($data['fileName']);
    $filePath = $logDir . $fileName;

    if (file_put_contents($filePath, $data['content']) === false) {
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Failed to save file to server.']);
    } else {
        echo json_encode(['success' => true, 'message' => 'File saved successfully to server.']);
    }
} else {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Incomplete data received.']);
}
