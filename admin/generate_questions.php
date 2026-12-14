<?php
require 'db.php';
if (empty($_SESSION['admin'])) {
    header('Location: login.php');
    exit;
}

$exams = $conn->query('SELECT id,title,exam_type FROM exams ORDER BY exam_type,title')->fetchAll();
$catalog = require __DIR__ . '/exam_catalog.php';
$subjectsByType = [];
$topicsByExam = [];
$examIdsByTypeAndTitle = [];
foreach ($exams as $exam) {
    $examId = (int)$exam['id'];
    $topicsByExam[$examId] = [];
    if (!is_string($exam['exam_type']) || trim($exam['exam_type']) === '') {
        continue;
    }
    $titleKey = strtolower(trim($exam['title']));
    if (!isset($examIdsByTypeAndTitle[$exam['exam_type']][$titleKey])) {
        $examIdsByTypeAndTitle[$exam['exam_type']][$titleKey] = $examId;
    }
}
$topicRows = $conn->query(
    "SELECT DISTINCT exam_id,topic FROM questions
     WHERE topic IS NOT NULL AND TRIM(topic)<>''
     ORDER BY topic"
)->fetchAll();
foreach ($topicRows as $topicRow) {
    $topicsByExam[(int)$topicRow['exam_id']][] = $topicRow['topic'];
}
$examTypes = ['JAMB', 'WAEC', 'Post-UTME'];
foreach (array_keys($examIdsByTypeAndTitle) as $type) {
    if (!in_array($type, $examTypes, true)) {
        $examTypes[] = $type;
    }
}
$topicsBySubject = [];
$catalogSubjectsByValue = [];
$catalogSubjectNames = [];
$catalogSubjectAliases = [
    'JAMB' => [
        'english language' => 'use of english',
        'english landguage' => 'use of english',
        'mathes' => 'mathematics',
    ],
];
foreach ($examTypes as $type) {
    $subjectsByType[$type] = [];
    foreach ($catalog[$type] ?? [] as $title => $catalogTopics) {
        $titleKey = strtolower(trim($title));
        $examId = $examIdsByTypeAndTitle[$type][$titleKey] ?? null;
        $value = $examId === null
            ? 'catalog:' . hash('sha256', $type . "\0" . $title)
            : (string)$examId;
        $catalogSubjectNames[$type][$titleKey] = true;
        $subjectsByType[$type][] = ['value' => $value, 'title' => $title];
        $topicsBySubject[$value] = array_values(array_unique(array_merge(
            $catalogTopics,
            $examId === null ? [] : ($topicsByExam[$examId] ?? [])
        )));
        if ($examId === null) {
            $catalogSubjectsByValue[$value] = [
                'title' => $title,
                'exam_type' => $type,
            ];
        }
    }
}
foreach ($exams as $exam) {
    $type = $exam['exam_type'];
    if (!is_string($type) || trim($type) === '') {
        continue;
    }
    $titleKey = strtolower(trim($exam['title']));
    $canonicalKey = $catalogSubjectAliases[$type][$titleKey] ?? null;
    if (isset($catalogSubjectNames[$type][$titleKey]) ||
        ($canonicalKey !== null && isset($catalogSubjectNames[$type][$canonicalKey]))) {
        continue;
    }
    $value = (string)(int)$exam['id'];
    $subjectsByType[$type][] = [
        'value' => $value,
        'title' => $exam['title'],
    ];
    $topicsBySubject[$value] = $topicsByExam[(int)$exam['id']] ?? [];
}
$message = '';
$selectedExamType = '';
$selectedExamId = '';
$selectedTopic = '';
$customTopic = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $csrfToken = $_POST['csrf_token'] ?? '';
    if (!is_string($csrfToken) || !hash_equals($_SESSION['csrf_token'], $csrfToken)) {
        http_response_code(403);
        exit('Invalid form token.');
    }

    $examSelection = is_string($_POST['exam'] ?? null) ? trim($_POST['exam']) : '';
    $examType = is_string($_POST['exam_type'] ?? null) ? trim($_POST['exam_type']) : '';
    $selectedExamType = $examType;
    $selectedExamId = $examSelection;
    $selectedTopic = is_string($_POST['topic'] ?? null) ? $_POST['topic'] : '';
    $customTopic = is_string($_POST['custom_topic'] ?? null) ? trim($_POST['custom_topic']) : '';
    $topic = $selectedTopic === '__other_topic__' ? $customTopic : trim($selectedTopic);
    $count = filter_var($_POST['count'] ?? null, FILTER_VALIDATE_INT);
    $apiKey = getenv('GROQ_API_KEY');
    $model = getenv('GROQ_MODEL') ?: 'llama-3.3-70b-versatile';
    $exam = null;
    $resolvedExamId = null;

    if (isset($catalogSubjectsByValue[$examSelection]) &&
        $catalogSubjectsByValue[$examSelection]['exam_type'] === $examType) {
        $exam = $catalogSubjectsByValue[$examSelection];
    } else {
        $postedExamId = filter_var($examSelection, FILTER_VALIDATE_INT);
        if ($postedExamId !== false && $postedExamId > 0) {
            $examQuery = $conn->prepare('SELECT id,title,exam_type FROM exams WHERE id=? AND exam_type=?');
            $examQuery->execute([$postedExamId, $examType]);
            $exam = $examQuery->fetch() ?: null;
            if ($exam) {
                $resolvedExamId = (int)$exam['id'];
            }
        }
    }

    if (!$exam || !isset($subjectsByType[$examType]) || $topic === '' ||
        $count === false || $count < 5 || $count > 50) {
        $message = 'Choose an exam type, subject, and topic, then request 5-50 questions.';
    } elseif (!$apiKey) {
        $message = 'AI generation is not configured. Add GROQ_API_KEY to the project .env file.';
    } elseif (!function_exists('curl_init')) {
        $message = 'AI generation requires the PHP cURL extension.';
    } else {
        if ($selectedTopic !== '__other_topic__' &&
            !in_array($topic, $topicsBySubject[$examSelection] ?? [], true)) {
            $message = 'Choose a topic listed for this subject, or select Enter a new topic.';
        } else {
            $prompt = sprintf(
                'Create exactly %d original multiple-choice %s exam-style questions for %s on the topic "%s". Do not copy published past questions. Each question must have exactly four distinct options, one correct_answer integer from 0 to 3, and a concise explanation. Return a JSON object with a "questions" array; each array item must have keys question, options, correct_answer, explanation.',
                $count,
                $exam['exam_type'],
                $exam['title'],
                $topic
            );
            $url = 'https://api.groq.com/openai/v1/chat/completions';
            $requestBody = json_encode([
                'model' => $model,
                'max_completion_tokens' => 1024 + ($count * 600),
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'Generate original exam questions. Respond only as a JSON object with a "questions" array. Include exactly the requested number of questions and no other entries. Each question must have the requested fields.',
                    ],
                    ['role' => 'user', 'content' => $prompt],
                ],
                'response_format' => ['type' => 'json_object'],
            ], JSON_THROW_ON_ERROR);
            $curl = curl_init($url);
            curl_setopt_array($curl, [
                CURLOPT_POST => true,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_HTTPHEADER => [
                    'Content-Type: application/json',
                    'Authorization: Bearer ' . $apiKey,
                ],
                CURLOPT_POSTFIELDS => $requestBody,
                CURLOPT_CONNECTTIMEOUT => 10,
                CURLOPT_TIMEOUT => 120,
            ]);
            $responseBody = curl_exec($curl);
            $statusCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
            $curlError = curl_error($curl);
            curl_close($curl);

            if ($responseBody === false) {
                error_log('Groq request failed: ' . $curlError);
                $message = 'Could not reach the question-generation service.';
            } elseif ($statusCode < 200 || $statusCode >= 300) {
                $response = json_decode($responseBody, true);
                $errorCode = $response['error']['code'] ?? 'unknown';
                error_log('Groq returned HTTP ' . $statusCode . ' (' . $errorCode . ')');
                if ($statusCode === 401) {
                    $message = 'Groq rejected the API key. Check GROQ_API_KEY in the project .env file.';
                } elseif ($statusCode === 403) {
                    $message = 'The Groq API key does not have permission to use this model.';
                } elseif ($statusCode === 404) {
                    $message = 'The configured Groq model was not found. Check GROQ_MODEL in the project .env file.';
                } elseif ($statusCode === 429) {
                    $message = 'Groq rate or usage limits were reached. Wait and try again.';
                } elseif ($errorCode === 'json_validate_failed') {
                    $message = 'Groq could not format this question set as valid JSON. Try again with fewer questions.';
                } else {
                    $message = 'Question generation failed (Groq HTTP ' . (int)$statusCode . '). Check the Groq model and API usage.';
                }
            } else {
                $response = json_decode($responseBody, true);
                $text = $response['choices'][0]['message']['content'] ?? null;
                $decoded = is_string($text) ? json_decode(trim($text), true) : null;
                $generated = is_array($decoded) ? ($decoded['questions'] ?? null) : null;
                if (is_array($generated) && count($generated) > $count) {
                    $generated = array_slice($generated, 0, $count);
                }
                $valid = is_array($generated) && count($generated) === $count;
                if ($valid) {
                    foreach ($generated as $item) {
                        if (!is_array($item) ||
                            !is_string($item['question'] ?? null) ||
                            trim($item['question']) === '' ||
                            !is_array($item['options'] ?? null) ||
                            count($item['options']) !== 4 ||
                            count(array_filter($item['options'], function ($option) {
                                return is_string($option) && trim($option) !== '';
                            })) !== 4 ||
                            count(array_unique(array_map('strval', $item['options']))) !== 4 ||
                            !is_int($item['correct_answer'] ?? null) ||
                            $item['correct_answer'] < 0 ||
                            $item['correct_answer'] > 3 ||
                            !is_string($item['explanation'] ?? '')) {
                            $valid = false;
                            break;
                        }
                    }
                }

                if (!$valid) {
                    $message = 'The AI response was not a valid question set. Please generate again.';
                } else {
                    $conn->beginTransaction();
                    try {
                        if ($resolvedExamId === null) {
                            $existingExam = $conn->prepare(
                                'SELECT id FROM exams WHERE title=? AND exam_type=? ORDER BY id LIMIT 1'
                            );
                            $existingExam->execute([$exam['title'], $exam['exam_type']]);
                            $existingExamId = $existingExam->fetchColumn();
                            if ($existingExamId !== false) {
                                $resolvedExamId = (int)$existingExamId;
                            } else {
                                $createExam = $conn->prepare(
                                    'INSERT INTO exams(title,duration,exam_type) VALUES(?,120,?)'
                                );
                                $createExam->execute([$exam['title'], $exam['exam_type']]);
                                $resolvedExamId = (int)$conn->lastInsertId();
                            }
                        }
                        $insertQuestion = $conn->prepare(
                            "INSERT INTO questions(exam_id,topic,question,explanation,status,source)
                             VALUES(?,?,?,?,'pending','ai')"
                        );
                        $insertOption = $conn->prepare(
                            'INSERT INTO options(question_id,option_text,is_correct) VALUES(?,?,?)'
                        );
                        foreach ($generated as $item) {
                            $insertQuestion->execute([
                                $resolvedExamId,
                                $topic,
                                trim($item['question']),
                                trim($item['explanation'] ?? ''),
                            ]);
                            $questionId = $conn->lastInsertId();
                            foreach ($item['options'] as $index => $option) {
                                $insertOption->execute([
                                    $questionId,
                                    trim($option),
                                    $index === $item['correct_answer'] ? 1 : 0,
                                ]);
                            }
                        }
                        $conn->commit();
                        $message = count($generated) . ' questions generated and added to pending review.';
                    } catch (Throwable $error) {
                        $conn->rollBack();
                        error_log('Generated question save failed: ' . $error->getMessage());
                        $message = 'Could not save the generated questions.';
                    }
                }
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Generate Questions | CBT App</title>
  <link rel="stylesheet" href="assets/admin.css">
</head>
<body>
  <div class="admin-shell">
    <header class="topbar"><a class="topbar-brand" href="dashboard.php"><span>CBT</span> Question Admin</a><div class="topbar-user"><span>Administrator</span><div class="avatar">A</div></div></header>
    <main class="content">
      <div class="page-header"><div><h1>Generate Questions</h1><p>Generate exam-style questions for administrator review.</p></div></div>
      <?php if (count($examTypes) === 0): ?>
        <div class="card empty-state">No exam subjects are available yet.</div>
      <?php else: ?>
        <form class="card form-card" method="post">
          <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
          <div class="form-grid">
            <div class="field"><label for="exam_type">Exam type</label><select id="exam_type" name="exam_type" required><option value="">Choose exam type</option><?php foreach ($examTypes as $type): ?><option value="<?php echo htmlspecialchars($type, ENT_QUOTES, 'UTF-8'); ?>"><?php echo htmlspecialchars($type, ENT_QUOTES, 'UTF-8'); ?></option><?php endforeach; ?></select></div>
            <div class="field"><label for="exam">Subject</label><select id="exam" name="exam" required disabled><option value="">Choose an exam type first</option></select></div>
            <div class="field"><label for="count">Number of questions</label><input id="count" type="number" name="count" min="5" max="50" value="20" required></div>
            <div class="field"><label for="topic">Topic</label><select id="topic" name="topic" required disabled><option value="">Choose a subject first</option></select></div>
            <div class="field" id="customTopicField" hidden><label for="custom_topic">New topic</label><input id="custom_topic" name="custom_topic" maxlength="191" disabled></div>
            <div class="full-width"><button class="btn btn-primary" type="submit">Generate for review</button></div>
          </div>
        </form>
      <?php endif; ?>
      <a class="back-link" href="review_questions.php">Review pending questions &rarr;</a>
      <br><a class="back-link" href="dashboard.php">&larr; Back to dashboard</a>
    </main>
  </div>
  <?php if ($message !== ''): ?>
  <div id="messageModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true" data-admin-message="<?php echo htmlspecialchars($message, ENT_QUOTES, 'UTF-8'); ?>"><div class="modal-panel"><div class="modal-header"><h3>Generation update</h3><button class="modal-close" type="button" data-modal-close aria-label="Close">&times;</button></div><div class="modal-body" data-modal-message></div><div class="modal-actions"><button class="btn btn-primary" type="button" data-modal-close>OK</button></div></div></div>
  <?php endif; ?>
  <script>
    (function () {
      var typeSelect = document.getElementById('exam_type');
      var examSelect = document.getElementById('exam');
      var topicSelect = document.getElementById('topic');
      var customTopicField = document.getElementById('customTopicField');
      var customTopicInput = document.getElementById('custom_topic');
      if (!typeSelect || !examSelect || !topicSelect || !customTopicField || !customTopicInput) return;

      var data = <?php echo json_encode(
          ['subjectsByType' => $subjectsByType, 'topicsBySubject' => $topicsBySubject],
          JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
      ); ?>;
      var initialType = <?php echo json_encode($selectedExamType, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?>;
      var initialExam = <?php echo json_encode($selectedExamId, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?>;
      var initialTopic = <?php echo json_encode($selectedTopic, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?>;
      var initialCustomTopic = <?php echo json_encode($customTopic, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT); ?>;
      var otherTopicValue = '__other_topic__';

      function addOption(select, label, value) {
        select.add(new Option(label, value));
      }

      function updateCustomTopic() {
        var isOtherTopic = topicSelect.value === otherTopicValue;
        customTopicField.hidden = !isOtherTopic;
        customTopicInput.disabled = !isOtherTopic;
        customTopicInput.required = isOtherTopic;
      }

      function populateTopics() {
        var topics = data.topicsBySubject[examSelect.value] || [];
        topicSelect.length = 0;
        addOption(topicSelect, topics.length ? 'Choose a topic' : 'No saved topics yet', '');
        topics.forEach(function (topic) {
          addOption(topicSelect, topic, topic);
        });
        addOption(topicSelect, 'Enter a new topic...', otherTopicValue);
        topicSelect.disabled = !examSelect.value;
        if (initialTopic && (initialTopic === otherTopicValue || topics.indexOf(initialTopic) !== -1)) {
          topicSelect.value = initialTopic;
        }
        updateCustomTopic();
      }

      function populateSubjects() {
        var subjects = data.subjectsByType[typeSelect.value] || [];
        examSelect.length = 0;
        addOption(examSelect, subjects.length ? 'Choose a subject' : 'No subjects for this exam type', '');
        subjects.forEach(function (subject) {
          addOption(examSelect, subject.title, String(subject.value));
        });
        examSelect.disabled = subjects.length === 0;
        if (initialExam && subjects.some(function (subject) { return String(subject.value) === initialExam; })) {
          examSelect.value = initialExam;
        } else {
          initialExam = '';
        }
        populateTopics();
      }

      typeSelect.addEventListener('change', function () {
        initialExam = '';
        initialTopic = '';
        populateSubjects();
      });
      examSelect.addEventListener('change', function () {
        initialTopic = '';
        populateTopics();
      });
      topicSelect.addEventListener('change', updateCustomTopic);
      typeSelect.value = initialType;
      if (initialType) populateSubjects();
      customTopicInput.value = initialCustomTopic;
    })();
  </script>
  <script src="assets/admin.js"></script>
</body>
</html>
