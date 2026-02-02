//Q1
const fs = require("node:fs");
const zlib = require("node:zlib");
const { pipeline } = require("stream");
const readStream = fs.createReadStream("./re.txt", {
  encoding: "utf-8",
  highWaterMark: 7000,
});
const writeStream = fs.createWriteStream("./wr.txt");
readStream.on("open",(fd)=>{
    console.log(fd);

})
let count=1
readStream.on("data",(chunk)=>{
    console.log(chunk);
    console.log("=====================================",
                    count++,
                "=============================");
})
//==========================================================//
//Q2
readStream.pipe(writeStream);

//==========================================================//
//Q3

const readStream2=fs.createReadStream("./data.txt",{encoding:"utf-8",highWaterMark:7000});
const writeStream2=fs.createWriteStream("./data.txt.gz");
const gzip=zlib.createGzip();

pipeline(readStream2,gzip,writeStream2,(err)=>{
    if (err) {
        console.log(err);

    }else{
        console.log("File compressed successfully");
    }
})

//=========================PART2================================//
//Q1
const users = [];
const http = require("node:http");

const server = http.createServer((req, res) => {
  const { url, method } = req;

  // ================= GET =================
  if (url == "/user" && method == "GET") {
    res.writeHead(200, "ok", {
      "content-type": "application/json",
    });

    const data = fs.readFileSync("./Adduser.json", "utf-8");

    res.end(data);
  }

  // ================= POST =================
  else if (url == "/user" && method == "POST") {
    let data = "";

    req.on("data", (chunk) => {
      data += chunk;
    });

    req.on("end", () => {
      data = JSON.parse(data);

      let users = JSON.parse(fs.readFileSync("./Adduser.json", "utf-8"));

      const exist = users.find((u) => u.email === data.email);

      if (exist) {
        res.end(
          JSON.stringify({
            message: "Email already exists.",
          }),
        );
      } else {
        users.push(data);

        fs.writeFileSync("./Adduser.json", JSON.stringify(users, null, 2));

        res.end(
          JSON.stringify({
            message: "User added successfully.",
          }),
        );
      }
    });
  }

  //Q2
  // ================= PATCH =================
  else if (url.startsWith("/user/") && method == "PATCH") {
    const id = url.split("/")[2];

    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      body = JSON.parse(body);

      let users = JSON.parse(fs.readFileSync("./Adduser.json", "utf-8"));

      const user = users.find((u) => u.id == id);

      if (!user) {
        return res.end(
          JSON.stringify({
            message: "User ID not found.",
          }),
        );
      }

      if (body.name) user.name = body.name;
      if (body.age) user.age = body.age;
      if (body.email) user.email = body.email;

      fs.writeFileSync("./Adduser.json", JSON.stringify(users));

      res.end(
        JSON.stringify({
          message: "User updated successfully.",
        }),
      );
    });
  }

  // ================= DELETE =================
  //Q3
  else if (url.startsWith("/user/") && method == "DELETE") {
    const id = url.split("/")[2];

    let users = JSON.parse(fs.readFileSync("./Adduser.json", "utf-8"));

    const index = users.findIndex((u) => u.id == id);

    if (index === -1) {
      return res.end(
        JSON.stringify({
          message: "User ID not found.",
        }),
      );
    }

    users.splice(index, 1);

    fs.writeFileSync("./Adduser.json", JSON.stringify(users, null, 2));

    res.end(
      JSON.stringify({
        message: "User deleted successfully.",
      }),
    );
  }

  //Q4
  else if (url == "/allUsers" && method == "GET") {
    const Allusers = fs.readFileSync("./Adduser.json", { encoding: "utf-8" });
    res.write(Allusers);
    res.end();
  }
  //Q5
  else if (url.startsWith("/Users/") && method == "GET") {
    let id = url.split("/")[2];
    let users = fs.readFileSync("./Adduser.json", { encoding: "utf-8" });
    users = JSON.parse(users);
    let indexuser = users.findIndex((u) => u.id == id);
    if (indexuser == -1) {
      res.write("user not found");
      res.end();
    } else {
      let box = users[indexuser];
      res.write(JSON.stringify(box));
      res.end();
    }
  }
});

const port = 4000;

server.listen(port, () => {
  console.log("server is running in port", port);
});

//=========================Part3================================//
// Node.js Internals (3 Grades)

// 1️⃣ Event Loop: manages async callbacks; executes them when Call Stack is empty.
// 2️⃣ Libuv: C/C++ library that powers Node.js Event Loop, non-blocking I/O, and Thread Pool.
// 3️⃣ Async operations: callbacks go to Event Queue; Event Loop runs them; CPU tasks use Thread Pool.
// 4️⃣ Call Stack vs Event Queue vs Event Loop: Stack runs code; Queue stores waiting callbacks; Loop moves callbacks from Queue to Stack.
// 5️⃣ Thread Pool: handles CPU-heavy tasks; default 4 threads; change via UV_THREADPOOL_SIZE.
// 6️⃣ Blocking vs Non-Blocking: Blocking stops Event Loop; Non-blocking delegates tasks to Event Loop/Thread Pool.
