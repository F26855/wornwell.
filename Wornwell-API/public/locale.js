// Fordítások: a felület magyarul készült, a többi nyelv szövege ebből a táblából jön (hu|en|de|fr|es).
// A nyelvet (nyelv, nyelvek) a tema.js választja ki még a rajzolás előtt.
const nyelviTabla = new Map();
for (const line of `Értékelések|Reviews|Bewertungen|Avis|Reseñas
Jelentkezz be az értékeléshez.|Sign in to leave a review.|Melde dich an, um zu bewerten.|Connecte-toi pour laisser un avis.|Inicia sesión para dejar una reseña.
Írd le a véleményed (nem kötelező)|Write your review (optional)|Schreibe deine Bewertung (optional)|Écris ton avis (facultatif)|Escribe tu reseña (opcional)
Értékelés mentése|Save review|Bewertung speichern|Enregistrer l'avis|Guardar reseña
Értékelés frissítése|Update review|Bewertung aktualisieren|Mettre à jour l'avis|Actualizar reseña
Értékelés törlése|Delete review|Bewertung löschen|Supprimer l'avis|Eliminar reseña
Válassz csillagot.|Choose a star rating.|Wähle eine Sternebewertung.|Choisis une note en étoiles.|Elige una puntuación.
Az értékelés mentve.|Review saved.|Bewertung gespeichert.|Avis enregistré.|Reseña guardada.
Az értékelés törölve.|Review deleted.|Bewertung gelöscht.|Avis supprimé.|Reseña eliminada.
Te|You|Du|Toi|Tú
Csak a mi üzletünkben vásárolt termékről írhatsz véleményt.|You can only review products you bought in our store.|Du kannst nur Produkte bewerten, die du in unserem Shop gekauft hast.|Tu ne peux donner ton avis que sur les produits achetés dans notre boutique.|Solo puedes opinar sobre productos que hayas comprado en nuestra tienda.
← Profilom|← My profile|← Mein Profil|← Mon profil|← Mi perfil
Profilkép feltöltése|Upload photo|Foto hochladen|Importer une photo|Subir foto
Bejelentkezés|Sign in|Anmeldung|Connexion|Inicio de sesión
Belépek|Sign in|Anmelden|Se connecter|Entrar
Húzz egy ruhát a próbababára, vagy kattints a képére. A felöltött darabra kattintva leveheted.|Drag a garment onto the mannequin or tap its picture. Tap a worn piece to remove it.|Ziehe Kleidung auf die Figur oder tippe auf ihr Bild. Tippe auf ein getragenes Teil, um es auszuziehen.|Glissez un vêtement sur le mannequin ou touchez sa photo. Touchez une pièce portée pour la retirer.|Arrastra una prenda al maniquí o toca su foto. Toca una prenda puesta para quitarla.
Hasonlítsd össze a boltok árait, majd próbáld össze a saját ruháidat a Set Deck próbababáján.|Compare prices, then try your own clothes on the Set Deck mannequin.|Vergleiche Preise und probiere deine Kleidung auf der Set-Deck-Figur an.|Comparez les prix et essayez vos vêtements sur le mannequin Set Deck.|Compara precios y prueba tu ropa en el maniquí de Set Deck.
Összeállítom a szettem|Create my outfit|Mein Outfit erstellen|Créer ma tenue|Crear mi conjunto
Munkára, hétvégére és esti programokra.|For work, weekends and evenings.|Für Arbeit, Wochenende und Abend.|Pour le travail, le week-end et les soirées.|Para el trabajo, el fin de semana y la noche.
Mai összeállítás|Today's outfit|Heutiges Outfit|Tenue du jour|Conjunto de hoy
3 darab|3 pieces|3 Teile|3 pièces|3 prendas
Három darab a kollekcióból|Three pieces from the collection|Drei Teile aus der Kollektion|Trois pièces de la collection|Tres prendas de la colección
Gardróbom →|My wardrobe →|Meine Garderobe →|Ma garde-robe →|Mi armario →
Felhasználók|Users|Benutzer|Utilisateurs|Usuarios
Név vagy e-mail-cím|Name or email|Name oder E-Mail|Nom ou e-mail|Nombre o correo
Beérkezett rendelések|Incoming orders|Eingegangene Bestellungen|Commandes reçues|Pedidos recibidos
Webshopajánlat|Shop offer|Händlerangebot|Offre de boutique|Oferta de tienda
Termék|Product|Produkt|Produit|Producto
Webshop neve|Shop name|Shopname|Nom de la boutique|Nombre de tienda
Aktuális ár (Ft)|Current price (Ft)|Aktueller Preis (Ft)|Prix actuel (Ft)|Precio actual (Ft)
Webshop terméklinkje|Product link|Produktlink|Lien du produit|Enlace del producto
Ajánlat mentése|Save offer|Angebot speichern|Enregistrer l’offre|Guardar oferta
Termékkezelés|Product management|Produktverwaltung|Gestion des produits|Gestión de productos
Új termék|New product|Neues Produkt|Nouveau produit|Nuevo producto
Ár (Ft)|Price (Ft)|Preis (Ft)|Prix (Ft)|Precio (Ft)
Készlet (db)|Stock|Bestand|Stock|Existencias
Online képlink|Online image URL|Bild-URL|URL de l’image|URL de la imagen
Hozzáadás|Add|Hinzufügen|Ajouter|Añadir
Meglévő termék|Existing product|Vorhandenes Produkt|Produit existant|Producto existente
Új eladási ár (Ft)|New price (Ft)|Neuer Preis (Ft)|Nouveau prix (Ft)|Nuevo precio (Ft)
Levétel a kínálatból|Remove from catalog|Aus Sortiment entfernen|Retirer du catalogue|Retirar del catálogo
Iskolai ruhabolt és személyes gardróbprojekt.|A school fashion and wardrobe project.|Ein Schulprojekt für Mode und Garderobe.|Un projet scolaire de mode et de garde-robe.|Un proyecto escolar de moda y armario.
Termékfotók|Product photos|Produktbilder|Photos des produits|Fotos de productos
A termékképek a H&M archív kollekciójából és a DummyJSON mintakatalógusából származnak.|Product photos come from the H&M archive and DummyJSON catalog.|Die Produktbilder stammen aus dem H&M-Archiv und dem DummyJSON-Katalog.|Les photos proviennent des archives H&M et du catalogue DummyJSON.|Las fotos proceden del archivo de H&M y del catálogo DummyJSON.
A termékoldalon jelölhetsz meg saját ruhákat →|Mark owned clothes on a product page →|Markiere eigene Kleidung auf der Produktseite →|Ajoutez vos vêtements depuis une fiche produit →|Marca tu ropa en la página del producto →
Első szettem összeállítása →|Create my first outfit →|Mein erstes Outfit erstellen →|Créer ma première tenue →|Crear mi primer conjunto →
Próbababa|Mannequin|Schaufensterfigur|Mannequin|Maniquí
Adj meg nevet, érvényes e-mail-címet és telefonszámot.|Enter a name, valid email and phone number.|Gib Namen, gültige E-Mail und Telefonnummer ein.|Indiquez un nom, un e-mail valide et un téléphone.|Introduce un nombre, correo válido y teléfono.
Ehhez jelentkezz be.|Sign in to continue.|Melde dich zuerst an.|Connectez-vous pour continuer.|Inicia sesión para continuar.
Adminisztrátori jogosultság szükséges.|Administrator access required.|Administratorrechte erforderlich.|Accès administrateur requis.|Se requieren permisos de administrador.
A jelszó legalább 6 karakter és legfeljebb 72 bájt legyen.|Use at least 6 characters and at most 72 bytes.|Mindestens 6 Zeichen und höchstens 72 Byte.|Utilisez au moins 6 caractères et au plus 72 octets.|Usa al menos 6 caracteres y un máximo de 72 bytes.
A fiók elkészült. Most már beléphetsz.|Account created. You can now sign in.|Konto erstellt. Du kannst dich jetzt anmelden.|Compte créé. Vous pouvez vous connecter.|Cuenta creada. Ya puedes iniciar sesión.
Add meg a belépési adatokat.|Enter your sign-in details.|Gib deine Zugangsdaten ein.|Saisissez vos identifiants.|Introduce tus credenciales.
Hibás e-mail-cím vagy jelszó.|Incorrect email or password.|E-Mail oder Passwort falsch.|E-mail ou mot de passe incorrect.|Correo o contraseña incorrectos.
Hibás jelenlegi jelszó.|Incorrect current password.|Aktuelles Passwort falsch.|Mot de passe actuel incorrect.|Contraseña actual incorrecta.
Jelszó módosítva.|Password updated.|Passwort geändert.|Mot de passe modifié.|Contraseña actualizada.
Ez a név vagy e-mail-cím már foglalt.|Name or email already in use.|Name oder E-Mail bereits vergeben.|Nom ou e-mail déjà utilisé.|El nombre o correo ya está en uso.
Az ajánlat már nem elérhető.|Offer no longer available.|Angebot nicht mehr verfügbar.|Offre indisponible.|Oferta no disponible.
Az ajánlat változott. Nyisd meg újra a kosarat.|The offer changed. Reopen your cart.|Das Angebot hat sich geändert. Öffne den Warenkorb erneut.|L’offre a changé. Rouvrez votre panier.|La oferta cambió. Vuelve a abrir la cesta.
Megváltozott a készlet.|Stock has changed.|Der Bestand hat sich geändert.|Le stock a changé.|Han cambiado las existencias.
Érvénytelen méret.|Invalid size.|Ungültige Größe.|Taille incorrecte.|Talla no válida.
Válassz kisebb JPEG-képet.|Choose a smaller JPEG.|Wähle ein kleineres JPEG.|Choisissez une image JPEG plus petite.|Elige un JPEG más pequeño.
Adj nevet a szettnek, és válassz ruhát.|Name your outfit and select clothing.|Benenne das Outfit und wähle Kleidung.|Nommez la tenue et choisissez un vêtement.|Pon nombre al conjunto y elige una prenda.
A szett nem található.|Outfit not found.|Outfit nicht gefunden.|Tenue introuvable.|Conjunto no encontrado.
Válassz 1–5 csillagot.|Choose 1–5 stars.|Wähle 1–5 Sterne.|Choisissez de 1 à 5 étoiles.|Elige entre 1 y 5 estrellas.
Adj meg egy másik, regisztrált felhasználónevet.|Enter another registered username.|Gib einen anderen registrierten Benutzernamen ein.|Indiquez un autre utilisateur inscrit.|Escribe el nombre de otro usuario registrado.
Előbb fogadjátok el a barátjelölést.|Accept the friend request first.|Nimm zuerst die Freundschaftsanfrage an.|Acceptez d’abord l’invitation.|Acepta primero la solicitud de amistad.
Nincs több készleten.|No more stock available.|Kein weiterer Bestand.|Stock épuisé.|No quedan más unidades.
A rendelésedet rögzítettük.|Your order has been placed.|Deine Bestellung wurde aufgegeben.|Votre commande est enregistrée.|Tu pedido se ha registrado.
Rendelés leadása|Place order|Bestellung aufgeben|Passer la commande|Realizar pedido
Belépés a rendeléshez|Sign in to order|Zum Bestellen anmelden|Se connecter pour commander|Inicia sesión para pedir
Lemondva|Cancelled|Storniert|Annulée|Cancelado
Feldolgozás alatt|Processing|In Bearbeitung|En préparation|En proceso
Átvehető|Ready for pickup|Abholbereit|Prête à retirer|Lista para recoger
Átvéve|Collected|Abgeholt|Retirée|Recogido
Már nem elérhető|No longer available|Nicht mehr verfügbar|Indisponible|Ya no disponible
Nem (opcionális)|Gender (optional)|Geschlecht (optional)|Genre (facultatif)|Género (opcional)
Elérhető darabok a kosárba|Add available items|Verfügbare Teile hinzufügen|Ajouter les articles disponibles|Añadir artículos disponibles
Jelenlegi összár|Current total|Aktueller Gesamtpreis|Total actuel|Total actual
Kollekció|Collection|Kollektion|Collection|Colección
Mentett szettek|Saved outfits|Gespeicherte Outfits|Tenues enregistrées|Conjuntos guardados
Barátok|Friends|Freunde|Amis|Amigos
Kosár|Cart|Warenkorb|Panier|Cesta
Belépés|Sign in|Anmelden|Connexion|Iniciar sesión
Profilbeállítások|Profile settings|Profileinstellungen|Paramètres du profil|Ajustes del perfil
Fiókom|Account|Konto|Compte|Cuenta
Rendszerkezelés|Administration|Verwaltung|Administration|Administración
Kijelentkezés|Sign out|Abmelden|Déconnexion|Cerrar sesión
Stáblista|Credits|Mitwirkende|Crédits|Créditos
Kategória|Category|Kategorie|Catégorie|Categoría
Szín|Color|Farbe|Couleur|Color
Méret|Size|Größe|Taille|Talla
Ruhatípus|Garment type|Kleidungsart|Type de vêtement|Tipo de prenda
Márka keresése|Search brands|Marken suchen|Rechercher une marque|Buscar marcas
Terméknév|Product name|Produktname|Nom du produit|Nombre del producto
Legmagasabb ár (Ft)|Maximum price (Ft)|Höchstpreis (Ft)|Prix maximum (Ft)|Precio máximo (Ft)
Rendezés|Sort by|Sortierung|Trier par|Ordenar por
Kiemelt|Featured|Empfohlen|En vedette|Destacados
Ár szerint növekvő|Price: low to high|Preis aufsteigend|Prix croissant|Precio ascendente
Ár szerint csökkenő|Price: high to low|Preis absteigend|Prix décroissant|Precio descendente
Mindegyik|All|Alle|Tous|Todos
Nincs találat.|No results.|Keine Treffer.|Aucun résultat.|Sin resultados.
További termékek|More products|Mehr Produkte|Plus de produits|Más productos
Bolti ajánlatok|Shop offers|Händlerangebote|Offres des boutiques|Ofertas de tiendas
Mintaajánlat|Sample offer|Beispielangebot|Offre fictive|Oferta de ejemplo
Várható szállítás|Estimated delivery|Voraussichtliche Lieferung|Livraison prévue|Entrega estimada
nap|days|Tage|jours|días
Egyeztetés a bolttal|Contact the shop|Beim Händler erfragen|Contacter la boutique|Consultar con la tienda
Kosárba|Add to cart|In den Warenkorb|Ajouter au panier|Añadir a la cesta
Ez megvan nekem|I own this|Das besitze ich|Je possède cet article|Tengo esta prenda
✓ Saját ruhám|✓ Owned|✓ In meinem Besitz|✓ Dans ma garde-robe|✓ En mi armario
Bezárás ×|Close ×|Schließen ×|Fermer ×|Cerrar ×
Törlés|Remove|Entfernen|Retirer|Eliminar
A kosarad üres.|Your cart is empty.|Dein Warenkorb ist leer.|Votre panier est vide.|Tu cesta está vacía.
Összesen|Total|Gesamt|Total|Total
Név|Name|Name|Nom|Nombre
Felhasználónév|Username|Benutzername|Identifiant|Usuario
Jelszó|Password|Passwort|Mot de passe|Contraseña
E-mail-cím|Email|E-Mail|E-mail|Correo electrónico
Telefonszám|Phone number|Telefonnummer|Téléphone|Teléfono
Regisztrálok|Register|Registrieren|Créer mon compte|Registrarme
Új fiók|New account|Neues Konto|Nouveau compte|Nueva cuenta
Jelszó (legalább 6 karakter)|Password (at least 6 characters)|Passwort (mindestens 6 Zeichen)|Mot de passe (6 caractères minimum)|Contraseña (mínimo 6 caracteres)
Profilkép|Profile picture|Profilbild|Photo de profil|Foto de perfil
Profilkép mentése|Save photo|Foto speichern|Enregistrer la photo|Guardar foto
Előnyben részesített méretek|Preferred sizes|Bevorzugte Größen|Tailles préférées|Tallas preferidas
Adataim|My details|Meine Daten|Mes coordonnées|Mis datos
Mentés|Save|Speichern|Enregistrer|Guardar
Jelszócsere|Change password|Passwort ändern|Changer de mot de passe|Cambiar contraseña
Jelszó módosítása|Update password|Passwort aktualisieren|Modifier le mot de passe|Actualizar contraseña
Új jelszó|New password|Neues Passwort|Nouveau mot de passe|Nueva contraseña
Jelenlegi jelszó|Current password|Aktuelles Passwort|Mot de passe actuel|Contraseña actual
Üzenetek|Messages|Nachrichten|Messages|Mensajes
Kérések|Requests|Anfragen|Invitations|Solicitudes
Jelölés küldése|Send request|Anfrage senden|Envoyer une invitation|Enviar solicitud
Szett megosztása|Share outfit|Outfit teilen|Partager une tenue|Compartir conjunto
Küldés|Send|Senden|Envoyer|Enviar
Üzenetet írhatsz…|Write a message…|Nachricht schreiben…|Écrire un message…|Escribe un mensaje…
Kezdj beszélgetést.|Start a conversation.|Beginne ein Gespräch.|Commencez une conversation.|Inicia una conversación.
Nincs kérés.|No requests.|Keine Anfragen.|Aucune invitation.|Sin solicitudes.
Nincs beszélgetés.|No conversations.|Keine Gespräche.|Aucune conversation.|Sin conversaciones.
Új beszélgetés|New conversation|Neues Gespräch|Nouvelle conversation|Nueva conversación
Elküldött jelölés|Request sent|Anfrage gesendet|Invitation envoyée|Solicitud enviada
Jelölés elfogadása|Accept request|Annehmen|Accepter|Aceptar
Megosztott szett|Shared outfit|Geteiltes Outfit|Tenue partagée|Conjunto compartido
Barát hozzáadása|Add friend|Freund hinzufügen|Ajouter un ami|Añadir amigo
Vissza|Back|Zurück|Retour|Volver
Típus|Type|Typ|Type|Tipo
Ingek|Shirts|Hemden|Chemises|Camisas
Pólók|T-shirts|T-Shirts|T-shirts|Camisetas
Cipők|Shoes|Schuhe|Chaussures|Zapatos
Ruházat|Clothing|Kleidung|Vêtements|Ropa
Szett neve|Outfit name|Outfitname|Nom de la tenue|Nombre del conjunto
Szett mentése|Save outfit|Outfit speichern|Enregistrer la tenue|Guardar conjunto
Mentéskori összár|Total when saved|Gesamtpreis beim Speichern|Total à la sauvegarde|Total al guardar
Még nincs értékelés.|No ratings yet.|Noch keine Bewertungen.|Aucun avis.|Sin valoraciones.
Link másolása|Copy link|Link kopieren|Copier le lien|Copiar enlace
Link másolva.|Link copied.|Link kopiert.|Lien copié.|Enlace copiado.
Teljes szett a kosárba|Add outfit to cart|Outfit in den Warenkorb|Ajouter la tenue au panier|Añadir conjunto a la cesta
Méret kiválasztása|Choose a size|Größe wählen|Choisir une taille|Elegir talla
Levétel|Remove|Ausziehen|Retirer|Quitar
Illusztráció|Illustration|Illustration|Illustration|Ilustración
Nyelv:|Language:|Sprache:|Langue :|Idioma:
Sötét|Dark|Dunkel|Sombre|Oscuro
Ma|Today|Heute|Aujourd’hui|Hoy
Naptár|Calendar|Kalender|Calendrier|Calendario
Szettjeim|My outfits|Meine Outfits|Mes tenues|Mis conjuntos
Bolt|Shop|Shop|Boutique|Tienda
Keresés|Search|Suche|Recherche|Buscar
Keresés (Ctrl+K)|Search (Ctrl+K)|Suche (Strg+K)|Recherche (Ctrl+K)|Buscar (Ctrl+K)
Oldal, szett, barát vagy termék…|Page, outfit, friend or product…|Seite, Outfit, Freund oder Produkt…|Page, tenue, ami ou produit…|Página, conjunto, amigo o producto…
Oldalak|Pages|Seiten|Pages|Páginas
Jó reggelt|Good morning|Guten Morgen|Bonjour|Buenos días
Szia|Hi|Hallo|Salut|Hola
Jó estét|Good evening|Guten Abend|Bonsoir|Buenas noches
napos sorozat|day streak|Tage in Folge|jours d’affilée|días seguidos
Kiválasztom a mai szettem|Pick today’s outfit|Heutiges Outfit wählen|Choisir ma tenue du jour|Elegir el conjunto de hoy
Dobj egy szettet|Roll an outfit|Outfit würfeln|Tirer une tenue au sort|Sortear un conjunto
Jelölj meg néhány saját ruhát a boltban!|Mark some of your own clothes in the shop first!|Markiere zuerst ein paar eigene Teile im Shop!|Marque d’abord quelques vêtements à toi dans la boutique !|¡Marca primero algunas prendas tuyas en la tienda!
Mit viselsz ma?|What are you wearing today?|Was trägst du heute?|Que portes-tu aujourd’hui ?|¿Qué llevas hoy?
Jegyezd fel, hogy később lásd, mit mikor hordtál – a barátaid pedig értékelhetik.|Log it to see later what you wore when – and let your friends rate it.|Halte es fest, um später zu sehen, was du wann getragen hast – deine Freunde können es bewerten.|Note-la pour retrouver ce que tu as porté et quand – tes amis pourront la noter.|Apúntalo para ver luego qué llevaste y cuándo; tus amigos podrán valorarlo.
Ma ezt viselem|I’m wearing this today|Heute trage ich das|Je porte ça aujourd’hui|Hoy llevo esto
Mai szett|Today’s outfit|Heutiges Outfit|Tenue du jour|Conjunto de hoy
értékelés a barátaidtól|ratings from friends|Bewertungen von Freunden|notes de tes amis|valoraciones de tus amigos
A barátaid még nem értékelték.|Your friends haven’t rated it yet.|Deine Freunde haben es noch nicht bewertet.|Tes amis ne l’ont pas encore notée.|Tus amigos aún no lo han valorado.
Ezt a szettet már viselted:|You already wore this outfit on:|Dieses Outfit hast du schon getragen am:|Tu as déjà porté cette tenue le :|Ya llevaste este conjunto el:
Módosítás|Edit|Ändern|Modifier|Editar
Tervezés|Plan|Planen|Planifier|Planificar
Ma még egyik barátod sem jegyezte fel a szettjét.|None of your friends has logged an outfit today.|Heute hat noch keiner deiner Freunde ein Outfit eingetragen.|Aucun de tes amis n’a encore noté sa tenue aujourd’hui.|Ninguno de tus amigos ha anotado su conjunto hoy.
A héten még senki nem tervezett előre.|No one has planned ahead this week yet.|Diese Woche hat noch niemand vorausgeplant.|Personne n’a encore planifié cette semaine.|Nadie ha planificado esta semana todavía.
Első szettem összeállítása|Create my first outfit|Mein erstes Outfit erstellen|Créer ma première tenue|Crear mi primer conjunto
Mindent hordtál az elmúlt hónapban. Szép!|You wore everything last month. Nice!|Du hast letzten Monat alles getragen. Super!|Tu as tout porté le mois dernier. Bravo !|Lo has llevado todo el último mes. ¡Genial!
Jelöld meg a boltban, mi van meg neked, és itt ötleteket kapsz.|Mark what you own in the shop to get ideas here.|Markiere im Shop, was du besitzt, dann bekommst du hier Ideen.|Indique dans la boutique ce que tu possèdes pour avoir des idées ici.|Marca en la tienda lo que tienes y aquí verás ideas.
Még nincs elég adat.|Not enough data yet.|Noch nicht genug Daten.|Pas encore assez de données.|Aún no hay suficientes datos.
A heted|Your week|Deine Woche|Ta semaine|Tu semana
Barátaid ma|Your friends today|Deine Freunde heute|Tes amis aujourd’hui|Tus amigos hoy
Ezt tervezik a héten|Their plans this week|Ihre Pläne diese Woche|Leurs projets cette semaine|Sus planes esta semana
Szettjeid|Your outfits|Deine Outfits|Tes tenues|Tus conjuntos
+ Új szett|+ New outfit|+ Neues Outfit|+ Nouvelle tenue|+ Nuevo conjunto
+ Új szett a Set Deckben|+ New outfit in Set Deck|+ Neues Outfit im Set Deck|+ Nouvelle tenue dans Set Deck|+ Nuevo conjunto en Set Deck
Ötletek a gardróbodból|Ideas from your wardrobe|Ideen aus deinem Kleiderschrank|Idées de ta garde-robe|Ideas de tu armario
Rég nem hordtad|Not worn lately|Lange nicht getragen|Pas porté depuis longtemps|Hace tiempo que no lo llevas
A legtöbbet hordott darabjaid|Your most-worn pieces|Deine meistgetragenen Teile|Tes pièces les plus portées|Tus prendas más usadas
Wornwell · Szettnapló|Wornwell · Outfit diary|Wornwell · Outfit-Tagebuch|Wornwell · Journal de tenues|Wornwell · Diario de conjuntos
Jegyezd fel, mit viselsz ma, tervezd meg a heted, és nézd meg, mit hordanak a barátaid.|Log what you wear today, plan your week and see what your friends wear.|Halte fest, was du heute trägst, plane deine Woche und sieh, was deine Freunde tragen.|Note ce que tu portes, planifie ta semaine et vois ce que portent tes amis.|Apunta lo que llevas hoy, planifica tu semana y mira qué llevan tus amigos.
Kezdjük|Let’s start|Los geht’s|C’est parti|Empecemos
A bolt csak a hiányzó darabokhoz kell.|The shop is only for the missing pieces.|Der Shop ist nur für die fehlenden Teile.|La boutique, c’est seulement pour les pièces manquantes.|La tienda es solo para las prendas que faltan.
Előző hónap|Previous month|Vorheriger Monat|Mois précédent|Mes anterior
Következő hónap|Next month|Nächster Monat|Mois suivant|Mes siguiente
Kattints egy napra: jegyezd fel, mit viseltél, vagy tervezd meg előre. A kis arcok a barátaid szettjei.|Click a day to log what you wore or plan ahead. The small faces are your friends’ outfits.|Klicke auf einen Tag, um dein Outfit einzutragen oder vorauszuplanen. Die kleinen Gesichter sind Outfits deiner Freunde.|Clique sur un jour pour noter ta tenue ou planifier. Les petits visages sont les tenues de tes amis.|Haz clic en un día para anotar tu conjunto o planificar. Las caritas son los conjuntos de tus amigos.
van szett|outfit logged|Outfit eingetragen|tenue notée|conjunto anotado
Elmentve a naptáradba.|Saved to your calendar.|In deinem Kalender gespeichert.|Enregistré dans ton calendrier.|Guardado en tu calendario.
Törölve a naptáradból.|Removed from your calendar.|Aus deinem Kalender gelöscht.|Supprimé de ton calendrier.|Eliminado de tu calendario.
Bezárás|Close|Schließen|Fermer|Cerrar
Értesítések|Notifications|Benachrichtigungen|Notifications|Notificaciones
Mind olvasott|Mark all read|Alle gelesen|Tout marquer comme lu|Marcar todo como leído
Olvasottak törlése|Clear read|Gelesene löschen|Effacer les lus|Borrar leídas
Nincs értesítésed.|No notifications yet.|Keine Benachrichtigungen.|Aucune notification.|No tienes notificaciones.
Betervezem|Plan it|Einplanen|Planifier|Planificar
Válassz egy szettet, vagy dobj egyet!|Pick an outfit or roll one!|Wähle ein Outfit oder würfle eins!|Choisis une tenue ou tire-en une !|¡Elige un conjunto o sortea uno!
Még nincs mentett szetted.|No saved outfits yet.|Noch keine gespeicherten Outfits.|Aucune tenue enregistrée.|Aún no tienes conjuntos guardados.
Összerakom a Set Deckben|Build it in Set Deck|Im Set Deck zusammenstellen|Composer dans Set Deck|Montarlo en Set Deck
Mentett szettjeid|Your saved outfits|Deine gespeicherten Outfits|Tes tenues enregistrées|Tus conjuntos guardados
Alkalom|Occasion|Anlass|Occasion|Ocasión
Megjegyzés (pl. hova mész)|Note (e.g. where you’re going)|Notiz (z. B. wohin du gehst)|Note (ex. où tu vas)|Nota (p. ej. adónde vas)
Ezt tervezik a barátaid|Your friends are planning this|Das planen deine Freunde|Tes amis prévoient ceci|Esto planean tus amigos
A barátaid szettjei|Your friends’ outfits|Outfits deiner Freunde|Tenues de tes amis|Conjuntos de tus amigos
értékelés|ratings|Bewertungen|notes|valoraciones
Suli|School|Schule|École|Escuela
Munka|Work|Arbeit|Travail|Trabajo
Lazulós|Chill|Chillen|Détente|Relax
Buli|Party|Party|Soirée|Fiesta
Sport|Sport|Sport|Sport|Deporte
Randi|Date|Date|Rendez-vous|Cita
Utazás|Travel|Reise|Voyage|Viaje
Mit keresel? Név, márka vagy típus|What are you looking for? Name, brand or type|Was suchst du? Name, Marke oder Typ|Que cherches-tu ? Nom, marque ou type|¿Qué buscas? Nombre, marca o tipo
Keresés a boltban|Search the shop|Im Shop suchen|Rechercher dans la boutique|Buscar en la tienda
Az én méreteim|My sizes|Meine Größen|Mes tailles|Mis tallas
Méreteim|My sizes|Meine Größen|Mes tailles|Mis tallas
Márka|Brand|Marke|Marque|Marca
Ár|Price|Preis|Prix|Precio
Felsők|Tops|Oberteile|Hauts|Partes de arriba
Nadrágok és szoknyák|Trousers & skirts|Hosen & Röcke|Pantalons et jupes|Pantalones y faldas
Ruhák és overálok|Dresses & jumpsuits|Kleider & Overalls|Robes et combinaisons|Vestidos y monos
Kabátok és zakók|Coats & jackets|Mäntel & Jacken|Manteaux et vestes|Abrigos y chaquetas
Fehérnemű és fürdőruha|Underwear & swimwear|Unterwäsche & Bademode|Lingerie et maillots|Ropa interior y baño
Kiegészítők|Accessories|Accessoires|Accessoires|Accesorios
termék|products|Produkte|produits|productos
Szűrők törlése|Clear filters|Filter löschen|Effacer les filtres|Borrar filtros
Még nincs kedvenced – a csillaggal jelölheted meg őket.|No favourites yet – mark them with the star.|Noch keine Favoriten – markiere sie mit dem Stern.|Pas encore de favoris – marque-les avec l’étoile.|Aún no hay favoritos: márcalos con la estrella.
Nem a te méreted|Not your size|Nicht deine Größe|Pas ta taille|No es tu talla
Csoportonként elég egyszer megadni. A bolt ezek alapján szűr, ha bekapcsolod „Az én méreteim” szűrőt.|Set them once per group. The shop filters by them when “My sizes” is on.|Einmal pro Gruppe angeben. Der Shop filtert danach, wenn „Meine Größen“ aktiv ist.|Une fois par groupe suffit. La boutique filtre avec quand « Mes tailles » est activé.|Basta una vez por grupo. La tienda filtra con ellas si activas «Mis tallas».
Beállítások|Settings|Einstellungen|Paramètres|Ajustes
Nyelv|Language|Sprache|Langue|Idioma
Téma|Theme|Design|Thème|Tema
Rendszer szerint|System|System|Système|Sistema
Világos|Light|Hell|Clair|Claro
A nemed alapján a bolt nem ajánl a másik nemnek szánt ruhákat. Az „Egyéb” mindent mutat.|Based on your gender the shop won’t suggest clothes meant for the other one. “Other” shows everything.|Je nach Geschlecht zeigt der Shop keine Kleidung für das andere. „Divers“ zeigt alles.|Selon ton genre, la boutique ne propose pas les vêtements de l’autre. « Autre » montre tout.|Según tu género, la tienda no sugiere ropa del otro. «Otro» lo muestra todo.
Nem|Gender|Geschlecht|Genre|Género
Nem adom meg|Prefer not to say|Keine Angabe|Je préfère ne pas dire|Prefiero no decirlo
Nő|Woman|Frau|Femme|Mujer
Férfi|Man|Mann|Homme|Hombre
Egyéb|Other|Divers|Autre|Otro
saját ruha|own pieces|eigene Teile|pièces à moi|prendas propias
mentett szett|saved outfits|gespeicherte Outfits|tenues enregistrées|conjuntos guardados
nap feljegyezve a hónapban|days logged this month|Tage diesen Monat eingetragen|jours notés ce mois-ci|días anotados este mes
barát|friends|Freunde|amis|amigos
rendelés|orders|Bestellungen|commandes|pedidos
Válassz JPG, PNG vagy WebP képet.|Choose a JPG, PNG or WebP image.|Wähle ein JPG-, PNG- oder WebP-Bild.|Choisis une image JPG, PNG ou WebP.|Elige una imagen JPG, PNG o WebP.
Profilkép mentve.|Photo saved.|Foto gespeichert.|Photo enregistrée.|Foto guardada.
Adataidat mentettük.|Your details were saved.|Deine Daten wurden gespeichert.|Tes informations ont été enregistrées.|Tus datos se han guardado.
Naptárba erre a napra (nem kötelező)|Add to calendar on (optional)|In den Kalender am (optional)|Ajouter au calendrier le (facultatif)|Añadir al calendario el (opcional)
Válassz legalább egy ruhát.|Pick at least one piece.|Wähle mindestens ein Teil.|Choisis au moins une pièce.|Elige al menos una prenda.
Betervezem a naptárba|Plan in calendar|Im Kalender einplanen|Planifier dans le calendrier|Planificar en el calendario
Profilkép módosítása|Change photo|Foto ändern|Changer la photo|Cambiar foto
Rendeléseim|My orders|Meine Bestellungen|Mes commandes|Mis pedidos
Kedvencek|Favourites|Favoriten|Favoris|Favoritos
Kedvenceim|My favourites|Meine Favoriten|Mes favoris|Mis favoritos
Profilom|My profile|Mein Profil|Mon profil|Mi perfil
Szettjeim →|My outfits →|Meine Outfits →|Mes tenues →|Mis conjuntos →
Mindent leveszek|Take everything off|Alles ausziehen|Tout enlever|Quitar todo
Saját ruháim|My clothes|Meine Kleidung|Mes vêtements|Mi ropa
Kattints egy ruhára, és a próbababa felveszi – vagy húzd rá. Ugyanarra kattintva leveszi.|Tap a piece and the mannequin puts it on – or drag it over. Tap it again to take it off.|Tippe auf ein Teil, und die Figur zieht es an – oder ziehe es hinüber. Nochmal tippen zieht es aus.|Touchez une pièce et le mannequin l’enfile – ou glissez-la. Touchez-la à nouveau pour l’enlever.|Toca una prenda y el maniquí se la pone, o arrástrala. Tócala otra vez para quitarla.
Keresés a ruháid között|Search your clothes|Deine Kleidung durchsuchen|Chercher dans tes vêtements|Buscar en tu ropa
A próbababa még üres – válassz a ruháid közül.|The mannequin is empty – pick from your clothes.|Die Figur ist noch leer – wähle aus deiner Kleidung.|Le mannequin est vide – choisis parmi tes vêtements.|El maniquí está vacío: elige entre tu ropa.
Alsó|Bottom|Unterteil|Bas|Parte de abajo
Kabát|Coat|Mantel|Manteau|Abrigo
Cipő|Shoes|Schuhe|Chaussures|Zapatos
Nadrágok|Trousers|Hosen|Pantalons|Pantalones
Ruhák|Dresses|Kleider|Robes|Vestidos
Kabátok|Coats|Mäntel|Manteaux|Abrigos
Engedd el a babán|Drop it on the mannequin|Auf der Figur loslassen|Lâche-le sur le mannequin|Suéltalo en el maniquí
bolt kínálja|shops offer it|Shops bieten es an|boutiques le proposent|tiendas lo ofrecen
Jelenleg nincs ajánlat.|No offers right now.|Derzeit keine Angebote.|Aucune offre pour le moment.|No hay ofertas ahora.
Legolcsóbb|Cheapest|Am günstigsten|Le moins cher|Más barato
Leggyorsabb|Fastest|Am schnellsten|Le plus rapide|Más rápido
Legjobb értékelés|Top rated|Am besten bewertet|Mieux noté|Mejor valorado
Még nincs rendelésed.|No orders yet.|Noch keine Bestellungen.|Aucune commande.|Aún no hay pedidos.
A fizetési szolgáltató jelenleg nem elérhető.|Payment provider unavailable.|Zahlungsdienst nicht erreichbar.|Service de paiement indisponible.|Servicio de pago no disponible.
Mintaajánlat csak tesztfizetéssel használható.|Sample offers support test payments only.|Beispielangebote erlauben nur Testzahlungen.|Les offres fictives nécessitent un paiement test.|Las ofertas de ejemplo solo admiten pagos de prueba.
Sikeres fizetés. A rendelésedet rögzítettük.|Payment received. Your order is confirmed.|Zahlung erhalten. Bestellung bestätigt.|Paiement reçu. Commande enregistrée.|Pago recibido. Pedido confirmado.
Fizetésre vár|Awaiting payment|Zahlung ausstehend|En attente de paiement|Pago pendiente
Tovább a kártyás fizetéshez|Pay by card|Mit Karte bezahlen|Payer par carte|Pagar con tarjeta
Belépés a fizetéshez|Sign in to pay|Zum Bezahlen anmelden|Se connecter pour payer|Inicia sesión para pagar
Törölve a kosárból|Removed from cart|Aus dem Warenkorb entfernt|Retiré du panier|Eliminado del carrito
Kosár ürítése|Empty cart|Warenkorb leeren|Vider le panier|Vaciar carrito
Biztosan üríted a kosarat?|Do you really want to empty the cart?|Warenkorb wirklich leeren?|Voulez-vous vraiment vider le panier ?|¿Seguro que quieres vaciar el carrito?
Kosár ürítve.|Cart emptied.|Warenkorb geleert.|Panier vidé.|Carrito vaciado.
a kosárba került.|was added to the cart.|wurde in den Warenkorb gelegt.|a été ajouté au panier.|se añadió al carrito.
Név szerint (A–Z)|Name (A–Z)|Name (A–Z)|Nom (A–Z)|Nombre (A–Z)
Név szerint (Z–A)|Name (Z–A)|Name (Z–A)|Nom (Z–A)|Nombre (Z–A)
Hírfolyam|Feed|Feed|Fil d’actualité|Novedades
Profil|Profile|Profil|Profil|Perfil
Főmenü|Main menu|Hauptmenü|Menu principal|Menú principal
Fiókmenü|Account menu|Kontomenü|Menu du compte|Menú de la cuenta
Üzenet|Message|Nachricht|Message|Mensaje
A barátaid és a saját mentett szettjeid. Kedveld őket, és írj alájuk!|Your friends’ outfits and your own saved ones. Like them and leave a comment!|Die Outfits deiner Freunde und deine gespeicherten. Like sie und kommentiere!|Les tenues de tes amis et les tiennes. Aime-les et commente-les !|Los conjuntos de tus amigos y los tuyos. ¡Dales me gusta y coméntalos!
Megnyitás|Open|Öffnen|Ouvrir|Abrir
Kedvelés|Like|Gefällt mir|J’aime|Me gusta
Írj hozzászólást…|Write a comment…|Schreib einen Kommentar…|Écris un commentaire…|Escribe un comentario…
Hozzászólás|Comment|Kommentar|Commentaire|Comentario
Hozzászólás törlése|Delete comment|Kommentar löschen|Supprimer le commentaire|Eliminar comentario
te|you|du|toi|tú
Még nincs mit mutatni.|Nothing to show yet.|Noch nichts zu zeigen.|Rien à afficher pour l’instant.|Aún no hay nada que mostrar.
Barát jelölése|Add a friend|Freund hinzufügen|Ajouter un ami|Añadir un amigo
Barátjelölés elküldve.|Friend request sent.|Freundschaftsanfrage gesendet.|Demande d’ami envoyée.|Solicitud de amistad enviada.
Mostantól barátok vagytok.|You are now friends.|Ihr seid jetzt befreundet.|Vous êtes maintenant amis.|Ahora sois amigos.
Már elküldted a jelölést.|You have already sent a request.|Du hast bereits eine Anfrage gesendet.|Tu as déjà envoyé une demande.|Ya enviaste una solicitud.
Már barátok vagytok.|You are already friends.|Ihr seid bereits befreundet.|Vous êtes déjà amis.|Ya sois amigos.
Teljes szett|Complete the look|Komplettes Outfit|Tenue complète|Conjunto completo
Ehhez illik – színek és stílus alapján válogatva.|Goes with this – picked by colour and style.|Passt dazu – nach Farbe und Stil ausgewählt.|Va avec – choisi selon la couleur et le style.|Combina con esto: elegido por color y estilo.
Másik javaslat|Another suggestion|Anderer Vorschlag|Autre suggestion|Otra sugerencia
Próbababa magassága|Mannequin height|Größe der Figur|Taille du mannequin|Altura del maniquí
Átlagos|Average|Mittel|Moyenne|Media
Vékony (S)|Slim (S)|Schlank (S)|Mince (S)|Delgado (S)
Átlagos (M)|Average (M)|Mittel (M)|Moyen (M)|Medio (M)
Erős (L–XL)|Broad (L–XL)|Kräftig (L–XL)|Fort (L–XL)|Robusto (L–XL)
A próbababa ezzel az alkattal mutatja a ruhákat, és jelzi, ha egy méret szűk vagy bő.|The mannequin shows clothes with this build and tells you if a size is tight or loose.|Die Figur zeigt Kleidung mit diesem Körperbau und sagt dir, wenn eine Größe eng oder weit ist.|Le mannequin montre les vêtements avec cette silhouette et indique si une taille est serrée ou ample.|El maniquí muestra la ropa con esta complexión e indica si una talla queda ajustada u holgada.
Szállítás alatt|In transit|Unterwegs|En cours de livraison|En camino
Kézbesítve|Delivered|Zugestellt|Livrée|Entregado
Szimuláció: a következő lépés kb.|Simulation: next step in about|Simulation: nächster Schritt in etwa|Simulation : prochaine étape dans environ|Simulación: el siguiente paso en unos
perc múlva jön.|min.|Min.|min.|min.
Szimulált fizetés · nem történik valódi terhelés|Simulated payment · you won’t be charged|Simulierte Zahlung · keine echte Abbuchung|Paiement simulé · aucun débit réel|Pago simulado · no se realiza ningún cargo
Fizetés|Payment|Zahlung|Paiement|Pago
Nincs fizetésre váró kosár. Nyisd meg a kosarat, és indítsd újra a fizetést.|There is no cart waiting for payment. Open the cart and start the checkout again.|Kein Warenkorb wartet auf Zahlung. Öffne den Warenkorb und starte die Zahlung erneut.|Aucun panier en attente de paiement. Ouvre le panier et relance le paiement.|No hay ningún carrito pendiente de pago. Abre el carrito y vuelve a iniciar el pago.
Fizetendő|Total due|Zu zahlen|À payer|Total a pagar
Fizetés jóváhagyása|Confirm payment|Zahlung bestätigen|Confirmer le paiement|Confirmar pago
Feldolgozás…|Processing…|Wird verarbeitet…|Traitement…|Procesando…
Mégse|Cancel|Abbrechen|Annuler|Cancelar
Sikeres fizetés!|Payment successful!|Zahlung erfolgreich!|Paiement réussi !|¡Pago realizado!
Rendelés|Order|Bestellung|Commande|Pedido
Fizetés lejárt|Payment expired|Zahlung abgelaufen|Paiement expiré|Pago caducado
Kupon|Coupon|Gutschein|Coupon|Cupón
Tovább a fizetéshez|Go to checkout|Zur Kasse|Passer au paiement|Ir al pago
db|pc|Stk.|pce|ud.
Elérhető|Available|Verfügbar|Disponible|Disponible
most|just now|gerade eben|à l’instant|ahora mismo
Érvénytelen dátum.|Invalid date.|Ungültiges Datum.|Date invalide.|Fecha no válida.
Érvénytelen kérés.|Invalid request.|Ungültige Anfrage.|Requête invalide.|Solicitud no válida.
Nem található|Not found|Nicht gefunden|Introuvable|No encontrado
Az oldal nem található|Page not found|Seite nicht gefunden|Page introuvable|Página no encontrada
Ez az oldal nem létezik, vagy elköltözött.|This page doesn’t exist or has moved.|Diese Seite existiert nicht oder wurde verschoben.|Cette page n’existe pas ou a été déplacée.|Esta página no existe o se ha movido.
Vissza a főoldalra|Back to the home page|Zurück zur Startseite|Retour à l’accueil|Volver al inicio
Webshop|Online shop|Onlineshop|Boutique en ligne|Tienda online
Rendelés állapota|Order status|Bestellstatus|Statut de la commande|Estado del pedido
Állapot mentve.|Status saved.|Status gespeichert.|Statut enregistré.|Estado guardado.
Még nincs beérkezett rendelés.|No orders yet.|Noch keine Bestellungen.|Aucune commande pour l’instant.|Aún no hay pedidos.
A termék bekerült a kollekcióba.|The product was added to the collection.|Das Produkt wurde zur Kollektion hinzugefügt.|Le produit a été ajouté à la collection.|El producto se añadió a la colección.
Termék mentve.|Product saved.|Produkt gespeichert.|Produit enregistré.|Producto guardado.
Leveszed a kiválasztott terméket a kínálatból?|Remove the selected product from the range?|Das ausgewählte Produkt aus dem Sortiment nehmen?|Retirer le produit sélectionné de l’offre ?|¿Retirar el producto seleccionado del catálogo?
Termék levéve.|Product removed.|Produkt entfernt.|Produit retiré.|Producto retirado.
Vásárló|Customer|Kunde|Client|Cliente
Webshopajánlat mentve.|Shop offer saved.|Shop-Angebot gespeichert.|Offre de boutique enregistrée.|Oferta de tienda guardada.
Jelszó megjelenítése|Show password|Passwort anzeigen|Afficher le mot de passe|Mostrar contraseña
Jelszó elrejtése|Hide password|Passwort verbergen|Masquer le mot de passe|Ocultar contraseña
A két jelszó nem egyezik.|The two passwords don’t match.|Die beiden Passwörter stimmen nicht überein.|Les deux mots de passe ne correspondent pas.|Las dos contraseñas no coinciden.
Véletlen szett|Random outfit|Zufälliges Outfit|Tenue aléatoire|Conjunto aleatorio
Magasság|Height|Körpergröße|Hauteur|Altura
Húzd ide a ruhát|Drag clothes here|Kleidung hierher ziehen|Fais glisser les vêtements ici|Arrastra la ropa aquí
Betűrve|Tucked in|Eingesteckt|Rentré|Por dentro
Kép mentése ↓|Save image ↓|Bild speichern ↓|Enregistrer l’image ↓|Guardar imagen ↓
Próbafülke|Fitting room|Umkleidekabine|Cabine d’essayage|Probador
Bőrtónus|Skin tone|Hautton|Teint|Tono de piel
Próbababa alkata|Mannequin build|Figur der Puppe|Silhouette du mannequin|Complexión del maniquí
pl. Hétvégi laza|e.g. Casual weekend|z. B. Lässiges Wochenende|p. ex. Week-end décontracté|p. ej. Fin de semana informal
Világos bőr|Light skin|Helle Haut|Peau claire|Piel clara
Közepes bőr|Medium skin|Mittlere Haut|Peau moyenne|Piel media
Barna bőr|Brown skin|Braune Haut|Peau brune|Piel morena
Sötét bőr|Dark skin|Dunkle Haut|Peau foncée|Piel oscura
Fejfedő|Headwear|Kopfbedeckung|Couvre-chef|Gorro
Karóra / karkötő|Watch / bracelet|Uhr / Armband|Montre / bracelet|Reloj / pulsera
Még nincs rajtad semmi.|You’re not wearing anything yet.|Du trägst noch nichts.|Tu ne portes encore rien.|Todavía no llevas nada.
Előbb vegyél fel legalább egy ruhát.|Put on at least one item first.|Zieh zuerst mindestens ein Teil an.|Mets d’abord au moins un vêtement.|Primero ponte al menos una prenda.
Kuponkód|Coupon code|Gutscheincode|Code promo|Código de cupón
Beváltás|Redeem|Einlösen|Utiliser|Canjear
Eltávolítás|Remove|Entfernen|Retirer|Quitar
kedvezmény beváltva.|discount applied.|Rabatt eingelöst.|de réduction appliquée.|de descuento aplicado.
Korábbiak|Earlier posts|Ältere Beiträge|Plus anciens|Anteriores
Próbababa mentve.|Mannequin saved.|Puppe gespeichert.|Mannequin enregistré.|Maniquí guardado.
A művelet nem sikerült.|The action failed.|Die Aktion ist fehlgeschlagen.|L’action a échoué.|La acción ha fallado.
Legalább 8 karakter|At least 8 characters|Mindestens 8 Zeichen|Au moins 8 caractères|Al menos 8 caracteres
Kisbetű|Lowercase letter|Kleinbuchstabe|Minuscule|Minúscula
Nagybetű|Uppercase letter|Großbuchstabe|Majuscule|Mayúscula
Szám|Number|Zahl|Chiffre|Número
Gyenge jelszó|Weak password|Schwaches Passwort|Mot de passe faible|Contraseña débil
Közepes jelszó|Fair password|Mittleres Passwort|Mot de passe moyen|Contraseña aceptable
Majdnem jó jelszó|Almost there|Fast gut|Presque bon|Casi lista
Erős jelszó|Strong password|Starkes Passwort|Mot de passe fort|Contraseña segura
A jelszó legalább 8 karakter legyen, és legyen benne kisbetű, nagybetű és szám.|The password must be at least 8 characters long and contain a lowercase letter, an uppercase letter and a number.|Das Passwort muss mindestens 8 Zeichen lang sein und einen Kleinbuchstaben, einen Großbuchstaben und eine Zahl enthalten.|Le mot de passe doit comporter au moins 8 caractères, dont une minuscule, une majuscule et un chiffre.|La contraseña debe tener al menos 8 caracteres e incluir una minúscula, una mayúscula y un número.
Szűk|Tight|Eng|Serré|Ajustado
Bő|Loose|Weit|Ample|Holgado
A szett a kosárba került.|The outfit was added to the cart.|Das Outfit liegt im Warenkorb.|La tenue a été ajoutée au panier.|El conjunto se añadió a la cesta.
Ez a termék már nem elérhető.|This product is no longer available.|Dieses Produkt ist nicht mehr verfügbar.|Ce produit n’est plus disponible.|Este producto ya no está disponible.
Ebből a méretből elfogyott. Jelöld kedvencnek ☆, és szólunk, ha újra kapható.|This size is sold out. Mark it as a favourite ☆ and we’ll tell you when it’s back.|Diese Größe ist ausverkauft. Markiere sie als Favorit ☆, dann sagen wir Bescheid, sobald sie wieder da ist.|Cette taille est épuisée. Ajoute-la aux favoris ☆ et nous te préviendrons de son retour.|Esta talla está agotada. Márcala como favorita ☆ y te avisaremos cuando vuelva.
Elfogyott|Sold out|Ausverkauft|Épuisé|Agotado
Kedvenc|Favourite|Favorit|Favori|Favorito
Saját ruhám|Owned|In meinem Besitz|Dans ma garde-robe|En mi armario
Mennyiség|Quantity|Menge|Quantité|Cantidad
Szettnapló · Gardrób · Barátok|Outfit diary · Wardrobe · Friends|Outfit-Tagebuch · Kleiderschrank · Freunde|Journal de tenues · Garde-robe · Amis|Diario de conjuntos · Armario · Amigos
Jegyezd fel, mit viselsz ma, tervezd meg a heted, és nézd meg, mit hordanak a barátaid. A bolt csak a hiányzó darabokhoz kell.|Log what you wear today, plan your week and see what your friends are wearing. The shop is only for the missing pieces.|Notiere, was du heute trägst, plane deine Woche und sieh dir an, was deine Freunde tragen. Der Shop ist nur für die fehlenden Teile da.|Note ce que tu portes aujourd’hui, planifie ta semaine et regarde ce que portent tes amis. La boutique ne sert qu’aux pièces manquantes.|Registra lo que llevas hoy, planifica tu semana y mira lo que llevan tus amigos. La tienda solo es para las prendas que faltan.
Szettnapló és naptár|Outfit diary and calendar|Outfit-Tagebuch und Kalender|Journal de tenues et calendrier|Diario de conjuntos y calendario
Egy kattintás, és megvan, mit viseltél ma. A hetedet előre is megtervezheted.|One click logs what you wore today. You can plan your week ahead too.|Ein Klick, und dein heutiges Outfit ist notiert. Du kannst auch deine Woche im Voraus planen.|Un clic suffit pour noter ta tenue du jour. Tu peux aussi planifier ta semaine.|Con un clic registras lo que llevas hoy. También puedes planificar tu semana.
Set Deck próbababa|Set Deck mannequin|Set-Deck-Puppe|Mannequin Set Deck|Maniquí Set Deck
Húzd a ruháidat a próbababára, és mentsd el a kedvenc szettjeidet.|Drag your clothes onto the mannequin and save your favourite outfits.|Zieh deine Kleidung auf die Puppe und speichere deine Lieblingsoutfits.|Fais glisser tes vêtements sur le mannequin et enregistre tes tenues préférées.|Arrastra tu ropa al maniquí y guarda tus conjuntos favoritos.
Barátok és hírfolyam|Friends and feed|Freunde und Feed|Amis et fil d’actualité|Amigos y novedades
Nézd meg, mit hordanak a barátaid, és értékeld a szettjeiket.|See what your friends wear and rate their outfits.|Sieh dir an, was deine Freunde tragen, und bewerte ihre Outfits.|Regarde ce que portent tes amis et note leurs tenues.|Mira lo que llevan tus amigos y valora sus conjuntos.
Bolt több ajánlattal|A shop with several offers|Shop mit mehreren Angeboten|Une boutique aux offres multiples|Tienda con varias ofertas
Ha valami hiányzik, a legjobb bolti ajánlatból választhatsz.|If something is missing, you can pick the best shop offer.|Wenn etwas fehlt, wählst du das beste Shop-Angebot.|S’il te manque quelque chose, choisis la meilleure offre.|Si te falta algo, puedes elegir la mejor oferta.
Fiók|Account|Konto|Compte|Cuenta
Regisztráció|Sign up|Registrieren|Inscription|Registro
Szabályzat|Rules|Regeln|Règlement|Normas
Üdv újra!|Welcome back!|Willkommen zurück!|Content de te revoir !|¡Hola de nuevo!
Lépj be az e-mail-címeddel és a jelszavaddal.|Sign in with your email address and password.|Melde dich mit deiner E-Mail-Adresse und deinem Passwort an.|Connecte-toi avec ton adresse e-mail et ton mot de passe.|Inicia sesión con tu correo electrónico y tu contraseña.
Még nincs fiókod?|No account yet?|Noch kein Konto?|Pas encore de compte ?|¿Aún no tienes cuenta?
Regisztrálj!|Sign up!|Registriere dich!|Inscris-toi !|¡Regístrate!
Nem (nem kötelező)|Gender (optional)|Geschlecht (optional)|Genre (facultatif)|Género (opcional)
Jelszó még egyszer|Repeat password|Passwort wiederholen|Confirme le mot de passe|Repite la contraseña
Nyilatkozatok|Consents|Einwilligungen|Consentements|Consentimientos
Elolvastam és elfogadom az Általános Szerződési Feltételeket.|I have read and accept the Terms and Conditions.|Ich habe die Allgemeinen Geschäftsbedingungen gelesen und akzeptiere sie.|J’ai lu et j’accepte les Conditions générales.|He leído y acepto las Condiciones generales.
Hozzájárulok, hogy az adataimat az Adatkezelési tájékoztató szerint kezeljék.|I agree to my data being processed as described in the Privacy notice.|Ich willige ein, dass meine Daten gemäß den Datenschutzhinweisen verarbeitet werden.|J’accepte que mes données soient traitées selon la Politique de confidentialité.|Acepto que mis datos se traten según el Aviso de privacidad.
Elmúltam 16 éves.|I am at least 16 years old.|Ich bin mindestens 16 Jahre alt.|J’ai au moins 16 ans.|Tengo al menos 16 años.
A teljes szöveget itt olvashatod:|Read the full text here:|Den vollständigen Text findest du hier:|Lis le texte complet ici :|Lee el texto completo aquí:
Van már fiókod?|Already have an account?|Schon ein Konto?|Déjà un compte ?|¿Ya tienes cuenta?
Lépj be!|Sign in!|Melde dich an!|Connecte-toi !|¡Inicia sesión!
Hatályos: 2026. december 10. A Wornwell iskolai projekt: a fizetés szimulált, valódi terhelés nem történik.|Effective: 10 December 2026. Wornwell is a school project: payment is simulated and no real charge is made.|Gültig ab: 10. Dezember 2026. Wornwell ist ein Schulprojekt: Die Zahlung ist simuliert, es wird nichts wirklich abgebucht.|En vigueur : 10 décembre 2026. Wornwell est un projet scolaire : le paiement est simulé, aucun débit réel n’a lieu.|Vigente desde: 10 de diciembre de 2026. Wornwell es un proyecto escolar: el pago es simulado y no se realiza ningún cargo real.
Általános Szerződési Feltételek|Terms and Conditions|Allgemeine Geschäftsbedingungen|Conditions générales|Condiciones generales
A Wornwell egy iskolai projektként működő online gardrób- és divatbolt-alkalmazás. Az oldal használatával elfogadod ezeket a feltételeket.|Wornwell is an online wardrobe and fashion shop app run as a school project. By using the site you accept these terms.|Wornwell ist eine Online-Kleiderschrank- und Modeshop-App, die als Schulprojekt betrieben wird. Mit der Nutzung der Seite akzeptierst du diese Bedingungen.|Wornwell est une application de garde-robe et de boutique de mode en ligne réalisée dans le cadre d’un projet scolaire. En utilisant le site, tu acceptes ces conditions.|Wornwell es una aplicación de armario y tienda de moda en línea creada como proyecto escolar. Al usar el sitio, aceptas estas condiciones.
A regisztrációhoz nevet vagy becenevet, működő e-mail-címet és telefonszámot kell megadnod. Egy személy egy fiókot használhat.|To register, you need to give a name or nickname, a working email address and a phone number. Each person may use one account.|Für die Registrierung brauchst du einen Namen oder Spitznamen, eine funktionierende E-Mail-Adresse und eine Telefonnummer. Jede Person darf ein Konto nutzen.|Pour t’inscrire, tu dois indiquer un nom ou un pseudo, une adresse e-mail valide et un numéro de téléphone. Chaque personne ne peut utiliser qu’un seul compte.|Para registrarte debes indicar un nombre o apodo, un correo electrónico válido y un número de teléfono. Cada persona puede usar una sola cuenta.
A jelszavad titokban tartása a te felelősséged. Ha úgy gondolod, hogy más is hozzáfért a fiókodhoz, azonnal változtasd meg a jelszavad.|Keeping your password secret is your responsibility. If you think someone else has accessed your account, change your password immediately.|Du bist dafür verantwortlich, dein Passwort geheim zu halten. Wenn du glaubst, dass jemand anderes auf dein Konto zugegriffen hat, ändere sofort dein Passwort.|Tu es responsable de la confidentialité de ton mot de passe. Si tu penses qu’une autre personne a accédé à ton compte, change immédiatement ton mot de passe.|Mantener tu contraseña en secreto es tu responsabilidad. Si crees que otra persona ha accedido a tu cuenta, cambia la contraseña de inmediato.
A boltban megjelenő árak forintban értendők. A partnerboltok ajánlatai tájékoztató jellegűek.|Prices in the shop are in Hungarian forints. Partner shop offers are for information only.|Die Preise im Shop verstehen sich in Forint. Die Angebote der Partnershops dienen nur zur Information.|Les prix de la boutique sont indiqués en forints. Les offres des boutiques partenaires sont données à titre indicatif.|Los precios de la tienda están en forintos. Las ofertas de las tiendas asociadas son orientativas.
A fizetés szimulált: valódi terhelés nem történik, a rendelések állapota automatikusan halad.|Payment is simulated: no real charge is made, and order statuses advance automatically.|Die Zahlung ist simuliert: Es wird nichts wirklich abgebucht, und der Bestellstatus läuft automatisch weiter.|Le paiement est simulé : aucun débit réel n’a lieu et le statut des commandes avance automatiquement.|El pago es simulado: no se realiza ningún cargo real y el estado de los pedidos avanza automáticamente.
A kuponkódok fiókonként egyszer válthatók be, és készpénzre nem válthatók.|Coupon codes can be redeemed once per account and cannot be exchanged for cash.|Gutscheincodes können pro Konto einmal eingelöst und nicht in Bargeld umgetauscht werden.|Les codes promo sont utilisables une fois par compte et ne sont pas échangeables contre de l’argent.|Los códigos de cupón se pueden canjear una vez por cuenta y no se pueden cambiar por dinero.
A szolgáltatás karbantartás vagy hiba miatt átmenetileg elérhetetlen lehet; az ebből eredő károkért nem vállalunk felelősséget.|The service may be temporarily unavailable because of maintenance or errors; we accept no liability for any resulting damage.|Der Dienst kann wegen Wartung oder Fehlern vorübergehend nicht erreichbar sein; für daraus entstehende Schäden übernehmen wir keine Haftung.|Le service peut être temporairement indisponible pour cause de maintenance ou de panne ; nous déclinons toute responsabilité pour les dommages qui en résulteraient.|El servicio puede no estar disponible temporalmente por mantenimiento o errores; no nos hacemos responsables de los daños derivados.
A feltételeket bármikor módosíthatjuk; a változásokról az oldalon tájékoztatunk.|We may change these terms at any time; changes are announced on the site.|Wir können die Bedingungen jederzeit ändern; über Änderungen informieren wir auf der Seite.|Nous pouvons modifier ces conditions à tout moment ; les changements sont annoncés sur le site.|Podemos modificar estas condiciones en cualquier momento; informaremos de los cambios en el sitio.
Adatkezelési tájékoztató|Privacy notice|Datenschutzhinweise|Politique de confidentialité|Aviso de privacidad
Az adatkezelő a Wornwell projektcsapata.|The data controller is the Wornwell project team.|Verantwortlich für die Datenverarbeitung ist das Wornwell-Projektteam.|Le responsable du traitement des données est l’équipe du projet Wornwell.|El responsable del tratamiento de datos es el equipo del proyecto Wornwell.
A kezelt adatok: felhasználónév, e-mail-cím, telefonszám, a nemed (ha megadod), profilkép, méretek, szettek, naplóbejegyzések, üzenetek és rendelések.|Data we process: username, email address, phone number, your gender (if you give it), profile picture, sizes, outfits, diary entries, messages and orders.|Verarbeitete Daten: Benutzername, E-Mail-Adresse, Telefonnummer, dein Geschlecht (falls angegeben), Profilbild, Größen, Outfits, Tagebucheinträge, Nachrichten und Bestellungen.|Données traitées : nom d’utilisateur, adresse e-mail, numéro de téléphone, ton genre (si tu l’indiques), photo de profil, tailles, tenues, entrées du journal, messages et commandes.|Datos tratados: nombre de usuario, correo electrónico, teléfono, tu género (si lo indicas), foto de perfil, tallas, conjuntos, entradas del diario, mensajes y pedidos.
Az adatkezelés célja a fiók működtetése, a rendelések teljesítése és a közösségi funkciók biztosítása. A jogalap a hozzájárulásod és a szerződés teljesítése.|The purpose of processing is to run your account, fulfil orders and provide the community features. The legal basis is your consent and the performance of the contract.|Zweck der Verarbeitung ist der Betrieb deines Kontos, die Abwicklung von Bestellungen und die Bereitstellung der Community-Funktionen. Rechtsgrundlage sind deine Einwilligung und die Vertragserfüllung.|Le traitement a pour but de faire fonctionner ton compte, d’exécuter les commandes et de fournir les fonctions communautaires. La base légale est ton consentement et l’exécution du contrat.|La finalidad del tratamiento es gestionar tu cuenta, tramitar los pedidos y ofrecer las funciones sociales. La base legal es tu consentimiento y la ejecución del contrato.
A jelszavadat csak titkosítva (bcrypt-lenyomatként) tároljuk, így azt senki sem láthatja.|We store your password only in encrypted form (as a bcrypt hash), so nobody can see it.|Dein Passwort speichern wir nur verschlüsselt (als bcrypt-Hash), daher kann es niemand sehen.|Ton mot de passe est stocké uniquement sous forme chiffrée (empreinte bcrypt) : personne ne peut le voir.|Guardamos tu contraseña solo cifrada (como hash bcrypt), así que nadie puede verla.
Az adataidat nem adjuk el, és harmadik félnek csak a rendelés teljesítéséhez szükséges mértékben adjuk át.|We don’t sell your data, and we share it with third parties only as far as needed to fulfil an order.|Wir verkaufen deine Daten nicht und geben sie an Dritte nur weiter, soweit es für die Abwicklung einer Bestellung nötig ist.|Nous ne vendons pas tes données et ne les transmettons à des tiers que dans la mesure nécessaire à l’exécution d’une commande.|No vendemos tus datos y solo los compartimos con terceros en la medida necesaria para tramitar un pedido.
Jogod van az adataidhoz hozzáférni, azokat helyesbíteni vagy töröltetni, és a hozzájárulásodat bármikor visszavonhatod.|You have the right to access, correct or delete your data, and you can withdraw your consent at any time.|Du hast das Recht, deine Daten einzusehen, berichtigen oder löschen zu lassen, und du kannst deine Einwilligung jederzeit widerrufen.|Tu as le droit d’accéder à tes données, de les rectifier ou de les faire supprimer, et tu peux retirer ton consentement à tout moment.|Tienes derecho a acceder a tus datos, corregirlos o pedir su eliminación, y puedes retirar tu consentimiento en cualquier momento.
Az adatokat a fiók törléséig vagy a projekt lezárásáig őrizzük meg.|We keep the data until your account is deleted or the project ends.|Wir speichern die Daten, bis dein Konto gelöscht oder das Projekt beendet wird.|Nous conservons les données jusqu’à la suppression de ton compte ou la fin du projet.|Conservamos los datos hasta que se elimine tu cuenta o finalice el proyecto.
Sütik és helyi tárolás|Cookies and local storage|Cookies und lokaler Speicher|Cookies et stockage local|Cookies y almacenamiento local
Egyetlen munkamenet-sütit használunk, hogy belépve maradj; ez legfeljebb 8 óráig érvényes.|We use a single session cookie to keep you signed in; it is valid for up to 8 hours.|Wir verwenden ein einziges Sitzungscookie, damit du angemeldet bleibst; es gilt höchstens 8 Stunden.|Nous utilisons un seul cookie de session pour que tu restes connecté(e) ; il est valable 8 heures au maximum.|Usamos una única cookie de sesión para mantener tu sesión iniciada; es válida durante 8 horas como máximo.
A böngésződben tároljuk a kosarad, a választott nyelvet és a témát, hogy legközelebb is megmaradjanak.|We store your cart, chosen language and theme in your browser so they are kept for next time.|Warenkorb, gewählte Sprache und Design speichern wir in deinem Browser, damit sie beim nächsten Mal erhalten bleiben.|Ton panier, la langue et le thème choisis sont enregistrés dans ton navigateur pour la prochaine fois.|Guardamos tu cesta, el idioma y el tema elegidos en tu navegador para que se conserven la próxima vez.
Reklám- vagy követő sütiket nem használunk.|We don’t use advertising or tracking cookies.|Werbe- oder Tracking-Cookies verwenden wir nicht.|Nous n’utilisons pas de cookies publicitaires ni de suivi.|No usamos cookies publicitarias ni de seguimiento.
Közösségi irányelvek|Community guidelines|Community-Richtlinien|Règles de la communauté|Normas de la comunidad
Légy kedves a többiekkel: a sértő, gyűlölködő vagy zaklató tartalom tilos.|Be kind to others: offensive, hateful or harassing content is not allowed.|Sei freundlich zu anderen: Beleidigende, hasserfüllte oder belästigende Inhalte sind verboten.|Sois bienveillant(e) : les contenus insultants, haineux ou harcelants sont interdits.|Sé amable con los demás: está prohibido el contenido ofensivo, de odio o acoso.
Csak olyan képet tölts fel, amelynek a felhasználására jogod van.|Only upload pictures you have the right to use.|Lade nur Bilder hoch, die du verwenden darfst.|Ne mets en ligne que des images que tu as le droit d’utiliser.|Sube solo imágenes que tengas derecho a usar.
Ne oszd meg mások személyes adatait az engedélyük nélkül.|Don’t share other people’s personal data without their permission.|Teile keine personenbezogenen Daten anderer ohne deren Erlaubnis.|Ne partage pas les données personnelles d’autrui sans leur accord.|No compartas datos personales de otras personas sin su permiso.
A szabályokat megszegő fiókokat felfüggeszthetjük vagy törölhetjük.|We may suspend or delete accounts that break the rules.|Konten, die gegen die Regeln verstoßen, können wir sperren oder löschen.|Nous pouvons suspendre ou supprimer les comptes qui enfreignent les règles.|Podemos suspender o eliminar las cuentas que incumplan las normas.
Tovább a regisztrációhoz|Continue to sign-up|Weiter zur Registrierung|Continuer vers l’inscription|Continuar al registro
© 2026 Wornwell · Iskolai projekt|© 2026 Wornwell · School project|© 2026 Wornwell · Schulprojekt|© 2026 Wornwell · Projet scolaire|© 2026 Wornwell · Proyecto escolar
Érvénytelen értesítés.|Invalid notification.|Ungültige Benachrichtigung.|Notification invalide.|Notificación no válida.
Ismeretlen fizetés.|Unknown payment.|Unbekannte Zahlung.|Paiement inconnu.|Pago desconocido.
Eltérő fizetési összeg.|The payment amount doesn’t match.|Der Zahlungsbetrag stimmt nicht überein.|Le montant du paiement ne correspond pas.|El importe del pago no coincide.
Érvénytelen kosár.|Invalid cart.|Ungültiger Warenkorb.|Panier invalide.|Cesta no válida.
Érvénytelen tétel.|Invalid item.|Ungültiger Artikel.|Article invalide.|Artículo no válido.
Adj meg egy kuponkódot.|Enter a coupon code.|Gib einen Gutscheincode ein.|Saisis un code promo.|Introduce un código de cupón.
Ismeretlen vagy lejárt kuponkód.|Unknown or expired coupon code.|Unbekannter oder abgelaufener Gutscheincode.|Code promo inconnu ou expiré.|Código de cupón desconocido o caducado.
Ezt a kupont már beváltottad.|You’ve already used this coupon.|Diesen Gutschein hast du bereits eingelöst.|Tu as déjà utilisé ce code promo.|Ya has canjeado este cupón.
Érvénytelen ruhadarab.|Invalid clothing item.|Ungültiges Kleidungsstück.|Vêtement invalide.|Prenda no válida.
Más felhasználó szettjét értékelheted.|You can only rate other users’ outfits.|Du kannst nur Outfits anderer bewerten.|Tu ne peux noter que les tenues des autres.|Solo puedes valorar conjuntos de otros usuarios.
Érvénytelen felhasználó.|Invalid user.|Ungültiger Benutzer.|Utilisateur invalide.|Usuario no válido.
Az üzenet 1–5000 karakter lehet.|A message can be 1–5000 characters long.|Eine Nachricht darf 1–5000 Zeichen lang sein.|Un message peut contenir de 1 à 5000 caractères.|Un mensaje puede tener entre 1 y 5000 caracteres.
A hozzászólás 1–500 karakter lehet.|A comment can be 1–500 characters long.|Ein Kommentar darf 1–500 Zeichen lang sein.|Un commentaire peut contenir de 1 à 500 caractères.|Un comentario puede tener entre 1 y 500 caracteres.
A hozzászólás nem található.|Comment not found.|Kommentar nicht gefunden.|Commentaire introuvable.|Comentario no encontrado.
Érvénytelen időszak.|Invalid period.|Ungültiger Zeitraum.|Période invalide.|Periodo no válido.
Érvénytelen alkalom vagy megjegyzés.|Invalid occasion or note.|Ungültiger Anlass oder ungültige Notiz.|Occasion ou note invalide.|Ocasión o nota no válida.
Csak a barátaid mai vagy korábbi szettjét értékelheted.|You can only rate your friends’ outfits from today or earlier.|Du kannst nur heutige oder frühere Outfits deiner Freunde bewerten.|Tu ne peux noter que les tenues de tes amis du jour ou antérieures.|Solo puedes valorar conjuntos de tus amigos de hoy o anteriores.
Érvénytelen rendelési állapot.|Invalid order status.|Ungültiger Bestellstatus.|Statut de commande invalide.|Estado de pedido no válido.
Nincs ilyen rendelés.|No such order.|Diese Bestellung gibt es nicht.|Cette commande n’existe pas.|No existe ese pedido.
Rendelés frissítve.|Order updated.|Bestellung aktualisiert.|Commande mise à jour.|Pedido actualizado.
Érvénytelen választás.|Invalid choice.|Ungültige Auswahl.|Choix invalide.|Opción no válida.
A regisztrációhoz fogadd el a felhasználási feltételeket és az adatkezelési tájékoztatót.|To sign up, accept the terms of use and the privacy notice.|Akzeptiere für die Registrierung die Nutzungsbedingungen und die Datenschutzhinweise.|Pour t’inscrire, accepte les conditions d’utilisation et la politique de confidentialité.|Para registrarte, acepta las condiciones de uso y el aviso de privacidad.
Kijelentkeztél.|You’ve signed out.|Du hast dich abgemeldet.|Tu es déconnecté(e).|Has cerrado sesión.
Nem található.|Not found.|Nicht gefunden.|Introuvable.|No encontrado.
Adatbázishiba. Ellenőrizd a kapcsolatot és az SQL importját.|Database error. Check the connection and the SQL import.|Datenbankfehler. Prüfe die Verbindung und den SQL-Import.|Erreur de base de données. Vérifie la connexion et l’import SQL.|Error de base de datos. Comprueba la conexión y la importación SQL.
Ellenőrizd a termék adatait.|Check the product details.|Prüfe die Produktdaten.|Vérifie les informations du produit.|Comprueba los datos del producto.
HTTPS képlinket adj meg.|Enter an HTTPS image link.|Gib einen HTTPS-Bildlink an.|Indique un lien d’image HTTPS.|Introduce un enlace de imagen HTTPS.
Érvénytelen ár vagy készlet.|Invalid price or stock.|Ungültiger Preis oder Bestand.|Prix ou stock invalide.|Precio o existencias no válidos.
A termék nem található.|Product not found.|Produkt nicht gefunden.|Produit introuvable.|Producto no encontrado.
Termék levéve a kínálatból.|Product removed from the range.|Produkt aus dem Sortiment genommen.|Produit retiré de l’offre.|Producto retirado del catálogo.
Adj meg terméket, boltnevet, árat és HTTPS terméklinket.|Enter a product, shop name, price and HTTPS product link.|Gib Produkt, Shopname, Preis und HTTPS-Produktlink an.|Indique un produit, un nom de boutique, un prix et un lien produit HTTPS.|Introduce producto, nombre de tienda, precio y enlace HTTPS del producto.
Érvénytelen gardróbadat.|Invalid wardrobe data.|Ungültige Kleiderschrankdaten.|Données de garde-robe invalides.|Datos de armario no válidos.
A termék nem elérhető.|The product is not available.|Das Produkt ist nicht verfügbar.|Le produit n’est pas disponible.|El producto no está disponible.
Gardrób mentve.|Wardrobe saved.|Kleiderschrank gespeichert.|Garde-robe enregistrée.|Armario guardado.
Érvénytelen termék.|Invalid product.|Ungültiges Produkt.|Produit invalide.|Producto no válido.
Adj meg 1–5 csillagot és legfeljebb 1000 karakteres szöveget.|Give 1–5 stars and up to 1000 characters of text.|Vergib 1–5 Sterne und höchstens 1000 Zeichen Text.|Donne 1 à 5 étoiles et un texte de 1000 caractères maximum.|Da de 1 a 5 estrellas y un texto de hasta 1000 caracteres.
Csak a nálunk megvásárolt termékről írhatsz véleményt.|You can only review products you bought here.|Du kannst nur hier gekaufte Produkte bewerten.|Tu ne peux donner ton avis que sur des produits achetés ici.|Solo puedes opinar sobre productos comprados aquí.
Nincs értékelésed ehhez a termékhez.|You haven’t reviewed this product.|Du hast dieses Produkt nicht bewertet.|Tu n’as pas noté ce produit.|No has valorado este producto.
Megérkeztek a ruháid!|Your clothes have arrived!|Deine Kleidung ist da!|Tes vêtements sont arrivés !|¡Tu ropa ha llegado!
A rendelésed feldolgozás alatt van.|Your order is being processed.|Deine Bestellung wird bearbeitet.|Ta commande est en cours de traitement.|Tu pedido se está procesando.
Úton vannak a ruháid!|Your clothes are on their way!|Deine Kleidung ist unterwegs!|Tes vêtements sont en route !|¡Tu ropa está en camino!
Kézbesítettük a rendelésed. Jó viselést!|Your order has been delivered. Enjoy wearing it!|Deine Bestellung wurde zugestellt. Viel Freude beim Tragen!|Ta commande a été livrée. Profite bien !|Tu pedido se ha entregado. ¡Que lo disfrutes!
Megérkeztek a ruháid, átveheted őket!|Your clothes have arrived and are ready for pickup!|Deine Kleidung ist da und kann abgeholt werden!|Tes vêtements sont arrivés, tu peux les retirer !|¡Tu ropa ha llegado y puedes recogerla!
Átvetted a rendelésed. Jó viselést!|You’ve picked up your order. Enjoy wearing it!|Du hast deine Bestellung abgeholt. Viel Freude beim Tragen!|Tu as retiré ta commande. Profite bien !|Has recogido tu pedido. ¡Que lo disfrutes!
Ma erre készültél – nézd meg a mai szetted!|Today’s the day you planned for – check out today’s outfit!|Heute ist es so weit – sieh dir dein heutiges Outfit an!|C’est le jour prévu – regarde ta tenue du jour !|¡Hoy es el día que planeaste: mira tu conjunto de hoy!
Mit viselsz ma? Jegyezd fel a mai szetted!|What are you wearing today? Log today’s outfit!|Was trägst du heute? Trag dein heutiges Outfit ein!|Que portes-tu aujourd’hui ? Note ta tenue du jour !|¿Qué llevas hoy? ¡Registra tu conjunto de hoy!
Üdv a Wornwellen! Jelöld meg a saját ruháidat a boltban, és állítsd össze az első szetted.|Welcome to Wornwell! Mark the clothes you own in the shop and put together your first outfit.|Willkommen bei Wornwell! Markiere im Shop deine eigenen Kleidungsstücke und stell dein erstes Outfit zusammen.|Bienvenue sur Wornwell ! Indique tes vêtements dans la boutique et compose ta première tenue.|¡Bienvenido a Wornwell! Marca la ropa que ya tienes en la tienda y crea tu primer conjunto.
A boltban jelölheted meg a saját ruháidat|Mark the clothes you own in the shop|Markiere im Shop die Kleidung, die du besitzt|Indique dans la boutique les vêtements que tu possèdes|Marca en la tienda la ropa que tienes
Aorus póló|Aorus T-shirt|Aorus T-Shirt|T-shirt Aorus|Camiseta Aorus
Atelier kabát|Atelier coat|Atelier Mantel|Manteau Atelier|Abrigo Atelier
Daily nadrág|Daily trousers|Daily Hose|Pantalon Daily|Pantalón Daily
Field munkakabát|Field work jacket|Field Arbeitsjacke|Veste de travail Field|Chaqueta de trabajo Field
Forma póló|Forma T-shirt|Forma T-Shirt|T-shirt Forma|Camiseta Forma
Studio póló|Studio T-shirt|Studio T-Shirt|T-shirt Studio|Camiseta Studio
Atelier kockás ing|Atelier check shirt|Atelier Karohemd|Chemise à carreaux Atelier|Camisa de cuadros Atelier
North kockás ing|North check shirt|North Karohemd|Chemise à carreaux North|Camisa de cuadros North
Studio rövid ujjú ing|Studio short-sleeve shirt|Studio Kurzarmhemd|Chemise à manches courtes Studio|Camisa de manga corta Studio
Részletek|Details|Details|Détails|Detalles
Illeszkedés|Fit|Passform|Coupe|Ajuste
Passzos|Good fit|Passt gut|Bien ajusté|Bien ajustado
Termékadatok|Product details|Produktdetails|Détails du produit|Detalles del producto
Útvonal|Breadcrumb|Navigationspfad|Fil d’Ariane|Ruta de navegación
Válassz méretet|Choose a size|Größe wählen|Choisis une taille|Elige una talla
A te méreted|Your size|Deine Größe|Ta taille|Tu talla
Méretek és ajánlatok|Sizes and offers|Größen und Angebote|Tailles et offres|Tallas y ofertas
Panel elrejtése|Hide panel|Bereich ausblenden|Masquer le panneau|Ocultar el panel
Panel megjelenítése|Show panel|Bereich einblenden|Afficher le panneau|Mostrar el panel
Minta|Pattern|Muster|Motif|Estampado
Cikkszám|Item number|Artikelnummer|Référence|Referencia
Ugyanettől a márkától|From the same brand|Von derselben Marke|De la même marque|De la misma marca
Hasonló darabok|Similar pieces|Ähnliche Teile|Pièces similaires|Prendas similares
A méreteid|Your sizes|Deine Größen|Tes tailles|Tus tallas
Ebben a ruhacsoportban még nem adtad meg a méreteidet.|You haven’t set your sizes for this group yet.|Für diese Gruppe hast du noch keine Größen angegeben.|Tu n’as pas encore indiqué tes tailles pour ce groupe.|Aún no has indicado tus tallas para este grupo.
Méreteim megadása|Set my sizes|Meine Größen angeben|Indiquer mes tailles|Indicar mis tallas
A próbababádon|On your mannequin|An deiner Figur|Sur ton mannequin|En tu maniquí
A próbababád alkatához mérve. Az alkatot a profilodban vagy a Set Deck oldalon állíthatod.|Based on your mannequin’s body type. You can change it in your profile or on the Set Deck page.|Gemessen am Körperbau deiner Figur. Du kannst ihn im Profil oder auf der Set-Deck-Seite ändern.|D’après la silhouette de ton mannequin. Tu peux la modifier dans ton profil ou sur la page Set Deck.|Según la complexión de tu maniquí. Puedes cambiarla en tu perfil o en la página Set Deck.
Ennél a méretezésnél nincs illeszkedési becslés.|There is no fit estimate for this sizing.|Für diese Größenangabe gibt es keine Passform-Schätzung.|Aucune estimation de coupe pour ce type de taille.|No hay estimación de ajuste para estas tallas.
Figyeljük az árát és a készletét: szólunk, ha olcsóbb lesz, vagy ha újra kapható.|We keep an eye on its price and stock: we’ll tell you when it gets cheaper or is back in stock.|Wir behalten Preis und Bestand im Blick und melden uns, wenn es günstiger oder wieder verfügbar ist.|Nous surveillons son prix et son stock : nous te préviendrons s’il baisse ou revient en stock.|Vigilamos su precio y stock: te avisaremos si baja de precio o vuelve a estar disponible.
Ha már megvan, a Set Deck próbababáján is felpróbálhatod a többi ruháddal.|If you already own it, try it on the Set Deck mannequin with your other clothes.|Wenn du es schon hast, probiere es an der Set-Deck-Figur mit deiner anderen Kleidung an.|Si tu l’as déjà, essaie-le sur le mannequin du Set Deck avec tes autres vêtements.|Si ya lo tienes, pruébalo en el maniquí de Set Deck con el resto de tu ropa.
Előző méret|Previous size|Vorherige Größe|Taille précédente|Talla anterior
Következő méret|Next size|Nächste Größe|Taille suivante|Talla siguiente
Új|New|Neu|Neuf|Nuevo
Ajánlatot teszek|Make an offer|Angebot machen|Faire une offre|Hacer una oferta
Kiválaszt|Select|Auswählen|Choisir|Elegir
Legmagasabb ajánlat|Highest offer|Höchstes Angebot|Offre la plus haute|Oferta más alta
Utolsó eladás|Last sale|Letzter Verkauf|Dernière vente|Última venta
Legjobb ár most|Best price now|Bester Preis jetzt|Meilleur prix actuel|Mejor precio ahora
Mennyit adnál érte? (Ft)|How much would you pay? (Ft)|Wie viel würdest du zahlen? (Ft)|Combien paierais-tu ? (Ft)|¿Cuánto pagarías? (Ft)
Ajánlat|Offer|Angebot|Offre|Oferta
Ajánlat módosítása|Update offer|Angebot ändern|Modifier l’offre|Cambiar la oferta
Az ajánlatod|Your offer|Dein Angebot|Ton offre|Tu oferta
Visszavonás|Withdraw|Zurückziehen|Retirer|Retirar
Szólunk, ha valamelyik bolt ennyiért vagy olcsóbban adja.|We’ll let you know when a shop sells it for this price or less.|Wir sagen dir Bescheid, wenn ein Shop es zu diesem Preis oder günstiger anbietet.|Nous te préviendrons dès qu’une boutique le propose à ce prix ou moins.|Te avisaremos cuando una tienda lo venda a este precio o menos.
Az ajánlatod mentve. Szólunk, ha valamelyik bolt ennyiért adja.|Your offer is saved. We’ll let you know when a shop sells it for this price.|Dein Angebot ist gespeichert. Wir melden uns, wenn ein Shop es zu diesem Preis anbietet.|Ton offre est enregistrée. Nous te préviendrons quand une boutique le proposera à ce prix.|Tu oferta se ha guardado. Te avisaremos cuando una tienda lo venda a este precio.
Az ajánlatod visszavonva.|Your offer has been withdrawn.|Dein Angebot wurde zurückgezogen.|Ton offre a été retirée.|Tu oferta se ha retirado.
Ennyiért már most megveheted: válaszd az Új fülön.|You can already buy it for this price: pick it on the New tab.|Zu diesem Preis kannst du es schon jetzt kaufen: Wähle es im Tab „Neu“.|Tu peux déjà l’acheter à ce prix : choisis-le dans l’onglet Neuf.|Ya puedes comprarlo a este precio: elígelo en la pestaña Nuevo.
Adj meg egy érvényes árat (egész forint).|Enter a valid price (whole forints).|Gib einen gültigen Preis ein (ganze Forint).|Saisis un prix valide (en forints entiers).|Introduce un precio válido (en forints enteros).
Teljes kínálat|All products|Gesamtes Sortiment|Tout le catalogue|Todo el catálogo
Javaslatok|Suggestions|Vorschläge|Suggestions|Sugerencias
Márkák|Brands|Marken|Marques|Marcas
Legutóbbi kereséseid|Your recent searches|Deine letzten Suchen|Tes recherches récentes|Tus búsquedas recientes
Összes találat a boltban|All results in the shop|Alle Treffer im Shop|Tous les résultats de la boutique|Todos los resultados de la tienda
Nők|Women|Damen|Femme|Mujer
Férfiak|Men|Herren|Homme|Hombre
Mind|All|Alle|Tout|Todo
Kínálat|Range|Sortiment|Collection|Colección
Szűrők|Filters|Filter|Filtres|Filtros
Összes törlése|Clear all|Alle löschen|Tout effacer|Borrar todo
Mutasd a termékeket|Show products|Produkte anzeigen|Voir les produits|Ver productos
Mutasd|Show|Anzeigen|Voir|Ver
Kategóriák|Categories|Kategorien|Catégories|Categorías
Ruhaméret|Clothing size|Kleidergröße|Taille de vêtement|Talla de ropa
Cipőméret|Shoe size|Schuhgröße|Pointure|Talla de calzado
Csak az én méreteim|Only my sizes|Nur meine Größen|Seulement mes tailles|Solo mis tallas
Méreteim beállítása|Set my sizes|Meine Größen festlegen|Définir mes tailles|Configurar mis tallas
Minimum (Ft)|Minimum (HUF)|Minimum (HUF)|Minimum (HUF)|Mínimo (HUF)
Maximum (Ft)|Maximum (HUF)|Maximum (HUF)|Maximum (HUF)|Máximo (HUF)
Továbbiak|More|Mehr|Plus|Más
Nincs a szűrőknek megfelelő termék.|No products match your filters.|Keine Produkte entsprechen deinen Filtern.|Aucun produit ne correspond à tes filtres.|Ningún producto coincide con tus filtros.
Összes szűrő törlése|Clear all filters|Alle Filter löschen|Effacer tous les filtres|Borrar todos los filtros
Szűrő törlése|Remove filter|Filter entfernen|Retirer le filtre|Quitar filtro
Keresés…|Search…|Suchen…|Rechercher…|Buscar…
Termék, kategória, márka vagy szín…|Product, category, brand or colour…|Produkt, Kategorie, Marke oder Farbe…|Produit, catégorie, marque ou couleur…|Producto, categoría, marca o color…
Termékek|Products|Produkte|Produits|Productos
Bezárás (Esc)|Close (Esc)|Schließen (Esc)|Fermer (Échap)|Cerrar (Esc)
Kapucnis pulóverek|Hoodies|Hoodies|Sweats à capuche|Sudaderas con capucha
Melegítőfelsők|Sweatshirts|Sweatshirts|Sweat-shirts|Sudaderas
Farmerek|Jeans|Jeans|Jeans|Vaqueros
Melegítőnadrágok|Sweatpants|Jogginghosen|Pantalons de jogging|Pantalones de chándal
Dzsekik|Jackets|Jacken|Vestes|Chaquetas
Ingek és blúzok|Shirts & blouses|Hemden & Blusen|Chemises et blouses|Camisas y blusas
Topok és felsők|Tops|Tops|Tops|Tops
Pulóverek és kardigánok|Jumpers & cardigans|Pullover & Strickjacken|Pulls et cardigans|Jerséis y cárdigans
Zakók és mellények|Blazers & waistcoats|Blazer & Westen|Blazers et gilets|Americanas y chalecos
Szoknyák|Skirts|Röcke|Jupes|Faldas
Rövidnadrágok|Shorts|Shorts|Shorts|Pantalones cortos
Leggingsek|Leggings|Leggings|Leggings|Leggings
Fehérnemű és zokni|Underwear & socks|Unterwäsche & Socken|Sous-vêtements et chaussettes|Ropa interior y calcetines
Fürdőruhák|Swimwear|Bademode|Maillots de bain|Bañadores
Hálóruhák|Nightwear|Nachtwäsche|Vêtements de nuit|Ropa de dormir
`.split('\n')) {
  const cols = line.split('|');
  nyelviTabla.set(cols[0], cols);
}
// Az adatbázisból jövő angol nevek (en|hu|de|fr|es): angolul és magyarul is kereshetők.
for (const line of `Vest top|Ujjatlan felső|Trägertop|Débardeur|Camiseta de tirantes
Bra|Melltartó|BH|Soutien-gorge|Sujetador
Underwear Tights|Harisnyanadrág|Strumpfhose|Collants|Medias
Socks|Zokni|Socken|Chaussettes|Calcetines
Leggings/Tights|Leggings|Leggings|Legging|Mallas
Sweater|Pulóver|Pullover|Pull|Jersey
Top|Felső|Oberteil|Haut|Top
Trousers|Nadrág|Hose|Pantalon|Pantalón
Hair clip|Hajcsat|Haarspange|Barrette|Pinza de pelo
Pyjama jumpsuit/playsuit|Egyrészes pizsama|Schlafoverall|Combinaison de nuit|Pijama de una pieza
Bodysuit|Body|Body|Body|Bodi
Hair string|Hajgumi|Haargummi|Élastique|Goma de pelo
Hoodie|Kapucnis pulóver|Kapuzenpullover|Sweat à capuche|Sudadera con capucha
Hair/alice band|Hajpánt|Haarreif|Serre-tête|Diadema
Belt|Öv|Gürtel|Ceinture|Cinturón
Boots|Csizma|Stiefel|Bottes|Botas
Bikini top|Bikinifelső|Bikinioberteil|Haut de bikini|Top de bikini
Swimwear bottom|Fürdőalsó|Badehose|Bas de maillot|Braga de baño
Underwear bottom|Alsónemű|Unterhose|Sous-vêtement|Ropa interior
Swimsuit|Fürdőruha|Badeanzug|Maillot de bain|Bañador
Skirt|Szoknya|Rock|Jupe|Falda
T-shirt|Póló|T-Shirt|T-shirt|Camiseta
Dress|Ruha|Kleid|Robe|Vestido
Hat/beanie|Sapka|Mütze|Bonnet|Gorro
Kids Underwear top|Gyerek alsótrikó|Kinderunterhemd|Maillot de corps enfant|Camiseta interior infantil
Shorts|Rövidnadrág|Shorts|Short|Pantalón corto
Shirt|Ing|Hemd|Chemise|Camisa
Cap/peaked|Sildes sapka|Schirmmütze|Casquette|Gorra
Pyjama set|Pizsamaszett|Schlafanzug|Pyjama|Pijama
Sneakers|Sportcipő|Sneaker|Baskets|Zapatillas
Sunglasses|Napszemüveg|Sonnenbrille|Lunettes de soleil|Gafas de sol
Garment Set|Ruhaszett|Kleidungsset|Ensemble|Conjunto
Pyjama bottom|Pizsamanadrág|Schlafhose|Bas de pyjama|Pantalón de pijama
Necklace|Nyaklánc|Halskette|Collier|Collar
Earring|Fülbevaló|Ohrring|Boucle d’oreille|Pendiente
Ring|Gyűrű|Ring|Bague|Anillo
Bracelet|Karkötő|Armband|Bracelet|Pulsera
Jumpsuit/Playsuit|Overál|Overall|Combinaison|Mono
Beanie|Kötött sapka|Strickmütze|Bonnet en maille|Gorro de punto
Eyeglasses|Szemüveg|Brille|Lunettes|Gafas
Blouse|Blúz|Bluse|Chemisier|Blusa
Scarf|Sál|Schal|Écharpe|Bufanda
Blazer|Zakó|Blazer|Blazer|Americana
Watch|Karóra|Armbanduhr|Montre|Reloj
Bag|Táska|Tasche|Sac|Bolso
Jacket|Dzseki|Jacke|Veste|Chaqueta
Hair ties|Hajgumik|Haargummis|Élastiques à cheveux|Coleteros
Gloves|Kesztyű|Handschuhe|Gants|Guantes
Night gown|Hálóing|Nachthemd|Chemise de nuit|Camisón
Cardigan|Kardigán|Strickjacke|Gilet|Cárdigan
Bootie|Bokacsizma|Stiefelette|Bottine|Botín
Beige|Bézs|Beige|Beige|Beige
Black|Fekete|Schwarz|Noir|Negro
Blue|Kék|Blau|Bleu|Azul
Bronze/Copper|Bronz/réz|Bronze/Kupfer|Bronze/cuivre|Bronce/cobre
Dark Beige|Sötétbézs|Dunkelbeige|Beige foncé|Beige oscuro
Dark Blue|Sötétkék|Dunkelblau|Bleu foncé|Azul oscuro
Dark Green|Sötétzöld|Dunkelgrün|Vert foncé|Verde oscuro
Dark Grey|Sötétszürke|Dunkelgrau|Gris foncé|Gris oscuro
Dark Orange|Sötétnarancs|Dunkelorange|Orange foncé|Naranja oscuro
Dark Pink|Sötét rózsaszín|Dunkelrosa|Rose foncé|Rosa oscuro
Dark Purple|Sötétlila|Dunkellila|Violet foncé|Morado oscuro
Dark Red|Sötétpiros|Dunkelrot|Rouge foncé|Rojo oscuro
Dark Turquoise|Sötéttürkiz|Dunkeltürkis|Turquoise foncé|Turquesa oscuro
Dark Yellow|Sötétsárga|Dunkelgelb|Jaune foncé|Amarillo oscuro
Gold|Arany|Gold|Doré|Dorado
Green|Zöld|Grün|Vert|Verde
Greenish Khaki|Zöldes khaki|Grünliches Khaki|Kaki verdâtre|Caqui verdoso
Grey|Szürke|Grau|Gris|Gris
Greyish Beige|Szürkésbézs|Graubeige|Beige grisé|Beige grisáceo
Light Beige|Világosbézs|Hellbeige|Beige clair|Beige claro
Light Blue|Világoskék|Hellblau|Bleu clair|Azul claro
Light Green|Világoszöld|Hellgrün|Vert clair|Verde claro
Light Grey|Világosszürke|Hellgrau|Gris clair|Gris claro
Light Orange|Világosnarancs|Hellorange|Orange clair|Naranja claro
Light Pink|Világos rózsaszín|Hellrosa|Rose clair|Rosa claro
Light Purple|Világoslila|Helllila|Violet clair|Morado claro
Light Red|Világospiros|Hellrot|Rouge clair|Rojo claro
Light Turquoise|Világostürkiz|Helltürkis|Turquoise clair|Turquesa claro
Light Yellow|Világossárga|Hellgelb|Jaune clair|Amarillo claro
Off White|Törtfehér|Cremeweiß|Blanc cassé|Blanco roto
Orange|Narancs|Orange|Orange|Naranja
Other|Egyéb szín|Andere Farbe|Autre couleur|Otro color
Other Orange|Egyéb narancs|Anderes Orange|Autre orange|Otro naranja
Other Pink|Egyéb rózsaszín|Anderes Rosa|Autre rose|Otro rosa
Other Purple|Egyéb lila|Anderes Lila|Autre violet|Otro morado
Other Red|Egyéb piros|Anderes Rot|Autre rouge|Otro rojo
Other Yellow|Egyéb sárga|Anderes Gelb|Autre jaune|Otro amarillo
Pink|Rózsaszín|Rosa|Rose|Rosa
Purple|Lila|Lila|Violet|Morado
Red|Piros|Rot|Rouge|Rojo
Silver|Ezüst|Silber|Argenté|Plateado
Transparent|Átlátszó|Transparent|Transparent|Transparente
Turquoise|Türkiz|Türkis|Turquoise|Turquesa
White|Fehér|Weiß|Blanc|Blanco
Yellow|Sárga|Gelb|Jaune|Amarillo
Yellowish Brown|Sárgásbarna|Gelbbraun|Brun jaunâtre|Marrón amarillento
Brown|Barna|Braun|Marron|Marrón
Multicolor|Többszínű|Mehrfarbig|Multicolore|Multicolor
Graphic|Grafikus|Grafisch|Graphique|Gráfico
Blue-black|Kék-fekete|Blau-schwarz|Bleu-noir|Azul y negro
Checked|Kockás|Kariert|À carreaux|De cuadros
Patterned|Mintás|Gemustert|À motifs|Estampado
Red-black|Piros-fekete|Rot-schwarz|Rouge-noir|Rojo y negro
Light check|Világos kockás|Hell kariert|Carreaux clairs|Cuadros claros
Ballerinas|Balerinacipő|Ballerinas|Ballerines|Bailarinas
Coat|Kabát|Mantel|Manteau|Abrigo
Felt hat|Filckalap|Filzhut|Chapeau en feutre|Sombrero de fieltro
Hat/brim|Karimás kalap|Krempenhut|Chapeau à bord|Sombrero de ala
Polo shirt|Galléros póló|Poloshirt|Polo|Polo
Robe|Köntös|Bademantel|Peignoir|Albornoz
Straw hat|Szalmakalap|Strohhut|Chapeau de paille|Sombrero de paja
Tailored Waistcoat|Öltönymellény|Anzugweste|Gilet de costume|Chaleco de traje
Tie|Nyakkendő|Krawatte|Cravate|Corbata
Baby Sizes 50-98|Babaméretek 50–98|Babygrößen 50–98|Tailles bébé 50–98|Tallas de bebé 50–98
Children Sizes 134-170|Gyerekméretek 134–170|Kindergrößen 134–170|Tailles enfant 134–170|Tallas infantiles 134–170
Children Sizes 92-140|Gyerekméretek 92–140|Kindergrößen 92–140|Tailles enfant 92–140|Tallas infantiles 92–140
Ladies Accessories|Női kiegészítők|Damenaccessoires|Accessoires femme|Accesorios de mujer
Lingeries/Tights|Fehérnemű és harisnya|Dessous & Strumpfhosen|Lingerie et collants|Lencería y medias
Ladieswear|Női ruházat|Damenmode|Femme|Mujer
Menswear|Férfi ruházat|Herrenmode|Homme|Hombre
Children Accessories, Swimwear|Gyerek kiegészítők és fürdőruha|Kinderaccessoires und Bademode|Accessoires et maillots enfant|Accesorios y baño infantil`.split('\n')) {
  const [en, hu, de, fr, es] = line.split('|');
  const values = [hu, en, de, fr, es];
  nyelviTabla.set(en, values);
  nyelviTabla.set(hu, values);
}
// ---- Fordítás ----
const nyelvIndex = nyelvek.indexOf(nyelv);

// Mondatok, amelyekben név, szám vagy szettnév is van (főleg az értesítések): [minta, en, de, fr, es].
// A $1, $2… helyére a mintából kivett rész változatlanul kerül, a %1 helyére lefordítva.
const MINTAK = [
  [/^(.+) \(#(\d+) rendelés\)$/, '%1 (order #$2)', '%1 (Bestellung #$2)', '%1 (commande n° $2)', '%1 (pedido n.º $2)'],
  [/^Holnap érkeznek a ruháid \(#(\d+) rendelés\)\.$/, 'Your clothes arrive tomorrow (order #$1).', 'Deine Kleidung kommt morgen (Bestellung #$1).', 'Tes vêtements arrivent demain (commande n° $1).', 'Tu ropa llega mañana (pedido n.º $1).'],
  [/^Ma erre készültél \((.+)\) – nézd meg a mai szetted!$/, 'Today’s the day you planned for (%1) – check out today’s outfit!', 'Heute ist es so weit (%1) – sieh dir dein heutiges Outfit an!', 'C’est le jour prévu (%1) – regarde ta tenue du jour !', '¡Hoy es el día que planeaste (%1): mira tu conjunto de hoy!'],
  [/^Akcióban a kedvenced: (.+) \((.+)\) most (.+) – (.+) helyett!$/, 'Your favourite is on sale: $1 ($2) now $3 instead of $4!', 'Dein Favorit ist im Angebot: $1 ($2) jetzt $3 statt $4!', 'Ton favori est en promo : $1 ($2) à $3 au lieu de $4 !', '¡Tu favorito está en oferta: $1 ($2) ahora $3 en vez de $4!'],
  [/^Újra készleten a kedvenced: (.+) \((.+)\)\.$/, 'Your favourite is back in stock: $1 ($2).', 'Dein Favorit ist wieder verfügbar: $1 ($2).', 'Ton favori est de nouveau en stock : $1 ($2).', 'Tu favorito vuelve a estar disponible: $1 ($2).'],
  [/^Sikeres fizetés! A #(\d+) rendelésed feldolgozás alatt van\.$/, 'Payment successful! Your order #$1 is being processed.', 'Zahlung erfolgreich! Deine Bestellung #$1 wird bearbeitet.', 'Paiement réussi ! Ta commande n° $1 est en cours de traitement.', '¡Pago realizado! Tu pedido n.º $1 se está procesando.'],
  [/^Sikeres fizetés \(szimuláció\)! A #(\d+) rendelésed feldolgozás alatt van\.$/, 'Payment successful (simulation)! Your order #$1 is being processed.', 'Zahlung erfolgreich (Simulation)! Deine Bestellung #$1 wird bearbeitet.', 'Paiement réussi (simulation) ! Ta commande n° $1 est en cours de traitement.', '¡Pago realizado (simulación)! Tu pedido n.º $1 se está procesando.'],
  [/^A #(\d+) rendelés fizetése lejárt\.$/, 'The payment for order #$1 has expired.', 'Die Zahlung für Bestellung #$1 ist abgelaufen.', 'Le paiement de la commande n° $1 a expiré.', 'El pago del pedido n.º $1 ha caducado.'],
  [/^Úton vannak a ruháid! A #(\d+) rendelésedet átadtuk a futárnak\.$/, 'Your clothes are on their way! Order #$1 has been handed to the courier.', 'Deine Kleidung ist unterwegs! Bestellung #$1 wurde dem Kurier übergeben.', 'Tes vêtements sont en route ! La commande n° $1 a été remise au livreur.', '¡Tu ropa está en camino! El pedido n.º $1 se entregó al mensajero.'],
  [/^Kézbesítettük a #(\d+) rendelésedet\. Jó viselést!$/, 'Order #$1 has been delivered. Enjoy wearing it!', 'Bestellung #$1 wurde zugestellt. Viel Freude beim Tragen!', 'La commande n° $1 a été livrée. Profite bien !', 'El pedido n.º $1 se ha entregado. ¡Que lo disfrutes!'],
  [/^(.+) (★+) értékelést adott a\(z\) „(.+)” szettedre\.$/, '$1 rated your outfit “$3” $2.', '$1 hat dein Outfit „$3“ mit $2 bewertet.', '$1 a noté ta tenue « $3 » $2.', '$1 valoró tu conjunto «$3» con $2.'],
  [/^(.+) (★+) értékelést adott a (\d+)\. (\d+)\. (\d+)\. napi szettedre\.$/, '$1 rated your outfit from $3-$4-$5 $2.', '$1 hat dein Outfit vom $5.$4.$3 mit $2 bewertet.', '$1 a noté ta tenue du $5/$4/$3 $2.', '$1 valoró tu conjunto del $5/$4/$3 con $2.'],
  [/^(.+): Megosztott szett$/, '$1: Shared outfit', '$1: Geteiltes Outfit', '$1 : Tenue partagée', '$1: Conjunto compartido'],
  [/^(.+) barátnak jelölt\.$/, '$1 sent you a friend request.', '$1 hat dir eine Freundschaftsanfrage geschickt.', '$1 t’a envoyé une demande d’ami.', '$1 te envió una solicitud de amistad.'],
  [/^(.+) elfogadta a barátjelölésedet\.$/, '$1 accepted your friend request.', '$1 hat deine Freundschaftsanfrage angenommen.', '$1 a accepté ta demande d’ami.', '$1 aceptó tu solicitud de amistad.'],
  [/^(.+) kedveli a\(z\) „(.+)” szettedet\.$/, '$1 likes your outfit “$2”.', '$1 gefällt dein Outfit „$2“.', '$1 aime ta tenue « $2 ».', 'A $1 le gusta tu conjunto «$2».'],
  [/^(.+) hozzászólt a\(z\) „(.+)” szettedhez: ([\s\S]*)$/, '$1 commented on your outfit “$2”: $3', '$1 hat dein Outfit „$2“ kommentiert: $3', '$1 a commenté ta tenue « $2 » : $3', '$1 comentó tu conjunto «$2»: $3'],
  [/^(.+) feljegyezte a mai szettjét – nézd meg és értékeld!$/, '$1 logged today’s outfit – take a look and rate it!', '$1 hat das heutige Outfit eingetragen – schau es dir an und bewerte es!', '$1 a noté sa tenue du jour – va la voir et la noter !', '$1 registró su conjunto de hoy: ¡míralo y valóralo!'],
  [/^Teljesült az ajánlatod: (.+) \((.+)\) most (.+), te (.+)-ot ajánlottál\.$/, 'Your offer came through: $1 ($2) is now $3, you offered $4.', 'Dein Angebot hat geklappt: $1 ($2) kostet jetzt $3, du hast $4 geboten.', 'Ton offre est atteinte : $1 ($2) est à $3, tu avais proposé $4.', 'Tu oferta se ha cumplido: $1 ($2) ahora cuesta $3, ofreciste $4.'],
  [/^Csak (\d+) maradt$/, 'Only $1 left', 'Nur noch $1', 'Plus que $1', 'Solo quedan $1'],
  [/^Siess! Ebből a méretből csak (\d+) darab maradt\.$/, 'Hurry! Only $1 left in this size.', 'Schnell! Von dieser Größe sind nur noch $1 Stück da.', 'Vite ! Plus que $1 pièce(s) dans cette taille.', '¡Date prisa! Solo quedan $1 unidades de esta talla.']
];

// Fordítás a választott nyelvre. A nyilas feliratoknál („Tovább →”, „← Vissza”) a nyíl nélküli szöveget keressük.
function tr(value) {
  if (typeof value !== 'string') return value;
  const forditas = nyelviTabla.get(value)?.[nyelvIndex];
  if (forditas) return forditas;
  if (value.endsWith(' →')) return tr(value.slice(0, -2)) + ' →';
  if (value.startsWith('← ')) return '← ' + tr(value.slice(2));
  if (nyelvIndex > 0) {
    for (const [minta, ...forditasok] of MINTAK) {
      const talalat = value.match(minta);
      if (talalat) return forditasok[nyelvIndex - 1].replace(/([$%])(\d)/g, (_, jel, i) => jel === '%' ? tr(talalat[i]) : talalat[i]);
    }
  }
  return value;
}

// Az oldal szövegei és néhány attribútuma. A felhasználók saját szövegei (üzenetek, nevek, értesítések) kimaradnak;
// a később beírt vagy módosított elemeket a MutationObserver fordítja le.
const KIHAGY = '.bubble, .thread-text, #partner, #me, .ertesites-szoveg, script, style, svg';
const ATTRIBUTUMOK = ['title', 'placeholder', 'aria-label'];
function attributumFordit(node, nev) {
  const regi = node.getAttribute(nev), uj = tr(regi);
  if (regi !== null && uj !== regi) node.setAttribute(nev, uj);
}
function fordit(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    if (node.parentElement?.closest(KIHAGY)) return;
    const kulcs = node.data.trim(), uj = tr(kulcs);
    if (uj !== kulcs) node.data = node.data.replace(kulcs, () => uj);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE || node.matches('script, style, svg')) return;
  // A value nélküli <option> értéke a felirata: fordítás előtt rögzítjük, hogy a szűrők a magyar értéket kapják.
  if (node.tagName === 'OPTION' && !node.hasAttribute('value')) node.value = node.text;
  for (const nev of ATTRIBUTUMOK) attributumFordit(node, nev);
  for (const gyerek of node.childNodes) fordit(gyerek);
}
fordit(document.body);
document.title = document.title.split(' | ').map(tr).join(' | ');
new MutationObserver(valtozasok => {
  for (const v of valtozasok) {
    if (v.type === 'childList') v.addedNodes.forEach(fordit);
    else if (v.type === 'characterData') fordit(v.target);
    else attributumFordit(v.target, v.attributeName);
  }
}).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTUMOK });
