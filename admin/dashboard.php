<?php
require 'db.php';
if (empty($_SESSION['admin'])) {
    header('Location: login.php');
    exit;
}
$pending = $conn->query("SELECT COUNT(*) FROM questions WHERE status='pending'")->fetchColumn();
$approved = $conn->query("SELECT COUNT(*) FROM questions WHERE status='approved'")->fetchColumn();
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Dashboard | CBT App</title>
  <link rel="stylesheet" href="assets/admin.css">
</head>
<body>
  <div class="admin-shell">
    <header class="topbar">
      <a class="topbar-brand" href="dashboard.php"><span>CBT</span> Question Admin</a>
      <div class="topbar-user">
        <span>Administrator</span>
        <div class="avatar">A</div>
      </div>
    </header>
    <main class="content">
      <div class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Manage subjects, questions, and AI-generated content.</p>
        </div>
      </div>

      <section class="stats-grid" aria-label="Question statistics">
        <article class="card stat-card">
          <div class="stat-icon">!</div>
          <div><strong><?php echo (int)$pending; ?></strong><span>Pending questions</span></div>
        </article>
        <article class="card stat-card">
          <div class="stat-icon">&#10003;</div>
          <div><strong><?php echo (int)$approved; ?></strong><span>Approved questions</span></div>
        </article>
      </section>

      <section class="action-grid" aria-label="Admin actions">
        <a class="card action-card" href="add_exam.php"><div class="action-icon">S</div><strong>Manage subjects</strong><span>Create and organize exam subjects.</span></a>
        <a class="card action-card" href="add_question.php"><div class="action-icon">+</div><strong>Add a question</strong><span>Create a question manually for review.</span></a>
        <a class="card action-card" href="generate_questions.php"><div class="action-icon">AI</div><strong>Generate questions</strong><span>Use AI to draft exam-style questions.</span></a>
        <a class="card action-card" href="review_questions.php"><div class="action-icon">&#10003;</div><strong>Review questions</strong><span>Approve or reject pending submissions.</span></a>
      </section>

      <form action="logout.php" method="post">
        <input type="hidden" name="csrf_token" value="<?php echo htmlspecialchars($_SESSION['csrf_token'], ENT_QUOTES, 'UTF-8'); ?>">
        <button class="btn btn-secondary" type="submit">Log out</button>
      </form>
    </main>
  </div>
  <script src="assets/admin.js"></script>
</body>
</html>
