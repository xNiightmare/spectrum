<?php
$embedded = isset($_GET['embed']) && $_GET['embed'] === '1';
$formAction = strpos($_SERVER['SCRIPT_NAME'], '/ensayo/') === 0 ? '/ensayo/contacto/contact.php' : '/contacto/contact.php';
if ($embedded) $formAction .= '?embed=1';
?>
<main class="form-shell" id="contenido">
<?php if (!$embedded): ?><a class="text-link" href="/contact.html">Volver a contacto</a><?php endif; ?>
<?php if ($validFormDisplay): ?>
<h1>Cuéntenos sobre su proyecto</h1>
<p class="form-introduction">Utilizaremos sus datos únicamente para atender su consulta. Los campos marcados con * son obligatorios.</p>
<?php if ($successSent): ?>
<div class="form-success" role="status"><h2>Mensaje enviado</h2><p><?php echo easyContactEscape($successMessage); ?></p><a class="text-link" href="<?php echo easyContactEscape($formAction); ?>">Enviar otra consulta</a></div>
<?php else: ?>
<?php if ($formErrorMessage !== ''): ?><div class="form-alert" role="alert" tabindex="-1"><?php echo easyContactEscape($formErrorMessage); ?></div><?php endif; ?>
<form action="<?php echo easyContactEscape($formAction); ?>" method="post" class="secure-contact-form" data-contact-form>
<input type="hidden" name="csrf_token" value="<?php echo easyContactEscape($_SESSION['easy_contact_csrf']); ?>">
<div class="form-trap" aria-hidden="true"><label for="company_website">Sitio web</label><input type="text" id="company_website" name="company_website" value="" tabindex="-1" autocomplete="off" maxlength="150"></div>
<div class="form-fields">
<?php foreach ($easyForm->field as $name => $field): ?>
<?php if ($field['type'] === 'html') continue;
$error = $field['errorMessage'] ?? '';
$required = !empty($field['required']);
$value = is_string($field['value']) ? $field['value'] : '';
$type = $name === 'email' ? 'email' : ($name === 'telephone' ? 'tel' : 'text');
$autocomplete = array('fullname'=>'name','email'=>'email','telephone'=>'tel','company'=>'organization')[$name] ?? 'off';
?>
<div class="form-field <?php echo $field['type'] === 'textarea' ? 'form-field-wide' : ''; ?>">
<label for="<?php echo easyContactEscape($name); ?>"><?php echo easyContactEscape($field['labelName']); ?><?php if ($required): ?> <span aria-hidden="true">*</span><?php endif; ?></label>
<?php if ($field['type'] === 'textarea'): ?>
<textarea id="<?php echo easyContactEscape($name); ?>" name="<?php echo easyContactEscape($name); ?>" rows="5" maxlength="<?php echo (int)$field['maxCharacter']; ?>" <?php echo $required ? 'required' : ''; ?> aria-describedby="<?php echo easyContactEscape($name); ?>-error" aria-invalid="<?php echo $error !== '' ? 'true' : 'false'; ?>"><?php echo easyContactEscape($value); ?></textarea>
<?php elseif ($field['type'] === 'combo'): ?>
<select id="<?php echo easyContactEscape($name); ?>" name="<?php echo easyContactEscape($name); ?>" <?php echo $required ? 'required' : ''; ?> aria-describedby="<?php echo easyContactEscape($name); ?>-error" aria-invalid="<?php echo $error !== '' ? 'true' : 'false'; ?>"><option value="">Seleccione un servicio</option><?php foreach ($field['items'] as $item): ?><option value="<?php echo easyContactEscape($item); ?>" <?php echo $value === $item ? 'selected' : ''; ?>><?php echo easyContactEscape($item); ?></option><?php endforeach; ?></select>
<?php else: ?>
<input id="<?php echo easyContactEscape($name); ?>" name="<?php echo easyContactEscape($name); ?>" type="<?php echo $type; ?>" value="<?php echo easyContactEscape($value); ?>" maxlength="<?php echo (int)($field['maxCharacter'] ?? 150); ?>" autocomplete="<?php echo $autocomplete; ?>" <?php echo $required ? 'required' : ''; ?> aria-describedby="<?php echo easyContactEscape($name); ?>-error" aria-invalid="<?php echo $error !== '' ? 'true' : 'false'; ?>">
<?php endif; ?>
<p class="field-error" id="<?php echo easyContactEscape($name); ?>-error"><?php echo easyContactEscape($error); ?></p>
</div>
<?php endforeach; ?>
</div>
<label class="privacy-checkbox" for="privacy"><input type="checkbox" id="privacy" name="privacy" value="1" required aria-describedby="privacy-error"> <span>He leído y acepto el <a href="/aviso.html" target="_blank" rel="noopener noreferrer">Aviso de Privacidad</a> para la atención de mi consulta.</span></label>
<p class="field-error" id="privacy-error"></p>
<p class="form-status" role="status" aria-live="polite"></p>
<button class="button" type="submit" name="submit" value="1">Enviar consulta <span class="fa fa-arrow-right" aria-hidden="true"></span></button>
</form>
<?php endif; ?>
<?php else: ?><p role="alert">El formulario no está disponible. Comuníquese al 55 55 67 0878.</p><?php endif; ?>
</main>
