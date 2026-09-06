<?php
$isEssay = isset($_GET['tipo']) && $_GET['tipo'] === 'ensayo';
$returnUrl = $isEssay ? '/ensayos.html' : '/contact.html';
?>
<!doctype html>
<html lang="es-MX">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Contacto | Ingeniería Acústica Spectrum</title><link rel="stylesheet" href="/css/design.css"></head>
<body><main class="section-shell section-space"><a href="/"><img src="/images/IAS_logo.png" alt="Ingeniería Acústica Spectrum" width="180"></a><h1>Seguimiento de su consulta</h1><p>El resultado del envío se muestra en el formulario de contacto. Si desea realizar una nueva consulta, vuelva al formulario.</p><a class="button button-primary" href="<?php echo htmlspecialchars($returnUrl, ENT_QUOTES, 'UTF-8'); ?>">Volver al formulario</a></main></body></html>
