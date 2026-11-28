import * as yup from "yup";

// Keep these rules in sync with the backend: validation/formValidationRules.js
const LETTERS_ONLY = /^[a-zA-Zа-яА-Я]+$/;
const ALPHANUMERIC = /^[a-zA-Z0-9]+$/;

export const validationRegisterSchema = yup.object({
	login: yup
		.string()
		.required("Enter a login")
		.matches(ALPHANUMERIC, "Login can contain only letters and digits")
		.min(3, "Login must be between 3 and 10 characters")
		.max(10, "Login must be between 3 and 10 characters"),
	firstName: yupj
		.string()
		.required("Enter your first name")
		.matches(LETTERS_ONLY, "First name can contain only letters")
		.min(2, "First name is too short")
		.max(25, "First name is too long"),
	lastName: yup
		.string()
		.required("Enter your last name")
		.matches(LETTERS_ONLY, "Last name can contain only letters")
		.min(2, "Last name is too short")
		.max(25, "Last name is too long"),
	email: yup.string().required("Email is required").email("Enter a valid email"),
	password: yup
		.string()
		.required("Password is required")
		.matches(ALPHANUMERIC, "Password can contain only letters and digits")
		.min(7, "Password must be between 7 and 30 characters")
		.max(30, "Password must be between 7 and 30 characters"),
	confirmPassword: yup
		.string()
		.required("Password is required")
		.oneOf([yup.ref("password")], "Password mismatch"),
});
