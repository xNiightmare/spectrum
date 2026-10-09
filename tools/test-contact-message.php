<?php
/* CLI-only regression test: captures messages in memory and never sends mail. */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$variant = $argv[1] ?? 'general';
if (!in_array($variant, array('general', 'ensayo'), true)) exit(2);
$_SERVER['REQUEST_METHOD'] = 'GET';
require dirname(__DIR__) . ($variant === 'ensayo'
    ? '/ensayo/contacto/easy_contact/inc/config.php'
    : '/contacto/easy_contact/inc/config.php');

class CapturedContactMessage
{
    public $Body = '';
    public $Subject = '';
    public $replyTo = '';
    public $sent = false;
    public function setFrom($address, $name) {}
    public function addReplyTo($address, $name) { $this->replyTo = $address; }
    public function addAddress($address) {}
    public function send() { $this->sent = true; return true; }
}
$phpMailer = new CapturedContactMessage();
$autoResponder = false;
$enableRedirection = false;
putenv('CONTACT_DISABLE_DELIVERY=0'); // The real mailer has been replaced above.
$_SERVER['REQUEST_METHOD'] = 'POST';
$_SERVER['CONTENT_TYPE'] = 'application/x-www-form-urlencoded';
$_POST = array(
    'csrf_token' => $_SESSION['easy_contact_csrf'],
    'company_website' => '', 'privacy' => '1',
    'fullname' => 'Prueba local', 'company' => 'Empresa de prueba',
    'email' => 'cliente+consulta@example.invalid',
    'telephone' => '5555555555', 'subject' => 'Consulta de prueba',
    'service' => 'Control de ruido', 'message' => 'Texto <script>sin ejecutar</script>'
);
$_SERVER['CONTENT_LENGTH'] = strlen(http_build_query($_POST));
require dirname(__DIR__) . '/contacto/easy_contact/inc/process.php';
if (!$phpMailer->sent || !$successSent
    || strpos($phpMailer->Body, 'Correo electrónico') === false
    || strpos($phpMailer->Body, $_POST['email']) === false
    || $phpMailer->replyTo !== $_POST['email']
    || strpos($phpMailer->Body, '&lt;script&gt;') === false
    || strpos($phpMailer->Body, '<script>') !== false) {
    fwrite(STDERR, "FAIL: contact message content or Reply-To\n");
    exit(1);
}
echo "PASS ($variant): visible email, Reply-To and escaped content; no mail sent.\n";
