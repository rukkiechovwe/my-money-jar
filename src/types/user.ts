export interface IAuthenticatedUser {
  profile: IUserProfile;
}

export interface IUserProfile {
  uid: string;
  name: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePhotoUrl: string | null;
}
