function registerSchemas(db) {
  if (!db.find) {
    throw new Error("Invalid database instance provided to registerSchemas");
  }

  db.registerTable("users", {
    name: { type: "string", required: true },
    email: {
      type: "string",
      required: true,
      validate: (value) => /.+@.+\..+/.test(value) || "email is invalid",
    },
    password: { type: "string", required: true },
    role: {
      type: "string",
      required: true,
      validate: (value) =>
        ["organizer", "attendee"].includes(value) ||
        "role must be organizer or attendee",
    },
  });

  db.registerTable("events", {
    title: { type: "string", required: true },
    description: { type: "string", required: true },
    date: { type: "string", required: true },
    time: { type: "string", required: true },
    organizerId: { type: "string", required: true },
    participants: { type: "array", required: false, default: () => [] },
  });
}

module.exports = registerSchemas;
