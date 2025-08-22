<?php
require_once __DIR__.'/config.php';

$in = json_decode(file_get_contents('php://input'), true) ?? [];
$email = trim($in['email'] ?? '');
if ($email === '') json_error(400, 'email обязателен');

$payload = [$email];

$ch = curl_init(MAILCOW_API_BASE.'/api/v1/delete/mailbox');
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
echo $resp;