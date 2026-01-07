<?php require 'db.php';
if($_POST){
  $conn->prepare(
    "INSERT INTO exams(title,duration) VALUES(?,?)"
  )->execute([$_POST['title'],$_POST['duration']]);
}
?>
<style>
    body { font-family: sans-serif; padding: 20px; }
    .modal { display: none; position: fixed; z-index: 1; left: 0; top: 0; width: 100%; height: 100%; overflow: auto; background-color: rgba(0,0,0,0.4); }
    .modal-content { background-color: #fefefe; margin: 15% auto; padding: 20px; border: 1px solid #888; width: 400px; border-radius: 5px; }
    .close { color: #aaa; float: right; font-size: 28px; font-weight: bold; cursor: pointer; }
    .close:hover { color: black; }
    input { width: 100%; padding: 8px; margin: 8px 0; display: inline-block; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    button { width: 100%; background-color: #4CAF50; color: white; padding: 10px 15px; margin: 8px 0; border: none; border-radius: 4px; cursor: pointer; }
    button:hover { background-color: #45a049; }
    #openModal { padding: 10px 20px; width: auto; }
</style>

<h2>Manage Exams</h2>
<button id="openModal">Add New Exam</button>

<!-- The Modal -->
<div id="examModal" class="modal">
  <div class="modal-content">
    <span class="close">&times;</span>
    <form method="post">
        <h3>Create Exam</h3>
        <input name="title" placeholder="Exam title" required>
        <input name="duration" placeholder="Duration (mins)" type="number" required>
        <button>Add Exam</button>
    </form>
  </div>
</div>

<script>
var modal = document.getElementById("examModal");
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
