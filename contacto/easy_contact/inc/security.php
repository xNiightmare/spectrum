<?php

/* Shared security bootstrap for both public contact forms. */

$easyContactIsHttps =
	(!empty($_SERVER['HTTPS']) && strtolower($_SERVER['HTTPS']) !== 'off') ||
	(isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && strtolower($_SERVER['HTTP_X_FORWARDED_PROTO']) === 'https');

ini_set('session.use_strict_mode', '1');
ini_set('session.cookie_httponly', '1');
ini_set('session.cookie_samesite', 'Lax');
if ($easyContactIsHttps) {
	ini_set('session.cookie_secure', '1');
}

if (!headers_sent()) {
	header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
	header('Pragma: no-cache');
}

if (function_exists('session_status')) {
	if (session_status() !== PHP_SESSION_ACTIVE) {
		session_start();
	}
} elseif (session_id() === '') {
	session_start();
}

/* PHP versions before 7.3 ignore session.cookie_samesite. */
if (!headers_sent() && session_id() !== '' && !ini_get('session.cookie_samesite')) {
	setcookie(
		session_name(),
		session_id(),
		0,
		'/; SameSite=Lax',
		'',
		$easyContactIsHttps,
		true
	);
}

function easyContactGenerateToken()
{
	if (function_exists('random_bytes')) {
		try {
			return bin2hex(random_bytes(32));
		} catch (Exception $exception) {
			/* Fall through for older or restricted PHP installations. */
		}
	}
	if (function_exists('openssl_random_pseudo_bytes')) {
		$bytes = openssl_random_pseudo_bytes(32);
		if ($bytes !== false) {
			return bin2hex($bytes);
		}
	}
	return hash('sha256', uniqid(mt_rand(), true));
}

function easyContactHashEquals($known, $provided)
{
	if (!is_string($known) || !is_string($provided)) {
		return false;
	}
	if (function_exists('hash_equals')) {
		return hash_equals($known, $provided);
	}
	if (strlen($known) !== strlen($provided)) {
		return false;
	}
	$result = 0;
	for ($index = 0, $length = strlen($known); $index < $length; $index++) {
		$result |= ord($known[$index]) ^ ord($provided[$index]);
	}
	return $result === 0;
}

function easyContactEscape($value)
{
	return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

function easyContactCleanHeader($value)
{
	return trim(preg_replace('/[\r\n]+/', ' ', (string) $value));
}

if (empty($_SESSION['easy_contact_csrf'])) {
	$_SESSION['easy_contact_csrf'] = easyContactGenerateToken();
}
