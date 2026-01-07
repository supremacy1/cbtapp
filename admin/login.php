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

if($_POST){
  $stmt = $conn->prepare("SELECT * FROM admins WHERE email = ?");
  $stmt->execute([$_POST['email']]);
  $user = $stmt->fetch();
  if($user && password_verify($_POST['password'], $user['password'])){
    $_SESSION['admin']=true;
    header('Location: dashboard.php');
    exit;
  }
}
?>
<form method="post">
<input name="email" placeholder="Admin Email">
<input name="password" type="password">
<button>Login</button>
</form>
