<?php
require_once __DIR__.'/config.php';

// Отдаёт вложение по part=... или по cid=...
$email  = $_GET['email'] ?? '';
$pass   = $_GET['password'] ?? '';
$uid    = isset($_GET['uid']) ? (int)$_GET['uid'] : 0;
$folder = $_GET['folder'] ?? 'INBOX';
$part   = $_GET['part'] ?? null;
$cidReq = isset($_GET['cid']) ? trim((string)$_GET['cid'], '<>') : null;

if ($email === '' || $pass === '' || $uid <= 0) {
  http_response_code(400); echo 'missing params'; exit;
}

$mbox = @imap_open('{'.IMAP_HOST.':'.IMAP_PORT.IMAP_FLAGS.'}'.$folder, $email, $pass);
if (!$mbox) { http_response_code(401); echo 'IMAP: '.imap_last_error(); exit; }

$structure = imap_fetchstructure($mbox, (string)$uid, FT_UID);
if (!$structure) { imap_close($mbox); http_response_code(404); echo 'not found'; exit; }

function part_mime($p) {
  static $types = ['TEXT','MULTIPART','MESSAGE','APPLICATION','AUDIO','IMAGE','VIDEO','OTHER'];
  $type = $types[$p->type] ?? 'OTHER';
  $sub  = strtoupper($p->subtype ?? '');
  return $type.'/'.$sub;
}
function param_val($p, $key) {
  $key = strtolower($key);
  foreach (['parameters','dparameters'] as $bag) {
    if (!empty($p->$bag)) {
      foreach ($p->$bag as $pp) if (strtolower($pp->attribute) === $key) return $pp->value;
    }
  }
  return null;
}
function find_by_cid($p, $num='1', $cid='') {
  $cid = trim($cid, '<>');
  if (!empty($p->parts)) {
    foreach ($p->parts as $i=>$sp) {
      $found = find_by_cid($sp, $num.'.'.($i+1), $cid);
      if ($found) return $found;
    }
    return null;
  }
  $pCid = trim((string)($p->id ?? ''), '<>');
  if ($pCid && strcasecmp($pCid, $cid) === 0) return [$num,$p];
  return null;
}

// Определяем нужную часть
$targetNum = null; $targetP = null;
if ($cidReq) {
  $found = find_by_cid($structure, '1', $cidReq);
  if ($found) { [$targetNum,$targetP] = $found; }
} elseif ($part) {
  // найти по конкретному номеру
  $segments = explode('.', $part);
  $cur = $structure; $num = '1';
  foreach ($segments as $idx => $seg) {
    if ($idx === 0 && $seg == '1') { /* ok root */ }
    else {
      $i = (int)$seg - 1;
      if (empty($cur->parts[$i])) { $cur = null; break; }
      $cur = $cur->parts[$i];
      $num .= '.'.$seg;
    }
  }
  if ($cur) { $targetNum = $part; $targetP = $cur; }
}
if (!$targetNum || !$targetP) { imap_close($mbox); http_response_code(404); echo 'part not found'; exit; }

// Достаём тело и метаданные
$raw = imap_fetchbody($mbox, (string)$uid, $targetNum, FT_UID);
$enc = (int)($targetP->encoding ?? 0);
if ($enc == ENCBASE64) $raw = base64_decode($raw);
if ($enc == ENCQUOTEDPRINTABLE) $raw = quoted_printable_decode($raw);

$mime = part_mime($targetP);
$name = param_val($targetP, 'filename') ?? param_val($targetP,'name') ?? ('part_'.$targetNum);
$disposition = (stripos($mime,'IMAGE/') === 0) ? 'inline' : 'attachment';

imap_close($mbox);

// Отдаём файл
header('Content-Type: '.($mime ?: 'application/octet-stream'));
header('Content-Disposition: '.$disposition.'; filename="'.addslashes($name).'"');
header('Content-Length: '.strlen($raw));
echo $raw;