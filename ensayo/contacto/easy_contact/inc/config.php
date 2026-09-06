<?php
/*******************************************************************
* Copyright 2015  All rights reserved.
* Item: Easy PHP Contact Form Script
******************************************************************/

	include dirname(__FILE__) . '/../../../../contacto/easy_contact/inc/class/EasyContact.class.php';
	
	
	/* ======  SETTINGS FOR CONTACT FORM ===== */
	
		/* Put your email here.  Ex: yoursiteemail@domain.com */
		$yourEmail = 'acusticaspectrum@prodigy.net.mx'; 
		$mailFrom = getenv('CONTACT_FROM_EMAIL') ?: 'noreply@acusticaspectrum.com';
	
		$contactTemplate = 'aqua';
		$formDescription = 'Utiliza este formulario de contacto para comunicarte con nosotros.';
		
		$autoResponder = true;
		
		$defaultSubject = 'Acústica Spectrum';
	
	
	/* =====  Redirection Configuration after Successful Submission - (Uses Javascript) ===== */
	//If $enableRedirection is true, it redirects to specific URL specify in $redirectToURL. 
	//If $enableRedirection is false, it will display ($successMessage) on the same page of contact form.
	$enableRedirection = false;
	
	$redirectToURL = 'https://acusticaspectrum.com/contacto/redi.php?tipo=ensayo';
	 
	$successMessage = 'Gracias. Su mensaje se ha enviado correctamente. Nuestro equipo atenderá su consulta.';
	
	
	
	
	/* =====  Error Message Configuration  ===== */
	$emptyField = 'Este campo es obligatorio';
	
	$invalidEmail  = '¡Formato de dirección de correo electrónico no válido!';
	
	$invalidCaptcha = 'Por favor, introduzca el código captcha correcto!';
	
	$maxAllowedCharacter = 'El carácter máximo permitido es ';
	
	$invalidFileExtension = 'la extensión de archivo no está permitida';
	
	$maxAllowedFileSize = 'El tamaño del archivo supera más de ';
	
	$invalidPhoneNumber = 'Número de teléfono no válido, solo acepta dígitos y caracteres de teléfono';

	$securityError = 'La sesión del formulario expiró. Actualice la página e inténtelo nuevamente.';

	$rateLimitError = 'Espere unos segundos antes de enviar otro mensaje.';

	$sendError = 'No pudimos enviar su mensaje en este momento. Inténtelo nuevamente más tarde.';
	
	
	
	
	/* Settings for SMTP Authentication - See Documentation for more Details*/
	/* Set to true if you want SMTP Authentication for sending email.
	/* Set to false if you want to use the default PHP mail() for sending email */
	$smtpEnable = false;
	
	/* If you enable the SMTP authentication, you must configure the data below */
	$smtpServer = getenv('SMTP_SERVER') ?: '';   
	$smtpPort = 465;                    
	$smtpUsername = getenv('SMTP_USERNAME') ?: ''; 
	$smtpPassword = getenv('SMTP_PASSWORD') ?: '';  
	$smtpEncryption = 'ssl';               
	/* End of SMTP Authentication configuration */




	
	
	
	/* =====  Our Easy PHP Contact Form class  ===== */
	$easyForm = new EasyContact;
	 
	/* =====  Customize your form below. See the documentation included  ===== */
	/* =====  Add many fields as you want  ===== */
	/* =====  They are displayed according to their arrangement here  ===== */
	
	$easyForm->createTextBox('fullname', 'Nombre Completo', true, 70);
	$easyForm->createTextBox('company', 'Empresa (opcional)', false, 120);
	$easyForm->createEmail('Correo electrónico', 70);
	
	$easyForm->createPhone('telephone', 'Teléfono', true, 20);
		$easyForm->createSubject('Nombre de Laboratorio', true, 70);
	
	$easyForm->createComboBox('service', 'Servicio de interés', true);
    foreach (array('Laboratorio de ensayo', 'Ensayos de aptitud', 'Control de ruido', 'Pruebas especiales', 'Modelación acústica', 'Acústica arquitectónica', 'Capacitación', 'Protectores auditivos', 'Productos y tecnología', 'Otra consulta') as $option) $easyForm->addComboBoxOption('service', $option);
    $easyForm->createTextArea('message', 'Mensaje', true, 5000);
	
	//byte size conversion: 1000 bytes = 1kb, 1000000 bytes = 1mb, 1000000000 = 1gb
	
	

	
	
	

	
	//New Feature in v2.3!
	$easyForm->createHTML('html_1', '<p>    <b> </b>  </p>');
	
	
	
	
	/* END OF CREATING FIELDS */











	/* Note: Don't change the configuration below */
	include dirname(__FILE__) . '/../../../../contacto/easy_contact/inc/security.php';
	$validFormDisplay = true;
	require_once dirname(__FILE__) . '/../../../../contacto/easy_contact/vendor/phpmailer/src/Exception.php';
	require_once dirname(__FILE__) . '/../../../../contacto/easy_contact/vendor/phpmailer/src/SMTP.php';
	require_once dirname(__FILE__) . '/../../../../contacto/easy_contact/vendor/phpmailer/src/PHPMailer.php';
	$phpMailer = new \PHPMailer\PHPMailer\PHPMailer(false);
	if ($smtpEnable)
		$phpMailer->isSMTP();                                     
	$phpMailer->Host = $smtpServer;  
	$phpMailer->Port = $smtpPort;
	$phpMailer->SMTPSecure = $smtpEncryption;
	$phpMailer->SMTPAuth = true;               
	$phpMailer->Username = $smtpUsername;     
	$phpMailer->Password = $smtpPassword;                          
	$phpMailer->isHTML(true); 
	$phpMailer->CharSet = 'UTF-8';
	$phpMailer->Timeout = 15;
	$phpMailer->SMTPDebug = 0;
	
	$formEnctype = '';
	if ($easyForm->hasFileUpload)
		$formEnctype = 'enctype="multipart/form-data"';
	
	include dirname(__FILE__) . '/autoresponder.php';
	include dirname(__FILE__) . '/process.php';
?>
