<?php
require_once __DIR__.'/config.php';

$email  = $_GET['email'] ?? '';
$pass   = $_GET['password'] ?? '';
$folder = $_GET['folder'] ?? 'INBOX';

if ($email === '' || $pass === '') json_error(400, 'email и password обязательны');

$mbox = @imap_open('{'.IMAP_HOST.':'.IMAP_PORT.IMAP_FLAGS.'}'.$folder, $email, $pass);
if (!$mbox) json_error(401, 'IMAP: '.imap_last_error());

$uids = imap_search($mbox, 'ALL', SE_UID) ?: [];
$uids = array_reverse($uids); // от новых к старым
$uids = array_slice($uids, 0, 200);

function decode_header_str($str) {
  $out = '';
  foreach (imap_mime_header_decode($str ?? '') as $p) {
    $charset = strtoupper($p->charset ?? 'UTF-8');
    if ($charset === 'DEFAULT') $charset = 'UTF-8';
    $out .= iconv($charset, 'UTF-8//IGNORE', $p->text);
  }
  return $out;
}

$res = [];
foreach ($uids as $uid) {
  $ov = imap_fetch_overview($mbox, (string)$uid, FT_UID)[0] ?? null;
  if (!$ov) continue;
  $from = $ov->from ?? '';
  $seen = isset($ov->seen) ? (bool)$ov->seen : false;
  $res[] = [
    'uid'     => (string)$uid,
    'subject' => decode_header_str($ov->subject ?? '(no subject)'),
    'from'    => decode_header_str($from),
    'date'    => $ov->date ?? '',
    'seen'    => $seen,
  ];
}

imap_close($mbox);
echo json_encode($res, JSON_UNESCAPED_UNICODE);