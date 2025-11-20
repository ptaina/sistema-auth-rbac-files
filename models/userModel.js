const bcrypt = require("bcryptjs");

let users = [
  {
    id: 1,
    username: "admin",
    email: "admin@example.com",
    passwordHash: bcrypt.hashSync("admin123", 10),
    role: "admin",
    createdAt: new Date(),
  },
];

let nextId = 2;

function addUser(user) {
  const newUser = {
    id: nextId++,
    username: user.username,
    email: user.email,
    passwordHash: user.passwordHash,
    role: user.role || "user",
    createdAt: new Date(),
  };

  users.push(newUser);
  return newUser;
}

function findByUsername(username) {
  return users.find((user) => user.username === username);
}

function findById(id) {
  return users.find((user) => user.id === parseInt(id));
}

function getAllUsers() {
  return users.map((user) => ({
    id: user.id,
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
  }));
}

module.exports = {
  addUser,
  findByUsername,
  findById,
  getAllUsers,
};
