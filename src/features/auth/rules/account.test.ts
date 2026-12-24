import {
  getTypedUser,
  loginSchema,
  registerSchema,
  userSchema,
} from "@/features/auth/rules/account";

const emailAddress = "sam@example.com";
const noNames = { firstName: "", lastName: "" };

describe("creating an account", () => {
  const mistakes = (password: string, confirmPassword = password) => {
    const values = { ...noNames, emailAddress, password, confirmPassword };
    const issues = registerSchema.safeParse(values).error?.issues ?? [];
    return issues.map(({ path, message }) => `${path}: ${message}`);
  };

  test.each([
    ["14 characters", "ab".repeat(7), ["password: Use at least 15 characters"]],
    ["15 characters", "abc".repeat(5), []],
    ["72 characters", "ab".repeat(36), []],
    [
      "73 characters",
      "ab".repeat(36) + "a",
      ["password: This password is too long"],
    ],
    ["36 accented letters, so 72 bytes", "é".repeat(36), []],
    [
      "37 accented letters, so 74 bytes",
      "é".repeat(37),
      ["password: This password is too long"],
    ],
    [
      "a common choice",
      "Password123456789",
      ["password: This password is too easy to guess"],
    ],
    ["only simple words", "tomatoes like the sun", []],
  ])("a password with %s", (_, password, expected) => {
    expect(mistakes(password)).toEqual(expected);
  });

  test("refuses the email address as a password", () => {
    expect(mistakes("Sam@Example.com")).toEqual([
      "password: Don't use your email address",
    ]);
  });

  test("refuses two different passwords", () => {
    expect(mistakes("tomatoes like the sun", "tomatoes like the son")).toEqual([
      "confirmPassword: The two passwords are different",
    ]);
  });
});

describe("the names", () => {
  test("are optional", () => {
    const password = "tomatoes like the sun";
    const values = { emailAddress, password, confirmPassword: password };

    expect(
      registerSchema.parse({ ...values, firstName: " Sam ", lastName: " " }),
    ).toMatchObject({ firstName: "Sam", lastName: null });
  });
});

describe("the age", () => {
  const check = (age: string) =>
    userSchema.safeParse({ ...noNames, emailAddress, age });

  test.each([
    ["", null],
    ["1", 1],
    ["120", 120],
  ])("accepts %p", (typed, age) => {
    expect(check(typed).data).toMatchObject({ age });
  });

  test.each(["0", "121", "40.5", "forty"])("refuses %p", (typed) => {
    expect(check(typed).error?.issues[0].message).toBe(
      "Enter a whole number from 1 to 120",
    );
  });
});

describe("logging in", () => {
  test("an old password can have any length", () => {
    const result = loginSchema.safeParse({ emailAddress, password: "a" });

    expect(result.success).toBe(true);
  });

  test.each(["", "sam", "sam@", "@example.com"])(
    "refuses the email address %p",
    (wrong) => {
      const result = loginSchema.safeParse({
        emailAddress: wrong,
        password: "a",
      });

      expect(result.error?.issues[0].message).toBe(
        "Enter an email address, like name@example.com",
      );
    },
  );

  test("refuses an empty password", () => {
    const result = loginSchema.safeParse({ emailAddress, password: "" });

    expect(result.error?.issues[0].message).toBe("Enter your password");
  });
});

test.each([
  { firstName: "Sam", lastName: "Green", age: 41 },
  { firstName: null, lastName: null, age: null },
])("saves the same account when people change nothing: %j", (details) => {
  const values = { ...details, emailAddress };
  const user = { ...values, userId: 1, createdAt: "", updatedAt: "" };

  expect(userSchema.parse(getTypedUser(user))).toEqual(values);
});
