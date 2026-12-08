import api from '../utils/axiosInstance';
import { ApiResponse } from '../types/index';
import { IUserProfile } from '../Types';

/** The signed-in user's profile. The session cookie identifies the user. */
export const fetchUserProfile = async () =>
  (await api.get<ApiResponse<IUserProfile>>('/settings/profile')).data;
