<?php
require_once __DIR__.'/config.php';

$in = json_decode(file_get_contents('php://input'), true) ?? [];
$local    = trim($in['local_part'] ?? '');
$domain   = trim($in['domain'] ?? '');
$password = (string)($in['password'] ?? '');

if ($local === '' || $domain === '' || $password === '') {
  json_error(400, 'local_part, domain, password обязательны');
}

$payload = [
  'active'      => '1',
  'local_part'  => $local,
  'domain'      => $domain,
  'name'        => '',
  'quota'       => 1024, // MB
  'password'    => $password,
  'password2'   => $password,
  'force_pw_update' => '0',
];

$ch = curl_init(MAILCOW_API_BASE.'/api/v1/add/mailbox');
curl_setopt_array($ch, [
  CURLOPT_RETURNTRANSFER => true,
  CURLOPT_POST           => true,
  CURLOPT_HTTPHEADER     => ['X-API-Key: '.MAILCOW_API_KEY, 'Content-Type: application/json'],
  CURLOPT_POSTFIELDS     => json_encode($payload, JSON_UNESCAPED_UNICODE),
]);
$resp = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err  = curl_error($ch);
curl_close($ch);

if ($resp === false) json_error(500, 'curl: '.$err);
http_response_code($code);
echo $resp; // Mailcow возвращает подробный JSON