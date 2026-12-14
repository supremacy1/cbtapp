<?php
require 'db.php';
if (empty($_SESSION['admin'])) {
    header('Location: login.php');
    exit;
}
$message = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $csrfToken = $_POST['csrf_token'] ?? '';
    if (!is_string($csrfToken) || !hash_equals($_SESSION['csrf_token'], $csrfToken)) {
        http_response_code(403);
        exit('Invalid form token.');
    }
    $title = trim($_POST['title'] ?? '');
    $duration = filter_var($_POST['duration'] ?? null, FILTER_VALIDATE_INT);
    $examType = $_POST['exam_type'] ?? '';
    if ($title === '' || !$duration || $duration < 1 ||
        !in_array($examType, ['JAMB', 'WAEC', 'Post-UTME'], true)) {
        $message = 'Enter a subject, valid duration, and exam type.';
    } else {
        $conn->prepare(
            "INSERT INTO exams(title,duration,exam_type) VALUES(?,?,?)"
        )->execute([$title, $duration, $examType]);
        $message = 'Subject added.';
    }
}
$exams = $conn->query('SELECT id,title,duration,exam_type FROM exams ORDER BY title')->fetchAll();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Manage Subjects | CBT App</title>
  <link rel="stylesheet" href="assets/admin.css">
</head>
<body>
  <div class="admin-shell">
    <header class="topbar">
      <a class="topbar-brand" href="dashboard.php"><span>CBT</span> Question Admin</a>
      <div class="topbar-user"><span>Administrator</span><div class="avatar">A</div></div>
    </header>
    <main class="content">
      <div class="page-header">
        <div><h1>Manage Subjects</h1><p>Create subjects and configure exam durations.</p></div>
        <button class="btn btn-primary" type="button" data-modal-open="#examModal">+ Add subject</button>
      </div>
      <?php if (count($exams) === 0): ?>
        <div class="card empty-state">No subjects have been created yet.</div>
      <?php else: ?>
        <div class="action-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
          <?php foreach ($exams as $exam): ?>
            <article class="card action-card">
              <div class="action-icon">S</div>
              <strong><?php echo htmlspecialchars($exam['title'], ENT_QUOTES, 'UTF-8'); ?></strong>
              <span><?php echo htmlspecialchars($exam['exam_type'], ENT_QUOTES, 'UTF-8'); ?> · <?php echo (int)$exam['duration']; ?> minutes</span>
            </article>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
      <a class="back-link" href="dashboard.php">&larr; Back to dashboard</a>
    </main>
  </div>

  <div id="examModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="modal-panel" style="width:min(520px,100%)">
      <div class="modal-header"><h3>Create subject</h3><button class="modal-close" type="button" data-modal-close aria-label="Close">&times;</button></div>
      <form method="post">
        <div class="modal-body">
          <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
          <div class="field"><label for="title">Subject name</label><input id="title" name="title" placeholder="e.g. Physics" required></div>
          <div class="form-grid" style="margin-top:16px">
            <div class="field"><label for="duration">Duration (minutes)</label><input id="duration" name="duration" type="number" min="1" value="120" required></div>
            <div class="field"><label for="exam_type">Exam type</label><select id="exam_type" name="exam_type" required><option value="JAMB">JAMB</option><option value="WAEC">WAEC</option><option value="Post-UTME">Post-UTME</option></select></div>
          </div>
        </div>
        <div class="modal-actions"><button class="btn btn-secondary" type="button" data-modal-close>Cancel</button><button class="btn btn-primary" type="submit">Add subject</button></div>
      </form>
    </div>
  </div>

  <?php if ($message !== ''): ?>
  <div id="messageModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true" data-admin-message="<?php echo htmlspecialchars($message, ENT_QUOTES, 'UTF-8'); ?>">
    <div class="modal-panel"><div class="modal-header"><h3>Subject update</h3><button class="modal-close" type="button" data-modal-close aria-label="Close">&times;</button></div><div class="modal-body" data-modal-message></div><div class="modal-actions"><button class="btn btn-primary" type="button" data-modal-close>OK</button></div></div>
  </div>
  <?php endif; ?>
  <script src="assets/admin.js"></script>
</body>
</html>
