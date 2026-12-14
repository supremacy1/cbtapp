INSERT INTO exams (title, duration, exam_type)
SELECT subjects.title, 120, 'JAMB'
FROM (
  SELECT 'Use of English' AS title
  UNION ALL SELECT 'Mathematics'
  UNION ALL SELECT 'Biology'
  UNION ALL SELECT 'Chemistry'
  UNION ALL SELECT 'Physics'
  UNION ALL SELECT 'Agricultural Science'
  UNION ALL SELECT 'Economics'
  UNION ALL SELECT 'Government'
  UNION ALL SELECT 'Geography'
  UNION ALL SELECT 'Commerce'
  UNION ALL SELECT 'Principles of Accounts'
  UNION ALL SELECT 'Literature in English'
  UNION ALL SELECT 'Christian Religious Studies'
  UNION ALL SELECT 'Islamic Studies'
  UNION ALL SELECT 'History'
  UNION ALL SELECT 'Computer Studies'
  UNION ALL SELECT 'Further Mathematics'
  UNION ALL SELECT 'Home Economics'
  UNION ALL SELECT 'Art'
  UNION ALL SELECT 'Music'
  UNION ALL SELECT 'French'
  UNION ALL SELECT 'Arabic'
  UNION ALL SELECT 'Hausa'
  UNION ALL SELECT 'Igbo'
  UNION ALL SELECT 'Yoruba'
) AS subjects
WHERE NOT EXISTS (
  SELECT 1
  FROM exams AS existing
  WHERE existing.exam_type = 'JAMB'
    AND (
      LOWER(TRIM(existing.title)) = LOWER(subjects.title)
      OR (
        subjects.title = 'Use of English'
        AND LOWER(TRIM(existing.title)) IN ('english language', 'english landguage')
      )
      OR (
        subjects.title = 'Mathematics'
        AND LOWER(TRIM(existing.title)) = 'mathes'
      )
    )
);
