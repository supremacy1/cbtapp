<?php
require 'db.php';
if (empty($_SESSION['admin'])) {
    header('Location: login.php');
    exit;
}

$exams = $conn->query('SELECT id,title FROM exams ORDER BY title')->fetchAll();
$message = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $csrfToken = $_POST['csrf_token'] ?? '';
    if (!is_string($csrfToken) || !hash_equals($_SESSION['csrf_token'], $csrfToken)) {
        http_response_code(403);
        exit('Invalid form token.');
    }

    $examId = filter_var($_POST['exam'] ?? null, FILTER_VALIDATE_INT);
    $question = trim($_POST['question'] ?? '');
    $topic = trim($_POST['topic'] ?? '');
    $explanation = trim($_POST['explanation'] ?? '');
    $options = $_POST['opt'] ?? [];
    $correct = filter_var($_POST['correct'] ?? null, FILTER_VALIDATE_INT);

    if (!$examId || $question === '' || !is_array($options) || count($options) !== 4 ||
        count(array_filter($options, function ($option) {
            return is_string($option) && trim($option) !== '';
        })) !== 4 ||
        $correct === false || $correct < 0 || $correct > 3) {
        $message = 'Complete all fields and choose the correct option.';
    } else {
        $conn->beginTransaction();
        try {
            $insertQuestion = $conn->prepare(
                "INSERT INTO questions(exam_id,topic,question,explanation,status,source)
                 VALUES(?,?,?,?,'pending','manual')"
            );
            $insertQuestion->execute([$examId, $topic, $question, $explanation]);
            $questionId = $conn->lastInsertId();
            $insertOption = $conn->prepare(
                'INSERT INTO options(question_id,option_text,is_correct) VALUES(?,?,?)'
            );
            foreach ($options as $index => $option) {
                $insertOption->execute([$questionId, trim($option), $index === $correct ? 1 : 0]);
            }
            $conn->commit();
            $message = 'Question added to the pending review queue.';
        } catch (Throwable $error) {
            $conn->rollBack();
            error_log('Question creation failed: ' . $error->getMessage());
            $message = 'Could not save this question.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Add Question | CBT App</title>
  <link rel="stylesheet" href="assets/admin.css">
</head>
<body>
  <div class="admin-shell">
    <header class="topbar"><a class="topbar-brand" href="dashboard.php"><span>CBT</span> Question Admin</a><div class="topbar-user"><span>Administrator</span><div class="avatar">A</div></div></header>
    <main class="content">
      <div class="page-header"><div><h1>Add a Question</h1><p>Create one multiple-choice question for review.</p></div></div>
      <?php if (count($exams) === 0): ?>
        <div class="card empty-state">Create a subject before adding questions.</div>
      <?php else: ?>
        <form class="card form-card" method="post">
          <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
          <div class="form-grid">
            <div class="field"><label for="exam">Subject</label><select id="exam" name="exam" required><?php foreach ($exams as $exam): ?><option value="<?php echo (int)$exam['id']; ?>"><?php echo htmlspecialchars($exam['title'], ENT_QUOTES, 'UTF-8'); ?></option><?php endforeach; ?></select></div>
            <div class="field"><label for="topic">Topic</label><input id="topic" name="topic" maxlength="191" placeholder="Optional topic"></div>
            <div class="field full-width"><label for="question">Question</label><textarea id="question" name="question" required></textarea></div>
            <?php for ($index = 0; $index < 4; $index++): ?>
              <div class="field"><label for="option_<?php echo $index; ?>">Option <?php echo $index + 1; ?></label><input id="option_<?php echo $index; ?>" name="opt[]" required></div>
            <?php endfor; ?>
            <div class="field"><label for="correct">Correct option</label><select id="correct" name="correct" required><option value="0">Option 1</option><option value="1">Option 2</option><option value="2">Option 3</option><option value="3">Option 4</option></select></div>
            <div class="field full-width"><label for="explanation">Explanation</label><textarea id="explanation" name="explanation" placeholder="Brief explanation for the answer"></textarea></div>
            <div class="full-width"><button class="btn btn-primary" type="submit">Save for review</button></div>
          </div>
        </form>
      <?php endif; ?>
      <a class="back-link" href="dashboard.php">&larr; Back to dashboard</a>
    </main>
  </div>
  <?php if ($message !== ''): ?>
  <div id="messageModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true" data-admin-message="<?php echo htmlspecialchars($message, ENT_QUOTES, 'UTF-8'); ?>"><div class="modal-panel"><div class="modal-header"><h3>Question update</h3><button class="modal-close" type="button" data-modal-close aria-label="Close">&times;</button></div><div class="modal-body" data-modal-message></div><div class="modal-actions"><button class="btn btn-primary" type="button" data-modal-close>OK</button></div></div></div>
  <?php endif; ?>
  <script src="assets/admin.js"></script>
</body>
</html>
