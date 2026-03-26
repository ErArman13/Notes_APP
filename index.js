const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken')
const path = require("path");
const authMiddleware = require("./middleware");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

let taskList = [];
let userList = [];
let taskIdCounter = 1;
let userIdCounter = 1;





//! Signup
app.post('/signup', (req, res)=>{
  const { username, password } = req.body;

  if(!username || !password){
    return res.status(400).json({ error: "username pass not passed" });
  }

  if(userList.find((user) => user.username === username)){
    return res.status(400).json({ error: "User already exists" });
  }

  const newUser = {
    id: userIdCounter++,
    username,
    password
  };

  userList.push(newUser);

  res.status(201).json({ message: 'new User created' });
});


//! login
app.post('/login', (req ,res)=>{
  const { username, password } = req.body;

  if(!username || !password){
    return res.status(400).json({ error: "username pass not passed" });
  }

  const foundUser = userList.find(user => user.username === username);

  if(!foundUser){
    return res.status(401).json({ error: "no user found" });
  }

  if(password != foundUser.password){
    return res.status(401).json({ error: "wrong pass" });
  }

  const token = jwt.sign({ id: foundUser.id }, "this is a secret");

  res.json({ token });
});


// GET all tasks
app.get('/tasks',authMiddleware, (req, res) => {
  const UserTasks = taskList.filter(task =>task.Userid===req.user.id); 
  res.json(UserTasks);
});


// POST new task
app.post('/tasks', authMiddleware, (req, res) => {
  const taskContent = req.body.notes;

  if(!taskContent){
    return res.status(400).json({ error : "please give details" });
  }
  const Userid = req.user.id;

  const newTask = {
    Userid,
    id: taskIdCounter,
    title: taskContent,
  };

  taskList.push(newTask);
  taskIdCounter++;

  res.status(201).json(newTask);
});


// DELETE task
app.delete('/tasks/:id', authMiddleware, (req, res) => {
  const taskId = Number(req.params.id);

  const taskIndex = taskList.findIndex(task => task.id === taskId);

  if (taskIndex === -1) {
    return res.status(404).json({ message: "Task not found" });
  }

  // 🔐 ownership check
  if (taskList[taskIndex].Userid !== req.user.id) {
    return res.status(403).json({ error: "Not allowed" });
  }

  taskList.splice(taskIndex, 1);

  res.json({ messg: "deleted task" });
});

// GET task by ID
app.get('/tasks/:id',authMiddleware, (req, res) => {
  const taskId = parseInt(req.params.id);
  const foundTask = taskList.find(task => task.id === taskId);
   if (!foundTask) {
    return res.status(404).json({ message: "Task not found" });
  }
  if(foundTask.Userid!=req.user.id){
    return res.status(403).json({ error: "Not allowed" });
  }  
  res.json(foundTask);
});

app.get('/login', (req, res)=>{
  res.sendFile(path.join(__dirname, "login.html"));
})

app.get('/signup', (req, res)=>{
  res.sendFile(path.join(__dirname, "signup.html"));
})

app.get('/', (req, res)=>{
  res.sendFile(path.join(__dirname, "index.html"));
})

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});