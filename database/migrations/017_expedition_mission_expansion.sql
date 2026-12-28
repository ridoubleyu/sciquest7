-- SciQuest7: publish challenge slots 04 and 05 for all three adventure worlds.
-- Additive and repeat-safe. Existing attempts, XP, users and progress are retained.
-- Apply once after migrations 001-016; no database reset is required.

CREATE TEMPORARY TABLE tmp_expedition_mission_seed (
 world_order TINYINT UNSIGNED NOT NULL,
 mission_order TINYINT UNSIGNED NOT NULL,
 title VARCHAR(150) NOT NULL,
 description TEXT NOT NULL,
 challenge_type VARCHAR(40) NOT NULL,
 xp_reward INT NOT NULL,
 PRIMARY KEY(world_order,mission_order)
) ENGINE=InnoDB;

INSERT INTO tmp_expedition_mission_seed VALUES
(1,4,'Unlock the Lab','Tentukan benar atau salah untuk membuka arsip eksperimen dan menguji pemahaman tentang wujud zat serta perubahan fisika.','true_false_arena',20),
(1,5,'Melting Mystery','Cocokkan contoh zat, wujudnya, dan perubahan yang terjadi di laboratorium materi.','memory_match',25),
(2,4,'Biodiversity Puzzle','Tentukan benar atau salah berdasarkan ciri-ciri dan pengelompokan makhluk hidup.','true_false_arena',20),
(2,5,'Kingdom Guardian','Cocokkan organisme dengan ciri atau cara berkembang biaknya.','memory_match',25),
(3,4,'Build the Food Web','Tentukan benar atau salah tentang aliran energi, peran organisme, dan keseimbangan ekosistem.','true_false_arena',20),
(3,5,'Nature Guardian','Cocokkan komponen ekosistem dengan peran serta hubungan yang tepat.','memory_match',25);

CREATE TEMPORARY TABLE tmp_expedition_question_seed (
 world_order TINYINT UNSIGNED NOT NULL,
 mission_order TINYINT UNSIGNED NOT NULL,
 question_order INT UNSIGNED NOT NULL,
 question TEXT NOT NULL,
 options JSON NOT NULL,
 correct_answer TEXT NOT NULL,
 explanation TEXT NOT NULL,
 PRIMARY KEY(world_order,mission_order,question_order)
) ENGINE=InnoDB;

INSERT INTO tmp_expedition_question_seed VALUES
(1,4,1,'Es memiliki bentuk dan volume yang relatif tetap saat berada dalam keadaan padat.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'true','Zat padat memiliki bentuk dan volume yang relatif tetap karena partikelnya tersusun rapat.'),
(1,4,2,'Partikel gas tersusun sangat rapat dan hanya bergetar di sekitar posisi tetap.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'false','Partikel gas berjauhan dan bergerak bebas memenuhi ruang yang ditempatinya.'),
(1,4,3,'Mencair adalah perubahan wujud dari padat menjadi cair karena menerima energi panas.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'true','Ketika menerima kalor, partikel zat dapat bergerak lebih bebas sehingga padatan mencair.'),
(1,4,4,'Perubahan wujud selalu menghasilkan zat baru dengan sifat kimia yang berbeda.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'false','Perubahan wujud merupakan perubahan fisika; jenis zatnya tetap sama.'),
(1,5,1,'Balik dua kartu secara bergantian dan temukan pasangan yang saling berhubungan.',JSON_OBJECT('cards',JSON_ARRAY(JSON_OBJECT('id','matter_ice','label','Es'),JSON_OBJECT('id','matter_solid','label','Padat'),JSON_OBJECT('id','matter_water','label','Air'),JSON_OBJECT('id','matter_liquid','label','Cair'),JSON_OBJECT('id','matter_vapor','label','Uap air'),JSON_OBJECT('id','matter_gas','label','Gas'),JSON_OBJECT('id','matter_melting','label','Mencair'),JSON_OBJECT('id','matter_solid_to_liquid','label','Padat → cair'))),JSON_OBJECT('matter_ice','matter_solid','matter_solid','matter_ice','matter_water','matter_liquid','matter_liquid','matter_water','matter_vapor','matter_gas','matter_gas','matter_vapor','matter_melting','matter_solid_to_liquid','matter_solid_to_liquid','matter_melting'),'Pasangkan contoh atau proses dengan konsep wujud zat yang sesuai.'),
(2,4,1,'Semua makhluk hidup membutuhkan energi untuk menjalankan proses kehidupannya.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'true','Energi dibutuhkan untuk pertumbuhan, pergerakan, metabolisme, dan proses kehidupan lainnya.'),
(2,4,2,'Jamur memiliki klorofil dan membuat makanan sendiri melalui fotosintesis.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'false','Jamur tidak memiliki klorofil dan memperoleh nutrisi dengan menyerap bahan organik.'),
(2,4,3,'Ikan bernapas menggunakan insang untuk mengambil oksigen terlarut dalam air.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'true','Insang membantu ikan mengambil oksigen yang terlarut di air.'),
(2,4,4,'Klasifikasi makhluk hidup membantu mengelompokkan organisme berdasarkan persamaan dan perbedaan cirinya.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'true','Pengelompokan berdasarkan ciri memudahkan identifikasi dan pembelajaran keanekaragaman organisme.'),
(2,5,1,'Temukan pasangan kartu yang menghubungkan organisme dengan ciri atau cara berkembang biaknya.',JSON_OBJECT('cards',JSON_ARRAY(JSON_OBJECT('id','living_fern','label','Pakis'),JSON_OBJECT('id','living_spore','label','Spora'),JSON_OBJECT('id','living_fungus','label','Jamur'),JSON_OBJECT('id','living_no_chlorophyll','label','Tidak berklorofil'),JSON_OBJECT('id','living_fish','label','Ikan'),JSON_OBJECT('id','living_gills','label','Insang'),JSON_OBJECT('id','living_flowering_plant','label','Tumbuhan berbunga'),JSON_OBJECT('id','living_seed','label','Biji'))),JSON_OBJECT('living_fern','living_spore','living_spore','living_fern','living_fungus','living_no_chlorophyll','living_no_chlorophyll','living_fungus','living_fish','living_gills','living_gills','living_fish','living_flowering_plant','living_seed','living_seed','living_flowering_plant'),'Pakis berkembang biak dengan spora, jamur tidak berklorofil, ikan bernapas dengan insang, dan tumbuhan berbunga umumnya berkembang biak dengan biji.'),
(3,4,1,'Rumput berperan sebagai produsen karena dapat membuat makanan melalui fotosintesis.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'true','Produsen mengubah energi cahaya menjadi energi kimia melalui fotosintesis.'),
(3,4,2,'Konsumen membuat makanan sendiri dengan memanfaatkan cahaya matahari seperti tumbuhan hijau.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'false','Konsumen memperoleh energi dengan memakan organisme lain.'),
(3,4,3,'Pengurai membantu mengembalikan unsur hara ke lingkungan dengan menguraikan sisa organisme.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'true','Pengurai seperti jamur dan bakteri menguraikan materi organik sehingga unsur hara dapat digunakan kembali.'),
(3,4,4,'Aliran energi dalam rantai makanan berjalan dari konsumen puncak kembali menuju produsen.',JSON_ARRAY(JSON_OBJECT('value','true','label','Benar'),JSON_OBJECT('value','false','label','Salah')),'false','Energi mengalir dari produsen ke konsumen, bukan sebaliknya.'),
(3,5,1,'Temukan pasangan kartu yang menghubungkan organisme dengan perannya dalam ekosistem.',JSON_OBJECT('cards',JSON_ARRAY(JSON_OBJECT('id','eco_grass','label','Rumput'),JSON_OBJECT('id','eco_producer','label','Produsen'),JSON_OBJECT('id','eco_rabbit','label','Kelinci'),JSON_OBJECT('id','eco_primary_consumer','label','Konsumen tingkat I'),JSON_OBJECT('id','eco_snake','label','Ular'),JSON_OBJECT('id','eco_secondary_consumer','label','Konsumen tingkat II'),JSON_OBJECT('id','eco_fungus','label','Jamur'),JSON_OBJECT('id','eco_decomposer','label','Pengurai'))),JSON_OBJECT('eco_grass','eco_producer','eco_producer','eco_grass','eco_rabbit','eco_primary_consumer','eco_primary_consumer','eco_rabbit','eco_snake','eco_secondary_consumer','eco_secondary_consumer','eco_snake','eco_fungus','eco_decomposer','eco_decomposer','eco_fungus'),'Rumput merupakan produsen, kelinci dapat menjadi konsumen tingkat I, ular konsumen tingkat II, dan jamur berperan sebagai pengurai.');

INSERT INTO challenges(subchapter_id,title,description,challenge_type,passing_score,xp_reward,challenge_order,status,is_required)
SELECT target.id,seed.title,seed.description,seed.challenge_type,70,seed.xp_reward,seed.mission_order,'published',1
FROM tmp_expedition_mission_seed seed
JOIN chapters ch ON ch.chapter_order=seed.world_order
JOIN adventure_worlds aw ON aw.chapter_id=ch.id AND aw.status='published'
JOIN subchapters target ON target.id=COALESCE(
 (SELECT wanted.id FROM subchapters wanted WHERE wanted.chapter_id=ch.id AND wanted.subchapter_order=seed.mission_order AND wanted.is_published=1 ORDER BY wanted.id LIMIT 1),
 (SELECT last_sub.id FROM subchapters last_sub WHERE last_sub.chapter_id=ch.id AND last_sub.is_published=1 ORDER BY last_sub.subchapter_order DESC,last_sub.id DESC LIMIT 1)
)
WHERE NOT EXISTS(SELECT 1 FROM challenges existing WHERE existing.subchapter_id=target.id AND existing.title=seed.title);

UPDATE challenges c
JOIN tmp_expedition_mission_seed seed ON seed.title=c.title
JOIN subchapters s ON s.id=c.subchapter_id
JOIN chapters ch ON ch.id=s.chapter_id AND ch.chapter_order=seed.world_order
SET c.challenge_type=seed.challenge_type,c.challenge_order=seed.mission_order,c.status='published',c.is_required=1,c.description=seed.description,c.passing_score=70,c.xp_reward=seed.xp_reward;

INSERT INTO challenge_questions(challenge_id,question,options,correct_answer,question_order,explanation)
SELECT c.id,q.question,q.options,q.correct_answer,q.question_order,q.explanation
FROM tmp_expedition_question_seed q
JOIN tmp_expedition_mission_seed seed ON seed.world_order=q.world_order AND seed.mission_order=q.mission_order
JOIN chapters ch ON ch.chapter_order=seed.world_order
JOIN subchapters target ON target.chapter_id=ch.id AND target.id=COALESCE(
 (SELECT wanted.id FROM subchapters wanted WHERE wanted.chapter_id=ch.id AND wanted.subchapter_order=seed.mission_order AND wanted.is_published=1 ORDER BY wanted.id LIMIT 1),
 (SELECT last_sub.id FROM subchapters last_sub WHERE last_sub.chapter_id=ch.id AND last_sub.is_published=1 ORDER BY last_sub.subchapter_order DESC,last_sub.id DESC LIMIT 1)
)
JOIN challenges c ON c.subchapter_id=target.id AND c.title=seed.title
WHERE NOT EXISTS(SELECT 1 FROM challenge_questions existing WHERE existing.challenge_id=c.id AND existing.question_order=q.question_order);

INSERT INTO challenge_configuration_versions(challenge_id,version_number,game_type,status,config_payload,published_at)
SELECT c.id,COALESCE((SELECT MAX(v.version_number)+1 FROM challenge_configuration_versions v WHERE v.challenge_id=c.id),1),c.challenge_type,'published',NULL,CURRENT_TIMESTAMP
FROM challenges c
JOIN tmp_expedition_mission_seed seed ON seed.title=c.title
JOIN subchapters s ON s.id=c.subchapter_id
JOIN chapters ch ON ch.id=s.chapter_id AND ch.chapter_order=seed.world_order
WHERE NOT EXISTS(SELECT 1 FROM challenge_configuration_versions v WHERE v.challenge_id=c.id AND v.status='published');

DROP TEMPORARY TABLE IF EXISTS tmp_expedition_question_seed;
DROP TEMPORARY TABLE IF EXISTS tmp_expedition_mission_seed;
