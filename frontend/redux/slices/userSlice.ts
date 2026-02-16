import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { IGetUser } from 'types/Auth';

export interface UserState {
	id?: number;
	token?: string;
	email?: string;
	username?: string;
	firstName?: string;
	lastName?: string;
	accountType?: string;
	school?: string;
	country?: string;
	contactNumber?: string;
	createdAt?: string;
	dateOfLastPasswordUpdate?: Date;
	hasSeenLicencePage: boolean;
	role?: {
		name: string;
	};
	user_licenses_member?: {
		id: number;
		expiry_date: string;
		school_name?: string;
		license_name?: string;
	};
	user_licenses_admin?: {
		id: number;
		expiry_date: string;
		school_name?: string;
		license_name?: string;
	}[];
}

const initialState: UserState = {
	id: undefined,
	token: undefined,
	email: undefined,
	username: undefined,
	firstName: undefined,
	lastName: undefined,
	country: undefined,
	contactNumber: undefined,
	school: undefined,
	createdAt: undefined,
	dateOfLastPasswordUpdate: undefined,
	hasSeenLicencePage: false,
	role: undefined,
	user_licenses_member: undefined,
	user_licenses_admin: undefined,
};

const userSlice = createSlice({
	name: 'user',
	initialState,
	reducers: {
		loadUser(state, action: PayloadAction<IGetUser | UserState>) {
			const payload = action.payload;
			state.id = payload.id;
			state.email = payload.email;
			state.username = payload.username;
			state.firstName = payload.firstName;
			state.lastName = payload.lastName;

			state.country = payload.country;
			state.contactNumber = payload.contactNumber;
			state.createdAt = payload.createdAt;
			state.dateOfLastPasswordUpdate = payload.dateOfLastPasswordUpdate;
			state.hasSeenLicencePage = payload.hasSeenLicencePage;
			state.role = payload.role;
			state.user_licenses_member = payload.user_licenses_member;
			state.user_licenses_admin = payload.user_licenses_admin;
		},
		logoutUser() {
			localStorage.removeItem('accessToken');
			return initialState;
		},
	},
});

export const { loadUser, logoutUser } = userSlice.actions;
export default userSlice.reducer;
