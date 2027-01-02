# Fa le pagine inglesi da quelle italiane. Si cambia l'italiano, si aggiorna qui la riga, si rilancia: python3 traduci.py
# Se un testo italiano non ha la sua traduzione si ferma e dice quale.
import re, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PAGINE = {'index.html': 'en.html', 'cosa-facciamo.html': 'what-we-do.html', 'privacy.html': 'privacy-en.html'}
UGUALI = {'rofobea.com', '© 2027 Terzo Filare Studio', 'Terzo Filare Studio', 'IT', 'EN', 'NO', 'NL', 'Email', 'ciao@terzofilare.it', 'Coming soon', 'UX design', 'UI design', 'SEO', 'Hosting', 'Newsletter', 'Privacy', 'English', 'da inserire', 'Websites', 'and', 'photos', 'for', 'hosts', 'winemakers'}
T = {
# testata, menu, piede
'Vai a cosa facciamo': 'Skip to what we do', 'Terzo Filare Studio, torna all’inizio': 'Terzo Filare Studio, back to the start', 'Vai ai servizi': 'Skip to our services', 'Principale': 'Main', 'Cosa facciamo': 'What we do', 'Progetti': 'Projects', 'Contatti': 'Contact', 'Giorno': 'Day', 'Sera': 'Evening',
'Terzo Filare Studio, siti web e fotografie tra Monferrato, Langhe e Roero': 'Terzo Filare Studio, websites and photography in Monferrato, Langhe and Roero',
'Qui niente cookie, solo uva.': 'No cookies here, only grapes.', 'P. IVA': 'VAT no. (Italy)',
# prima pagina
'Siti web per agriturismi, B&amp;B e cantine, Monferrato, Langhe e Roero | Terzo Filare Studio': 'Websites for farm stays, B&amp;Bs and wineries, Monferrato, Langhe and Roero | Terzo Filare Studio',
'Siti web su misura e fotografie per agriturismi, cantine, B&amp;B e trattorie di Monferrato, Langhe e Roero, tra Asti, Alessandria e Cuneo. Veniamo a trovarvi, scattiamo le foto e disegniamo il sito.': 'Bespoke websites and photography for farm stays, wineries, B&amp;Bs and trattorias in Monferrato, Langhe and Roero, Piedmont, Italy. We come and visit, take the photos and design the site.',
'Siti web e fotografie per agriturismi, B&amp;B e cantine di Monferrato, Langhe e Roero.': 'Websites and photography for farm stays, B&amp;Bs and wineries in Monferrato, Langhe and Roero.',
'Per agriturismi, cantine, B&amp;B e trattorie di Monferrato, Langhe e Roero.': 'For farm stays, wineries, B&amp;Bs and trattorias in Monferrato, Langhe and Roero.',
'Parliamone': 'Let’s talk', 'La vostra cascina': 'Your farmhouse', 'Svegliarsi tra le vigne': 'Waking up among the vines', 'Svegliarsi': 'Waking up', 'tra le vigne': 'among the vines', 'Cenare sotto': 'Dinner under', 'le stelle': 'the stars', 'Chiamate': 'Call us',
'Il sito': 'The website',
'Chi vi cerca ha il telefono in mano. Deve capire subito dove siete, che cosa offrite e come contattarvi. Ogni sito lo disegniamo da zero.': 'People look for you with a phone in their hand. They need to see straight away where you are, what you offer and how to reach you. We design every site from scratch.',
'Come lavoriamo': 'How we work',
'Veniamo a trovarvi': 'We come and see you', 'Giriamo il posto insieme e ci facciamo raccontare come lavorate.': 'We walk around the place together, and you tell us how you work.',
'Scattiamo le foto': 'We take the photos', 'Le camere, i filari, la tavola, quando la luce è quella giusta.': 'The rooms, the vines, the table, when the light is right.',
'Ci mettiamo al lavoro': 'We get to work', 'Disegniamo il sito e scriviamo i testi, pensando anche a chi vi cerca su Google.': 'We design the site and write the words, with people searching on Google in mind too.',
'Controlliamo tutto': 'We check everything', 'Il sito va online e sistemiamo anche la vostra scheda su Google Maps.': 'The site goes live, and we tidy up your Google Maps listing as well.',
'Un servizio fotografico completo': 'A full photo shoot',
'Fotografiamo la vigna, la tavola apparecchiata, le camere, la cantina. Lavoriamo da anni sui set di pubblicità, moda e lifestyle. Ma siamo di qui, e la campagna è quella che ci piace di più.': 'We photograph the vineyard, the table laid for dinner, the rooms, the cellar. We have worked on advertising, fashion and lifestyle shoots for years. But we are from here, and the countryside is what we love most.',
'Provate: inquadrate un disegno, oppure toccatelo, e diventa una foto a colori.': 'Try it: point the camera at a drawing, or tap it, and it turns into a colour photo.',
'Scattate': 'Take a photo', 'Tutto a colori': 'All in colour', 'La vigna': 'The vineyard', 'La tavola': 'The table', 'La camera': 'The bedroom', 'La cantina': 'The cellar',
'Ogni posto ha il suo stile': 'Every place has its own style',
'Questa pagina è un po’ giocosa, come noi. Il vostro sito può essere tutt’altro: toccate una parola.': 'This page is a little playful, like us. Your site can be something else entirely: tap a word.',
'Elegante': 'Elegant', 'Sobrio': 'Simple', 'Radicale': 'Radical', 'Giocoso': 'Playful',
'Personalizzate il vostro sito': 'Make your site your own', 'Accendete quello che vi serve e guardate come cambia il sito.': 'Switch on what you need and watch the site change.',
'Le foto scattate da noi': 'Photos taken by us', 'In inglese, norvegese, olandese': 'In Italian, Norwegian, Dutch', 'Prenotare su WhatsApp': 'Booking on WhatsApp', 'Tutto quello che facciamo, e per chi': 'Everything we do, and who for',
'I nostri progetti': 'Our projects',
'Stiamo lavorando ai primi siti e presto li troverete qui. Nel frattempo toccate il boschetto: arriva la farfalla, e la lepre la insegue.': 'We are working on our first sites and you will find them here soon. In the meantime, tap the little wood: a butterfly turns up, and the hare chases it.',
'Il terzo filare è per voi': 'The third row is for you', 'È ancora vuoto. Toccate la terra e ci cresce una vite.': 'Terzo filare means “third row”, and this one is still empty. Tap the soil and a vine will grow.',
'Piantate una vite': 'Plant a vine',
'Poi mandateci una cartolina: dove siete, che cosa fate e se avete già un sito. Bastano due righe, e vi prepariamo un preventivo senza impegno. Oppure scriveteci qui:': 'Then send us a postcard: where you are, what you do and whether you already have a site. A couple of lines will do, and we will put together a quote with no obligation. Or write to us here:',
'Lasciate vuoto:': 'Leave empty:', 'Raccontateci il vostro posto': 'Tell us about your place', 'Siamo un agriturismo con quattro camere…': 'We run a farm stay with four rooms…',
'Chi siete': 'Your name', 'Dove siete': 'Where you are', 'Email o telefono per rispondervi': 'Email or phone, so we can reply', 'Spedite': 'Send', 'In viaggio…': 'On its way…', 'Spedita': 'Sent',
'Usiamo questi dati solo per rispondervi.': 'We use these details only to reply to you.', 'Informativa privacy': 'Privacy notice',
# cosa facciamo
'Cosa facciamo: siti web e foto per agriturismi, cantine e B&amp;B | Terzo Filare Studio': 'What we do: websites and photos for farm stays, wineries and B&amp;Bs | Terzo Filare Studio',
'Siti web su misura, fotografie, scheda Google e social per agriturismi, cantine, B&amp;B, trattorie e piccoli produttori di Monferrato, Langhe e Roero, tra Asti, Alessandria e Cuneo.': 'Bespoke websites, photography, Google listings and social media for farm stays, wineries, B&amp;Bs, trattorias and small producers in Monferrato, Langhe and Roero, Piedmont, Italy.',
'Cosa facciamo, Terzo Filare Studio': 'What we do, Terzo Filare Studio',
'Siti web, fotografie e scheda Google per chi ospita, cucina e produce tra Monferrato, Langhe e Roero.': 'Websites, photography and Google listings for people who host, cook and make things in Monferrato, Langhe and Roero.',
'Siti web e fotografie per agriturismi, cantine, B&amp;B, trattorie e piccoli produttori di Monferrato, Langhe e Roero.': 'Websites and photography for farm stays, wineries, B&amp;Bs, trattorias and small producers in Monferrato, Langhe and Roero.',
'Il sito web': 'The website',
'Disegnato da zero per voi. Elegante, sobrio, radicale o giocoso come questo: lo stile lo scegliamo insieme. Si apre in fretta e si legge bene dal telefono. Se vi serve, lo facciamo anche in inglese, norvegese, olandese e in altre lingue.': 'Designed for you from scratch. Elegant, simple, radical or playful like this one: we choose the style together. It opens quickly and reads well on a phone. If you need it, we also make it in Italian, English, Norwegian, Dutch and other languages.',
'Facile da&nbsp;usare': 'Easy to&nbsp;use', 'Chi arriva sul sito trova subito orari, prezzi e come prenotare.': 'People who visit your site find opening times, prices and how to book right away.',
'Bello e&nbsp;vostro': 'Beautiful, and yours', 'Colori, caratteri e disegni nascono dal vostro posto, non da un modello già pronto.': 'Colours, lettering and drawings come from your place, not from a ready-made template.',
'Le fotografie': 'Photography', 'Veniamo noi a farle: le camere, la tavola, la vigna, la cantina, chi ci lavora. Il giorno e l’ora li scegliamo insieme, secondo la luce. Lavoriamo da anni sui set di pubblicità, moda e lifestyle, e portiamo qui la stessa cura.': 'We come and take them ourselves: the rooms, the table, the vineyard, the cellar, the people who work there. We pick the day and time together, depending on the light. We have worked on advertising, fashion and lifestyle shoots for years, and we bring the same care here.',
'Visibilità': 'Being visible', 'Scriviamo i testi pensando a che cosa cerca la gente su Google, e sistemiamo la vostra scheda su Google Maps: foto, orari, telefono, indicazioni.': 'We write with what people search for on Google in mind, and we tidy up your Google Maps listing: photos, opening times, phone, directions.',
'Contenuti e&nbsp;social': 'Content and social media', 'Su richiesta, anche quando il sito è già online. Decidiamo insieme che cosa raccontare mese per mese, poi prepariamo foto e testi per Instagram e Facebook. Li pubblichiamo noi, o ve li diamo pronti. Se avete ospiti e clienti affezionati, curiamo anche la newsletter: il vino nuovo, la vendemmia, le date libere.': 'On request, even once the site is live. We decide together what to talk about month by month, then prepare photos and words for Instagram and Facebook. We post them, or hand them over ready to go. If you have guests and customers who keep coming back, we look after the newsletter too: the new wine, the harvest, the free dates.',
'Per chi lavoriamo': 'Who we work for', 'Toccate un posto e andiamo a vederlo.': 'Tap a place and we’ll go and see it.', 'Tutto il paese': 'The whole village', 'B&amp;B': 'B&amp;Bs', 'Trattorie': 'Trattorias', 'Produttori': 'Producers',
'Quanto costa?': 'How much does it cost?', 'Dipende dalle pagine, dalle foto e dalle lingue che vi servono. Raccontateci il vostro posto e vi prepariamo un preventivo, senza impegno.': 'It depends on the pages, photos and languages you need. Tell us about your place and we will put together a quote, with no obligation.', 'Chiedete un preventivo': 'Ask for a quote',
'Agriturismi': 'Farm stays', 'Camere, tavola, vigna, magari la piscina: c’è tanto da raccontare. Lo mettiamo in ordine, stagione per stagione, così chi vuole venire si orienta in un minuto e vi chiede una data.': 'Rooms, food, vines, perhaps a pool: there is a lot to tell. We set it out season by season, so people who want to come can find their way around in a minute and ask you for a date.',
'Cantine': 'Wineries', 'Raccontiamo i vini e chi li fa. In primo piano mettiamo le visite: in che giorni, quanto durano, in che lingue e a chi telefonare.': 'We tell the story of the wines and the people who make them. Visits go up front: which days, how long they last, in which languages and who to call.',
'B&amp;B e case vacanza': 'B&amp;Bs and holiday homes', 'Le camere viste bene, la colazione, che cosa c’è intorno e come si arriva. Così chi vi trova sui portali può cercarvi per nome e scrivere direttamente a voi.': 'The rooms shown properly, breakfast, what is nearby and how to get there. That way, people who find you on booking portals can look you up by name and write straight to you.',
'Trattorie e ristoranti': 'Trattorias and restaurants', 'Il menu che si legge dal telefono senza scaricare niente, gli orari giusti, il numero da toccare per prenotare. E gli agnolotti fotografati come meritano.': 'A menu you can read on your phone without downloading anything, the right opening times, a number to tap to book. And agnolotti photographed the way they deserve.',
'Piccoli produttori': 'Small producers', 'Nocciole, miele, formaggi, conserve. Facciamo vedere come lavorate, che cosa c’è in ogni stagione e dove si compra: da voi, al mercato, in bottega.': 'Hazelnuts, honey, cheese, preserves. We show how you work, what there is in each season and where to buy it: from you, at the market, in the shop.',
'In parole semplici': 'In plain words', 'I termini che sentirete da noi. Toccatene uno.': 'The terms you will hear from us. Tap one.',
'Dominio': 'Domain', 'Il vostro indirizzo su internet, come terzofilare.it. Si rinnova ogni anno e resta intestato a voi.': 'Your address on the internet, like terzofilare.it. It is renewed every year and stays in your name.',
'Il posto dove abita il sito, acceso giorno e notte. Senza, l’indirizzo c’è ma la casa no.': 'The place where the site lives, on day and night. Without it, there is an address but no house.',
'Scrivere e costruire il sito in modo che Google capisca chi siete, dove siete e che cosa offrite.': 'Writing and building the site so that Google understands who you are, where you are and what you offer.',
'Scheda Google': 'Google listing', 'Il riquadro che esce quando vi cercano su Google o su Maps: foto, orari, telefono, strada per arrivare.': 'The box that appears when people look for you on Google or Maps: photos, opening times, phone, directions.',
'Una lettera via email a chi ha chiesto di riceverla, per esempio quando esce il vino nuovo.': 'A letter by email to people who asked for it, for example when the new wine is out.',
'Cookie': 'Cookies', 'Piccoli file che un sito lascia nel vostro telefono o computer. Alcuni seguono chi naviga, e per quelli serve chiedere il permesso.': 'Small files a site leaves on your phone or computer. Some of them track people, and those need permission.',
'E se fate altro?': 'And if you do something&nbsp;else?', 'Una macelleria, un elettrauto, uno studio: se vi serve un sito fatto bene, scriveteci lo stesso.': 'A butcher’s, a garage, a practice: if you need a site done well, do write to us.',
'Un sito fatto da noi:': 'A site we made:', 'E se siete artisti?': 'And if you are an artist?', 'Il sito diventa la vostra galleria, aperta anche di notte: le opere grandi, le prossime mostre, un modo semplice per scrivervi. Lo stile lo prendiamo dai vostri lavori.': 'The site becomes your gallery, open at night too: your works shown large, the next exhibitions, an easy way to write to you. We take the style from your work.',
'E se siete lontani?': 'And if you are far away?', 'La distanza non ci fa paura, il sito possiamo farlo anche da qui. Per le foto confidiamo nelle vostre doti fotografiche, e vi diciamo noi che cosa inquadrare.': 'Distance doesn’t scare us, we can make your site from here. For the photos we trust your photography skills, and we tell you what to frame.',
# privacy
'Informativa privacy | Terzo Filare Studio': 'Privacy notice | Terzo Filare Studio', 'In breve: usiamo i vostri dati solo per rispondervi.': 'In short: we use your details only to reply to you.',
'Chi tratta i dati': 'Who handles your data', 'Il titolare è': 'The data controller is', 'nome e cognome da inserire': 'nome e cognome da inserire', ', che lavora con il nome Terzo Filare Studio,': ', working under the name Terzo Filare Studio,', 'indirizzo da inserire': 'indirizzo da inserire', '. Per qualsiasi domanda:': '. For any question:',
'Quali dati, e perché': 'Which data, and why',
'Quelli che scrivete voi nella cartolina o in un’email: nome, posto, recapito e messaggio. Li usiamo solo per rispondervi e, se volete, prepararvi una proposta. La base giuridica è la vostra richiesta (articolo 6, paragrafo 1, lettera b del Regolamento UE 2016/679). Senza un recapito non possiamo rispondervi; il resto potete anche non scriverlo.': 'What you write in the postcard or in an email: name, place, contact details and message. We use it only to reply and, if you wish, to prepare a proposal. The legal basis is your request (Article 6(1)(b) of Regulation (EU) 2016/679). Without contact details we cannot reply; the rest is up to you.',
'Li leggiamo solo noi, passano dal servizio che ospita il sito e la posta e non li diamo a nessun altro.': 'Only we read it, it passes through the service that hosts the site and our email, and we do not give it to anyone else.',
'Per quanto li teniamo': 'How long we keep it', 'Se non iniziamo a lavorare insieme, li cancelliamo entro 12 mesi dall’ultimo messaggio. Se diventate clienti, li teniamo per la durata del lavoro e per il tempo che la legge chiede per i documenti fiscali.': 'If we do not start working together, we delete it within 12 months of the last message. If you become a client, we keep it for as long as the work lasts and for the time the law requires for tax records.',
'I vostri diritti': 'Your rights', 'Potete chiederci di vedere i vostri dati, correggerli, cancellarli, riceverne una copia o limitarne l’uso: basta un’email. Se qualcosa non vi convince, potete fare reclamo al': 'You can ask us to see your data, correct it, delete it, receive a copy or limit its use: an email is enough. If something does not seem right, you can complain to the', 'Garante per la protezione dei dati personali': 'Italian Data Protection Authority (Garante)',
'Il sito non usa cookie e non segue nessuno. Ricorda solo se avete scelto il giorno o la sera, e lo dimentica quando chiudete la pagina. Come ogni sito, chi lo ospita può registrare per poco tempo dati tecnici, come l’indirizzo IP, per farlo funzionare e tenerlo sicuro.': 'The site uses no cookies and tracks no one. It only remembers whether you chose day or evening, and forgets it when you close the page. As with any site, the hosting service may briefly record technical data, such as the IP address, to keep it working and secure.',
'Ultimo aggiornamento: 31 dicembre 2026': 'Last updated: 31 December 2026', '.': '.',
}
# i testi che cambiano mentre si usa la pagina
VIVI = {k: T[k] for k in ('Giorno', 'Sera', 'Svegliarsi tra le vigne', 'Scattate', 'Piantate una vite')}
VIVI.update({'Cenare sotto le stelle': 'Dinner under the stars', 'Fatta': 'Got it', 'Sta crescendo': 'It’s growing', 'Scegliete dove': 'Choose a spot', 'Inquadrate': 'Point and tap'})
F = 'Stiamo lavorando ai primi siti e presto li troverete qui. Nel frattempo toccate il boschetto: arriva la farfalla, e la lepre la insegue.'
VIVI[F] = T[F]; VIVI[F.replace('la farfalla, e la lepre', 'la lucciola, e il tasso')] = T[F].replace('a butterfly turns up, and the hare', 'a firefly turns up, and the badger')
VIVI['frasi'] = [['en', 'Waking up among the vines', 'Call us', 'Book on WhatsApp', 'Dinner under the stars'], ['it', 'Svegliarsi tra le vigne', 'Chiamate', 'Prenotate su WhatsApp', 'Cenare sotto le stelle'], ['no', 'Våkn opp i vinmarken', 'Ring oss', 'Bestill på WhatsApp', 'Middag under stjernene'], ['nl', 'Ontwaken in de wijngaard', 'Bel ons', 'Boek via WhatsApp', 'Dineren onder de sterren']]
SCRITTI = [("'Una cartolina da '", "'Una cartolina (in inglese) da '"), ("'La cartolina sta partendo…'", "'Your postcard is on its way…'"), ("'Spedita, grazie! Vi rispondiamo al recapito che ci avete lasciato.'", "'Sent, thank you! We will reply to the contact you left us.'"),
  ("'La cartolina non è partita da qui: si apre la vostra email già scritta, manca solo Invia. Se non si apre niente, scriveteci a ciao@terzofilare.it.'", "'The postcard did not leave from here: your email app opens with it already written, just press Send. If nothing opens, write to us at ciao@terzofilare.it.'")]
def spezza(parola, var): return ''.join('<i style="--%s:%d">%s</i>' % (var, i, l) for i, l in enumerate(parola))
def onda(testo): return ''.join('<b></b>' if l == ' ' else '<span>%s</span>' % l for l in testo)
mancano = []
def tr(s):
    n = s.strip()
    if len(n) < 3 and n not in T or n in UGUALI or not re.search('[A-Za-zÀ-ú]', n): return s
    if n not in T: mancano.append(n); return s
    return s.replace(n, T[n])
for it, en in PAGINE.items():
    h = open(it, encoding='utf-8').read()
    def cambia(a, b, n=1):
        global h
        assert h.count(a) == n, (it, h.count(a), a[:80]); h = h.replace(a, b)
    if it == 'index.html':
        h, n = re.subn(r'<h1>.*?</h1>', '<h1>' + '<i style="--i:0">Websites</i> <br class="t"><i style="--i:1">and</i> <i style="--i:2">photos</i> <br class="t"><br class="c"><i style="--i:3">for</i> <i style="--i:4">hosts</i> <i style="--i:5">and</i> <br class="t"><i style="--i:6">winemakers</i>' + '</h1>', h, count=1, flags=re.S); assert n == 1
        for p in ('Elegante', 'Sobrio', 'Radicale', 'Giocoso'): cambia(spezza(p, 'k'), spezza(T[p], 'k'))
        cambia('<u>IT</u><u class="qui">EN</u>', '<u>EN</u><u class="qui">IT</u>'); cambia('name="Lingua" value="italiano"', 'name="Lingua" value="inglese"')
        for a, b in SCRITTI: cambia(a, b)
    if it == 'cosa-facciamo.html': cambia(onda('Cosa facciamo'), onda('What we do'))
    pezzi = re.split(r'(<(script|style)\b.*?</\2>|<!--.*?-->)', h, flags=re.S); out = []; k = 0
    while k < len(pezzi):
        t = pezzi[k]
        t = re.sub(r'(<[^>]*>)|([^<]+)', lambda m: re.sub(r'((?:aria-label|placeholder|content)=")([^"]*)(")', lambda q: q.group(1) + (q.group(2) if q.group(2) in ('it_IT', 'website', 'noindex') or re.match('width=|#', q.group(2)) else tr(q.group(2))) + q.group(3), m.group(1)) if m.group(1) else tr(m.group(2)), t); out.append(t)
        if k + 1 < len(pezzi): out.append(pezzi[k + 1])
        k += 3
    h = ''.join(out)
    cambia('<html lang="it">', '<html lang="en">'); h = h.replace('it_IT', 'en_GB')
    h = re.sub(r'<a (class="lingua" )?href="[^"]*" lang="en" hreflang="en">English</a>', lambda m: '<a %shref="%s" lang="it" hreflang="it">Italiano</a>' % (m.group(1) or '', it), h)
    for a, b in PAGINE.items(): h = re.sub(r'(<a (?![^>]*hreflang)[^>]*href=")' + re.escape(a), r'\g<1>' + b, h)
    if it != 'privacy.html': cambia('<link rel="icon"', '<script>window.testi = ' + json.dumps(VIVI, ensure_ascii=False) + ';</script>\n<link rel="icon"')
    open(en, 'w', encoding='utf-8').write(h.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- fatta da traduci.py: non modificare a mano -->', 1))
assert not mancano, 'Senza traduzione: ' + ' | '.join(mancano)
print('fatte:', ', '.join(PAGINE.values()))
