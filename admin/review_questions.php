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
    $questionId = filter_var($_POST['question_id'] ?? null, FILTER_VALIDATE_INT);
    $action = $_POST['action'] ?? '';
    if (!$questionId || !in_array($action, ['approve', 'reject'], true)) {
        $message = 'Invalid review action.';
    } else {
        $status = $action === 'approve' ? 'approved' : 'rejected';
        $update = $conn->prepare(
            "UPDATE questions SET status=? WHERE id=? AND status='pending'"
        );
        $update->execute([$status, $questionId]);
        $message = $update->rowCount() ? 'Question status updated.' : 'Question is no longer pending.';
    }
}

$questions = $conn->query(
    "SELECT q.id,q.question,q.topic,q.explanation,e.title AS subject
     FROM questions q
     INNER JOIN exams e ON e.id=q.exam_id
     WHERE q.status='pending'
     ORDER BY q.id DESC
     LIMIT 100"
)->fetchAll();
$optionsQuery = $conn->prepare(
    'SELECT option_text,is_correct FROM options WHERE question_id=? ORDER BY id'
);
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Review Questions | CBT App</title>
  <link rel="stylesheet" href="assets/admin.css">
</head>
<body>
  <div class="admin-shell">
    <header class="topbar"><a class="topbar-brand" href="dashboard.php"><span>CBT</span> Question Admin</a><div class="topbar-user"><span>Administrator</span><div class="avatar">A</div></div></header>
    <main class="content">
      <div class="page-header"><div><h1>Pending Questions</h1><p>Review and approve content before publishing.</p></div></div>
      <?php if (count($questions) === 0): ?>
        <div class="card empty-state">There are no pending questions.</div>
      <?php endif; ?>
      <?php foreach ($questions as $question): ?>
        <article class="card question-card">
          <h2><?php echo htmlspecialchars($question['subject'] . ' · ' . ($question['topic'] ?: 'General'), ENT_QUOTES, 'UTF-8'); ?></h2>
          <p class="question-text"><?php echo htmlspecialchars($question['question'], ENT_QUOTES, 'UTF-8'); ?></p>
          <?php $optionsQuery->execute([$question['id']]); $options = $optionsQuery->fetchAll(); ?>
          <ol>
            <?php foreach ($options as $option): ?>
              <li><?php echo htmlspecialchars($option['option_text'], ENT_QUOTES, 'UTF-8'); ?><?php if ($option['is_correct']): ?> <strong>(correct answer)</strong><?php endif; ?></li>
            <?php endforeach; ?>
          </ol>
          <?php if ($question['explanation'] !== null && $question['explanation'] !== ''): ?><p><strong>Explanation:</strong> <?php echo htmlspecialchars($question['explanation'], ENT_QUOTES, 'UTF-8'); ?></p><?php endif; ?>
          <form method="post" class="question-actions">
            <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
            <input type="hidden" name="question_id" value="<?php echo (int)$question['id']; ?>">
            <button class="btn btn-success" type="button" name="action" value="approve" data-confirm="Approve">Approve</button>
            <button class="btn btn-danger" type="button" name="action" value="reject" data-confirm="Reject">Reject</button>
          </form>
        </article>
      <?php endforeach; ?>
      <a class="back-link" href="dashboard.php">&larr; Back to dashboard</a>
    </main>
  </div>
  <?php if ($message !== ''): ?>
  <div id="messageModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true" data-admin-message="<?php echo htmlspecialchars($message, ENT_QUOTES, 'UTF-8'); ?>"><div class="modal-panel"><div class="modal-header"><h3>Review update</h3><button class="modal-close" type="button" data-modal-close aria-label="Close">&times;</button></div><div class="modal-body" data-modal-message></div><div class="modal-actions"><button class="btn btn-primary" type="button" data-modal-close>OK</button></div></div></div>
  <?php endif; ?>
  <div id="confirmModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true"><div class="modal-panel"><div class="modal-header"><h3>Confirm action</h3><button class="modal-close" type="button" data-modal-close aria-label="Close">&times;</button></div><div class="modal-body" data-modal-message></div><div class="modal-actions"><button class="btn btn-secondary" type="button" data-modal-close>Cancel</button><button class="btn btn-primary" type="button" data-confirm-action>Confirm</button></div></div></div>
  <script src="assets/admin.js"></script>
</body>
</html>
