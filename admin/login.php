<?php
require 'db.php';

// Create admins table and default user if missing
$conn->exec("CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(191) UNIQUE,
    password VARCHAR(255)
)");
if($conn->query("SELECT COUNT(*) FROM admins")->fetchColumn() == 0){
    $conn->prepare("INSERT INTO admins(email, password) VALUES(?, ?)")
         ->execute(['admin@cbt.com', password_hash('admin123', PASSWORD_DEFAULT)]);
}

 $message = '';
if($_POST){
  $stmt = $conn->prepare("SELECT * FROM admins WHERE email = ?");
  $stmt->execute([$_POST['email']]);
  $user = $stmt->fetch();
  if($user && password_verify($_POST['password'], $user['password'])){
    $_SESSION['admin']=true;
    header('Location: dashboard.php');
    exit;
  }
  $message = 'The email or password you entered is incorrect.';
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Login | CBT App</title>
  <link rel="stylesheet" href="assets/admin.css">
</head>
<body class="admin-login">
  <main class="login-card">
    <div class="brand-mark">CBT</div>
    <h1>Welcome back</h1>
    <p class="subtitle">Sign in to manage exams and questions.</p>
    <form method="post">
      <div class="field">
        <label for="email">Admin email</label>
        <input id="email" name="email" type="email" placeholder="admin@cbt.com" required>
      </div>
      <div class="field" style="margin-top:16px">
        <label for="password">Password</label>
        <input id="password" name="password" type="password" placeholder="Enter your password" required>
      </div>
      <button class="btn btn-primary btn-block" type="submit" style="margin-top:22px">Sign in</button>
    </form>
  </main>

  <?php if ($message !== ''): ?>
  <div id="messageModal" class="modal" role="dialog" aria-modal="true" aria-hidden="true" data-admin-message="<?php echo htmlspecialchars($message, ENT_QUOTES, 'UTF-8'); ?>">
    <div class="modal-panel">
      <div class="modal-header"><h3>Login failed</h3><button class="modal-close" type="button" data-modal-close aria-label="Close">&times;</button></div>
      <div class="modal-body" data-modal-message></div>
      <div class="modal-actions"><button class="btn btn-primary" type="button" data-modal-close>Try again</button></div>
    </div>
  </div>
  <?php endif; ?>
  <script src="assets/admin.js"></script>
</body>
</html>
