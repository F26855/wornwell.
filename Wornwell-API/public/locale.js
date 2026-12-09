const nyelvek=['hu','en','de','fr','es'];
const nyelv=localStorage.getItem('ww-lang')||'hu';
const nyelviTabla=new Map();
for(const line of `Értékelések|Reviews|Bewertungen|Avis|Reseñas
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
Ladieswear|Womenswear|Damenmode|Femme|Mujer
Menswear|Menswear|Herrenmode|Homme|Hombre
Children Accessories, Swimwear|Children’s accessories and swimwear|Kinderaccessoires und Bademode|Accessoires et maillots enfant|Accesorios y baño infantil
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
A bankkártyás fizetéshez az üzemeltető Stripe-kulcsa szükséges.|The shop must configure Stripe to enable card payments.|Der Shop muss Stripe für Kartenzahlungen einrichten.|La boutique doit configurer Stripe pour les paiements par carte.|La tienda debe configurar Stripe para los pagos con tarjeta.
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
`.split('\n')){const cols=line.split('|');nyelviTabla.set(cols[0],cols);}
for(const line of `Vest top|Ujjatlan felső|Trägertop|Débardeur|Camiseta de tirantes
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
Bootie|Bokacsizma|Stiefelette|Bottine|Botín`.split('\n')){const [en,hu,de,fr,es]=line.split('|');const values=[hu,en,de,fr,es];nyelviTabla.set(en,values);nyelviTabla.set(hu,values);}
// Fordítás a választott nyelvre; a nyilas feliratoknál („Tovább →”, „← Vissza”) a nyíl nélküli szöveget keressük.
const nyelvIndex=nyelvek.indexOf(nyelv);
function tr(value){
  if(typeof value!=='string')return value;
  const forditas=nyelviTabla.get(value)?.[nyelvIndex];
  if(forditas)return forditas;
  if(value.endsWith(' →'))return tr(value.slice(0,-2))+' →';
  if(value.startsWith('← '))return '← '+tr(value.slice(2));
  return value;
}
document.documentElement.lang=nyelvek.includes(nyelv)?nyelv:'hu';
// Témaváltás: az új téma körben terül szét a gombtól (View Transitions API).
const toggle=gomb('',()=>{
  const dark=document.documentElement.dataset.theme!=='dark',gyoker=document.documentElement,r=toggle.getBoundingClientRect();
  gyoker.style.setProperty('--vx',r.left+r.width/2+'px');gyoker.style.setProperty('--vy',r.top+r.height/2+'px');
  gyoker.classList.add('tema-valtas');
  simaValtas(()=>temaAlkalmaz(dark)).finally(()=>setTimeout(()=>gyoker.classList.remove('tema-valtas'),700));
  localStorage.setItem('ww-theme',dark?'dark':'light');
});
toggle.id='themeToggle';toggle.className='theme-toggle';toggle.setAttribute('aria-label',tr('Sötét'));toggle.title=tr('Téma');
toggle.setAttribute('aria-pressed',String(document.documentElement.dataset.theme==='dark'));
for(const [icon,kind] of [['☀','sun'],['☾','moon']]){const part=uj('span',icon,kind);part.setAttribute('aria-hidden','true');toggle.append(part);}
document.querySelector('nav .account')?.before(toggle);
{
  function translate(node){
    if(node.nodeType===3){
      if(node.parentElement?.closest('.bubble,.thread-text,#partner,#me,.ertesites-szoveg,script,style,svg'))return;
      const key=node.data.trim(),out=tr(key);if(key!==out)node.data=node.data.replace(key,out);return;
    }
    if(node.nodeType!==1||node.matches('script,style,svg'))return;
    if(node.tagName==='OPTION'&&!node.hasAttribute('value'))node.value=node.text;
    for(const attr of ['title','placeholder','aria-label'])if(node.hasAttribute(attr)){const key=node.getAttribute(attr);if(tr(key)!==key)node.setAttribute(attr,tr(key));}
    for(const child of node.childNodes)translate(child);
  }
  translate(document.body);document.title=document.title.split(' | ').map(tr).join(' | ');
  new MutationObserver(list=>{for(const r of list){if(r.type==='characterData')translate(r.target);else for(const n of r.addedNodes)translate(n);}}).observe(document.body,{subtree:true,childList:true,characterData:true});
}
