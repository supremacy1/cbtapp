<?php require 'db.php'; if(empty($_SESSION['admin'])) die('Access denied'); ?>
<h2>Admin Dashboard</h2>
<a href="add_exam.php">Add Exam</a><br>
<a href="add_question.php">Add Question</a>
