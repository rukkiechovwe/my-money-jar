import api from "@/lib/api-client";
import { ApiResponse } from "@/types/index";
import { IUserProfile } from "@/types/user";

export const fetchUserProfile = async () =>
  (await api.get<ApiResponse<IUserProfile>>("/settings/profile")).data;
