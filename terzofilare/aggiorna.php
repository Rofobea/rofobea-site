<?php
// Aggiorna le pagine del sito prendendole dalla cartella terzofilare/pubblicato del repo.
// Scrive solo i file elencati in elenco.json e non cancella mai niente. I file PHP e .htaccess non li tocca.
// I dati personali stanno in dati.php, solo sul server.
declare(strict_types=1);
const DA_DOVE = 'https://raw.githubusercontent.com/Rofobea/rofobea-site/claude/project-thread-cl7pau/terzofilare/pubblicato/';
const TIPI = ['html', 'css', 'js', 'svg', 'webp', 'jpg', 'png', 'woff2', 'txt', 'xml'];

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex');

function fine(int $codice, string $t): never { http_response_code($codice); echo $t, "\n"; exit; }
function prendi(string $nome): string {
    $c = curl_init((getenv('DA_DOVE_PROVA') ?: DA_DOVE) . $nome);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_FOLLOWLOCATION => false]);
    $r = curl_exec($c); $ok = curl_getinfo($c, CURLINFO_RESPONSE_CODE) === 200; curl_close($c);
    if (!$ok || !is_string($r)) fine(502, 'Non riesco a scaricare ' . $nome . '. Sito non toccato.');
    return $r;
}

$blocco = fopen(__FILE__, 'r');
if (!$blocco || !flock($blocco, LOCK_EX | LOCK_NB)) fine(429, 'Un aggiornamento è già in corso.');
set_time_limit(120);

$elenco = json_decode(prendi('elenco.json'), true);
if (!is_array($elenco) || !is_string($elenco['versione'] ?? null) || !is_array($elenco['file'] ?? null) || !$elenco['file']) fine(502, 'Elenco non valido. Sito non toccato.');
$v = __DIR__ . '/versione.txt';
if (is_file($v) && trim((string) file_get_contents($v)) === $elenco['versione']) fine(200, 'Già aggiornato, versione ' . $elenco['versione']);

$dati = is_file(__DIR__ . '/dati.php') ? require __DIR__ . '/dati.php' : [];
$pronti = [];
foreach ($elenco['file'] as $nome => $impronta) {                // prima si scarica e si controlla tutto
    if (!preg_match('/^[A-Za-z0-9][A-Za-z0-9_-]*\.([a-z0-9]+)$/', (string) $nome, $m) || !in_array($m[1], TIPI, true)) fine(502, 'Nome non ammesso. Sito non toccato.');
    $c = prendi($nome);
    if (!is_string($impronta) || !hash_equals($impronta, hash('sha256', $c))) fine(503, 'Aspetta cinque minuti e riprova: ' . $nome . ' non è ancora arrivato. Sito non toccato.');
    if ($m[1] === 'html') {
        foreach ($dati as $k => $x) $c = str_replace('<span class="manca">' . $k . '</span>', htmlspecialchars($x, ENT_NOQUOTES), $c);
        if (str_contains($c, 'class="manca"')) fine(500, 'Mancano dei dati in ' . $nome . '. Sito non toccato.');
    }
    $pronti[$nome] = $c;
}
$n = 0;
foreach ($pronti as $nome => $c) {                               // poi si scrive, un file intero alla volta
    $f = __DIR__ . '/' . $nome;
    if (is_file($f) && file_get_contents($f) === $c) continue;
    if (file_put_contents($f . '.nuovo', $c) !== strlen($c) || !rename($f . '.nuovo', $f)) fine(500, 'Non riesco a scrivere ' . $nome);
    $n++;
}
file_put_contents($v, $elenco['versione'] . "\n");
fine(200, 'Aggiornato alla versione ' . $elenco['versione'] . ': ' . $n . ' file cambiati.');
