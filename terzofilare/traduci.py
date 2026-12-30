# Fa le pagine inglesi da quelle italiane. Si cambia l'italiano, si aggiorna qui la riga, si rilancia: python3 traduci.py
# Se un testo italiano non ha la sua traduzione si ferma e dice quale.
import re, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
PAGINE = {'index.html': 'en.html', 'cosa-facciamo.html': 'what-we-do.html', 'privacy.html': 'privacy-en.html'}
UGUALI = {'© 2027 Terzo Filare Studio', 'Terzo Filare Studio', 'IT', 'EN', 'NO', 'NL', 'Email', 'ciao@terzofilare.it', 'Coming soon', 'UX design', 'UI design', 'SEO', 'Hosting', 'Newsletter', 'Privacy', 'English', 'da inserire', 'Websites', 'and', 'photos', 'for', 'hosts', 'winemakers'}
T = {
# testata, menu, piede
'Vai a cosa facciamo': 'Skip to what we do', 'Terzo Filare Studio, torna all’inizio': 'Terzo Filare Studio, back to the start', 'Vai ai servizi': 'Skip to our services', 'Principale': 'Main', 'Cosa facciamo': 'What we do', 'Progetti': 'Projects', 'Contatti': 'Contact', 'Giorno': 'Day', 'Sera': 'Evening',
'Terzo Filare Studio, siti web e fotografie nel Monferrato e nelle Langhe': 'Terzo Filare Studio, websites and photography in Monferrato and the Langhe',
'Qui niente cookie, solo uva.': 'No cookies here, only grapes.', 'P. IVA': 'VAT no. (Italy)',
# prima pagina
'Siti web per agriturismi, B&amp;B e cantine, Monferrato e Langhe | Terzo Filare Studio': 'Websites for farm stays, B&amp;Bs and wineries, Monferrato and Langhe | Terzo Filare Studio',
'Siti web su misura e fotografie per agriturismi, cantine, B&amp;B e trattorie del Monferrato e delle Langhe, tra Asti, Alessandria e Cuneo. Veniamo a trovarvi, scattiamo le foto e disegniamo il sito.': 'Bespoke websites and photography for farm stays, wineries, B&amp;Bs and trattorias in Monferrato and the Langhe, Piedmont, Italy. We come and visit, take the photos and design the site.',
'Siti web e fotografie per agriturismi, B&amp;B e cantine del Monferrato e delle Langhe.': 'Websites and photography for farm stays, B&amp;Bs and wineries in Monferrato and the Langhe.',
'Per agriturismi, cantine, B&amp;B e trattorie del Monferrato e delle Langhe.': 'For farm stays, wineries, B&amp;Bs and trattorias in Monferrato and the Langhe.',
'Parliamone': 'Let’s talk', 'La vostra cascina': 'Your farmhouse', 'Svegliarsi tra le vigne': 'Waking up among the vines', 'Svegliarsi': 'Waking up', 'tra le vigne': 'among the vines', 'Chiamate': 'Call us',
'Il sito': 'The website',
'Chi vi cerca ha il telefono in mano. Deve capire subito dove siete, che cosa offrite e come contattarvi. Ogni sito lo disegniamo da zero.': 'People look for you with a phone in their hand. They need to see straight away where you are, what you offer and how to reach you. We design every site from scratch.',
'Come lavoriamo': 'How we work',
'Veniamo a trovarvi': 'We come and see you', 'Giriamo il posto insieme e ci facciamo raccontare come lavorate.': 'We walk around the place together, and you tell us how you work.',
'Scattiamo le foto': 'We take the photos', 'Le camere, i filari, la tavola, quando la luce è quella giusta.': 'The rooms, the vines, the table, when the light is right.',
'Ci mettiamo al lavoro': 'We get to work', 'Disegniamo un sito che somiglia al vostro posto, con i testi scritti anche per chi vi cerca su Google.': 'We design a site that feels like your place, with words written for people searching on Google too.',
'Controlliamo tutto': 'We check everything', 'Il sito va online e sistemiamo anche la vostra scheda su Google Maps.': 'The site goes live, and we tidy up your Google Maps listing as well.',
'Un servizio fotografico completo': 'A full photo shoot',
'Fotografiamo la vigna, la tavola apparecchiata, le camere, la cantina. Chi arriva ritrova il posto che ha visto nelle foto.': 'We photograph the vineyard, the table laid for dinner, the rooms, the cellar. Guests arrive and find the place they saw in the photos.',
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
'Poi mandateci una cartolina: dove siete, che cosa fate e se avete già un sito. Bastano due righe. Oppure scriveteci qui:': 'Then send us a postcard: where you are, what you do and whether you already have a site. A couple of lines will do. Or write to us here:',
'Lasciate vuoto:': 'Leave empty:', 'Raccontateci il vostro posto': 'Tell us about your place', 'Siamo un agriturismo con quattro camere…': 'We run a farm stay with four rooms…',
'Chi siete': 'Your name', 'Dove siete': 'Where you are', 'Email o telefono per rispondervi': 'Email or phone, so we can reply', 'Spedite': 'Send',
'Usiamo questi dati solo per rispondervi.': 'We use these details only to reply to you.', 'Informativa privacy': 'Privacy notice',
# cosa facciamo
'Cosa facciamo: siti web e foto per agriturismi, cantine e B&amp;B | Terzo Filare Studio': 'What we do: websites and photos for farm stays, wineries and B&amp;Bs | Terzo Filare Studio',
'Siti web su misura, fotografie, scheda Google e social per agriturismi, cantine, B&amp;B, trattorie e piccoli produttori del Monferrato e delle Langhe, tra Asti, Alessandria e Cuneo.': 'Bespoke websites, photography, Google listings and social media for farm stays, wineries, B&amp;Bs, trattorias and small producers in Monferrato and the Langhe, Piedmont, Italy.',
'Cosa facciamo, Terzo Filare Studio': 'What we do, Terzo Filare Studio',
'Siti web, fotografie e scheda Google per chi ospita, cucina e produce nel Monferrato e nelle Langhe.': 'Websites, photography and Google listings for people who host, cook and make things in Monferrato and the Langhe.',
'Siti web e fotografie per agriturismi, cantine, B&amp;B, trattorie e piccoli produttori del Monferrato e delle Langhe.': 'Websites and photography for farm stays, wineries, B&amp;Bs, trattorias and small producers in Monferrato and the Langhe.',
'Il sito web': 'The website',
'Disegnato da zero per voi. Elegante, sobrio, radicale o giocoso come questo: lo stile lo scegliamo insieme. Si legge bene dal telefono, si apre in fretta e dice subito dove siete, che cosa offrite e come contattarvi. Se vi serve, lo facciamo anche in inglese, norvegese, olandese e in altre lingue.': 'Designed for you from scratch. Elegant, simple, radical or playful like this one: we choose the style together. It reads well on a phone, opens quickly and says straight away where you are, what you offer and how to reach you. If you need it, we also make it in Italian, English, Norwegian, Dutch and other languages.',
'Facile da&nbsp;usare': 'Easy to&nbsp;use', 'Pensiamo a chi arriva sul sito: trova subito orari, prezzi e come prenotare, anche dal telefono.': 'We think about the people who visit your site: they find opening times, prices and how to book right away, on a phone too.',
'Bello e&nbsp;vostro': 'Beautiful, and yours', 'Colori, caratteri e disegni nascono dal vostro posto, non da un modello già pronto.': 'Colours, lettering and drawings come from your place, not from a ready-made template.',
'Le fotografie': 'Photography', 'Veniamo noi a farle: le camere, la tavola, la vigna, la cantina, chi ci lavora, quando la luce è quella giusta. Chi arriva ritrova il posto che ha visto nelle foto.': 'We come and take them ourselves: the rooms, the table, the vineyard, the cellar, the people who work there, when the light is right. Guests arrive and find the place they saw in the photos.',
'Visibilità': 'Being visible', 'Scriviamo i testi pensando a che cosa cerca la gente su Google, e sistemiamo la vostra scheda su Google Maps: foto, orari, telefono, indicazioni.': 'We write with what people search for on Google in mind, and we tidy up your Google Maps listing: photos, opening times, phone, directions.',
'Contenuti e&nbsp;social': 'Content and social media', 'Su richiesta, anche quando il sito è già online. Decidiamo insieme che cosa raccontare mese per mese, poi prepariamo foto e testi per Instagram e Facebook. Li pubblichiamo noi, o ve li diamo pronti. Se avete ospiti e clienti affezionati, curiamo anche la newsletter: il vino nuovo, la vendemmia, le date libere.': 'On request, even once the site is live. We decide together what to talk about month by month, then prepare photos and words for Instagram and Facebook. We post them, or hand them over ready to go. If you have guests and customers who keep coming back, we look after the newsletter too: the new wine, the harvest, the free dates.',
'Per chi lavoriamo': 'Who we work for',
'Agriturismi': 'Farm stays', 'Camere, tavola, vigna, magari la piscina: tante cose insieme, e chi arriva sul sito deve capirle in un minuto. Mettiamo in ordine il posto, stagione per stagione, e rendiamo facile chiedere una data.': 'Rooms, food, vines, perhaps a pool: a lot at once, and visitors to your site have to grasp it in a minute. We put the place in order, season by season, and make it easy to ask for a date.',
'Cantine': 'Wineries', 'I vini, chi li fa e come si viene ad assaggiarli. Raccontiamo le vigne e le bottiglie, e mettiamo in evidenza le visite: giorni, durata, lingue, a chi telefonare.': 'The wines, who makes them and how to come and taste them. We tell the story of the vineyards and the bottles, and put visits up front: days, length, languages, who to call.',
'B&amp;B e case vacanza': 'B&amp;Bs and holiday homes', 'Le camere viste bene, la colazione, che cosa c’è intorno e come si arriva. Chi vi trova sui portali può così cercarvi per nome e scrivervi direttamente.': 'The rooms shown properly, breakfast, what is nearby and how to get there. People who find you on booking portals can then look you up by name and write to you directly.',
'Trattorie e ristoranti': 'Trattorias and restaurants', 'Il menu che si legge dal telefono senza scaricare niente, gli orari giusti, il numero da toccare per prenotare. E gli agnolotti fotografati come meritano.': 'A menu you can read on your phone without downloading anything, the right opening times, a number to tap to book. And agnolotti photographed the way they deserve.',
'Piccoli produttori': 'Small producers', 'Nocciole, miele, formaggi, conserve. Facciamo vedere come lavorate, che cosa c’è in ogni stagione e dove si compra: da voi, al mercato, in bottega.': 'Hazelnuts, honey, cheese, preserves. We show how you work, what there is in each season and where to buy it: from you, at the market, in the shop.',
'In parole semplici': 'In plain words', 'I termini che sentirete da noi. Toccatene uno.': 'The terms you will hear from us. Tap one.',
'Dominio': 'Domain', 'Il vostro indirizzo su internet, come terzofilare.it. Si rinnova ogni anno e resta intestato a voi.': 'Your address on the internet, like terzofilare.it. It is renewed every year and stays in your name.',
'Il posto dove abita il sito, acceso giorno e notte. Senza, l’indirizzo c’è ma la casa no.': 'The place where the site lives, on day and night. Without it, there is an address but no house.',
'Scrivere e costruire il sito in modo che Google capisca chi siete, dove siete e che cosa offrite.': 'Writing and building the site so that Google understands who you are, where you are and what you offer.',
'Scheda Google': 'Google listing', 'Il riquadro che esce quando vi cercano su Google o su Maps: foto, orari, telefono, strada per arrivare.': 'The box that appears when people look for you on Google or Maps: photos, opening times, phone, directions.',
'Una lettera via email a chi ha chiesto di riceverla: il vino nuovo, la vendemmia, le date libere.': 'A letter by email to people who asked for it: the new wine, the harvest, the free dates.',
'Cookie': 'Cookies', 'Piccoli file che un sito lascia nel vostro telefono o computer. Alcuni seguono chi naviga, e per quelli serve chiedere il permesso.': 'Small files a site leaves on your phone or computer. Some of them track people, and those need permission.',
'E se fate altro?': 'And if you do something else?', 'Una macelleria, un elettrauto, uno studio: se vi serve un sito fatto bene, scriveteci lo stesso.': 'A butcher’s, a garage, a practice: if you need a site done well, write to us all the same.',
'E se siete lontani?': 'And if you are far away?', 'La distanza non ci fa paura: il sito lo facciamo lo stesso. Per le foto confidiamo nelle vostre doti fotografiche, e vi diciamo noi che cosa inquadrare.': 'Distance doesn’t scare us: we make the site all the same. For the photos we trust your photography skills, and we tell you what to frame.',
# privacy
'Informativa privacy | Terzo Filare Studio': 'Privacy notice | Terzo Filare Studio', 'In breve: usiamo i vostri dati solo per rispondervi.': 'In short: we use your details only to reply to you.',
'Chi tratta i dati': 'Who handles your data', 'Il titolare è': 'The data controller is', 'nome e cognome da inserire': 'nome e cognome da inserire', ', che lavora con il nome Terzo Filare Studio,': ', working under the name Terzo Filare Studio,', 'indirizzo da inserire': 'indirizzo da inserire', '. Per qualsiasi domanda:': '. For any question:',
'Quali dati, e perché': 'Which data, and why',
'Quelli che scrivete voi nella cartolina o in un’email: nome, posto, recapito e messaggio. Li usiamo solo per rispondervi e, se volete, prepararvi una proposta. La base giuridica è la vostra richiesta (articolo 6, paragrafo 1, lettera b del Regolamento UE 2016/679). Senza un recapito non possiamo rispondervi; il resto potete anche non scriverlo.': 'What you write in the postcard or in an email: name, place, contact details and message. We use it only to reply and, if you wish, to prepare a proposal. The legal basis is your request (Article 6(1)(b) of Regulation (EU) 2016/679). Without contact details we cannot reply; the rest is up to you.',
'Chi li riceve': 'Who receives it', 'Li leggiamo noi. Passano anche da Aruba (Italia), che ospita il sito e la nostra posta. Non li vendiamo e non li diamo ad altri. Se un servizio li conserva fuori dall’Unione europea, lo fa con le garanzie previste dal Regolamento.': 'We read it ourselves. It also passes through Aruba (Italy), which hosts the site and our email. We do not sell it or give it to anyone else. If a service stores it outside the European Union, it does so with the safeguards required by the Regulation.',
'Per quanto li teniamo': 'How long we keep it', 'Se non iniziamo a lavorare insieme, li cancelliamo entro 12 mesi dall’ultimo messaggio. Se diventate clienti, li teniamo per la durata del lavoro e per il tempo che la legge chiede per i documenti fiscali.': 'If we do not start working together, we delete it within 12 months of the last message. If you become a client, we keep it for as long as the work lasts and for the time the law requires for tax records.',
'I vostri diritti': 'Your rights', 'Potete chiederci di vedere i vostri dati, correggerli, cancellarli, riceverne una copia o limitarne l’uso: basta un’email. Se qualcosa non vi convince, potete fare reclamo al': 'You can ask us to see your data, correct it, delete it, receive a copy or limit its use: an email is enough. If something does not seem right, you can complain to the', 'Garante per la protezione dei dati personali': 'Italian Data Protection Authority (Garante)',
'Il sito non usa cookie e non segue nessuno. Ricorda solo se avete scelto il giorno o la sera, e lo dimentica quando chiudete la pagina. Come ogni sito, chi lo ospita può registrare per poco tempo dati tecnici, come l’indirizzo IP, per farlo funzionare e tenerlo sicuro.': 'The site uses no cookies and tracks no one. It only remembers whether you chose day or evening, and forgets it when you close the page. As with any site, the hosting service may briefly record technical data, such as the IP address, to keep it working and secure.',
'Ultimo aggiornamento: 30 dicembre 2026': 'Last updated: 30 December 2026', '.': '.',
}
# i testi che cambiano mentre si usa la pagina
VIVI = {k: T[k] for k in ('Giorno', 'Sera', 'Svegliarsi tra le vigne', 'Scattate', 'Piantate una vite')}
VIVI.update({'Cenare sotto le stelle': 'Dinner under the stars', 'Fatta': 'Got it', 'Sta crescendo': 'It’s growing', 'Scegliete dove': 'Choose a spot', 'Inquadrate': 'Point and tap'})
F = 'Stiamo lavorando ai primi siti e presto li troverete qui. Nel frattempo toccate il boschetto: arriva la farfalla, e la lepre la insegue.'
VIVI[F] = T[F]; VIVI[F.replace('la farfalla, e la lepre', 'la lucciola, e il tasso')] = T[F].replace('a butterfly turns up, and the hare', 'a firefly turns up, and the badger')
VIVI['frasi'] = [['en', 'Waking up among the vines', 'Call us', 'Book on WhatsApp'], ['it', 'Svegliarsi tra le vigne', 'Chiamate', 'Prenotate su WhatsApp'], ['no', 'Våkn opp i vinmarken', 'Ring oss', 'Bestill på WhatsApp'], ['nl', 'Ontwaken in de wijngaard', 'Bel ons', 'Boek via WhatsApp']]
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
