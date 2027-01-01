# -*- coding: utf-8 -*-
# Páginas legales: aviso legal, privacidad, cookies, términos y contratación, en los cuatro idiomas.
# Después de cambiar algo:  python herramientas/build.py
#
# TUS DATOS. La ley (LSSI, artículo 10) pide nombre completo, NIF y dirección. Lo que esté vacío no sale en la web.
TITULAR = dict(
    nombre='Alejandro Izquierdo Gallardo',   # nombre y los dos apellidos, como en el DNI
    nif='01647797P',                    # DNI o NIF
    direccion='Calle Velarde 25, 51001 Ceuta, España',              # calle, número, código postal y ciudad.
)
FECHA = dict(es='1 de enero de 2027', en='1 January 2027', fr='1er janvier 2027', zh='2027年1月1日')
ORDEN = ['aviso-legal', 'privacidad', 'cookies', 'terminos', 'contratacion']
ETIQ = dict(
    es=dict(nombre='Nombre', marca='Nombre comercial', nif='NIF', direccion='Dirección', correo='Correo', tel='Teléfono', act='Actividad', act_v='Dirección creativa, diseño gráfico, edición de vídeo y diseño web', fecha='Última actualización', ajustar='Cambiar mis cookies', manda=''),
    en=dict(nombre='Name', marca='Trading name', nif='Tax ID (NIF)', direccion='Address', correo='Email', tel='Phone', act='Activity', act_v='Creative direction, graphic design, video editing and web design', fecha='Last updated', ajustar='Change my cookies', manda='This is a translation. If anything differs, the Spanish version applies.'),
    fr=dict(nombre='Nom', marca='Nom commercial', nif='NIF (numéro fiscal)', direccion='Adresse', correo='E-mail', tel='Téléphone', act='Activité', act_v='Direction créative, design graphique, montage vidéo et design web', fecha='Dernière mise à jour', ajustar='Modifier mes cookies', manda="Ceci est une traduction. En cas de différence, la version espagnole s'applique."),
    zh=dict(nombre='姓名', marca='商业名称', nif='税号 (NIF)', direccion='地址', correo='邮箱', tel='电话', act='业务', act_v='创意指导、平面设计、视频剪辑与网页设计', fecha='最近更新', ajustar='更改我的 Cookie 设置', manda='本页为译文。如有出入，以西班牙语版本为准。'),
)
# Formato: «=== archivo | nombre corto | título para Google | descripción para Google», luego «# apartado» y sus párrafos.
# {titular}: tus datos · {correo}: tu correo, protegido contra el spam · {boton}: abre el aviso de cookies · [texto](página) es un enlace
TEXTO = dict(es='''
=== aviso-legal | Aviso legal | Aviso legal | Mr. Izquierdo | Quién está detrás de mrizquierdo.com: identidad, contacto y reglas básicas de la web de Alex Izquierdo, director creativo en Madrid.
# Quién soy
{titular}
# Para qué es esta web
Para enseñar mi trabajo, explicar qué hago y que puedas escribirme. Mirar es gratis y no hace falta registrarse.
# De quién es lo que ves
Los textos, el diseño y el código son míos. Las marcas y los nombres que aparecen en los proyectos son de sus dueños. Si quieres usar algo, pregúntame antes.
# Hasta dónde respondo
Cuido que todo esté al día y funcione, pero puede colarse un error o caerse la web un rato. Si ves algo mal, dímelo y lo arreglo. Las webs a las que enlazo tienen sus propias reglas.
# Ley
Manda la ley española. Aquí tienes también la [privacidad](privacidad.html), las [cookies](cookies.html), los [términos de la web](terminos.html) y las [condiciones de contratación](contratacion.html).

=== privacidad | Privacidad | Política de privacidad | Mr. Izquierdo | Qué datos recoge mrizquierdo.com, para qué se usan, con qué base legal, cuánto se guardan y cómo pedir que se cambien o se borren.
# Quién guarda tus datos
Alex Izquierdo (Mr. Izquierdo). Mis datos completos están en el [aviso legal](aviso-legal.html). Para cualquier cosa sobre privacidad: {correo}
# Si me escribes o me llamas
Uso tu nombre, tu contacto y lo que me cuentes para responderte y prepararte un presupuesto. Base legal: lo has pedido tú, antes de un posible contrato. Lo guardo el tiempo necesario para atenderte.
# Si trabajamos juntos
Uso los datos del encargo, la factura y el pago. Base legal: el contrato y las leyes fiscales. Los guardo los años que pide la ley.
# Si dejas una reseña
Guardo tu nombre, tu negocio si lo pones, las estrellas, el texto, el idioma y la fecha. Todo eso se ve en la web y cualquiera puede leerlo. Base legal: tu consentimiento, al publicarla después de leer el aviso. Se queda hasta que me pidas quitarla.
Para frenar el spam, Cloudflare comprueba que no eres un robot y usa tu IP en ese momento. Yo no guardo tu IP: solo una huella cifrada que cambia cada día y limita cuántas veces se puede enviar. Base legal: mi interés legítimo en proteger la web.
# Si solo miras
GitHub, que aloja la web, y Cloudflare reciben tu IP y datos técnicos para mostrarla y protegerla. Cloudflare también cuenta las visitas sin cookies y sin saber quién eres. Base legal: mi interés legítimo en que la web funcione y en saber cuánta gente entra.
Google Analytics y Microsoft Clarity solo se activan si aceptas las [cookies](cookies.html). Base legal: tu consentimiento.
# Con quién se comparten
No vendo tus datos. Los tratan las empresas que necesito para trabajar: GitHub (alojamiento), Cloudflare (reseñas, antispam y visitas), Google (correo y analítica) y Microsoft (mapas de calor). Si me escribes por WhatsApp, también Meta.
Algunas están en Estados Unidos. Para eso se usan el Marco de Privacidad de Datos entre la Unión Europea y Estados Unidos o las cláusulas tipo de la Comisión Europea.
# Cómo los protejo
La web va siempre cifrada (HTTPS). Las claves están en el servidor, nunca en la página. Al panel de reseñas solo entro yo, con contraseña.
# Tus derechos
Puedes pedirme ver tus datos, corregirlos, borrarlos, llevártelos, limitar su uso u oponerte a él. También puedes retirar tu permiso cuando quieras, sin que afecte a lo anterior. Escríbeme a {correo} y te respondo en un mes como mucho.
Si crees que no lo he hecho bien, puedes reclamar en la [Agencia Española de Protección de Datos](https://www.aepd.es).
# Menores
Si tienes menos de 14 años, no me mandes datos sin permiso de tus padres o tutores.

=== cookies | Cookies | Política de cookies | Mr. Izquierdo | Qué cookies usa mrizquierdo.com, para qué sirve cada una, cuánto duran y cómo aceptarlas, rechazarlas o cambiar de opinión.
# En corto
Al entrar no hay ninguna cookie de análisis activa. Solo se encienden si pulsas «Aceptar». Si pulsas «Rechazar» o no contestas, no se carga nada y la web funciona igual.
{boton}
# Las que necesitan tu permiso
**Google Analytics** (Google): cuenta visitas y qué páginas se ven. Cookies _ga y _ga_7GSPMW4E9Q, hasta 1 año.
**Microsoft Clarity** (Microsoft): enseña dónde se toca y dónde se atasca la gente. Lo que escribes sale tapado. Cookies _clck, hasta 1 año, y _clsk, 1 día. Microsoft puede poner además las suyas en sus dominios, como MUID, hasta 13 meses.
Ninguna se usa para enseñarte publicidad.
# Lo que se guarda para que la web funcione
No son cookies y no salen de tu navegador: tu respuesta sobre las cookies (1 año si aceptas, 6 meses si rechazas) y el idioma que elijas. Y, hasta que cierras la pestaña, si ya has visto la entrada, si la música está puesta y en qué sección estabas.
Cuando vas a escribir una reseña se carga Turnstile, de Cloudflare, para comprobar que no eres un robot. Es necesario para frenar el spam.
# Cómo cambiar de opinión
Con el botón de arriba o en «Cambiar cookies», al pie de la web. Si pasas a «Rechazar», se borran las de análisis de esta web. También puedes borrarlas desde tu navegador.
# Más información
Cómo tratan los datos [Google](https://policies.google.com/privacy), [Microsoft](https://privacy.microsoft.com/privacystatement) y [Cloudflare](https://www.cloudflare.com/privacypolicy/). Lo demás está en la [privacidad](privacidad.html).

=== terminos | Términos | Términos y condiciones de uso | Mr. Izquierdo | Las reglas para usar mrizquierdo.com: qué puedes hacer con el contenido, cómo funcionan las reseñas y de qué respondo.
# Qué aceptas
Al usar esta web aceptas estas reglas. Si vas a encargarme un trabajo, mira también las [condiciones de contratación](contratacion.html).
# Qué puedes hacer
Mirar, compartir enlaces y enseñar capturas si dices de quién son. No puedes copiar los diseños, vender el contenido, hacerte pasar por mí ni intentar romper la web.
# Reseñas
Son de quien las firma. Escribe solo si has trabajado conmigo y cuenta la verdad. Se publican las buenas y las malas. No compruebo una a una que el autor sea cliente.
Quito el spam, los insultos, los datos de otras personas y lo que vaya contra la ley. Al publicarla me dejas enseñarla en esta web. Para cambiarla o borrarla, escríbeme a {correo}
# Enlaces
Hay enlaces a webs de otros, como Instagram, TikTok, WhatsApp, Google o las de mis proyectos. No controlo lo que pasa allí.
# Responsabilidad
Hago lo posible para que todo funcione, pero no puedo prometer que la web esté siempre disponible. Nada de esto recorta los derechos que te da la ley.
# Cambios y ley
Si cambio estas reglas, lo verás en la fecha de esta página. Se aplica la ley española. Si eres consumidor, puedes acudir a los juzgados de donde vives; si no, a los de Madrid.

=== contratacion | Contratación | Condiciones de contratación | Mr. Izquierdo | Cómo se contrata un trabajo con Mr. Izquierdo: presupuesto, pagos, cambios, plazos, entrega, derechos de uso y cancelación.
# Con quién contratas
Con Alex Izquierdo (Mr. Izquierdo). Mis datos están en el [aviso legal](aviso-legal.html). En esta web no se compra nada: todo empieza hablando.
# Cómo se empieza
Me cuentas qué necesitas y te mando un presupuesto por escrito. Cuando lo aceptas, también por escrito, hay contrato. Si el presupuesto dice algo distinto a esta página, manda el presupuesto.
# Precio y pago
El presupuesto dice el precio, los impuestos que correspondan, cómo y cuándo se paga. Lo que no esté dentro, como tipografías, imágenes, imprenta, dominios o anuncios, va aparte y te aviso antes.
# Cambios
El presupuesto dice cuántas rondas de cambios entran. Si hacen falta más, o cambia el encargo, te digo antes lo que cuesta.
# Plazos
Los plazos están en el presupuesto y cuentan desde que tengo lo que necesito de ti: textos, fotos, accesos y respuestas. Si eso se retrasa, la entrega también.
# Lo que me das tú
Necesito que tengas permiso para usar los textos, fotos, logos y datos que me pases.
# De quién es el trabajo
Cuando está todo pagado, puedes usar las piezas finales para lo que las encargaste. Yo sigo siendo el autor. Los archivos editables, otros usos y las propuestas que no elijas no entran, salvo que lo diga el presupuesto.
Puedo enseñar el trabajo terminado en mi web y en mis redes. Si prefieres que no, dímelo antes de empezar.
# Si hay que cancelar
Podemos parar cuando haga falta, avisando por escrito. Se paga lo que ya esté hecho y los gastos ya comprometidos. Si habías pagado de más, te lo devuelvo.
# Si eres consumidor
Si contratas a distancia y no es para tu negocio, tienes 14 días para echarte atrás sin dar motivos. Basta con escribirme a {correo}
Si me pides empezar antes de que pasen, pagas la parte ya hecha. El derecho se acaba cuando el trabajo está terminado del todo, si lo pediste así sabiéndolo, y no existe para las cosas hechas a tu medida.
# Si algo sale mal
Escríbeme primero y lo intentamos arreglar. Se aplica la ley española. Si eres consumidor, puedes acudir a la oficina de consumo y a los juzgados de donde vives; si no, a los juzgados de Madrid.
''', en='''
=== aviso-legal | Legal notice | Legal notice | Mr. Izquierdo | Who is behind mrizquierdo.com: identity, contact details and basic rules of the site of Alex Izquierdo, creative director in Madrid.
# Who I am
{titular}
# What this site is for
To show my work, explain what I do and let you write to me. Looking is free and there is nothing to sign up for.
# Who owns what you see
The texts, design and code are mine. The brands and names shown in the projects belong to their owners. If you want to use something, ask me first.
# What I answer for
I keep everything up to date and working, but a mistake may slip in or the site may go down for a while. If you spot something wrong, tell me and I will fix it. The sites I link to have their own rules.
# Law
Spanish law applies. See also [privacy](privacidad.html), [cookies](cookies.html), the [site terms](terminos.html) and the [contract terms](contratacion.html).

=== privacidad | Privacy | Privacy policy | Mr. Izquierdo | What data mrizquierdo.com collects, what it is used for, on what legal basis, how long it is kept and how to have it changed or deleted.
# Who keeps your data
Alex Izquierdo (Mr. Izquierdo). My full details are in the [legal notice](aviso-legal.html). For anything about privacy: {correo}
# If you write or call
I use your name, your contact details and what you tell me to answer you and prepare a quote. Legal basis: you asked for it, before a possible contract. I keep it for as long as needed to help you.
# If we work together
I use the data for the job, the invoice and the payment. Legal basis: the contract and tax law. I keep it for the years the law requires.
# If you leave a review
I keep your name, your business if you add it, the stars, the text, the language and the date. All of that is shown on the site and anyone can read it. Legal basis: your consent, when you publish it after reading the notice. It stays until you ask me to remove it.
To stop spam, Cloudflare checks that you are not a robot and uses your IP at that moment. I do not store your IP, only an encrypted fingerprint that changes every day and limits how many times something can be sent. Legal basis: my legitimate interest in protecting the site.
# If you just look
GitHub, which hosts the site, and Cloudflare receive your IP and technical data to show and protect it. Cloudflare also counts visits without cookies and without knowing who you are. Legal basis: my legitimate interest in keeping the site running and knowing how many people visit.
Google Analytics and Microsoft Clarity only start if you accept [cookies](cookies.html). Legal basis: your consent.
# Who it is shared with
I do not sell your data. It is handled by the companies I need to work: GitHub (hosting), Cloudflare (reviews, anti-spam and visits), Google (email and analytics) and Microsoft (heat maps). If you write on WhatsApp, Meta too.
Some are in the United States. Transfers rely on the EU-US Data Privacy Framework or the European Commission's standard contractual clauses.
# How I protect it
The site is always encrypted (HTTPS). Keys live on the server, never on the page. Only I can open the reviews panel, with a password.
# Your rights
You can ask me to see, correct, delete or move your data, to limit its use or to stop using it. You can also withdraw your permission at any time, without affecting what came before. Write to {correo} and I will answer within a month at most.
If you think I have not done it right, you can complain to the [Spanish Data Protection Agency](https://www.aepd.es).
# Children
If you are under 14, do not send me data without permission from your parents or guardians.

=== cookies | Cookies | Cookie policy | Mr. Izquierdo | Which cookies mrizquierdo.com uses, what each one is for, how long they last and how to accept, reject or change your mind.
# In short
When you arrive, no analytics cookie is active. They only start if you press “Accept”. If you press “Reject” or do not answer, nothing loads and the site works just the same.
{boton}
# The ones that need your permission
**Google Analytics** (Google): counts visits and which pages are seen. Cookies _ga and _ga_7GSPMW4E9Q, up to 1 year.
**Microsoft Clarity** (Microsoft): shows where people tap and where they get stuck. What you type is masked. Cookies _clck, up to 1 year, and _clsk, 1 day. Microsoft may also set its own on its domains, such as MUID, up to 13 months.
None are used to show you advertising.
# What is stored so the site works
These are not cookies and never leave your browser: your answer about cookies (1 year if you accept, 6 months if you reject) and the language you choose. And, until you close the tab, whether you have seen the intro, whether the music is on and which section you were in.
When you are about to write a review, Cloudflare Turnstile loads to check that you are not a robot. It is needed to stop spam.
# How to change your mind
With the button above or under “Change cookies” at the foot of the site. If you switch to “Reject”, this site's analytics cookies are deleted. You can also delete them in your browser.
# More information
How [Google](https://policies.google.com/privacy), [Microsoft](https://privacy.microsoft.com/privacystatement) and [Cloudflare](https://www.cloudflare.com/privacypolicy/) handle data. Everything else is in the [privacy policy](privacidad.html).

=== terminos | Terms | Terms and conditions of use | Mr. Izquierdo | The rules for using mrizquierdo.com: what you can do with the content, how reviews work and what I answer for.
# What you accept
By using this site you accept these rules. If you are going to hire me, see the [contract terms](contratacion.html) too.
# What you can do
Look, share links and show screenshots if you say whose work it is. You cannot copy the designs, sell the content, pretend to be me or try to break the site.
# Reviews
They belong to whoever signs them. Write only if you have worked with me, and tell the truth. Good and bad ones are both published. I do not check one by one that the author is a client.
I remove spam, insults, other people's data and anything illegal. By publishing it you let me show it on this site. To change or delete yours, write to {correo}
# Links
There are links to other people's sites, such as Instagram, TikTok, WhatsApp, Google or those of my projects. I do not control what happens there.
# Liability
I do my best to keep everything working, but I cannot promise the site will always be available. None of this cuts back the rights the law gives you.
# Changes and law
If I change these rules, you will see it in the date on this page. Spanish law applies. If you are a consumer, you can go to the courts where you live; if not, to those of Madrid.

=== contratacion | Contract terms | Contract terms | Mr. Izquierdo | How hiring Mr. Izquierdo works: quote, payments, changes, deadlines, delivery, usage rights and cancellation.
# Who you hire
Alex Izquierdo (Mr. Izquierdo). My details are in the [legal notice](aviso-legal.html). Nothing is sold on this site: everything starts with a conversation.
# How it starts
You tell me what you need and I send you a written quote. Once you accept it, also in writing, there is a contract. If the quote says something different from this page, the quote prevails.
# Price and payment
The quote states the price, any applicable taxes, and how and when to pay. Anything not included, such as fonts, images, printing, domains or ads, is charged separately and I tell you first.
# Changes
The quote says how many rounds of changes are included. If more are needed, or the job changes, I tell you the cost first.
# Deadlines
Deadlines are in the quote and count from when I have what I need from you: texts, photos, access and answers. If that is late, delivery is too.
# What you give me
You need to have permission to use the texts, photos, logos and data you pass on to me.
# Who owns the work
Once everything is paid, you can use the final pieces for what you ordered them for. I remain the author. Editable files, other uses and the proposals you do not choose are not included unless the quote says so.
I can show the finished work on my site and social media. If you would rather I did not, tell me before we start.
# If we need to cancel
We can stop whenever necessary, in writing. You pay for what is already done and for expenses already committed. If you had paid more than that, I give it back.
# If you are a consumer
If you hire me at a distance and it is not for your business, you have 14 days to withdraw without giving a reason. Just write to {correo}
If you ask me to start before then, you pay for the part already done. The right ends when the work is fully finished, if you asked for that knowingly, and it does not apply to goods made to your specifications.
# If something goes wrong
Write to me first and we will try to fix it. Spanish law applies. If you are a consumer, you can go to your consumer office and to the courts where you live; if not, to the courts of Madrid.
''', fr='''
=== aviso-legal | Mentions légales | Mentions légales | Mr. Izquierdo | Qui est derrière mrizquierdo.com : identité, contact et règles de base du site d'Alex Izquierdo, directeur créatif à Madrid.
# Qui je suis
{titular}
# À quoi sert ce site
À montrer mon travail, expliquer ce que je fais et te permettre de m'écrire. Regarder est gratuit et il n'y a pas d'inscription.
# À qui appartient ce que tu vois
Les textes, le design et le code sont à moi. Les marques et les noms des projets appartiennent à leurs propriétaires. Si tu veux utiliser quelque chose, demande-moi avant.
# Ce dont je réponds
Je veille à ce que tout soit à jour et fonctionne, mais une erreur peut se glisser ou le site peut tomber un moment. Si tu vois un problème, dis-le-moi et je le corrige. Les sites vers lesquels je renvoie ont leurs propres règles.
# Loi
La loi espagnole s'applique. Voir aussi la [confidentialité](privacidad.html), les [cookies](cookies.html), les [conditions du site](terminos.html) et les [conditions de vente](contratacion.html).

=== privacidad | Confidentialité | Politique de confidentialité | Mr. Izquierdo | Quelles données mrizquierdo.com recueille, pourquoi, sur quelle base légale, combien de temps, et comment les faire modifier ou supprimer.
# Qui garde tes données
Alex Izquierdo (Mr. Izquierdo). Mes coordonnées complètes sont dans les [mentions légales](aviso-legal.html). Pour toute question de confidentialité : {correo}
# Si tu m'écris ou m'appelles
J'utilise ton nom, ton contact et ce que tu me racontes pour te répondre et préparer un devis. Base légale : c'est toi qui le demandes, avant un éventuel contrat. Je les garde le temps nécessaire pour m'occuper de toi.
# Si on travaille ensemble
J'utilise les données de la commande, de la facture et du paiement. Base légale : le contrat et les lois fiscales. Je les garde les années exigées par la loi.
# Si tu laisses un avis
Je garde ton nom, ton entreprise si tu l'indiques, les étoiles, le texte, la langue et la date. Tout cela s'affiche sur le site et n'importe qui peut le lire. Base légale : ton consentement, quand tu le publies après avoir lu l'avertissement. Il reste jusqu'à ce que tu me demandes de le retirer.
Pour freiner le spam, Cloudflare vérifie que tu n'es pas un robot et utilise ton IP à ce moment-là. Je ne conserve pas ton IP : seulement une empreinte chiffrée qui change chaque jour et limite le nombre d'envois. Base légale : mon intérêt légitime à protéger le site.
# Si tu ne fais que regarder
GitHub, qui héberge le site, et Cloudflare reçoivent ton IP et des données techniques pour l'afficher et le protéger. Cloudflare compte aussi les visites sans cookies et sans savoir qui tu es. Base légale : mon intérêt légitime à ce que le site fonctionne et à savoir combien de gens viennent.
Google Analytics et Microsoft Clarity ne s'activent que si tu acceptes les [cookies](cookies.html). Base légale : ton consentement.
# Avec qui elles sont partagées
Je ne vends pas tes données. Elles sont traitées par les entreprises dont j'ai besoin pour travailler : GitHub (hébergement), Cloudflare (avis, antispam et visites), Google (e-mail et statistiques) et Microsoft (cartes de chaleur). Si tu m'écris sur WhatsApp, Meta aussi.
Certaines sont aux États-Unis. Ces transferts s'appuient sur le cadre de protection des données UE-États-Unis ou sur les clauses types de la Commission européenne.
# Comment je les protège
Le site est toujours chiffré (HTTPS). Les clés sont sur le serveur, jamais dans la page. Je suis la seule personne à accéder au panneau des avis, avec un mot de passe.
# Tes droits
Tu peux me demander de voir, corriger, supprimer ou récupérer tes données, d'en limiter l'usage ou de t'y opposer. Tu peux aussi retirer ton accord quand tu veux, sans effet sur ce qui précède. Écris-moi à {correo} et je réponds en un mois au plus.
Si tu penses que je n'ai pas bien fait, tu peux saisir l'[Agence espagnole de protection des données](https://www.aepd.es).
# Mineurs
Si tu as moins de 14 ans, ne m'envoie pas de données sans l'accord de tes parents ou tuteurs.

=== cookies | Cookies | Politique de cookies | Mr. Izquierdo | Quels cookies utilise mrizquierdo.com, à quoi sert chacun, combien de temps ils durent et comment les accepter, les refuser ou changer d'avis.
# En bref
À ton arrivée, aucun cookie de mesure n'est actif. Ils ne démarrent que si tu appuies sur « Accepter ». Si tu appuies sur « Refuser » ou ne réponds pas, rien ne se charge et le site fonctionne pareil.
{boton}
# Ceux qui demandent ton accord
**Google Analytics** (Google) : compte les visites et les pages vues. Cookies _ga et _ga_7GSPMW4E9Q, jusqu'à 1 an.
**Microsoft Clarity** (Microsoft) : montre où les gens touchent et où ils bloquent. Ce que tu écris est masqué. Cookies _clck, jusqu'à 1 an, et _clsk, 1 jour. Microsoft peut aussi déposer les siens sur ses domaines, comme MUID, jusqu'à 13 mois.
Aucun ne sert à t'afficher de la publicité.
# Ce qui est gardé pour que le site fonctionne
Ce ne sont pas des cookies et cela ne quitte pas ton navigateur : ta réponse sur les cookies (1 an si tu acceptes, 6 mois si tu refuses) et la langue choisie. Et, jusqu'à la fermeture de l'onglet, si tu as déjà vu l'ouverture, si la musique est activée et dans quelle section tu étais.
Quand tu vas écrire un avis, Turnstile, de Cloudflare, se charge pour vérifier que tu n'es pas un robot. C'est nécessaire contre le spam.
# Comment changer d'avis
Avec le bouton ci-dessus ou dans « Modifier les cookies », en bas du site. Si tu passes à « Refuser », les cookies de mesure de ce site sont supprimés. Tu peux aussi les supprimer depuis ton navigateur.
# En savoir plus
Comment [Google](https://policies.google.com/privacy), [Microsoft](https://privacy.microsoft.com/privacystatement) et [Cloudflare](https://www.cloudflare.com/privacypolicy/) traitent les données. Le reste est dans la [confidentialité](privacidad.html).

=== terminos | Conditions | Conditions d'utilisation | Mr. Izquierdo | Les règles pour utiliser mrizquierdo.com : ce que tu peux faire du contenu, comment fonctionnent les avis et ce dont je réponds.
# Ce que tu acceptes
En utilisant ce site, tu acceptes ces règles. Si tu vas me confier un travail, vois aussi les [conditions de vente](contratacion.html).
# Ce que tu peux faire
Regarder, partager des liens et montrer des captures en disant de qui c'est. Tu ne peux pas copier les designs, vendre le contenu, te faire passer pour moi ni essayer de casser le site.
# Avis
Ils appartiennent à qui les signe. Écris seulement si tu as travaillé avec moi, et dis la vérité. Les bons et les mauvais sont publiés. Je ne vérifie pas un par un que l'auteur est client.
Je retire le spam, les insultes, les données d'autres personnes et ce qui est illégal. En le publiant, tu me permets de le montrer sur ce site. Pour modifier ou supprimer le tien, écris-moi à {correo}
# Liens
Il y a des liens vers d'autres sites, comme Instagram, TikTok, WhatsApp, Google ou ceux de mes projets. Je ne contrôle pas ce qui s'y passe.
# Responsabilité
Je fais de mon mieux pour que tout fonctionne, mais je ne peux pas promettre que le site soit toujours disponible. Rien de cela ne réduit les droits que te donne la loi.
# Changements et loi
Si je change ces règles, tu le verras à la date de cette page. La loi espagnole s'applique. Si tu es consommateur, tu peux saisir les tribunaux de ton domicile ; sinon, ceux de Madrid.

=== contratacion | Conditions de vente | Conditions de vente | Mr. Izquierdo | Comment confier un travail à Mr. Izquierdo : devis, paiements, modifications, délais, livraison, droits d'usage et annulation.
# Avec qui tu signes
Avec Alex Izquierdo (Mr. Izquierdo). Mes coordonnées sont dans les [mentions légales](aviso-legal.html). Rien ne s'achète sur ce site : tout commence par une conversation.
# Comment ça commence
Tu me dis ce qu'il te faut et je t'envoie un devis écrit. Quand tu l'acceptes, aussi par écrit, il y a contrat. Si le devis dit autre chose que cette page, c'est le devis qui compte.
# Prix et paiement
Le devis indique le prix, les taxes applicables, comment et quand payer. Ce qui n'est pas inclus, comme les typographies, images, impression, domaines ou publicités, est à part et je te préviens avant.
# Modifications
Le devis dit combien de séries de modifications sont comprises. S'il en faut plus, ou si la commande change, je te dis d'abord ce que ça coûte.
# Délais
Les délais sont dans le devis et courent dès que j'ai ce qu'il me faut de ta part : textes, photos, accès et réponses. Si cela tarde, la livraison aussi.
# Ce que tu me donnes
Tu dois avoir le droit d'utiliser les textes, photos, logos et données que tu me transmets.
# À qui est le travail
Quand tout est payé, tu peux utiliser les pièces finales pour ce que tu as commandé. Je reste l'auteur. Les fichiers modifiables, les autres usages et les propositions non choisies ne sont pas compris, sauf si le devis le dit.
Je peux montrer le travail terminé sur mon site et mes réseaux. Si tu préfères que non, dis-le-moi avant de commencer.
# S'il faut annuler
On peut arrêter quand il le faut, en prévenant par écrit. On paie ce qui est déjà fait et les frais déjà engagés. Si tu avais payé plus, je te rembourse.
# Si tu es consommateur
Si tu me confies un travail à distance et que ce n'est pas pour ton activité, tu as 14 jours pour te rétracter sans donner de raison. Il suffit de m'écrire à {correo}
Si tu me demandes de commencer avant, tu paies la partie déjà faite. Ce droit prend fin quand le travail est entièrement terminé, si tu l'as demandé en le sachant, et il n'existe pas pour les biens faits sur mesure.
# Si quelque chose se passe mal
Écris-moi d'abord et on essaie d'arranger ça. La loi espagnole s'applique. Si tu es consommateur, tu peux t'adresser au service de consommation et aux tribunaux de ton domicile ; sinon, aux tribunaux de Madrid.
''', zh='''
=== aviso-legal | 法律声明 | 法律声明 | Mr. Izquierdo | mrizquierdo.com 由谁运营：马德里创意总监 Alex Izquierdo 网站的身份信息、联系方式和基本规则。
# 我是谁
{titular}
# 这个网站的用途
展示我的作品，说明我做什么，并让你可以联系我。浏览免费，无需注册。
# 内容归谁所有
文字、设计和代码归我所有。项目中出现的品牌和名称归其所有者。如果想使用某些内容，请先问我。
# 我负责的范围
我会尽量保持内容最新、网站正常，但仍可能出现错误或短暂中断。如果发现问题，请告诉我，我会修正。我链接到的网站有各自的规则。
# 适用法律
适用西班牙法律。另请参阅[隐私](privacidad.html)、[Cookie](cookies.html)、[网站条款](terminos.html)和[合作条款](contratacion.html)。

=== privacidad | 隐私 | 隐私政策 | Mr. Izquierdo | mrizquierdo.com 收集哪些数据、用途、法律依据、保存多久，以及如何要求更改或删除。
# 谁保存你的数据
Alex Izquierdo（Mr. Izquierdo）。完整信息见[法律声明](aviso-legal.html)。隐私相关问题请写信至 {correo}
# 如果你写信或打电话给我
我用你的姓名、联系方式和你告诉我的内容来回复你并准备报价。法律依据：你在可能签约之前主动提出请求。保存时间以处理你的请求所需为限。
# 如果我们合作
我使用与委托、发票和付款有关的数据。法律依据：合同和税法。按法律要求的年限保存。
# 如果你留下评价
我保存你的名字、公司（如填写）、星级、文字、语言和日期。这些内容都会显示在网站上，任何人都能看到。法律依据：你在阅读提示后发布，即表示同意。评价会一直保留，直到你要求删除。
为防止垃圾信息，Cloudflare 会验证你不是机器人，并在当时使用你的 IP。我不保存你的 IP，只保存一个每天变化的加密指纹，用来限制提交次数。法律依据：我保护网站的正当利益。
# 如果你只是浏览
托管网站的 GitHub 和 Cloudflare 会接收你的 IP 和技术数据，以便显示和保护网站。Cloudflare 还会统计访问量，不使用 Cookie，也不知道你是谁。法律依据：我维持网站运行并了解访问量的正当利益。
Google Analytics 和 Microsoft Clarity 只有在你接受 [Cookie](cookies.html) 后才会启用。法律依据：你的同意。
# 与谁共享
我不出售你的数据。数据由我工作所需的公司处理：GitHub（托管）、Cloudflare（评价、反垃圾和访问统计）、Google（邮件和分析）和 Microsoft（热力图）。如果你用 WhatsApp 联系我，还包括 Meta。
其中一些公司位于美国。相关传输依据欧盟—美国数据隐私框架或欧盟委员会的标准合同条款。
# 如何保护
网站始终加密（HTTPS）。密钥保存在服务器上，绝不出现在页面中。评价后台只有我能用密码进入。
# 你的权利
你可以要求查看、更正、删除或转移你的数据，限制或反对其使用。你也可以随时撤回同意，不影响此前的处理。请写信至 {correo}，我最迟一个月内回复。
如果你认为我处理不当，可以向[西班牙数据保护局](https://www.aepd.es)投诉。
# 未成年人
如果你未满 14 岁，未经父母或监护人同意，请不要向我发送数据。

=== cookies | Cookie | Cookie 政策 | Mr. Izquierdo | mrizquierdo.com 使用哪些 Cookie、各自用途、保存多久，以及如何接受、拒绝或更改选择。
# 简单说
你进入网站时，没有任何分析 Cookie 处于启用状态。只有你点击“接受”后才会启用。如果点击“拒绝”或不回答，就不会加载任何内容，网站照常使用。
{boton}
# 需要你同意的 Cookie
**Google Analytics**（Google）：统计访问量和浏览的页面。Cookie：_ga 和 _ga_7GSPMW4E9Q，最长 1 年。
**Microsoft Clarity**（Microsoft）：显示人们点击哪里、在哪里卡住。你输入的内容会被遮盖。Cookie：_clck 最长 1 年，_clsk 1 天。微软还可能在其域名下设置自己的 Cookie，如 MUID，最长 13 个月。
这些都不用于向你展示广告。
# 为网站运行而保存的内容
它们不是 Cookie，也不会离开你的浏览器：你对 Cookie 的选择（接受为 1 年，拒绝为 6 个月）和所选语言。此外，在关闭标签页之前，还会记住你是否看过开场、音乐是否开启以及所在的栏目。
当你准备写评价时，会加载 Cloudflare 的 Turnstile 来验证你不是机器人。这是防止垃圾信息所必需的。
# 如何更改选择
使用上方按钮，或网站底部的“更改 Cookie”。如果改为“拒绝”，本网站的分析 Cookie 会被删除。你也可以在浏览器中删除。
# 更多信息
[Google](https://policies.google.com/privacy)、[Microsoft](https://privacy.microsoft.com/privacystatement) 和 [Cloudflare](https://www.cloudflare.com/privacypolicy/) 如何处理数据。其他内容见[隐私政策](privacidad.html)。

=== terminos | 条款 | 使用条款 | Mr. Izquierdo | mrizquierdo.com 的使用规则：可以如何使用内容、评价如何运作，以及我负责的范围。
# 你接受什么
使用本网站即表示你接受这些规则。如果你要委托我工作，也请查看[合作条款](contratacion.html)。
# 你可以做什么
浏览、分享链接，并在注明作者的情况下展示截图。你不可以复制设计、出售内容、冒充我或试图破坏网站。
# 评价
评价属于署名者。只有与我合作过才请填写，并请说实话。好评差评都会发布。我不逐一核实作者是否为客户。
我会移除垃圾信息、辱骂、他人数据和违法内容。发布即表示你允许我在本网站展示。如需修改或删除，请写信至 {correo}
# 链接
网站包含指向其他网站的链接，如 Instagram、TikTok、WhatsApp、Google 或我的项目网站。我无法控制那里的内容。
# 责任
我尽力让一切正常运行，但无法保证网站始终可用。以上内容不会削减法律赋予你的权利。
# 变更与法律
如果我更改这些规则，你会在本页日期中看到。适用西班牙法律。如果你是消费者，可以向居住地法院起诉；否则由马德里法院管辖。

=== contratacion | 合作条款 | 合作条款 | Mr. Izquierdo | 如何与 Mr. Izquierdo 合作：报价、付款、修改、期限、交付、使用权和取消。
# 你与谁签约
Alex Izquierdo（Mr. Izquierdo）。我的信息见[法律声明](aviso-legal.html)。本网站不直接出售任何东西：一切从沟通开始。
# 如何开始
你告诉我需求，我发给你书面报价。你以书面形式接受后，合同即成立。如果报价与本页内容不同，以报价为准。
# 价格与付款
报价会写明价格、适用税费以及付款方式和时间。未包含的项目，如字体、图片、印刷、域名或广告，另行计费，我会提前告知。
# 修改
报价会写明包含几轮修改。如果需要更多，或委托内容有变，我会先告诉你费用。
# 期限
期限写在报价中，从我收到你需要提供的内容（文字、照片、权限和回复）时开始计算。如果这些延迟，交付也会延迟。
# 你提供的内容
你需要有权使用交给我的文字、照片、标志和数据。
# 作品归谁
全部付清后，你可以将最终作品用于委托时约定的用途。我仍是作者。可编辑文件、其他用途以及未选用的方案不包含在内，除非报价中写明。
我可以在我的网站和社交媒体上展示完成的作品。如果你不希望这样，请在开始前告诉我。
# 如果需要取消
必要时可以随时停止，请书面通知。需支付已完成的部分和已承诺的费用。如果你多付了，我会退还。
# 如果你是消费者
如果你远程签约且并非用于经营，你有 14 天时间可以无理由撤回。只需写信至 {correo}
如果你要求在此之前开始，需支付已完成的部分。如果你在知情的情况下提出要求，工作全部完成后该权利即终止；按你的要求定制的物品不适用该权利。
# 如果出现问题
请先写信给我，我们一起解决。适用西班牙法律。如果你是消费者，可以联系消费者办公室并向居住地法院起诉；否则由马德里法院管辖。
''')

def lee(l):
    """{archivo: (nombre, título, descripción, [(apartado, [párrafos])])} en ese idioma"""
    o = {}
    for bloque in TEXTO[l].strip().split('\n=== '):
        cab, *lin = bloque.removeprefix('=== ').split('\n'); k, n, t1, t2, d = [x.strip() for x in cab.split(' | ')]; secs = []
        for x in lin:
            if x.startswith('# '): secs.append((x[2:], []))
            elif x.strip(): secs[-1][1].append(x.strip())
        o[k] = (n, f'{t1} | {t2}', d, secs)
    assert list(o) == ORDEN, (l, list(o))
    return o
LEGAL = {l: lee(l) for l in TEXTO}
for _k in ORDEN:   # los cuatro idiomas dicen lo mismo, apartado por apartado
    assert len({tuple(len(s[1]) for s in LEGAL[l][_k][3]) for l in LEGAL}) == 1, ('apartados distintos entre idiomas', _k)
