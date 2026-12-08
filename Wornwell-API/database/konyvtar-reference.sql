-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Gép: 127.0.0.1:3306
-- Létrehozás ideje: 2026. Nov 25. 13:21
-- Kiszolgáló verziója: 10.4.32-MariaDB
-- PHP verzió: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Adatbázis: `konyvtar`
--

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `archiv_konyv`
--

CREATE TABLE `archiv_konyv` (
  `id` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `cim` varchar(120) NOT NULL,
  `mufaj_id` tinyint(3) UNSIGNED NOT NULL,
  `szerzo` varchar(100) NOT NULL DEFAULT 'Ismeretlen',
  `ar` decimal(12,2) UNSIGNED DEFAULT NULL,
  `keszleten` smallint(5) UNSIGNED DEFAULT 0,
  `oldal` smallint(5) UNSIGNED DEFAULT NULL,
  `kiadas_eve` date DEFAULT NULL,
  `utolso_kolcsonzes` datetime DEFAULT NULL,
  `aktiv` tinyint(1) DEFAULT 1,
  `megjegyzes` text DEFAULT NULL,
  `kiado` varchar(80) DEFAULT NULL,
  `kiado_datum` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `archiv_konyv`
--

INSERT INTO `archiv_konyv` (`id`, `cim`, `mufaj_id`, `szerzo`, `ar`, `keszleten`, `oldal`, `kiadas_eve`, `utolso_kolcsonzes`, `aktiv`, `megjegyzes`, `kiado`, `kiado_datum`) VALUES
(13, 'Kozmosz', 4, 'Carl Sagan', 8900.00, 2, 480, '2023-06-10', '2026-11-18 15:06:03', 1, 'Hosszú olvasmány', NULL, '2023-06-10');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `kolcsonzes`
--

CREATE TABLE `kolcsonzes` (
  `id` int(10) UNSIGNED NOT NULL,
  `konyv_id` smallint(5) UNSIGNED NOT NULL,
  `kolcsonzo_nev` varchar(100) NOT NULL,
  `kolcsonzes_datum` date NOT NULL,
  `visszahozas_datum` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `kolcsonzes`
--

INSERT INTO `kolcsonzes` (`id`, `konyv_id`, `kolcsonzo_nev`, `kolcsonzes_datum`, `visszahozas_datum`) VALUES
(11, 1, 'Kiss Anna', '2024-01-15', '2024-02-10'),
(12, 1, 'Nagy Péter', '2024-03-01', '2024-03-25'),
(13, 2, 'Szabó Judit', '2024-02-20', NULL),
(14, 7, 'Nagy Péter', '2023-09-01', '2023-09-20'),
(15, 8, 'Varga Dóra', '2024-06-01', '2024-06-15'),
(16, 10, 'Szabó Judit', '2023-08-10', '2023-09-05');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `konyv`
--

CREATE TABLE `konyv` (
  `id` smallint(5) UNSIGNED NOT NULL,
  `cim` varchar(120) NOT NULL,
  `mufaj_id` tinyint(3) UNSIGNED NOT NULL,
  `szerzo` varchar(100) NOT NULL DEFAULT 'Ismeretlen',
  `ar` decimal(12,2) UNSIGNED DEFAULT NULL,
  `keszleten` smallint(5) UNSIGNED DEFAULT 0,
  `oldal` smallint(5) UNSIGNED DEFAULT NULL,
  `kiadas_eve` date DEFAULT NULL,
  `utolso_kolcsonzes` datetime DEFAULT NULL,
  `aktiv` tinyint(1) DEFAULT 1,
  `megjegyzes` text DEFAULT NULL,
  `kiado` varchar(80) DEFAULT NULL,
  `kiado_datum` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `konyv`
--

INSERT INTO `konyv` (`id`, `cim`, `mufaj_id`, `szerzo`, `ar`, `keszleten`, `oldal`, `kiadas_eve`, `utolso_kolcsonzes`, `aktiv`, `megjegyzes`, `kiado`, `kiado_datum`) VALUES
(1, 'Az arany ember', 1, 'Jókai Mór', 5402.00, 12, 320, '2020-05-10', '2024-02-14 10:30:00', 1, 'Klasszikus', NULL, '2020-05-10'),
(2, 'Egri csillagok', 1, 'Gárdonyi Géza', 5557.00, 8, 420, '2019-09-01', '2024-03-05 14:00:00', 1, 'Hosszú olvasmány', NULL, '2019-09-01'),
(3, 'A Pál utcai fiúk (új kiadás)', 1, 'Molnár Ferenc', 4200.00, 15, 220, '2023-01-01', NULL, 1, NULL, NULL, NULL),
(7, 'A máltai sólyom', 3, 'Dashiell Hammett', 4200.00, 20, 260, '2021-07-01', '2024-02-14 08:20:00', 1, NULL, NULL, '2021-07-01'),
(8, 'A nyolcas gyilkos', 3, 'Agatha Christie', 3900.00, 6, 240, '2022-08-08', '2024-06-01 13:30:00', 1, 'Krimi klasszikus', NULL, '2022-08-08'),
(9, 'Sherlock Holmes történetei', 3, 'Arthur Conan Doyle', 6100.00, 5, 360, '2023-01-20', NULL, 1, NULL, NULL, '2023-01-20'),
(10, 'Az ember tragédiája', 1, 'Madách Imre', 3197.00, 7, 180, '2020-09-12', '2024-03-22 09:00:00', 1, 'Dráma', NULL, '2020-09-12'),
(13, 'Kozmosz', 4, 'Carl Sagan', 8900.00, 2, 480, '2023-06-10', '2026-11-18 15:06:03', 1, 'Hosszú olvasmány', NULL, '2023-06-10'),
(16, 'A kis herceg', 6, 'Antoine de Saint-Exupéry', 3500.00, 10, 96, '2022-10-05', NULL, 1, NULL, NULL, NULL),
(20, 'Az ajtó', 1, 'Szabó Magda', 4500.00, 5, 280, '2021-03-01', NULL, 1, NULL, NULL, NULL),
(21, 'A vizimalom', 1, 'Móricz Zsigmond', 3900.00, 4, 240, '2020-09-15', NULL, 1, NULL, NULL, NULL),
(22, 'Csillagok háborúja', 7, 'George Lucas', 6200.00, 6, 360, '2022-05-20', NULL, 1, NULL, NULL, NULL),
(25, 'A Gyűrűk Ura', 8, 'J. R. R. Tolkien', 8900.00, 7, 520, '2020-11-01', NULL, 1, NULL, NULL, NULL),
(27, 'A Gyűrűk Ura', 6, 'J. R. R. Tolkien', 8900.00, 7, 520, '2020-11-01', NULL, 1, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `mufaj`
--

CREATE TABLE `mufaj` (
  `id` tinyint(3) UNSIGNED NOT NULL,
  `nev` varchar(50) NOT NULL,
  `leiras` text DEFAULT NULL,
  `aktiv` tinyint(1) DEFAULT 1,
  `letrehozva` date NOT NULL,
  `szin` varchar(20) DEFAULT 'fehér'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `mufaj`
--

INSERT INTO `mufaj` (`id`, `nev`, `leiras`, `aktiv`, `letrehozva`, `szin`) VALUES
(1, 'Regény', 'Szépirodalmi, elbeszélő prózai művek', 1, '2021-01-10', 'fehér'),
(3, 'Krimi', 'Bűnügyi, nyomozós történetek', 1, '2021-03-01', 'fehér'),
(4, 'Ismeretterjesztő', 'Tudományos, ismeretterjesztő könyvek', 1, '2022-04-20', 'fehér'),
(6, 'Mesekönyv', 'Gyermekeknek szóló mesék', 1, '2026-11-18', 'fehér'),
(7, 'Sci-fi', 'Tudományos-fantasztikus irodalom', 1, '2026-11-18', 'fehér'),
(8, 'Fantasy', 'Mágikus, kitalált világok', 1, '2026-11-18', 'fehér');

--
-- Indexek a kiírt táblákhoz
--

--
-- A tábla indexei `kolcsonzes`
--
ALTER TABLE `kolcsonzes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_kolcsonzes_konyv` (`konyv_id`);

--
-- A tábla indexei `konyv`
--
ALTER TABLE `konyv`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_konyv_mufaj` (`mufaj_id`);

--
-- A tábla indexei `mufaj`
--
ALTER TABLE `mufaj`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nev` (`nev`);

--
-- A kiírt táblák AUTO_INCREMENT értéke
--

--
-- AUTO_INCREMENT a táblához `kolcsonzes`
--
ALTER TABLE `kolcsonzes`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT a táblához `konyv`
--
ALTER TABLE `konyv`
  MODIFY `id` smallint(5) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT a táblához `mufaj`
--
ALTER TABLE `mufaj`
  MODIFY `id` tinyint(3) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- Megkötések a kiírt táblákhoz
--

--
-- Megkötések a táblához `kolcsonzes`
--
ALTER TABLE `kolcsonzes`
  ADD CONSTRAINT `fk_kolcsonzes_konyv` FOREIGN KEY (`konyv_id`) REFERENCES `konyv` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Megkötések a táblához `konyv`
--
ALTER TABLE `konyv`
  ADD CONSTRAINT `fk_konyv_mufaj` FOREIGN KEY (`mufaj_id`) REFERENCES `mufaj` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
