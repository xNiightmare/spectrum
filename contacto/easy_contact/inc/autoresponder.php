<?php

/* Email address used to send auto respond email*/
/* Change this to your email address		*/
$emailResponder = 'acusticaspectrum@prodigy.net.mx';


//You only need to configure smtp responder settings if $smtpEnable is set to true in config.php
$smtpServerResponder = getenv('SMTP_RESPONDER_SERVER') ?: $smtpServer;   
$smtpPortResponder = 465;                    
$smtpUsernameResponder = getenv('SMTP_RESPONDER_USERNAME') ?: $smtpUsername; 
$smtpPasswordResponder = getenv('SMTP_RESPONDER_PASSWORD') ?: $smtpPassword;
$smtpEncryptionResponder = 'ssl';  
//End smtp responder settings


/* autoresponder subject */
$respondSubject = 'Gracias por contactarnos!';


/* autoresponder message */
/* This accepts multi-language and html format */
$respondMessage = '
HOLA!

¡Gracias por contactarnos! Agradecemos su participación. Su mensaje requiere una respuesta,
nos comunicaremos con usted lo antes posible.



<b>Atentamente,

Acústica Spectrum
acusticaspectrum@prodigy.net.mx</b>



';







	/*Don't Change below code. 
	This may bypass spamfilter and delivered the mail in inbox*/
	$respondMessage .= '<br/><br/>Fecha: '. date("m-d-Y H:i:s");
	
	/* Note: Don't change the configuration below */
	$smtpMailResponder = new \PHPMailer\PHPMailer\PHPMailer(false);
	if ($smtpEnable)
		$smtpMailResponder->isSMTP();                                     
	$smtpMailResponder->Host = $smtpServerResponder;  
	$smtpMailResponder->Port = $smtpPortResponder;
	$smtpMailResponder->SMTPAuth = true;    
	$smtpMailResponder->Username = $smtpUsernameResponder; 
	$smtpMailResponder->Password = $smtpPasswordResponder;                          
	$smtpMailResponder->SMTPSecure = $smtpEncryptionResponder;   
	$responderFrom = $smtpEnable ? $smtpUsernameResponder : $mailFrom;
	$smtpMailResponder->setFrom($responderFrom, 'Acústica Spectrum');
	$smtpMailResponder->isHTML(true);
	$smtpMailResponder->CharSet = 'UTF-8';

				
?>
