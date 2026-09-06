<?php
/* Structural checks run before any field is assigned or used by the mailer. */
function easyContactRequestGuard($fields)
{
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') return null;
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) return array(413, 'El mensaje supera el tamaño permitido.');
    $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($contentType !== 'application/x-www-form-urlencoded') return array(415, 'El formato de la solicitud no es válido.');
    if (!empty($_FILES)) return array(422, 'No se permiten archivos adjuntos.');
    $allowed = array('csrf_token', 'company_website', 'privacy', 'submit');
    foreach ($fields as $name => $field) if (($field['type'] ?? '') !== 'html') $allowed[] = $name;
    foreach ($_POST as $name => $value) {
        if (!in_array($name, $allowed, true) || !is_string($value)) return array(422, 'Revise los campos del formulario.');
        $limit = isset($fields[$name]['maxCharacter']) ? (int)$fields[$name]['maxCharacter'] : 150;
        if (strlen($value) > $limit || strpos($value, "\0") !== false || !preg_match('//u', $value)) return array(422, 'Revise la longitud y el formato de los campos.');
        if (in_array($name, array('email', 'fullname', 'subject'), true) && preg_match('/[\r\n]/', $value)) return array(422, 'Revise el formato de los datos de contacto.');
        if (isset($fields[$name]['items']) && !in_array($value, $fields[$name]['items'], true)) return array(422, 'Seleccione una opción válida.');
    }
    if (($_POST['privacy'] ?? '') !== '1') return array(422, 'Debe aceptar el aviso de privacidad para enviar su consulta.');
    $now = time();
    $attempts = array_values(array_filter($_SESSION['easy_contact_attempts'] ?? array(), static function ($at) use ($now) { return $now - $at < 60; }));
    if (count($attempts) >= 5) { header('Retry-After: 60'); return array(429, 'Ha realizado varias solicitudes. Espere un minuto antes de volver a intentar.'); }
    $attempts[] = $now;
    $_SESSION['easy_contact_attempts'] = $attempts;
    return null;
}
