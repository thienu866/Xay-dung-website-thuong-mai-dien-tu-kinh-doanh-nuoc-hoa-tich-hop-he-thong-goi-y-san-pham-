import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function changePassword(token, payload) {
  return axios
    .post(`${API_URL}/users/change-password`, payload, {
      headers: { Authorization: `Bearer ${token}` },
    })
    .then((r) => r.data);
}

export function requestEmailChange(token, newEmail) {
  return axios
    .post(
      `${API_URL}/users/email-change/request`,
      { newEmail },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then((r) => r.data);
}

export function verifyEmailChange(token, otp) {
  return axios
    .post(
      `${API_URL}/users/email-change/verify`,
      { otp },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then((r) => r.data);
}
export function updatePhone(token, phone) {
  return axios
    .patch(
      `${API_URL}/users/phone`,
      { phone },
      { headers: { Authorization: `Bearer ${token}` } }
    )
    .then((r) => r.data);
}