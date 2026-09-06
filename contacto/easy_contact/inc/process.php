<?php

$successSent = false;
$formErrorMessage = '';
require_once __DIR__ . '/request-guard.php';
$guardError = easyContactRequestGuard($easyForm->field);
if ($guardError !== null) {
    http_response_code($guardError[0]);
    $formErrorMessage = $guardError[1];
    return;
}

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'POST') {
	$hasErrors = false;
	$subject = $defaultSubject;

	$postedToken = isset($_POST['csrf_token']) && is_string($_POST['csrf_token'])
		? $_POST['csrf_token']
		: '';
	$sessionToken = isset($_SESSION['easy_contact_csrf'])
		? $_SESSION['easy_contact_csrf']
		: '';
	$honeypot = isset($_POST['company_website']) && is_string($_POST['company_website'])
		? trim($_POST['company_website'])
		: '';

	if (!easyContactHashEquals($sessionToken, $postedToken) || $honeypot !== '') {
		$hasErrors = true;
		$formErrorMessage = $securityError;
		http_response_code(403);
	}

	foreach ($easyForm->field as $varName => $arrValue) {
		$fieldType = $easyForm->field[$varName]['type'];
		if ($fieldType === 'checkbox') {
			$value = isset($_POST[$varName]) && is_array($_POST[$varName])
				? $_POST[$varName]
				: array();
			$easyForm->field[$varName]['value'] = array_values(array_filter($value, 'is_scalar'));
		} elseif ($fieldType === 'file') {
			if (isset($_FILES[$varName]) && is_array($_FILES[$varName])) {
				$easyForm->field[$varName]['value'] = $_FILES[$varName];
			}
		} elseif ($fieldType !== 'locationDetection' && $fieldType !== 'html') {
			$easyForm->field[$varName]['value'] =
				isset($_POST[$varName]) && is_scalar($_POST[$varName])
					? trim((string) $_POST[$varName])
					: '';
		}

		if (!empty($easyForm->field[$varName]['required'])) {
			if (empty($easyForm->field[$varName]['value'])) {
				$easyForm->field[$varName]['errorMessage'] = $emptyField;
			}
			if ($fieldType === 'file' && empty($easyForm->field[$varName]['value']['name'])) {
				$easyForm->field[$varName]['errorMessage'] = $emptyField;
			}
		}

		if (($fieldType === 'text' || $fieldType === 'textarea') &&
			isset($easyForm->field[$varName]['maxCharacter']) &&
			strlen($easyForm->field[$varName]['value']) > $easyForm->field[$varName]['maxCharacter']) {
			$easyForm->field[$varName]['errorMessage'] =
				$maxAllowedCharacter . $easyForm->field[$varName]['maxCharacter'];
		}

		if ($fieldType === 'file' && isset($_FILES[$varName]) && is_array($_FILES[$varName])) {
			$fileName = isset($_FILES[$varName]['name']) ? basename($_FILES[$varName]['name']) : '';
			$fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
			$allowedExtensions = $easyForm->field[$varName]['fileExt'];
			if ($fileName !== '' && !in_array($fileExtension, $allowedExtensions, true)) {
				$easyForm->field[$varName]['errorMessage'] =
					$fileExtension . ' - ' . $invalidFileExtension;
			}
			if (isset($_FILES[$varName]['size']) &&
				$_FILES[$varName]['size'] > $easyForm->field[$varName]['byteSize']) {
				$easyForm->field[$varName]['errorMessage'] =
					$maxAllowedFileSize . $easyForm->bytesConverter($easyForm->field[$varName]['byteSize']);
			}
		}

		if (isset($easyForm->field[$varName]['field']) &&
			$easyForm->field[$varName]['field'] === 'phone' &&
			$easyForm->field[$varName]['value'] !== '' &&
			!$easyForm->isValidPhoneNumber($easyForm->field[$varName]['value'])) {
			$easyForm->field[$varName]['errorMessage'] = $invalidPhoneNumber;
		}

		if ($varName === 'email' &&
			$easyForm->field['email']['value'] !== '' &&
			!filter_var($easyForm->field['email']['value'], FILTER_VALIDATE_EMAIL)) {
			$easyForm->field['email']['errorMessage'] = $invalidEmail;
		}

		if ($varName === 'captcha') {
			$captchaCode = isset($_SESSION['code']) ? (string) $_SESSION['code'] : '';
			if ($captchaCode === '' || $captchaCode !== (string) $easyForm->field['captcha']['value']) {
				$easyForm->field['captcha']['errorMessage'] = $invalidCaptcha;
			}
		}

		if ($varName === 'subject') {
			$subject = easyContactCleanHeader($easyForm->field['subject']['value']);
		}

		if (!empty($easyForm->field[$varName]['errorMessage'])) {
			$hasErrors = true;
		}
	}

	if (!$hasErrors) {
		$now = time();
		$lastAttempt = isset($_SESSION['easy_contact_last_attempt'])
			? (int) $_SESSION['easy_contact_last_attempt']
			: 0;
		if ($lastAttempt > 0 && ($now - $lastAttempt) < 10) {
			$hasErrors = true;
			$formErrorMessage = $rateLimitError;
		} else {
			$_SESSION['easy_contact_last_attempt'] = $now;
		}
	}

	if (!$hasErrors) {
		$completeMessage = '<table>';
		$messageDetails = '';
		foreach ($easyForm->field as $varName => $arrValue) {
			$fieldType = $easyForm->field[$varName]['type'];
			$label = isset($easyForm->field[$varName]['labelName'])
				? easyContactEscape($easyForm->field[$varName]['labelName'])
				: '';

			if ($fieldType === 'textarea') {
				$value = easyContactEscape($easyForm->field[$varName]['value']);
				$messageDetails .= '<br><h2>' . $label . ':</h2>' . nl2br($value) . '<br>';
			} elseif (!in_array($fieldType, array('file', 'html'), true) &&
				!in_array($varName, array('captcha', 'email', 'subject'), true)) {
				$value = $fieldType === 'checkbox'
					? implode(', ', $easyForm->field[$varName]['value'])
					: $easyForm->field[$varName]['value'];
				$completeMessage .= '<tr><td><b>' . $label .
					'</b></td><td><span style="margin-left:15px;">' .
					easyContactEscape($value) . '</span></td></tr>';
			}
		}
		$completeMessage .= '</table>' . $messageDetails;

		$userEmail = $easyForm->field['email']['value'];
		$userName = isset($easyForm->field['fullname']['value'])
			? easyContactCleanHeader($easyForm->field['fullname']['value'])
			: '';
		$senderAddress = $smtpEnable && filter_var($smtpUsername, FILTER_VALIDATE_EMAIL)
			? $smtpUsername
			: $mailFrom;

		$phpMailer->setFrom($senderAddress, 'Acústica Spectrum');
		$phpMailer->addReplyTo($userEmail, $userName);
		$phpMailer->addAddress($smtpEnable ? $smtpUsername : $yourEmail);
		$phpMailer->Subject = $subject !== '' ? $subject : $defaultSubject;
		$phpMailer->Body = $completeMessage;

		if ($easyForm->hasFileUpload) {
			foreach ($easyForm->field as $varName => $arrValue) {
				if ($easyForm->field[$varName]['type'] === 'file' &&
					!empty($easyForm->field[$varName]['value']) &&
					$easyForm->field[$varName]['value']['error'] === UPLOAD_ERR_OK) {
					$attachmentName = basename($easyForm->field[$varName]['value']['name']);
					$phpMailer->addAttachment(
						$easyForm->field[$varName]['value']['tmp_name'],
						$attachmentName
					);
				}
			}
		}

		$mailSent = false;
		try {
			$mailSent = getenv('CONTACT_DISABLE_DELIVERY') === '1' ? false : $phpMailer->send();
		} catch (Exception $exception) {
			$mailSent = false;
		}

		if ($mailSent) {
			if ($autoResponder) {
				try {
					$smtpMailResponder->addAddress($userEmail);
					$smtpMailResponder->Subject = $respondSubject;
					$smtpMailResponder->Body = nl2br($respondMessage);
					$smtpMailResponder->send();
				} catch (Exception $exception) {
					/* The main message was delivered; autoresponder failure is non-fatal. */
				}
			}

			$successSent = true;
			$_SESSION['easy_contact_csrf'] = easyContactGenerateToken();
			if ($enableRedirection) {
				header('Location: ' . $redirectToURL, true, 303);
				exit;
			}
		} else {
			$formErrorMessage = $sendError;
			error_log('EasyContact: main message delivery failed.');
		}
	}
}
