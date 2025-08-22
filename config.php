<?php
// /var/www/demo/config.php
declare(strict_types=1);

// Базовые константы
const MAILCOW_API_BASE = 'https://mail.x69x.fun';               // nginx-mailcow с HTTPS
const MAILCOW_API_KEY  = '225AA4-9BF295-96E1DD-A3EF21-F60935';         // ВСТАВЬ СВОЙ КЛЮЧ

const IMAP_HOST  = 'mail.x69x.fun';
const IMAP_PORT  = 993;
const IMAP_FLAGS = '/imap/ssl'; // если самоподписанный, добавь: /novalidate-cert

// CORS для фронта
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

// JSON — по умолчанию
if (!headers_sent()) header('Content-Type: application/json; charset=utf-8');

// Утилиты
function json_error(int $code, string $msg): void {
  http_response_code($code);
  echo json_encode(['success'=>false,'error'=>$msg], JSON_UNESCAPED_UNICODE);
  exit;
}
function json_ok(array $data=[]): void {
  echo json_encode(['success'=>true] + $data, JSON_UNESCAPED_UNICODE);
  exit;
}
