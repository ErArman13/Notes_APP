const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let tasks = [];
let globalCounter = 1;

// GET all tasks
app.get('/tasks', (req, res) => {
  res.json(tasks);
});

// POST new task
app.post('/tasks', (req, res) => {
  const Notes = req.body.notes;
   if(!req.body.notes){
    res.status(400).json({error : "please give details"})
  }


  const newNote = {
    id: globalCounter,
    title: Notes,
  };

  tasks.push(newNote);
  globalCounter++;

  res.status(201).json(newNote);
});
app.delete('/tasks/:id' , (req, res)=>{
    const id = Number(req.params.id);
    const ind = tasks.findIndex(t => t.id ===id );
    if (ind === -1) {
    return res.status(404).json({ message: "Task not found" });
  }
  tasks.splice(ind, 1);
  globalCounter--;
  res.json ({messg: "deleted task"})

})

// GET task by ID
app.get('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);

  const foundTask = tasks.find(t => t.id === id);

  if (!foundTask) {
    return res.status(404).json({ message: "Task not found" });
  }
  
  res.json(foundTask);
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});