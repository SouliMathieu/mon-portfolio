-- LOT 02 — Mise à jour des contenus éditoriaux.
-- AVANT EXÉCUTION : exporter la base depuis phpMyAdmin.
-- Ce script ne crée ni ne supprime de table ou d'enregistrement.
-- Il met à jour uniquement les textes, les temps forts et l'adresse e-mail.
-- Le téléphone, LinkedIn, GitHub, la localisation et la photo sont conservés.

START TRANSACTION;

UPDATE `HeroContent`
SET
  `roleFr` = 'Élève-ingénieur en Géoinformation · GeoAI & Data Spatiale',
  `roleEn` = 'Geoinformation Engineering Student · GeoAI & Spatial Data',
  `taglineFr` = 'Géoinformation · SIG · Télédétection · Développement',
  `taglineEn` = 'Geoinformation · GIS · Remote Sensing · Development',
  `descriptionFr` = 'Élève-ingénieur en géoinformation à la FST de Tanger (diplôme prévu en 2027), je m''intéresse aux SIG, à la télédétection, à la GeoAI et au développement d''applications. Je réalise également des missions freelance.',
  `descriptionEn` = 'Geoinformation engineering student at FST Tangier (graduation expected in 2027), interested in GIS, remote sensing, GeoAI and application development. I also take on freelance projects.';

UPDATE `AboutContent`
SET
  `titleFr` = 'À propos',
  `titleEn` = 'About',
  `email` = 'soulimathieu65@gmail.com',
  `bioFr` = 'Je suis élève-ingénieur en géoinformation à la Faculté des Sciences et Techniques de Tanger (Université Abdelmalek Essaâdi). Mon cycle ingénieur se déroule de 2024 à 2027, avec un diplôme prévu en 2027. Je m''intéresse aux systèmes d''information géographique (SIG), à la télédétection, à l''analyse de données spatiales, à la GeoAI et au développement d''applications.\n\nEn août et septembre 2025, j''ai effectué un stage à la Direction Générale des Impôts du Burkina Faso. Le travail portait sur des couches cadastrales comprenant 1 349 parcelles, 136 îlots et 3 sections, dans le système de coordonnées EPSG:32630.\n\nLes 26 et 27 février 2026, j''ai participé au Water4Future Hackathon de l''UNESCO. En équipe et à distance, j''ai contribué en 48 heures à une application Flutter appelée Water Credit AI. La détection du stress hydrique à partir de Sentinel-2/NDVI et du machine learning était une piste présentée dans le pitch ; elle n''a pas été implémentée dans l''application.\n\nDu 13 juillet au 13 septembre 2026, j''ai effectué un stage chez SISTICCA et contribué au prototype SmartFleetBPO. Les résultats communiqués pour ce prototype reposent sur des données simulées ; le prototype n''a pas été validé en production.\n\nMon parcours comprend également un DEUST à la FST de Béni Mellal (2022–2024) et un baccalauréat série D obtenu en 2022. Je suis membre du comité d''organisation des élections du CESAM Tanger pour 2026–2027. J''ai exercé comme commissaire aux comptes de l''AEBM Tanger en 2024–2025.\n\nJe recherche un stage de fin d''études (PFE) de six mois à partir de février 2027, au Maroc ou en France. Je réalise également des missions freelance.',
  `bioEn` = 'I am a geoinformation engineering student at the Faculty of Science and Technology of Tangier (Abdelmalek Essaâdi University). My engineering cycle runs from 2024 to 2027, with graduation expected in 2027. My interests include geographic information systems (GIS), remote sensing, spatial data analysis, GeoAI and application development.\n\nIn August and September 2025, I completed an internship at the Directorate General of Taxes in Burkina Faso. The work involved cadastral layers containing 1,349 parcels, 136 blocks and 3 sections, using coordinate reference system EPSG:32630.\n\nOn 26–27 February 2026, I took part in the UNESCO Water4Future Hackathon. Working remotely as part of a team, I contributed to a Flutter application called Water Credit AI within 48 hours. Detecting water stress using Sentinel-2/NDVI and machine learning was proposed in the pitch; it was not implemented in the application.\n\nFrom 13 July to 13 September 2026, I completed an internship at SISTICCA and contributed to the SmartFleetBPO prototype. The reported results for this prototype are based on simulated data; the prototype was not validated for production.\n\nMy academic background also includes a DEUST from FST Béni Mellal (2022–2024) and a 2022 science-track high school diploma (series D). I am a member of the election organising committee of CESAM Tangier for 2026–2027. I served as auditor for AEBM Tangier in 2024–2025.\n\nI am seeking a six-month final-year internship (PFE) starting in February 2027, in Morocco or France. I also take on freelance assignments.',
  `highlightsFr` = JSON_ARRAY(
    JSON_OBJECT('title','Cycle ingénieur en géoinformation','period','FST Tanger · 2024–2027','description','Diplôme prévu en 2027.'),
    JSON_OBJECT('title','DEUST — Sciences et techniques','period','FST Béni Mellal · 2022–2024','description','Diplôme d''études universitaires scientifiques et techniques.'),
    JSON_OBJECT('title','Stage — Direction Générale des Impôts','period','Burkina Faso · août–septembre 2025','description','Données cadastrales : 1 349 parcelles, 136 îlots et 3 sections · EPSG:32630.'),
    JSON_OBJECT('title','Water4Future Hackathon UNESCO','period','26–27 février 2026','description','Application Flutter développée à distance en équipe en 48 h. Sentinel-2/NDVI et machine learning étaient une piste du pitch, non implémentée.'),
    JSON_OBJECT('title','Stage SISTICCA — SmartFleetBPO','period','13 juillet–13 septembre 2026','description','Contribution à un prototype. Résultats calculés sur données simulées ; prototype non validé en production.'),
    JSON_OBJECT('title','Engagements associatifs','period','AEBM Tanger · 2024–2025 / CESAM Tanger · 2026–2027','description','Commissaire aux comptes de l''AEBM Tanger ; membre du comité d''organisation des élections du CESAM Tanger.'),
    JSON_OBJECT('title','Baccalauréat série D','period','2022','description','Baccalauréat série D.')
  ),
  `highlightsEn` = JSON_ARRAY(
    JSON_OBJECT('title','Geoinformation engineering cycle','period','FST Tangier · 2024–2027','description','Expected graduation in 2027.'),
    JSON_OBJECT('title','DEUST — Science and Technology','period','FST Béni Mellal · 2022–2024','description','University diploma in science and technology.'),
    JSON_OBJECT('title','Internship — Directorate General of Taxes','period','Burkina Faso · August–September 2025','description','Cadastral data: 1,349 parcels, 136 blocks and 3 sections · EPSG:32630.'),
    JSON_OBJECT('title','UNESCO Water4Future Hackathon','period','26–27 February 2026','description','Flutter application developed remotely by a team in 48 hours. Sentinel-2/NDVI and machine learning were pitch ideas, not implemented features.'),
    JSON_OBJECT('title','SISTICCA Internship — SmartFleetBPO','period','13 July–13 September 2026','description','Contributed to a prototype. Reported results use simulated data; the prototype was not validated for production.'),
    JSON_OBJECT('title','Community involvement','period','AEBM Tangier · 2024–2025 / CESAM Tangier · 2026–2027','description','Auditor for AEBM Tangier; member of the CESAM Tangier election organising committee.'),
    JSON_OBJECT('title','Science-track high school diploma','period','2022','description','Series D high school diploma.')
  );

UPDATE `Project`
SET
  `descriptionFr` = 'Application Flutter réalisée à distance en équipe en 48 heures lors du Water4Future Hackathon de l’UNESCO (26–27 février 2026). La détection du stress hydrique à partir des images Sentinel-2, de l’indice NDVI et du machine learning a été présentée comme une piste dans le pitch ; cette fonctionnalité n’a pas été implémentée dans l’application.',
  `descriptionEn` = 'Flutter application developed remotely by a team in 48 hours during the UNESCO Water4Future Hackathon (26–27 February 2026). Detecting water stress from Sentinel-2 imagery, the NDVI index and machine learning was presented as a possible direction in the pitch; this feature was not implemented in the application.'
WHERE `slug` = 'water-credit-ai';

COMMIT;

-- Vérifications en lecture seule.
SELECT `roleFr`, `roleEn`, `taglineFr`, `taglineEn` FROM `HeroContent`;
SELECT `email`, `titleFr`, `titleEn` FROM `AboutContent`;
SELECT `slug`, `descriptionFr`, `descriptionEn` FROM `Project` WHERE `slug` = 'water-credit-ai';

-- Diagnostic : contenus du site qui mentionnent encore ERWIN.
SELECT `id`, `bioFr`, `bioEn`
FROM `AboutContent`
WHERE CONCAT_WS(' ', `bioFr`, `bioEn`) LIKE '%ERWIN%';

SELECT `id`, `roleFr`, `roleEn`, `descriptionFr`, `descriptionEn`
FROM `HeroContent`
WHERE CONCAT_WS(' ', `roleFr`, `roleEn`, `descriptionFr`, `descriptionEn`) LIKE '%ERWIN%';

SELECT `id`, `slug`, `titleFr`, `titleEn`
FROM `Project`
WHERE CONCAT_WS(' ', `titleFr`, `titleEn`, `descriptionFr`, `descriptionEn`) LIKE '%ERWIN%';

-- Inventaire pour grouper les certificats par programme.
SELECT `id`, `titleFr`, `titleEn`, `issuer`, `date`
FROM `Certification`
ORDER BY `date` DESC;

-- Inventaire pour identifier les projets à classer en Data & IA.
SELECT `id`, `slug`, `titleFr`, `titleEn`, `categoryFr`, `categoryEn`
FROM `Project`
ORDER BY `order` ASC, `id` ASC;

-- Inventaire en lecture seule : technologies sans projet associé.
-- Dans la relation Prisma implicite, A référence Project et B référence Technology.
SELECT t.`id`, t.`name`, t.`level`, s.`titleFr` AS `bloc`
FROM `Technology` t
INNER JOIN `SkillBlock` s ON s.`id` = t.`skillBlockId`
LEFT JOIN `_ProjectToTechnology` pt ON pt.`B` = t.`id`
WHERE pt.`B` IS NULL
ORDER BY s.`order`, t.`name`;
