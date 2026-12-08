const nyelvek=['hu','en','de','fr','es'];
const nyelv=localStorage.getItem('ww-lang')||localStorage.getItem('ww-menu-lang')||'hu';
const nyelviTabla=new Map();
for(const line of `← Profilom|← My profile|← Mein Profil|← Mon profil|← Mi perfil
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
Profilom|My profile|Mein Profil|Mon profil|Mi perfil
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
Profilkép mentve.|Photo saved.|Foto gespeichert.|Photo enregistrée.|Foto guardada.
Adataidat mentettük.|Details saved.|Daten gespeichert.|Informations enregistrées.|Datos guardados.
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
A fizetési szolgáltató jelenleg nem elérhető.|Payment provider unavailable.|Zahlungsdienst nicht erreichbar.|Service de paiement indisponible.|Servicio de pago no disponible.
A bankkártyás fizetéshez az üzemeltető Stripe-kulcsa szükséges.|The shop must configure Stripe to enable card payments.|Der Shop muss Stripe für Kartenzahlungen einrichten.|La boutique doit configurer Stripe pour les paiements par carte.|La tienda debe configurar Stripe para los pagos con tarjeta.
Az ajánlat már nem elérhető.|Offer no longer available.|Angebot nicht mehr verfügbar.|Offre indisponible.|Oferta no disponible.
Az ajánlat változott. Nyisd meg újra a kosarat.|The offer changed. Reopen your cart.|Das Angebot hat sich geändert. Öffne den Warenkorb erneut.|L’offre a changé. Rouvrez votre panier.|La oferta cambió. Vuelve a abrir la cesta.
Mintaajánlat csak tesztfizetéssel használható.|Sample offers support test payments only.|Beispielangebote erlauben nur Testzahlungen.|Les offres fictives nécessitent un paiement test.|Las ofertas de ejemplo solo admiten pagos de prueba.
Megváltozott a készlet.|Stock has changed.|Der Bestand hat sich geändert.|Le stock a changé.|Han cambiado las existencias.
Érvénytelen méret.|Invalid size.|Ungültige Größe.|Taille incorrecte.|Talla no válida.
Válassz kisebb JPEG-képet.|Choose a smaller JPEG.|Wähle ein kleineres JPEG.|Choisissez une image JPEG plus petite.|Elige un JPEG más pequeño.
Adj nevet a szettnek, és válassz ruhát.|Name your outfit and select clothing.|Benenne das Outfit und wähle Kleidung.|Nommez la tenue et choisissez un vêtement.|Pon nombre al conjunto y elige una prenda.
A szett nem található.|Outfit not found.|Outfit nicht gefunden.|Tenue introuvable.|Conjunto no encontrado.
Válassz 1–5 csillagot.|Choose 1–5 stars.|Wähle 1–5 Sterne.|Choisissez de 1 à 5 étoiles.|Elige entre 1 y 5 estrellas.
Adj meg egy másik, regisztrált felhasználónevet.|Enter another registered username.|Gib einen anderen registrierten Benutzernamen ein.|Indiquez un autre utilisateur inscrit.|Escribe el nombre de otro usuario registrado.
Előbb fogadjátok el a barátjelölést.|Accept the friend request first.|Nimm zuerst die Freundschaftsanfrage an.|Acceptez d’abord l’invitation.|Acepta primero la solicitud de amistad.
Nincs több készleten.|No more stock available.|Kein weiterer Bestand.|Stock épuisé.|No quedan más unidades.
Sikeres fizetés. A rendelésedet rögzítettük.|Payment received. Your order is confirmed.|Zahlung erhalten. Bestellung bestätigt.|Paiement reçu. Commande enregistrée.|Pago recibido. Pedido confirmado.
Már nem elérhető|No longer available|Nicht mehr verfügbar|Indisponible|Ya no disponible
Fizetésre vár|Awaiting payment|Zahlung ausstehend|En attente de paiement|Pago pendiente
Ladieswear|Womenswear|Damenmode|Femme|Mujer
Menswear|Menswear|Herrenmode|Homme|Hombre
Children Accessories, Swimwear|Children’s accessories and swimwear|Kinderaccessoires und Bademode|Accessoires et maillots enfant|Accesorios y baño infantil
Sport|Sport|Sport|Sport|Deporte
Nem (opcionális)|Gender (optional)|Geschlecht (optional)|Genre (facultatif)|Género (opcional)
Nem adom meg|Prefer not to say|Keine Angabe|Ne pas préciser|Prefiero no decirlo
Nő|Woman|Frau|Femme|Mujer
Férfi|Man|Mann|Homme|Hombre
Egyéb|Other|Andere|Autre|Otro
Elérhető darabok a kosárba|Add available items|Verfügbare Teile hinzufügen|Ajouter les articles disponibles|Añadir artículos disponibles
Jelenlegi összár|Current total|Aktueller Gesamtpreis|Total actuel|Total actual
Kollekció|Collection|Kollektion|Collection|Colección
Mentett szettek|Saved outfits|Gespeicherte Outfits|Tenues enregistrées|Conjuntos guardados
Kedvencek|Favorites|Favoriten|Favoris|Favoritos
Kedvenceim|My favorites|Meine Favoriten|Mes favoris|Mis favoritos
Barátok|Friends|Freunde|Amis|Amigos
Kosár|Cart|Warenkorb|Panier|Cesta
Belépés|Sign in|Anmelden|Connexion|Iniciar sesión
Rendeléseim|My orders|Meine Bestellungen|Mes commandes|Mis pedidos
Profilbeállítások|Profile settings|Profileinstellungen|Paramètres du profil|Ajustes del perfil
Fiókom|Account|Konto|Compte|Cuenta
Rendszerkezelés|Administration|Verwaltung|Administration|Administración
Kijelentkezés|Sign out|Abmelden|Déconnexion|Cerrar sesión
Stáblista|Credits|Mitwirkende|Crédits|Créditos
Keresés|Search|Suche|Rechercher|Buscar
Kategória|Category|Kategorie|Catégorie|Categoría
Szín|Color|Farbe|Couleur|Color
Méret|Size|Größe|Taille|Talla
Ruhatípus|Garment type|Kleidungsart|Type de vêtement|Tipo de prenda
Márka|Brand|Marke|Marque|Marca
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
Tovább a kártyás fizetéshez|Pay by card|Mit Karte bezahlen|Payer par carte|Pagar con tarjeta
Belépés a fizetéshez|Sign in to pay|Zum Bezahlen anmelden|Se connecter pour payer|Inicia sesión para pagar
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
Profilkép módosítása|Change profile picture|Profilbild ändern|Changer la photo|Cambiar foto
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
Saját ruháim|My clothes|Meine Kleidung|Mes vêtements|Mi ropa
Típus|Type|Typ|Type|Tipo
Felsők|Tops|Oberteile|Hauts|Partes de arriba
Nadrágok|Trousers|Hosen|Pantalons|Pantalones
Cipők|Shoes|Schuhe|Chaussures|Zapatos
Kabátok|Coats|Mäntel|Manteaux|Abrigos
Kiegészítők|Accessories|Accessoires|Accessoires|Accesorios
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
Téma|Theme|Design|Thème|Tema
Világos|Light|Hell|Clair|Claro
Sötét|Dark|Dunkel|Sombre|Oscuro
Még nincs rendelésed.|No orders yet.|Noch keine Bestellungen.|Aucune commande.|Aún no hay pedidos.`.split('\n')){const cols=line.split('|');nyelviTabla.set(cols[0],cols);}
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
Bootie|Bokacsizma|Stiefelette|Bottine|Botín
Take everything off|Mindent levesz|Alles ausziehen|Tout enlever|Quitar todo
Random outfit|Véletlen szett|Zufälliges Outfit|Tenue au hasard|Conjunto aleatorio
You're wearing|Rajtad|Du trägst|Vous portez|Llevas puesto
You're not wearing anything yet.|Még nincs rajtad semmi.|Du trägst noch nichts.|Vous ne portez encore rien.|Aún no llevas nada.
Drop a garment here|Húzd ide a ruhát|Kleidung hierher ziehen|Déposez un vêtement ici|Suelta una prenda aquí
No matches.|Nincs találat.|Keine Treffer.|Aucun résultat.|Sin resultados.
Put on at least one piece first.|Előbb vegyél fel legalább egy ruhát.|Zieh zuerst mindestens ein Teil an.|Portez d'abord au moins une pièce.|Ponte al menos una prenda primero.
Search your clothes|Keresés a ruháid között|Deine Kleidung durchsuchen|Rechercher vos vêtements|Buscar en tu ropa
e.g. Weekend casual|pl. Hétvégi laza|z. B. Lässiges Wochenende|ex. Week-end décontracté|p. ej. Fin de semana
Fitting room|Próbafülke|Umkleide|Cabine d'essayage|Probador
Bottoms|Nadrág|Hose|Bas|Pantalón
Shoes|Cipő|Schuhe|Chaussures|Zapatos
Outerwear|Kabát|Jacke|Veste|Abrigo
Tucked in|Betűrve|Eingesteckt|Rentré|Por dentro
Save image ↓|Kép mentése ↓|Bild speichern ↓|Enregistrer l'image ↓|Guardar imagen ↓
Skin tone|Bőrtónus|Hautton|Teint|Tono de piel
Light skin|Világos bőr|Helle Haut|Peau claire|Piel clara
Medium skin|Közepes bőr|Mittlere Haut|Peau moyenne|Piel media
Brown skin|Barna bőr|Braune Haut|Peau brune|Piel morena
Deep skin|Sötét bőr|Dunkle Haut|Peau foncée|Piel oscura`.split('\n')){const [en,hu,de,fr,es]=line.split('|');const values=[hu,en,de,fr,es];nyelviTabla.set(en,values);nyelviTabla.set(hu,values);}
function tr(value){const index=nyelvek.indexOf(nyelv);if(typeof value!=='string')return value;const basic=nyelviTabla.get(value)?.[index];if(basic)return basic;if(value.endsWith(' →'))return tr(value.slice(0,-2))+' →';if(value.startsWith('← '))return '← '+tr(value.slice(2));return value;}
document.documentElement.lang=nyelvek.includes(nyelv)?nyelv:'hu';
const toggle=gomb('',()=>{
  const dark=document.documentElement.dataset.theme!=='dark';
  temaAlkalmaz(dark);
  try{localStorage.setItem('ww-theme',dark?'dark':'light');}catch{}
});
toggle.id='themeToggle';toggle.className='theme-toggle';toggle.setAttribute('aria-label',tr('Sötét'));toggle.title=tr('Téma');
toggle.setAttribute('aria-pressed',String(document.documentElement.dataset.theme==='dark'));
for(const [icon,kind] of [['☀','sun'],['☾','moon']]){const part=uj('span',icon,kind);part.setAttribute('aria-hidden','true');toggle.append(part);}
document.querySelector('nav .account')?.before(toggle);
{
  function translate(node){
    if(node.nodeType===3){
      if(node.parentElement?.closest('.bubble,.thread-text,#partner,#me,script,style,svg'))return;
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
