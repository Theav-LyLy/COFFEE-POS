import api from "./api";

export const getCurrentUser = () => {
  return api.get("/user/me");
};
