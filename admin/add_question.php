<?php require 'db.php';
$exams = $conn->query("SELECT * FROM exams")->fetchAll();
if($_POST){
  $conn->prepare(
    "INSERT INTO questions(exam_id,question) VALUES(?,?)"
  )->execute([$_POST['exam'],$_POST['question']]);
  $qid = $conn->lastInsertId();

  foreach($_POST['opt'] as $i=>$o){
    $conn->prepare(
      "INSERT INTO options(question_id,option_text,is_correct)
       VALUES(?,?,?)"
    )->execute([$qid,$o,$_POST['correct']==$i?1:0]);
  }
}
?>
<style>
    body { font-family: sans-serif; padding: 20px; }
    .modal { display: none; position: fixed; z-index: 1; left: 0; top: 0; width: 100%; height: 100%; overflow: auto; background-color: rgba(0,0,0,0.4); }
    .modal-content { background-color: #fefefe; margin: 10% auto; padding: 20px; border: 1px solid #888; width: 500px; border-radius: 5px; }
    .close { color: #aaa; float: right; font-size: 28px; font-weight: bold; cursor: pointer; }
    .close:hover { color: black; }
    input, select { width: 100%; padding: 8px; margin: 8px 0; display: inline-block; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    button { width: 100%; background-color: #4CAF50; color: white; padding: 10px 15px; margin: 8px 0; border: none; border-radius: 4px; cursor: pointer; }
    button:hover { background-color: #45a049; }
    #openModal { padding: 10px 20px; width: auto; }
</style>

<h2>Manage Questions</h2>
<button id="openModal">Add New Question</button>

<!-- The Modal -->
<div id="questionModal" class="modal">
  <div class="modal-content">
    <span class="close">&times;</span>
    <form method="post">
        <h3>Add Question</h3>
        <select name="exam">
        <?php foreach($exams as $e) echo "<option value='{$e['id']}'>{$e['title']}</option>"; ?>
        </select>
        <input name="question" placeholder="Question" required>
        <input name="opt[]" placeholder="Option 1" required>
        <input name="opt[]" placeholder="Option 2" required>
        <input name="opt[]" placeholder="Option 3" required>
        <input name="opt[]" placeholder="Option 4" required>
        <input name="correct" placeholder="Correct option index (0-3)" type="number" min="0" max="3" required>
        <button>Add</button>
    </form>
  </div>
</div>

<script>
var modal = document.getElementById("questionModal");
var btn = document.getElementById("openModal");
var span = document.getElementsByClassName("close")[0];

btn.onclick = function() {
  modal.style.display = "block";
}

span.onclick = function() {
  modal.style.display = "none";
}

window.onclick = function(event) {
  if (event.target == modal) {
    modal.style.display = "none";
  }
}
</script>
