<?php
// Riceve la cartolina dal sito e la manda per email allo studio. Non salva niente sul server.
declare(strict_types=1);
const A = 'ciao@terzofilare.it';
const DA = 'postmaster@terzofilare.it';

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function campo(string $n, int $max): string {
    $v = $_POST[$n] ?? '';
    if (!is_string($v)) return '';
    $v = trim(preg_replace('/[^\P{C}\n\t]/u', '', str_replace(["\r\n", "\r"], "\n", $v)) ?? '');
    return mb_substr($v, 0, $max);
}
function riga(string $n, int $max): string { return trim(preg_replace('/\s+/u', ' ', campo($n, $max)) ?? ''); }
function fine(int $codice, string $lingua): never {
    http_response_code($codice);
    header('Content-Type: text/html; charset=utf-8');
    $en = $lingua === 'inglese';
    $t = $codice === 200
        ? ($en ? 'Sent, thank you! We will get back to you soon.' : 'Spedita, grazie! Vi rispondiamo presto.')
        : ($en ? 'The postcard could not be sent. Please write to ' . A : 'La cartolina non è partita. Scriveteci a ' . A);
    $su = $en ? ['en.html', 'Back to the site'] : ['index.html', 'Tornate al sito'];
    echo '<!DOCTYPE html><html lang="' . ($en ? 'en' : 'it') . '"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Terzo Filare Studio</title><link rel="stylesheet" href="stile.css"><link rel="stylesheet" href="cosa-facciamo.css"><body class="pagina privacy"><main><h1>Terzo Filare</h1><p>' . $t . '</p><p><a href="' . $su[0] . '">' . $su[1] . '</a></p></main></body></html>';
    exit;
}

$lingua = riga('Lingua', 20);
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { header('Location: index.html', true, 303); exit; }
if (riga('sito', 50) !== '') fine(200, $lingua);           // un programma automatico: si fa finta di niente

$testo = campo('Messaggio', 5000); $nome = riga('Nome', 120); $posto = riga('Posto', 120); $dove = riga('Contatto', 200);
if ($testo === '' || $nome === '' || $dove === '') fine(400, $lingua);

$oggetto = 'Una cartolina da ' . ($posto !== '' ? $posto : $nome);
$corpo = $testo . "\n\n--\nChi: $nome\nDove: $posto\nRecapito: $dove\nPagina: " . ($lingua === 'inglese' ? 'inglese' : 'italiana') . "\n";
$testate = [
    'From' => mb_encode_mimeheader('Cartoline Terzo Filare', 'UTF-8') . ' <' . DA . '>',
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=utf-8',
    'Content-Transfer-Encoding' => 'base64',
];
if (filter_var($dove, FILTER_VALIDATE_EMAIL)) $testate['Reply-To'] = $dove;

$ok = mail(A, mb_encode_mimeheader($oggetto, 'UTF-8', 'B', "\r\n"), chunk_split(base64_encode($corpo)), $testate, '-f' . DA);
fine($ok ? 200 : 500, $lingua);
