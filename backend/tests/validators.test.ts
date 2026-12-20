import {
    isValidEmail,
    isValidPassword,
    isValidFullName,
  } from "../src/utils/validators";
  
  describe("isValidEmail", () => {
    it("accepts a normal email", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
    });
  
    it("rejects an email without @", () => {
      expect(isValidEmail("testexample.com")).toBe(false);
    });
  
    it("rejects an email without a domain extension", () => {
      expect(isValidEmail("test@example")).toBe(false);
    });
  });
  
  describe("isValidPassword", () => {
    it("accepts a strong password", () => {
      expect(isValidPassword("Hello123!")).toBe(true);
    });
  
    it("rejects a password shorter than 8 characters", () => {
      expect(isValidPassword("Hi1!")).toBe(false);
    });
  
    it("rejects a password with no number", () => {
      expect(isValidPassword("Hello!!!!")).toBe(false);
    });
  
    it("rejects a password with no special character", () => {
      expect(isValidPassword("Hello1234")).toBe(false);
    });
  
    it("rejects a password with no letter", () => {
      expect(isValidPassword("12345678!")).toBe(false);
    });
  });
  
  describe("isValidFullName", () => {
    it("accepts a normal name", () => {
      expect(isValidFullName("Test User")).toBe(true);
    });
  
    it("rejects an empty or whitespace-only name", () => {
      expect(isValidFullName("   ")).toBe(false);
    });
  });