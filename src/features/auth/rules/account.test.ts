import { loginSchema, registerSchema } from "@/features/auth/rules/account";

const emailAddress = "sam@example.com";

describe("creating an account", () => {
  const accepts = (password: string) =>
    registerSchema.safeParse({ emailAddress, password }).success;

  test.each([
    ["7 characters", "a".repeat(7), false],
    ["8 characters", "a".repeat(8), true],
    ["72 characters", "a".repeat(72), true],
    ["73 characters", "a".repeat(73), false],
    ["36 accented letters, so 72 bytes", "é".repeat(36), true],
    ["37 accented letters, so 74 bytes", "é".repeat(37), false],
  ])("password with %s", (_, password, expected) => {
    expect(accepts(password)).toBe(expected);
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
