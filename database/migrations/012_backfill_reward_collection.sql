-- Derive reward collection from retained server-validated completion history.
INSERT IGNORE INTO student_badges(user_id,badge_id,source_challenge_id)
SELECT p.user_id,b.id,NULL FROM student_challenge_progress p JOIN challenges c ON c.id=p.challenge_id JOIN badge_definitions b ON b.code='first_explorer'
WHERE p.first_completed_at IS NOT NULL AND c.is_required=1 GROUP BY p.user_id,b.id;

INSERT IGNORE INTO student_badges(user_id,badge_id,source_challenge_id)
SELECT p.user_id,b.id,NULL FROM student_challenge_progress p JOIN challenges c ON c.id=p.challenge_id JOIN badge_definitions b ON b.code='curious_mind'
WHERE p.first_completed_at IS NOT NULL AND c.is_required=1 GROUP BY p.user_id,b.id HAVING COUNT(*)>=5;

INSERT IGNORE INTO student_badges(user_id,badge_id,source_challenge_id)
SELECT a.user_id,b.id,MIN(a.challenge_id) FROM challenge_attempts a JOIN badge_definitions b ON b.code='perfect_mission'
WHERE a.passed=1 AND a.score=100 GROUP BY a.user_id,b.id;

INSERT IGNORE INTO student_achievements(user_id,achievement_id,progress_value,completed_at)
SELECT p.user_id,d.id,COUNT(*),MIN(p.first_completed_at) FROM student_challenge_progress p JOIN challenges c ON c.id=p.challenge_id JOIN achievement_definitions d ON d.code='first_mission'
WHERE p.first_completed_at IS NOT NULL AND c.is_required=1 GROUP BY p.user_id,d.id;

INSERT IGNORE INTO student_achievements(user_id,achievement_id,progress_value,completed_at)
SELECT p.user_id,d.id,COUNT(*),MIN(p.first_completed_at) FROM student_challenge_progress p JOIN challenges c ON c.id=p.challenge_id JOIN achievement_definitions d ON d.code='five_missions'
WHERE p.first_completed_at IS NOT NULL AND c.is_required=1 GROUP BY p.user_id,d.id HAVING COUNT(*)>=5;

INSERT IGNORE INTO student_achievements(user_id,achievement_id,progress_value,completed_at)
SELECT p.user_id,d.id,SUM(p.best_stars),MAX(p.first_completed_at) FROM student_challenge_progress p JOIN challenges c ON c.id=p.challenge_id JOIN achievement_definitions d ON d.code='ten_stars'
WHERE p.first_completed_at IS NOT NULL AND c.is_required=1 GROUP BY p.user_id,d.id HAVING SUM(p.best_stars)>=10;
