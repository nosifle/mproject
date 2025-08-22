<?php
require_once __DIR__.'/config.php';

$email  = $_GET['email'] ?? '';
$pass   = $_GET['password'] ?? '';
$uid    = isset($_GET['uid']) ? (int)$_GET['uid'] : 0;
$folder = $_GET['folder'] ?? 'INBOX';
if ($email === '' || $pass === '' || $uid <= 0) json_error(400, 'email, password, uid обязательны');

$mbox = @imap_open('{'.IMAP_HOST.':'.IMAP_PORT.IMAP_FLAGS.'}'.$folder, $email, $pass);
if (!$mbox) json_error(401, 'IMAP: '.imap_last_error());

$structure = imap_fetchstructure($mbox, (string)$uid, FT_UID);
if (!$structure) { imap_close($mbox); json_error(404, 'Письмо не найдено'); }

function part_mime($p) {
  static $types = ['TEXT','MULTIPART','MESSAGE','APPLICATION','AUDIO','IMAGE','VIDEO','OTHER'];
  $type = $types[$p->type] ?? 'OTHER';
  $sub  = strtoupper($p->subtype ?? '');
  return $type.'/'.$sub;
}
function decode_body($raw, $enc) {
  if ($enc == ENCBASE64) return base64_decode($raw);
  if ($enc == ENCQUOTEDPRINTABLE) return quoted_printable_decode($raw);
  return $raw;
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
function charset_of($p) {
  $cs = param_val($p,'charset');
  return $cs ? strtoupper($cs) : 'UTF-8';
}
function convert_to_utf8($s, $from) {
  $from = strtoupper($from ?: 'UTF-8');
  if ($from === 'DEFAULT') $from = 'UTF-8';
  if ($from === 'UTF-8') return $s;
  $c = @iconv($from, 'UTF-8//IGNORE', $s);
  return $c !== false ? $c : $s;
}

// Рекурсивный разбор частей
$attachments = []; // [ ['part'=>'2.1','name'=>'file.jpg','mime'=>'IMAGE/JPEG','cid'=>'abc@cid'] ... ]
$cidMap      = []; // cid => part number
$htmlParts   = [];
$textParts   = [];

function walk($mbox, $uid, $p, $num='1') {
  global $attachments,$cidMap,$htmlParts,$textParts;
  $mime = part_mime($p);
  $disp = strtolower($p->disposition ?? '');
  $isAttach = ($disp === 'attachment') || ($disp === 'inline' && param_val($p,'filename'));

  if (!empty($p->parts)) {
    foreach ($p->parts as $i=>$sp) walk($mbox, $uid, $sp, $num.'.'.($i+1));
    return;
  }

  $raw = imap_fetchbody($mbox, (string)$uid, $num, FT_UID);
  $raw = decode_body($raw, (int)($p->encoding ?? 0));
  $raw = convert_to_utf8($raw, charset_of($p));

  $cid = trim((string)($p->id ?? ''), '<>');

  if ($isAttach || preg_match('~^(IMAGE|APPLICATION|AUDIO|VIDEO)/~', $mime)) {
    $name = param_val($p, 'filename') ?? param_val($p,'name') ?? ('part_'.$num);
    $attachments[] = ['part'=>$num,'name'=>$name,'mime'=>$mime,'cid'=>$cid ?: null];
    if ($cid) $cidMap[$cid] = $num;
    return;
  }

  if (stripos($mime,'TEXT/HTML') === 0) {
    $htmlParts[] = $raw;
  } elseif (stripos($mime,'TEXT/PLAIN') === 0) {
    $textParts[] = nl2br(htmlspecialchars($raw, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'));
  }
}

walk($mbox, $uid, $structure, '1');

// Выбираем тело: HTML > PLAIN
$body_html = '';
if (!empty($htmlParts))      $body_html = implode('<hr>', $htmlParts);
elseif (!empty($textParts))  $body_html = implode('<hr>', $textParts);
else                         $body_html = '<em>(пустое письмо или неподдерживаемый формат)</em>';

// Заменяем cid:... на URL download.php
if (!empty($cidMap)) {
  $body_html = preg_replace_callback('~src=["\']cid:([^"\']+)["\']~i', function($m) use ($email,$pass,$uid,$folder,$cidMap) {
    $cid = $m[1];
    $url = 'download.php?email='.rawurlencode($email)
        .'&password='.rawurlencode($pass)
        .'&uid='.(int)$uid
        .'&folder='.rawurlencode($folder)
        .'&cid='.rawurlencode($cid);
    return 'src="'.$url.'"';
  }, $body_html);
}

imap_close($mbox);
echo json_encode([
  'success'     => true,
  'html'        => $body_html,
  'attachments' => array_map(function($a) use($email,$pass,$uid,$folder){
    $q = http_build_query([
      'email'=>$email,'password'=>$pass,'uid'=>$uid,'folder'=>$folder,'part'=>$a['part']
    ]);
    return $a + ['url' => 'download.php?'.$q];
  }, $attachments),
], JSON_UNESCAPED_UNICODE);