const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");

const port = process.env.TEST_PORT || "5055";
const api = `http://localhost:${port}`;
const password = "alaALA1!";
let server;
const tokens = {};

before(async () => {
  server = spawn(process.execPath, ["server.ts"], {
    cwd: path.join(__dirname, ".."),
    env: {
      ...process.env,
      PORT: port,
      DB_HOST: "127.0.0.1",
      DB_USER: "root",
      DB_PASSWORD: "admin",
      DB_NAME: "language_school",
      JWT_SECRET: "test-access-secret",
      JWT_REFRESH_SECRET: "test-refresh-secret",
    },
  });
  let output = "";
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (data) => {
      output += data;
      if (output.includes("Server is running")) resolve();
    });
    server.stderr.on("data", (data) => (output += data));
    server.on("exit", () => reject(new Error(output)));
  });
});

after(() => server.kill());

const call = async (method, url, { as, body, cookie } = {}) => {
  const response = await fetch(api + url, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(as && { Authorization: `Bearer ${tokens[as]}` }),
      ...(cookie && { Cookie: cookie }),
    },
    body: body && JSON.stringify(body),
  });
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return {
    status: response.status,
    data,
    cookie: response.headers.get("set-cookie")?.split(";")[0],
  };
};

const login = async (as, email, pass = password) => {
  const response = await call("POST", "/auth/login", {
    body: { email, password: pass },
  });
  if (response.status === 200) tokens[as] = response.data.accessToken;
  return response;
};

test("public languages endpoint and protected routes", async () => {
  assert.equal((await call("GET", "/languages/taught")).status, 200);
  assert.equal((await call("GET", "/groups")).status, 401);
});

test("seed data keeps Polish characters", async () => {
  await login("admin", "az@o.pl");
  const users = await call("GET", "/users?page=1&limit=5", { as: "admin" });
  assert.equal(users.data.users[1].lastName, "Drapała");
});

test("login, refresh and logout", async () => {
  assert.equal((await login("admin", "az@o.pl", "wrong")).status, 401);
  const response = await login("admin", "az@o.pl");
  assert.equal(response.status, 200);
  const { cookie } = response;
  const refreshed = await call("GET", "/auth/refresh", { cookie });
  assert.equal(refreshed.status, 200);
  assert.equal(refreshed.data.userId, response.data.userId);
  assert.equal(refreshed.data.roleId, response.data.roleId);
  assert.equal((await call("GET", "/auth/logout", { cookie })).status, 200);
  assert.equal((await call("GET", "/auth/refresh", { cookie })).status, 403);

  assert.equal((await login("admin", "az@o.pl")).status, 200);
  assert.equal((await login("student", "zf@o.pl")).status, 200);
  assert.equal((await login("teacher", "wp@o.pl")).status, 200);
});

test("lists are available to the right roles", async () => {
  const lists = [
    ["student", "/groups?page=1&limit=5"],
    ["student", "/groups/available"],
    ["student", "/groups/user"],
    ["student", "/applications/user"],
    ["teacher", "/groups/teacher"],
    ["admin", "/users?page=1&limit=5"],
    ["admin", "/applications"],
    ["admin", "/teachers"],
    ["admin", "/levels"],
    ["admin", "/roles"],
    ["admin", "/applicationStates"],
  ];
  for (const [as, url] of lists) {
    assert.equal((await call("GET", url, { as })).status, 200, url);
  }
  assert.equal((await call("GET", "/users", { as: "student" })).status, 403);
});

test("teacher has access only to own groups", async () => {
  const absences = (group, student) =>
    call("PUT", `/groups/${group}/students/${student}/absences`, {
      as: "teacher",
      body: { increment: 1 },
    });
  const students = (group) =>
    call("GET", `/groups/${group}/students`, { as: "teacher" });

  assert.equal((await students(1)).status, 200);
  assert.equal((await students(2)).status, 403);
  assert.equal((await absences(1, 5)).status, 200);
  assert.equal((await absences(2, 4)).status, 403);
});

test("registration, application, review and account removal", async () => {
  const user = {
    name: "Test",
    lastName: "Testowy",
    email: "test@o.pl",
    dateOfBirth: "1990-01-01",
    password,
    description: "Konto testowe do smoke testu",
  };
  const register = await call("POST", "/auth/register", { body: user });
  assert.equal(register.status, 201);
  assert.equal((await login("new", user.email)).status, 200);

  const startDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const applied = await call("POST", "/applications", {
    as: "new",
    body: { groupId: 3, startDate },
  });
  assert.equal(applied.status, 201);

  const mine = await call("GET", "/applications/user", { as: "new" });
  const { id } = mine.data.applications[0];
  const review = await call("PUT", `/applications/${id}/review`, {
    as: "admin",
    body: { newStatus: 3 },
  });
  assert.equal(review.status, 204);

  const groups = await call("GET", "/groups/user", { as: "new" });
  assert.deepEqual(
    groups.data.groups.map((group) => group.id),
    [3]
  );

  const newPassword = "nowaALA1!";
  const update = await call("PUT", "/users/profile", {
    as: "new",
    body: { ...user, newPassword },
  });
  assert.equal(update.status, 200);
  assert.equal((await login("new", user.email, newPassword)).status, 200);

  const removed = await call("DELETE", "/users/profile", { as: "new" });
  assert.equal(removed.status, 200);
});

test("admin creates, updates and deletes a group", async () => {
  const group = {
    places: 10,
    price: 100,
    description: "Grupa testowa",
    levelId: 1,
    day: "sroda",
    startTime: "10:00",
    endTime: "11:00",
    teacherId: 7,
    languageId: 1,
  };
  const created = await call("POST", "/groups", { as: "admin", body: group });
  assert.equal(created.status, 201);
  const url = `/groups/${created.data.groupId}`;
  const updated = await call("PUT", url, {
    as: "admin",
    body: { ...group, places: 12 },
  });
  assert.equal(updated.status, 200);
  const fetched = await call("GET", url, { as: "admin" });
  assert.equal(fetched.data.group.places, 12);
  assert.equal((await call("DELETE", url, { as: "admin" })).status, 200);
});

const startDate = () =>
  new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

test("profile update validates the submitted data", async () => {
  const update = async (as, changes) => {
    const { data } = await call("GET", "/users/profile", { as });
    const body = {
      name: data.name,
      lastName: data.lastName,
      email: data.email,
      dateOfBirth: data.dateOfBirth.slice(0, 10),
      description: data.description,
      salary: data.salary,
      ...changes,
    };
    return (await call("PUT", "/users/profile", { as, body })).status;
  };

  assert.equal(await update("student", {}), 200);
  assert.equal(await update("admin", {}), 200);
  assert.equal(await update("student", { name: "A" }), 400);
  assert.equal(await update("student", { lastName: "x".repeat(51) }), 400);
  assert.equal(await update("student", { name: undefined }), 400);
  assert.equal(await update("student", { description: "krótki" }), 400);
  assert.equal(await update("admin", { salary: -1 }), 400);
  assert.equal(await update("admin", { salary: "dużo" }), 400);
});

test("accepting applications does not overfill a group", async () => {
  const created = await call("POST", "/groups", {
    as: "admin",
    body: {
      places: 6,
      price: 100,
      description: "Mała grupa",
      levelId: 1,
      day: "sroda",
      startTime: "12:00",
      endTime: "13:00",
      teacherId: 7,
      languageId: 1,
    },
  });
  const { groupId } = created.data;

  const students = [];
  for (let i = 0; i < 7; i++) {
    const as = `full${i}`;
    const email = `${as}@o.pl`;
    await call("POST", "/auth/register", {
      body: {
        name: "Test",
        lastName: "Testowy",
        email,
        dateOfBirth: "1990-01-01",
        password,
        description: "Konto testowe do limitu miejsc",
      },
    });
    await login(as, email);
    await call("POST", "/applications", {
      as,
      body: { groupId, startDate: startDate() },
    });
    students.push(as);
  }

  const pending = await call("GET", `/applications/group/${groupId}?limit=10`, {
    as: "admin",
  });
  const statuses = [];
  for (const { id } of pending.data.applications) {
    const review = await call("PUT", `/applications/${id}/review`, {
      as: "admin",
      body: { newStatus: 3 },
    });
    statuses.push(review.status);
  }
  assert.deepEqual(statuses, [204, 204, 204, 204, 204, 204, 409]);

  const group = await call("GET", `/groups/${groupId}`, { as: "admin" });
  assert.equal(group.data.takenPlaces, 6);

  await call("DELETE", `/groups/${groupId}`, { as: "admin" });
  for (const as of students) {
    await call("DELETE", "/users/profile", { as });
  }
});

test("requests without a body are rejected as invalid", async () => {
  for (const url of ["/auth/login", "/auth/register"]) {
    const response = await fetch(api + url, { method: "POST" });
    assert.equal(response.status, 400, url);
  }
});

test("reported bugs stay fixed", async () => {
  const group = {
    places: 10,
    price: 140.5,
    description: "Grupa z groszami",
    levelId: 1,
    day: "sroda",
    startTime: "14:00",
    endTime: "15:00",
    teacherId: 7,
    languageId: 1,
  };
  const created = await call("POST", "/groups", { as: "admin", body: group });
  const { groupId } = created.data;
  const url = `/groups/${groupId}`;
  const price = async () =>
    Number((await call("GET", url, { as: "admin" })).data.group.price);
  assert.equal(await price(), 140.5);
  await call("PUT", url, { as: "admin", body: { ...group, price: "99.99" } });
  assert.equal(await price(), 99.99);

  const email = "bugs@o.pl";
  await call("POST", "/auth/register", {
    body: {
      name: "Test",
      lastName: "Testowy",
      email,
      dateOfBirth: "1990-01-01",
      password,
      description: "Konto testowe do testu błędów",
    },
  });
  await login("bugs", email);
  await call("POST", "/applications", {
    as: "bugs",
    body: { groupId, startDate: startDate() },
  });
  const mine = await call("GET", "/applications/user", { as: "bugs" });
  const { id } = mine.data.applications[0];
  const review = await call("PUT", `/applications/${id}/review`, {
    as: "admin",
    body: { newStatus: "3" },
  });
  assert.equal(review.status, 204);
  const students = await call("GET", `${url}/students`, { as: "admin" });
  assert.equal(students.data.students.length, 1);

  const { id: studentId } = students.data.students[0];
  const absences = (increment) =>
    call("PUT", `${url}/students/${studentId}/absences`, {
      as: "teacher",
      body: { increment },
    });
  assert.equal((await absences("2")).data.absences, 2);
  assert.equal((await absences("1")).data.absences, 3);
  assert.equal((await absences("1.5")).status, 400);

  const language = await call("PUT", "/languages/999", {
    as: "admin",
    body: { name: "brak", code: "xx" },
  });
  assert.equal(language.status, 404);
  assert.equal((await call("GET", "/levels/999", { as: "admin" })).status, 404);

  assert.equal(
    (await call("DELETE", "/users/profile", { as: "bugs" })).status,
    200
  );
  await call("DELETE", url, { as: "admin" });
});

test("maximum allowed amounts fit in the database", async () => {
  const update = async (id, body) =>
    (await call("PUT", `/users/${id}`, { as: "admin", body })).status;
  const details = async (id) =>
    (await call("GET", `/users/${id}`, { as: "admin" })).data;

  assert.equal(await update(7, { hourlyRate: 1000, hoursWorked: 1000 }), 200);
  const teacher = await details(7);
  assert.equal(Number(teacher.hourlyRate), 1000);
  assert.equal(Number(teacher.hoursWorked), 1000);

  assert.equal(await update(1, { salary: 100000 }), 200);
  assert.equal(Number((await details(1)).salary), 100000);

  const created = await call("POST", "/groups", {
    as: "admin",
    body: {
      places: 10,
      price: 1000,
      description: "Grupa z najwyższą ceną",
      levelId: 1,
      day: "sroda",
      startTime: "16:00",
      endTime: "17:00",
      teacherId: 7,
      languageId: 1,
    },
  });
  assert.equal(created.status, 201);
  await call("DELETE", `/groups/${created.data.groupId}`, { as: "admin" });
});

test("admin registration validates amounts", async () => {
  const register = async (email, data) =>
    (
      await call("POST", "/users", {
        as: "admin",
        body: {
          name: "Test",
          lastName: "Testowy",
          email,
          dateOfBirth: "1990-01-01",
          password,
          ...data,
        },
      })
    ).status;
  const employee = (salary) => ({ roleId: 1, salary });
  const teacher = (hourlyRate, hoursWorked) => ({
    roleId: 3,
    hourlyRate,
    hoursWorked,
  });

  for (const data of [
    employee(undefined),
    employee(-1),
    employee(100001),
    employee("dużo"),
    teacher(-1, 0),
    teacher(1001, 0),
    teacher(50, undefined),
    teacher(50, 1001),
  ]) {
    assert.equal(await register("zly@o.pl", data), 400, JSON.stringify(data));
  }
  assert.equal(await register("pracownik@o.pl", employee("5000")), 201);
  assert.equal(await register("nauczyciel@o.pl", teacher("100", "0")), 201);
});
