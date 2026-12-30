import { api } from "./client";

export function changePassword(token, payload) {
  return api
    .post("/api/users/change-password", payload, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((r) => r.data);
}

export function requestEmailChange(token, newEmail) {
  return api
    .post(
      "/api/users/email-change/request",
      { newEmail },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then((r) => r.data);
}

export function verifyEmailChange(token, otp) {
  return api
    .post(
      "/api/users/email-change/verify",
      { otp },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then((r) => r.data);
}

export function updatePhone(token, phone) {
  return api
    .patch(
      "/api/users/phone",
      { phone },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then((r) => r.data);
}